from fastapi import APIRouter, HTTPException, Depends
from app.middleware.auth import verify_service_secret

from app.models.jd import JDParseRequest, JDParseResponse
from app.services.jd_parser import parse_jd


router = APIRouter(
    prefix="/api/v1/jd",
    tags=["JD Parsing"],
    dependencies=[Depends(verify_service_secret)],
)


@router.post("/parse", response_model=JDParseResponse)
def parse_job_description(request: JDParseRequest):

    if not request.text or not request.text.strip():
        raise HTTPException(
            status_code=400,
            detail="Job description text is required"
        )

    try:
        result = parse_jd(request.text)

        return JDParseResponse(
            requiredSkills=result["requiredSkills"],
            preferredSkills=result["preferredSkills"],
            responsibilities=result["responsibilities"],
            qualifications=result["qualifications"],
            experience=result["experience"],
            education=result["education"],
            keywords=result["keywords"],
        )

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"JD parsing failed: {str(e)}"
        )