from pydantic import BaseModel
from typing import Optional
from ..models.process import Visibility

class ProcessBase(BaseModel):
    name: str
    slug: str
    description: Optional[str] = None
    visibility: Visibility = Visibility.PUBLIC
