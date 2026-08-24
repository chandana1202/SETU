"""
Stage 1 — Document ingestion.

Extracts raw text from uploaded PDF / DOCX / PPTX files and splits it
into overlapping chunks suitable for embedding in Stage 2.
"""

from __future__ import annotations

import re
from dataclasses import dataclass, field
from pathlib import Path
from typing import Literal

import fitz  # PyMuPDF
from docx import Document as DocxDocument
from pptx import Presentation


SourceType = Literal["pdf", "docx", "pptx", "txt"]


@dataclass
class Chunk:
    """A single chunk of extracted text, ready for embedding."""

    chunk_id: str
    source_file: str
    source_type: SourceType
    page_or_slide: int | None  # page number (pdf), slide number (pptx), or None
    text: str
    char_count: int = field(init=False)

    def __post_init__(self) -> None:
        self.char_count = len(self.text)

    def to_dict(self) -> dict:
        return {
            "chunk_id": self.chunk_id,
            "source_file": self.source_file,
            "source_type": self.source_type,
            "page_or_slide": self.page_or_slide,
            "text": self.text,
            "char_count": self.char_count,
        }


def detect_source_type(filename: str) -> SourceType:
    ext = Path(filename).suffix.lower()
    if ext == ".pdf":
        return "pdf"
    if ext == ".docx":
        return "docx"
    if ext == ".pptx":
        return "pptx"
    if ext == ".txt":
        return "txt"
    raise ValueError(f"Unsupported file type: {ext}. Supported: .pdf, .docx, .pptx, .txt")


# ---------------------------------------------------------------------------
# Raw text extraction — returns a list of (page_or_slide_number, text) tuples
# so downstream chunking can still cite where a fact came from.
# ---------------------------------------------------------------------------

def extract_pdf(path: str) -> list[tuple[int, str]]:
    pages: list[tuple[int, str]] = []
    with fitz.open(path) as doc:
        for i, page in enumerate(doc, start=1):
            text = page.get_text("text")
            if text.strip():
                pages.append((i, text))
    return pages


def extract_docx(path: str) -> list[tuple[int, str]]:
    doc = DocxDocument(path)
    full_text = "\n".join(p.text for p in doc.paragraphs if p.text.strip())
    # DOCX has no native page concept at parse time, so it's returned as one block.
    return [(1, full_text)] if full_text.strip() else []


def extract_pptx(path: str) -> list[tuple[int, str]]:
    prs = Presentation(path)
    slides: list[tuple[int, str]] = []
    for i, slide in enumerate(prs.slides, start=1):
        texts = []
        for shape in slide.shapes:
            if shape.has_text_frame:
                for para in shape.text_frame.paragraphs:
                    line = "".join(run.text for run in para.runs)
                    if line.strip():
                        texts.append(line)
        if texts:
            slides.append((i, "\n".join(texts)))
    return slides


def extract_txt(path: str) -> list[tuple[int, str]]:
    text = Path(path).read_text(encoding="utf-8", errors="ignore")
    return [(1, text)] if text.strip() else []


_EXTRACTORS = {
    "pdf": extract_pdf,
    "docx": extract_docx,
    "pptx": extract_pptx,
    "txt": extract_txt,
}


# ---------------------------------------------------------------------------
# Chunking
# ---------------------------------------------------------------------------

def clean_text(text: str) -> str:
    """Collapse excess whitespace left over from PDF/PPT extraction."""
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


def chunk_text(
    text: str,
    chunk_size: int = 800,
    overlap: int = 120,
) -> list[str]:
    """
    Splits text into overlapping chunks by character count, breaking on
    sentence boundaries where possible so chunks don't cut mid-sentence.
    """
    text = clean_text(text)
    if not text:
        return []

    sentences = re.split(r"(?<=[.!?])\s+", text)
    chunks: list[str] = []
    current = ""

    for sentence in sentences:
        if len(current) + len(sentence) + 1 <= chunk_size:
            current = f"{current} {sentence}".strip()
        else:
            if current:
                chunks.append(current)
            # start new chunk, carrying overlap from the tail of the previous one
            tail = current[-overlap:] if overlap and current else ""
            current = f"{tail} {sentence}".strip()

    if current:
        chunks.append(current)

    return chunks


# ---------------------------------------------------------------------------
# Public entry point
# ---------------------------------------------------------------------------

def parse_document(
    path: str,
    original_filename: str,
    chunk_size: int = 800,
    overlap: int = 120,
) -> list[Chunk]:
    """
    Full Stage 1 pipeline: detect type -> extract text per page/slide ->
    chunk each page/slide's text -> return flat list of Chunk objects.
    """
    source_type = detect_source_type(original_filename)
    extractor = _EXTRACTORS[source_type]
    pages = extractor(path)

    chunks: list[Chunk] = []
    counter = 0
    for page_num, raw_text in pages:
        for piece in chunk_text(raw_text, chunk_size=chunk_size, overlap=overlap):
            counter += 1
            chunks.append(
                Chunk(
                    chunk_id=f"{Path(original_filename).stem}-{counter:03d}",
                    source_file=original_filename,
                    source_type=source_type,
                    page_or_slide=page_num,
                    text=piece,
                )
            )
    return chunks