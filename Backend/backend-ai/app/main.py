# app/main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import resume
from app.routers.jd import router as jd_router
from app.routers.matching import router as matching_router

app = FastAPI(
    title="Resume AI Service",
    version="1.0.0",
    docs_url="/docs",         # remove in production
    redoc_url=None,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:8080"],   # Spring Boot only
    allow_methods=["POST", "GET"],
    allow_headers=["*"],
)

app.include_router(resume.router, prefix="/api/v1", tags=["Resume"])
app.include_router(jd_router)
app.include_router(matching_router)

@app.get("/health")
async def health():
    return {"status": "ok", "service": "resume-ai"}