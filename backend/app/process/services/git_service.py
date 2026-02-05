from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi import HTTPException, status
from ..models.version import VersionModel, BranchModel
from ..schemas.git import VersionCreate, BranchCreate, FileCreate
from ...users.models.user import UserModel


async def create_branch(db: AsyncSession, process_id: UUID, branch_in: BranchCreate, user: UserModel) -> BranchModel:
    """
    Creates a new branch from a specific version, from the current version of another branch, or empty.
    """
    version_id = branch_in.from_version_id
    
    from ..services.process import get_process
    process = await get_process(db, process_id, user=user)

    if process.owner_org_id and process.owner_user_id != user.id:
        from ...organizations.models import OrganizationMemberModel
        member_query = select(OrganizationMemberModel).where(
            OrganizationMemberModel.user_id == user.id,
            OrganizationMemberModel.organization_id == process.owner_org_id
        )
        member_result = await db.execute(member_query)
        if not member_result.scalars().first():
             raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN, 
                detail="You must be a member of the organization to create a branch"
            )
    
    existing_branch_query = select(BranchModel).where(
        BranchModel.process_id == process_id,
        BranchModel.name == branch_in.name
    )
    existing_branch_result = await db.execute(existing_branch_query)
    if existing_branch_result.scalars().first():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Branch with name '{branch_in.name}' already exists in this repository"
        )

    if branch_in.start_empty:
        new_version = VersionModel(
            process_id=process_id,
            author_id=user.id,
            message=f"Initial empty commit for branch {branch_in.name}",
            data={}
        )
        db.add(new_version)
        await db.flush()
        version_id = new_version.id
        
        from ..models.file import FileModel
        initial_file = FileModel(
            version_id=version_id,
            last_modified_version_id=version_id,
            path="",
            name=".gitkeep",
            content=""
        )
        db.add(initial_file)
    elif not version_id:
        query = select(BranchModel).where(
            BranchModel.process_id == process_id,
            BranchModel.name == "main"
        )
        result = await db.execute(query)
        main_branch = result.scalars().first()
        if main_branch:
            version_id = main_branch.current_version_id
        else:
            new_version = VersionModel(
                process_id=process_id,
                author_id=user.id,
                message="Initial commit",
                data={}
            )
            db.add(new_version)
            await db.flush()
            version_id = new_version.id

    db_branch = BranchModel(
        process_id=process_id,
        name=branch_in.name,
        current_version_id=version_id
    )
    db.add(db_branch)
    await db.commit()
    await db.refresh(db_branch)
    
    return db_branch


async def get_branches(db: AsyncSession, process_id: UUID) -> list[BranchModel]:
    """
    Gets all branches for a process.
    """
    result = await db.execute(select(BranchModel).where(BranchModel.process_id == process_id))
    return result.scalars().all()


async def create_version(db: AsyncSession, branch_id: UUID, version_in: VersionCreate, user: UserModel) -> VersionModel:
    """
    Creates a new version (commit) and updates the branch pointer.
    """
    result = await db.execute(select(BranchModel).where(BranchModel.id == branch_id))
    branch = result.scalars().first()
    if not branch:
        raise HTTPException(status_code=404, detail="Branch not found")

    if "commit" not in version_in.message.lower():
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Commit message must contain the phrase 'commit'")

    from ..services.process import get_process
    process = await get_process(db, branch.process_id, user=user)
    
    if process.owner_org_id and process.owner_user_id != user.id:
        from ...organizations.models import OrganizationMemberModel
        member_query = select(OrganizationMemberModel).where(
            OrganizationMemberModel.user_id == user.id,
            OrganizationMemberModel.organization_id == process.owner_org_id
        )
        member_result = await db.execute(member_query)
        if not member_result.scalars().first():
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN, 
                detail="You must be a member of the organization to commit"
            )

    db_version = VersionModel(
        process_id=branch.process_id,
        author_id=user.id,
        parent_id=branch.current_version_id,
        message=version_in.message,
        data=version_in.data
    )
    db.add(db_version)
    await db.flush() 

    from ..models.file import FileModel
    
    if branch.current_version_id:
        parent_files_query = select(FileModel).where(FileModel.version_id == branch.current_version_id)
        parent_files_result = await db.execute(parent_files_query)
        parent_files = parent_files_result.scalars().all()
        
        for p_file in parent_files:
            new_file = FileModel(
                version_id=db_version.id,
                last_modified_version_id=p_file.last_modified_version_id,
                path=p_file.path,
                name=p_file.name,
                content=p_file.content
            )
            db.add(new_file)

    branch.current_version_id = db_version.id
    
    await db.commit()
    return await get_version(db, db_version.id)


async def get_version(db: AsyncSession, version_id: UUID) -> VersionModel:
    """
    Gets a version by its ID.
    """
    from sqlalchemy.orm import joinedload
    from ..models.file import FileModel
    query = select(VersionModel).where(VersionModel.id == version_id).options(
        joinedload(VersionModel.author),
        joinedload(VersionModel.files).joinedload(FileModel.last_modified_version).joinedload(VersionModel.author)
    )
    result = await db.execute(query)
    version = result.scalars().first()
    if not version:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Version not found")
    return version


async def upload_files(db: AsyncSession, version_id: UUID, files_in: list[FileCreate], user: UserModel) -> dict:
    """
    Uploads files to a version.
    """
    from ..models.file import FileModel
    
    result = await db.execute(select(VersionModel).where(VersionModel.id == version_id))
    version = result.scalars().first()
    if not version:
        raise HTTPException(status_code=404, detail="Version not found")
    
    from ..services.process import get_process
    process = await get_process(db, version.process_id, user=user)

    if process.owner_org_id and process.owner_user_id != user.id:
        from ...organizations.models import OrganizationMemberModel
        member_query = select(OrganizationMemberModel).where(
            OrganizationMemberModel.user_id == user.id,
            OrganizationMemberModel.organization_id == process.owner_org_id
        )
        member_result = await db.execute(member_query)
        if not member_result.scalars().first():
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN, 
                detail="You must be a member of the organization to upload files"
            )
    
    for f in files_in:
        existing_query = select(FileModel).where(
            FileModel.version_id == version_id,
            FileModel.path == f.path,
            FileModel.name == f.name
        )
        existing_result = await db.execute(existing_query)
        existing_file = existing_result.scalars().first()
        if existing_file:
            await db.delete(existing_file)

        db_file = FileModel(
            version_id=version_id,
            last_modified_version_id=version_id,
            path=f.path,
            name=f.name,
            content=f.content
        )
        db.add(db_file)
        
    await db.commit()
    return {"message": f"Successfully uploaded {len(files_in)} files"}


async def get_history(db: AsyncSession, process_id: UUID) -> list[VersionModel]:
    """
    Returns the version history for a process, ordered by creation time.
    """
    from sqlalchemy.orm import joinedload, selectinload
    result = await db.execute(
        select(VersionModel)
        .where(VersionModel.process_id == process_id)
        .options(joinedload(VersionModel.author), selectinload(VersionModel.files))
        .order_by(VersionModel.created_at.desc())
    )
    return result.scalars().all()
