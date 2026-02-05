from pydantic import BaseModel, EmailStr
from pydantic.fields import Field


class UserLogin(BaseModel):
    email: EmailStr = Field(..., description="User's email")
    password: str = Field(..., description="User's password")