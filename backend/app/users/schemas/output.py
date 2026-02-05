from uuid import UUID
from datetime import datetime
from .base import UserBase


class UserOutput(UserBase):
    id: UUID
    active: bool
    verified: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True