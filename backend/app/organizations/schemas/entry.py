from typing import Optional
from .base import OrganizationBase

class OrganizationCreate(OrganizationBase):
    pass

class OrganizationUpdate(OrganizationBase):
    name: Optional[str] = None
    slug: Optional[str] = None
