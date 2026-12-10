"""
Resume utilities:
- Extract text from an uploaded PDF using PyPDF2.
- Compare job skills against resume text using simple keyword matching.
"""
from PyPDF2 import PdfReader
import io


def extract_text_from_pdf(file_bytes: bytes) -> str:
    """Extract raw text from a PDF file's bytes."""
    reader = PdfReader(io.BytesIO(file_bytes))
    text = ""
    for page in reader.pages:
        page_text = page.extract_text()
        if page_text:
            text += page_text + "\n"
    return text


def calculate_match_percentage(job_skills: str, resume_text: str) -> dict:
    """
    Very simple keyword matching:
    - Split job skills by comma.
    - Check if each skill keyword appears in the resume text (case-insensitive).
    - Return percentage matched + which skills matched/missing.
    """
    if not job_skills:
        return {"match_percentage": 0, "matched_skills": [], "missing_skills": []}

    skills = [s.strip().lower() for s in job_skills.split(",") if s.strip()]
    resume_lower = resume_text.lower()

    matched = [s for s in skills if s in resume_lower]
    missing = [s for s in skills if s not in resume_lower]

    percentage = round((len(matched) / len(skills)) * 100, 2) if skills else 0

    return {
        "match_percentage": percentage,
        "matched_skills": matched,
        "missing_skills": missing,
    }
