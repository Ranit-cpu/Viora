# app/routers/resume.py  (updated)
from fastapi import APIRouter, UploadFile, File, Depends, HTTPException
from app.middleware.auth import verify_service_secret
from app.services.pdf_parser import parse_resume
from app.models.schemas import ParsedResume
import logging

logger = logging.getLogger(__name__)
router = APIRouter(dependencies=[Depends(verify_service_secret)])

@router.post("/resume/parse", response_model=ParsedResume)
async def parse_resume_endpoint(file: UploadFile = File(...)):
    if file.content_type not in ("application/pdf", "application/octet-stream"):
        raise HTTPException(400, detail="Only PDF files are accepted")

    file_bytes = await file.read()

    if len(file_bytes) > 5 * 1024 * 1024:
        raise HTTPException(400, detail="File too large. Maximum 5MB.")

    if len(file_bytes) < 100:
        raise HTTPException(400, detail="File appears to be empty.")

    try:
        result = parse_resume(file_bytes)
    except ValueError as e:
        raise HTTPException(422, detail=str(e))
    except Exception as e:
        logger.error(f"PDF parsing failed: {e}", exc_info=True)
        raise HTTPException(500, detail="Failed to process PDF")

    return result