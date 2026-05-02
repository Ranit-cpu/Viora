# tests/test_pdf_parser.py
import pytest
from app.services.pdf_parser import parse_resume
import fitz  # to create test PDFs in memory

def create_test_pdf(text: str) -> bytes:
    """Helper: create a minimal PDF with given text"""
    doc = fitz.open()
    page = doc.new_page()
    page.insert_text((50, 50), text)
    return doc.tobytes()

def test_parse_basic_resume():
    text = """John Doe\njohn@example.com\n\nExperience\nSoftware Engineer\n\nSkills\nPython, Java, Docker\n\nEducation\nB.Tech Computer Science"""
    pdf_bytes = create_test_pdf(text)
    result = parse_resume(pdf_bytes)
    assert result.page_count == 1
    assert "python" in result.skills
    assert "experience" in result.sections or "header" in result.sections

def test_rejects_empty_file():
    with pytest.raises(ValueError):
        parse_resume(b"not a pdf")

def test_skills_extraction():
    text = "I have experience with Python, React, and PostgreSQL"
    pdf_bytes = create_test_pdf(text)
    result = parse_resume(pdf_bytes)
    assert "python" in result.skills
    assert "react" in result.skills
    assert "postgresql" in result.skills