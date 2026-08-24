"""
Quick sanity check for the parsing/chunking logic — no server needed.

Run:
    python test_parsing.py
"""

from app.parsing import chunk_text

sample = """
Unit 1: Introduction to Sample Surveys. Sample surveys allow estimation of
population parameters from a subset of units, avoiding the cost and time of
a full census while maintaining acceptable precision.

Unit 2: Simple Random Sampling. Every unit in the population has an equal
and independent chance of selection. SRS serves as the baseline against
which the efficiency of other designs is measured.

Unit 3: Stratified Sampling. The population is divided into homogeneous
strata, and independent samples are drawn from each. Reduces variance when
strata are internally similar.
"""

if __name__ == "__main__":
    chunks = chunk_text(sample, chunk_size=150, overlap=30)
    print(f"Produced {len(chunks)} chunks:\n")
    for i, c in enumerate(chunks, 1):
        print(f"--- chunk {i} ({len(c)} chars) ---")
        print(c)
        print()