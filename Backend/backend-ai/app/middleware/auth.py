# app/middleware/auth.py
from fastapi import Header, HTTPException
from app.config import get_settings

async def verify_service_secret(x_service_secret: str = Header(...)):
    """
    All endpoints called from Spring Boot must include this header.
    Prevents direct public access to the AI service.
    """
    if x_service_secret != get_settings().service_secret:
        raise HTTPException(status_code=403, detail="Invalid service secret")