from pydantic import BaseModel


class JDParseRequest(BaseModel):
    text: str


class JDParseResponse(BaseModel):
    requiredSkills: list[str]
    preferredSkills: list[str]
    responsibilities: list[str]
    qualifications: list[str]
    experience: str | None
    education: list[str]
    keywords: list[str]