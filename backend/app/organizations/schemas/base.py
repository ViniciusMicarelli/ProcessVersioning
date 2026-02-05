from pydantic import BaseModel
from typing import Optional
from ..models.organization import MemberRole

class OrganizationBase(BaseModel):
    name: str
    slug: str
    description: Optional[str] = None
