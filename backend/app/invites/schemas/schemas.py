from pydantic import BaseModel, EmailStr
from uuid import UUID
from datetime import datetime
from typing import Optional


class InviteCreate(BaseModel):
    email: EmailStr
    role: str = "MEMBER"


class OrganizationMini(BaseModel):
    name: str
    slug: str

    model_config = {"from_attributes": True}

class InviteOutput(BaseModel):
    id: UUID
    email: EmailStr
    role: str
    owner_org_id: UUID
    expires_at: datetime
    token: str
    organization: Optional[OrganizationMini] = None
    
    model_config = {"from_attributes": True}
  
    
class InviteAccept(BaseModel):
    token: str
