from uuid import UUID
from typing import List, Optional
from pydantic import BaseModel
from .base import OrganizationBase
from ..models.organization import MemberRole

from ...users.schemas.output import UserOutput

class OrganizationMemberOutput(BaseModel):
    user: UserOutput
    role: MemberRole

    class Config:
        from_attributes = True


class OrganizationOutput(OrganizationBase):
    id: UUID
    role: Optional[MemberRole] = None
    permissions: List[str] = []

    class Config:
        from_attributes = True
