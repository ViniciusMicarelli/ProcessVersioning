from uuid import UUID
from datetime import datetime
from typing import Optional
from .base import ProcessBase

class ProcessOutput(ProcessBase):
    id: UUID
    owner_user_id: Optional[UUID] = None
    owner_org_id: Optional[UUID] = None

    class Config:
        from_attributes = True