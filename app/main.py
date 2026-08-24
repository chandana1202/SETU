"""
Setu backend — Stage 1: Document ingestion API.

Run locally:
    uvicorn app.main:app --reload --port 8000

Then test with:
    curl -F "file=@Sampling_Design_Module.pdf" http://localhost:8000/parse
"""

import shutil
import tempfile
from pathlib import Path

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.parsing import parse_document, detect_source_type

app = FastAPI(title="Setu — Document Ingestion API", version="0.1.0")

# Allow the React dev server (localhost:5173) to call this API directly.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # tighten this to your deployed frontend URL before submission
    allow_methods=["*"],
    allow_headers=["*"],
)

MAX_FILE_SIZE_MB = 20


@app.get("/")
def health_check():
    return {"status": "ok", "service": "setu-document-ingestion"}


@app.post("/parse")
async def parse(file: UploadFile = File(...)):
    """
    Accepts a PDF, DOCX, PPTX, or TXT file and returns extracted,
    chunked text ready for Stage 2 (embedding).
    """
    try:
        detect_source_type(file.filename)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    contents = await file.read()
    size_mb = len(contents) / (1024 * 1024)
    if size_mb > MAX_FILE_SIZE_MB:
        raise HTTPException(
            status_code=413,
            detail=f"File too large ({size_mb:.1f}MB). Limit is {MAX_FILE_SIZE_MB}MB.",
        )

    suffix = Path(file.filename).suffix
    with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
        tmp.write(contents)
        tmp_path = tmp.name

    try:
        chunks = parse_document(tmp_path, original_filename=file.filename)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to parse document: {e}")
    finally:
        Path(tmp_path).unlink(missing_ok=True)

    return {
        "filename": file.filename,
        "chunk_count": len(chunks),
        "chunks": [c.to_dict() for c in chunks],
    }