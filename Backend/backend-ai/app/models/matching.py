from pydantic import BaseModel, Field


class MatchAnalysisRequest(BaseModel):
    resumeText: str = Field(min_length=50, max_length=100000)
    jobDescription: str = Field(min_length=50, max_length=50000)


class MatchAnalysisResponse(BaseModel):
    overallScore: float
    skillsScore: float | None
    keywordsScore: float | None
    experienceScore: float | None
    educationScore: float | None

    matchedSkills: list[str]
    missingSkills: list[str]
    matchedKeywords: list[str]
    missingKeywords: list[str]