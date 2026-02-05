from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from . import router
from ...config.database.postgres.engine import get_db
from ..schemas import UserCreate, UserOutput, UserUpdate
from ..services import user_service
from ...auth.services.auth import get_current_user
from ..models.user import UserModel



@router.post("/register", response_model=UserOutput, status_code=status.HTTP_201_CREATED)
async def register_user(user_in: UserCreate, db: AsyncSession = Depends(get_db)):
    """
    Register a new user and send a verification email.
    """
    return await user_service.create_user(db, user_in)


@router.get("/verify/{token}")
async def verify_email(token: str, db: AsyncSession = Depends(get_db)):
    """
    Verify user email using a temporary token.
    """
    await user_service.verify_user(db, token)
    return {"message": "Email verified successfully"}


@router.get("/me", response_model=UserOutput)
async def get_me(current_user: UserModel = Depends(get_current_user)):
    """
    Get current logged in user.
    """
    return current_user


@router.patch("/me", response_model=UserOutput)
async def update_me(
    user_in: UserUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    """
    Update current user profile.
    """
    return await user_service.update_user(db, current_user.id, user_in.dict(exclude_unset=True))
