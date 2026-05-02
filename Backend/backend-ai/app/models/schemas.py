# app/models/schemas.py
from pydantic import BaseModel
from typing import Optional

class ParsedResume(BaseModel):
    raw_text: str
    sections: dict[str, str]     # {experience: "...", education: "...", skills: "..."}
    skills: list[str]
    page_count: int

class AnalysisRequest(BaseModel):
    resume_text: str
    job_description: str

class AnalysisResult(BaseModel):
    score: int
    strengths: list[str]
    gaps: list[str]
    suggestions: list[dict]      # [{section, improvement}]
    keywords_missing: list[str]

class ErrorResponse(BaseModel):
    success: bool = False
    error_code: str
    message: str