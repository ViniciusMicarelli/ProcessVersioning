from datetime import datetime, timedelta
from typing import Optional, Union, Any

from jose import jwt, JWTError
from fastapi import HTTPException, status, Depends
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from ...core.security import SECRET_KEY, ALGORITHM, verify_password
from ...config.database.postgres.engine import get_db
from ...users.models import UserModel
from ..schemas import GoogleAuthInfo, UserLogin
from ...users.services.user_service import request_verification_resend

ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/login")


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    """
    Create an access token.
    """
    to_encode = data.copy()
    
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt


async def authenticate_user(db: AsyncSession, email: str, password: str) -> UserModel:
    """
    Authenticate a user by email and password.
    """
    result = await db.execute(select(UserModel).where(UserModel.email == email))
    user = result.scalars().first()
    
    if not user:
        return None
    
    if not user.password_hash or not verify_password(password, user.password_hash):
        return None
        
    return user

async def authenticate_google_user(db: AsyncSession, google_info: GoogleAuthInfo) -> UserModel:
    """
    Authenticate a user using Google OAuth.
    """
    result = await db.execute(select(UserModel).where(UserModel.email == google_info.email))
    user = result.scalars().first()

    if not user:
        user = UserModel(
            username=google_info.email.split('@')[0],
            email=google_info.email,
            full_name=google_info.name,
            password_hash=None,
            verified=True,
            active=True
        )
        db.add(user)
        await db.commit()
        await db.refresh(user)
    
    return user


async def handle_auth(db: AsyncSession, auth_data: Union[UserLogin, GoogleAuthInfo]) -> str:
    """
    Unified authentication handler. Returns an access token.
    """
    if isinstance(auth_data, UserLogin):
        user = await authenticate_user(db, auth_data.email, auth_data.password)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect email or password",
                headers={"WWW-Authenticate": "Bearer"},
            )
        
        if not user.active:
            raise HTTPException(status_code=400, detail="Inactive user")

        if not user.verified:
            await request_verification_resend(db, user)
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST, 
                detail="Email not verified. A new verification link has been sent to your email."
            )
            
    elif isinstance(auth_data, GoogleAuthInfo):
        user = await authenticate_google_user(db, auth_data)
        if not user.active:
            raise HTTPException(status_code=400, detail="Inactive user")
    
    else:
        raise HTTPException(status_code=400, detail="Invalid authentication data")

    access_token = create_access_token(data={"sub": user.username, "email": user.email, "id": str(user.id)})
    return access_token


async def get_current_user(
    db: AsyncSession = Depends(get_db),
    token: str = Depends(oauth2_scheme)
) -> UserModel:
    """
    Dependency to get the currently authenticated user.
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("id")
        if user_id is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
        
    result = await db.execute(select(UserModel).where(UserModel.id == user_id))
    user = result.scalars().first()
    
    if user is None:
        raise credentials_exception
    
    if not user.active:
        raise HTTPException(status_code=400, detail="Inactive user")
        
    return user
