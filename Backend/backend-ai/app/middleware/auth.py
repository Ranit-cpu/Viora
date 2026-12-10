
import secrets

from fastapi import Header, HTTPException, status
from app.config import get_settings


async def verify_service_secret(
    x_service_secret: str = Header(
        ...,
        alias="X-Service-Secret"
    )
):
    expected_secret = get_settings().service_secret

    if not expected_secret:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Service authentication is not configured"
        )

    if not secrets.compare_digest(
        x_service_secret,
        expected_secret
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Invalid service secret"
        )

    return True
