from typing import Optional
from .base import UserBase
from pydantic import Field


class UserCreate(UserBase):
    password: str = Field(..., min_length=8, max_length=255)

class UserUpdate(UserBase):
    username: Optional[str] = None
    email: Optional[str] = None
    full_name: Optional[str] = None
    avatar_url: Optional[str] = None
    password: Optional[str] = Field(None, min_length=8, max_length=255)