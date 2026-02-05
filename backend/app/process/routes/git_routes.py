from uuid import UUID
from typing import List
from fastapi import Depends, status, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from . import router
from ...config.database.postgres.engine import get_db
from ..schemas.git import (
    BranchCreate, BranchOutput, VersionCreate, VersionOutput, 
    FileDiff, FileCreate, PullRequestCreate, PullRequestOutput
)
from ..services import git_service
from ...auth.services.auth import get_current_user
from ...users.models.user import UserModel


@router.post("/{process_id_or_slug}/branches", response_model=BranchOutput, status_code=status.HTTP_201_CREATED)
async def create_new_branch(
    process_id_or_slug: str,
    branch_in: BranchCreate,
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    """
    Create a new branch.
    """
    from ..services.process import get_process
    process = await get_process(db, process_id_or_slug)
    return await git_service.create_branch(db, process.id, branch_in, current_user)


@router.get("/{process_id_or_slug}/branches", response_model=List[BranchOutput])
async def list_branches(
    process_id_or_slug: str,
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    """
    List all branches.
    """
    from ..services.process import get_process
    process = await get_process(db, process_id_or_slug)
    return await git_service.get_branches(db, process.id)


@router.get("/{process_id_or_slug}/history", response_model=List[VersionOutput])
async def get_history(
    process_id_or_slug: str,
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    """
    Get the history of a process.
    """
    from ..services.process import get_process
    process = await get_process(db, process_id_or_slug)
    return await git_service.get_history(db, process.id)


@router.post("/branch/{branch_id}/commit", response_model=VersionOutput, status_code=status.HTTP_201_CREATED)
async def commit_changes(
    branch_id: UUID,
    version_in: VersionCreate,
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    """
    Commit changes to a branch.
    """
    return await git_service.create_version(db, branch_id, version_in, current_user)


@router.get("/version/{version_id}", response_model=VersionOutput)
async def get_version_details(
    version_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    """
    Get the details of a version.
    """
    return await git_service.get_version(db, version_id)


@router.post("/version/{version_id}/upload", status_code=status.HTTP_201_CREATED)
async def upload_files_to_version(
    version_id: UUID,
    files_in: List[FileCreate],
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    """
    Upload files to a version.
    """
    return await git_service.upload_files(db, version_id, files_in, current_user)


@router.post("/{process_id_or_slug}/pulls", response_model=PullRequestOutput, status_code=status.HTTP_201_CREATED)
async def create_pr(
    process_id_or_slug: str,
    pr_in: PullRequestCreate,
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    """
    Create a new pull request.
    """
    from ..services.process import get_process
    process = await get_process(db, process_id_or_slug)
    from ..services import pr_service
    return await pr_service.create_pull_request(
        db, 
        process.id, 
        current_user.id, 
        pr_in.source_branch_id, 
        pr_in.target_branch_id, 
        pr_in.title, 
        pr_in.description
    )


@router.get("/pulls/{pr_id}/diff", response_model=List[FileDiff])
async def get_pull_request_diff(
    pr_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    """
    Get the diff of a pull request.
    """
    from ..services import pr_service
    return await pr_service.get_pr_diff(db, pr_id)


@router.get("/{process_id_or_slug}/pulls/preview-diff", response_model=List[FileDiff])
async def get_pull_request_preview_diff(
    process_id_or_slug: str,
    source_branch_id: UUID,
    target_branch_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    """
    Get the preview diff of a pull request.
    """
    from ..services import pr_service
    return await pr_service.get_preview_diff(db, source_branch_id, target_branch_id)


@router.get("/{process_id_or_slug}/pulls", response_model=List[PullRequestOutput])
async def list_prs(
    process_id_or_slug: str,
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    """
    List all pull requests.
    """
    from ..services.process import get_process
    process = await get_process(db, process_id_or_slug)
    from ..services import pr_service
    return await pr_service.get_pull_requests(db, process.id)


@router.post("/pulls/{pr_id}/merge")
async def merge_pr(
    pr_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    """
    Merge a pull request.
    """
    from ..services import pr_service
    return await pr_service.merge_pull_request(db, pr_id, current_user.id)
