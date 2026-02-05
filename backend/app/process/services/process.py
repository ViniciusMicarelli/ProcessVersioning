from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi import HTTPException, status
from ..models.process import ProcessModel
from ..schemas.entry import ProcessCreate, ProcessUpdate
from ...users.models.user import UserModel

async def create_process(db: AsyncSession, process_in: ProcessCreate, user: UserModel) -> ProcessModel:
    """
    Create a new process.
    """
    db_process = ProcessModel(
        name=process_in.name,
        slug=process_in.slug,
        description=process_in.description,
        visibility=process_in.visibility,
        owner_user_id=user.id,
        owner_org_id=process_in.owner_org_id
    )
    db.add(db_process)
    await db.flush()

    from ..models.version import VersionModel, BranchModel
    
    initial_version = VersionModel(
        process_id=db_process.id,
        author_id=user.id,
        message="Initial commit",
        data={} 
    )
    db.add(initial_version)
    await db.flush()

    from ..models.file import FileModel
    initial_file = FileModel(
        version_id=initial_version.id,
        last_modified_version_id=initial_version.id,
        path="",
        name=".gitkeep",
        content=""
    )
    db.add(initial_file)

    main_branch = BranchModel(
        process_id=db_process.id,
        name="main",
        current_version_id=initial_version.id
    )
    db.add(main_branch)

    await db.commit()
    await db.refresh(db_process)
    return db_process


async def get_processes(db: AsyncSession, skip: int = 0, limit: int = 100, owner_org_id: UUID = None, user: UserModel = None):
    """
    List processes with pagination, respecting visibility.
    """
    from ..models.process import Visibility
    from ...organizations.models import OrganizationMemberModel
    from sqlalchemy import or_
    
    query = select(ProcessModel)
    
    if owner_org_id:
        query = query.where(ProcessModel.owner_org_id == owner_org_id)
    
    if user:
        org_ids_subquery = select(OrganizationMemberModel.organization_id).where(OrganizationMemberModel.user_id == user.id)
        query = query.where(
            or_(
                ProcessModel.visibility == Visibility.PUBLIC,
                ProcessModel.owner_user_id == user.id,
                ProcessModel.owner_org_id.in_(org_ids_subquery)
            )
        )
    else:
        query = query.where(ProcessModel.visibility == Visibility.PUBLIC)

    query = query.offset(skip).limit(limit)
    result = await db.execute(query)
    return result.scalars().all()


async def get_process(db: AsyncSession, process_id_or_slug: UUID | str, user: UserModel = None) -> ProcessModel:
    """
    Get a specific process by ID or slug, respecting visibility.
    """
    from ..models.process import Visibility
    from ...organizations.models import OrganizationMemberModel

    if isinstance(process_id_or_slug, UUID):
        stmt = select(ProcessModel).where(ProcessModel.id == process_id_or_slug)
    else:
        try:
            val = UUID(process_id_or_slug)
            stmt = select(ProcessModel).where(ProcessModel.id == val)
        except ValueError:
            stmt = select(ProcessModel).where(ProcessModel.slug == process_id_or_slug)
            
    result = await db.execute(stmt)
    process = result.scalars().first()
    if not process:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Process not found")
    
    if process.visibility == Visibility.PRIVATE:
        if not user:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied")
        
        is_owner = process.owner_user_id == user.id
        is_member = False
        if process.owner_org_id:
            member_stmt = select(OrganizationMemberModel).where(
                OrganizationMemberModel.user_id == user.id,
                OrganizationMemberModel.organization_id == process.owner_org_id
            )
            member_res = await db.execute(member_stmt)
            is_member = member_res.scalars().first() is not None
            
        if not (is_owner or is_member):
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied to private repository")
            
    return process


async def update_process(db: AsyncSession, process_id_or_slug: UUID | str, process_in: ProcessUpdate) -> ProcessModel:
    """
    Update a process.
    """
    process = await get_process(db, process_id_or_slug)
    
    update_data = process_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(process, field, value)
        
    await db.commit()
    await db.refresh(process)
    return process


async def delete_process(db: AsyncSession, process_id_or_slug: UUID | str):
    """
    Delete a process.
    """
    process = await get_process(db, process_id_or_slug)
    await db.delete(process)
    await db.commit()
    return {"message": "Process deleted successfully"}


async def search_processes(db: AsyncSession, query: str, user: UserModel = None) -> list[ProcessModel]:
    """
    Search for processes by name or slug, respecting visibility.
    """
    from sqlalchemy import or_
    from ..models.process import Visibility
    from ...organizations.models import OrganizationMemberModel

    if user:
        org_ids_stmt = select(OrganizationMemberModel.organization_id).where(OrganizationMemberModel.user_id == user.id)
        
        visibility_filter = or_(
            ProcessModel.visibility == Visibility.PUBLIC,
            ProcessModel.owner_user_id == user.id,
            ProcessModel.owner_org_id.in_(org_ids_stmt)
        )
    else:
        visibility_filter = ProcessModel.visibility == Visibility.PUBLIC

    stmt = select(ProcessModel).where(
        visibility_filter,
        or_(
            ProcessModel.name.ilike(f"%{query}%"),
            ProcessModel.slug.ilike(f"%{query}%")
        )
    )
    result = await db.execute(stmt)
    return result.scalars().all()
