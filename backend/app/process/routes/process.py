from uuid import UUID
from typing import List
from fastapi import Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from . import router
from ...config.database.postgres.engine import get_db
from ..schemas.entry import ProcessCreate, ProcessUpdate
from ..schemas.output import ProcessOutput
from ..services import process as process_service
from ...auth.services.auth import get_current_user
from ...users.models.user import UserModel
from sqlalchemy import select, or_

@router.post("/", response_model=ProcessOutput, status_code=status.HTTP_201_CREATED)
async def create_new_process(
    process_in: ProcessCreate, 
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    return await process_service.create_process(db, process_in, current_user)


@router.get("/", response_model=List[ProcessOutput])
async def list_processes(
    skip: int = 0, 
    limit: int = 100, 
    organization_id_or_slug: str = None,
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    """
    List all processes.
    """
    owner_org_id = None
    if organization_id_or_slug:
        from ...organizations.services import organization as org_service
        org = await org_service.get_organization(db, organization_id_or_slug)
        owner_org_id = org.id

    return await process_service.get_processes(db, skip, limit, owner_org_id=owner_org_id, user=current_user)


@router.get("/search", response_model=List[ProcessOutput])
async def search_repos(
    q: str,
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    """
    Search for repositories (processes).
    """
    return await process_service.search_processes(db, q, user=current_user)


@router.get("/{process_id_or_slug}", response_model=ProcessOutput)
async def get_process(
    process_id_or_slug: str, 
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    """
    Get a process.
    """
    return await process_service.get_process(db, process_id_or_slug, user=current_user)


@router.patch("/{process_id_or_slug}", response_model=ProcessOutput)
async def update_process(
    process_id_or_slug: str, 
    process_in: ProcessUpdate, 
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    """
    Update a process.
    """
    return await process_service.update_process(db, process_id_or_slug, process_in, user=current_user)


from ...organizations.services import check_user_permission

@router.delete("/{process_id_or_slug}", status_code=status.HTTP_200_OK)
async def delete_process(
    process_id_or_slug: str, 
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    """
    Delete a process.
    """
    can_delete = await check_user_permission(
        db, 
        current_user.id, 
        "process:delete", 
        process_id=process_id_or_slug
    )
    if not can_delete:
        process = await process_service.get_process(db, process_id_or_slug)
        if process.owner_user_id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN, 
                detail="Not enough permissions to delete this process"
            )

    return await process_service.delete_process(db, process_id_or_slug)


