from pydantic import BaseModel
from typing import List


class JDParseRequest(BaseModel):
    text: str


class JDParseResponse(BaseModel):
    requiredSkills: List[str]
    preferredSkills: str
    responsibilities: str
    qualifications: str
    experience: str | None
    education: List[str]
    keywords: List[str]