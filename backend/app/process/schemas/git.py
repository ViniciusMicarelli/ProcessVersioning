from uuid import UUID
from datetime import datetime
from typing import Optional, Dict, Any, List
from pydantic import BaseModel, Field
from ..models.pull_request import PRStatus


class FileCreate(BaseModel):
    path: str
    name: str
    content: Optional[str] = None

class FileOutput(BaseModel):
    id: UUID
    version_id: UUID
    path: str
    name: str
    content: Optional[str] = None
    commit_message: Optional[str] = None
    author_name: Optional[str] = None
    last_modified_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class VersionBase(BaseModel):
    message: str
    data: Dict[str, Any] = Field(default_factory=dict, description="JSON representing the file tree")

class VersionCreate(VersionBase):
    process_id: Optional[UUID] = None
    parent_id: Optional[UUID] = None

class VersionOutput(VersionBase):
    id: UUID
    process_id: UUID
    author_id: UUID
    parent_id: Optional[UUID]
    created_at: datetime
    files: List[FileOutput] = []

    class Config:
        from_attributes = True


class BranchBase(BaseModel):
    name: str

class BranchCreate(BranchBase):
    from_version_id: Optional[UUID] = None
    start_empty: bool = True

class BranchOutput(BranchBase):
    id: UUID
    process_id: UUID
    current_version_id: UUID

    class Config:
        from_attributes = True


class FileDiff(BaseModel):
    path: str
    type: str
    content_before: Optional[str] = None
    content_after: Optional[str] = None

class PullRequestCreate(BaseModel):
    source_branch_id: UUID
    target_branch_id: UUID
    title: str
    description: Optional[str] = None

class PullRequestOutput(BaseModel):
    id: UUID
    process_id: UUID
    author_id: UUID
    source_branch_id: UUID
    target_branch_id: UUID
    title: str
    description: Optional[str] = None
    status: PRStatus
    created_at: datetime

    class Config:
        from_attributes = True
