from pydantic import BaseModel, EmailStr
from pydantic.fields import Field
from typing import Optional


class GoogleAuthInfo(BaseModel):
    email: EmailStr = Field(..., description="Email do usuário")
    name: str = Field(..., description="Nome do usuário")
    picture: Optional[str] = Field(None, description="Foto do usuário")
    sub: str = Field(..., description="ID do usuário")

