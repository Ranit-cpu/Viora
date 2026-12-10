
import logging

from fastapi import APIRouter, Depends, HTTPException

from app.middleware.auth import verify_service_secret
from app.models.matching import (
    MatchAnalysisRequest,
    MatchAnalysisResponse,
)
from app.services.ats_engine import analyze_resume

logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/api/v1/matching",
    tags=["ATS Matching"],
    dependencies=[Depends(verify_service_secret)],
)


@router.post("/analyze", response_model=MatchAnalysisResponse)
def analyze(request: MatchAnalysisRequest):
    try:
        result = analyze_resume(request.resumeText, request.jobDescription)
    except ValueError as exc:
        # Our own checks, e.g. "Resume text is too short to analyze."
        raise HTTPException(status_code=422, detail=str(exc))
    except Exception:
        logger.exception("ATS analysis failed")
        raise HTTPException(status_code=500, detail="ATS analysis failed. Please try again.")

    return result