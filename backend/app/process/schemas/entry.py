from typing import Optional, List
from .base import ProcessBase
from ..models.process import Visibility


class ProcessCreate(ProcessBase):
    owner_org_id: Optional[str] = None

class ProcessUpdate(ProcessBase):
    name: Optional[str] = None
    slug: Optional[str] = None
    visibility: Optional[Visibility] = None
