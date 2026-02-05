import uuid

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi import HTTPException, status

from ..models import UserModel
from ..schemas import UserCreate
from ...core.security import get_password_hash, create_verification_token, decode_verification_token
from ...core.email import send_verification_email


async def create_user(db: AsyncSession, user_in: UserCreate) -> UserModel:
    """
    Creates a new user and sends a verification email.
    """
    result = await db.execute(
        select(UserModel).where(
            (UserModel.username == user_in.username) | (UserModel.email == user_in.email)
        )
    )
    if result.scalars().first():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username or email already registered"
        )

    db_user = UserModel(
        username=user_in.username,
        email=user_in.email,
        full_name=user_in.full_name,
        password_hash=get_password_hash(user_in.password),
        verified=False
    )
    db.add(db_user)
    await db.commit()
    await db.refresh(db_user)

    token = create_verification_token({"sub": str(db_user.id)})
    send_verification_email(db_user.email, token)

    return db_user


async def verify_user(db: AsyncSession, token: str) -> bool:
    """
    Verifies a user's email using a token.
    """
    print(f"DEBUG: Verifying token: {token}")
    payload = decode_verification_token(token)
    if not payload:
        print("DEBUG: Token decoding failed")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired verification token"
        )
    
    print(f"DEBUG: Token payload: {payload}")
    user_id_str = payload.get("sub")
    if not user_id_str:
        print("DEBUG: 'sub' missing from payload")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid token payload"
        )

    try:
        user_id = uuid.UUID(user_id_str)
    except ValueError:
        print(f"DEBUG: Invalid UUID format: {user_id_str}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid user ID format in token"
        )

    result = await db.execute(select(UserModel).where(UserModel.id == user_id))
    db_user = result.scalars().first()
    
    if not db_user:
        print(f"DEBUG: User not found for ID: {user_id}")
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    if db_user.verified:
        return True

    db_user.verified = True
    await db.commit()
    return True


async def request_verification_resend(db: AsyncSession, user: UserModel):
    """
    Generate a new verification token and send it via email.
    """
    token = create_verification_token({"sub": str(user.id)})
    send_verification_email(user.email, token)
    return True


async def update_user(db: AsyncSession, user_id: uuid.UUID, user_in: dict) -> UserModel:
    """
    Update a user's details.
    """
    result = await db.execute(select(UserModel).where(UserModel.id == user_id))
    db_user = result.scalars().first()
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")

    if 'password' in user_in and user_in['password']:
        db_user.password_hash = get_password_hash(user_in['password'])
    
    for field, value in user_in.items():
        if field == 'password':
            continue
        if hasattr(db_user, field) and value is not None:
            setattr(db_user, field, value)

    await db.commit()
    await db.refresh(db_user)
    return db_user
