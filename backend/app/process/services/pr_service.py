from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi import HTTPException, status
from ..models.pull_request import PullRequestModel, PRStatus
from ..schemas.git import FileDiff
from .git_service import get_version

async def create_pull_request(db: AsyncSession, process_id: UUID, author_id: UUID, source_id: UUID, target_id: UUID, title: str, description: str = None) -> PullRequestModel:
    """
    Creates a new pull request.
    """
    db_pr = PullRequestModel(
        process_id=process_id,
        author_id=author_id,
        source_branch_id=source_id,
        target_branch_id=target_id,
        title=title,
        description=description,
        status=PRStatus.OPEN
    )
    db.add(db_pr)
    await db.commit()
    await db.refresh(db_pr)
    return db_pr


async def get_branch_files(db: AsyncSession, branch_id: UUID) -> dict:
    """
    Gets all files for a branch.
    """
    from ..models.version import BranchModel
    from ..models.file import FileModel
    branch = await db.get(BranchModel, branch_id)
    if not branch or not branch.current_version_id:
        return {}
    
    files_query = select(FileModel).where(FileModel.version_id == branch.current_version_id)
    files_result = await db.execute(files_query)
    files = files_result.scalars().all()
    
    file_dict = {}
    for f in files:
        full_path = f"{f.path}{f.name}" if f.path else f.name
        file_dict[full_path] = {'content': f.content, 'name': f.name, 'path': f.path}
    
    return file_dict


def calculate_diff_logic(source_files: dict, target_files: dict) -> list[FileDiff]:
    """
    Calculates the difference between two sets of files.
    """
    diffs = []
    for path, content in source_files.items():
        if path not in target_files:
            diffs.append(FileDiff(path=path, type="added", content_after=content.get('content')))
        elif target_files[path].get('content') != content.get('content'):
            diffs.append(FileDiff(
                path=path, 
                type="modified", 
                content_before=target_files[path].get('content'),
                content_after=content.get('content')
            ))
    
    for path in target_files:
        if path not in source_files:
            diffs.append(FileDiff(path=path, type="deleted", content_before=target_files[path].get('content')))
            
    return diffs


async def get_pr_diff(db: AsyncSession, pr_id: UUID) -> list[FileDiff]:
    """
    Calculates the difference between the current version of the source branch and the target branch.
    """
    result = await db.execute(select(PullRequestModel).where(PullRequestModel.id == pr_id))
    pr = result.scalars().first()
    if not pr:
        raise HTTPException(status_code=404, detail="PR not found")

    source_files = await get_branch_files(db, pr.source_branch_id)
    target_files = await get_branch_files(db, pr.target_branch_id)
    
    return calculate_diff_logic(source_files, target_files)


async def get_preview_diff(db: AsyncSession, source_branch_id: UUID, target_branch_id: UUID) -> list[FileDiff]:
    """
    Calculates the difference between the current version of the source branch and the target branch.
    """
    source_files = await get_branch_files(db, source_branch_id)
    target_files = await get_branch_files(db, target_branch_id)
    return calculate_diff_logic(source_files, target_files)


async def get_pull_requests(db: AsyncSession, process_id: UUID) -> list[PullRequestModel]:
    """
    Gets all pull requests for a process.
    """
    result = await db.execute(select(PullRequestModel).where(PullRequestModel.process_id == process_id))
    return list(result.scalars().all())


async def merge_pull_request(db: AsyncSession, pr_id: UUID, user_id: UUID) -> PullRequestModel:
    """
    Merges a pull request.
    """
    result = await db.execute(select(PullRequestModel).where(PullRequestModel.id == pr_id))
    pr = result.scalars().first()
    if not pr:
        raise HTTPException(status_code=404, detail="PR not found")
    if pr.status != PRStatus.OPEN:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="PR is not open")

    from ..models.process import ProcessModel
    process_result = await db.execute(select(ProcessModel).where(ProcessModel.id == pr.process_id))
    process = process_result.scalars().first()
    
    if process and process.owner_org_id and process.owner_user_id != user_id:
        from ...organizations.models import OrganizationMemberModel
        member_query = select(OrganizationMemberModel).where(
            OrganizationMemberModel.user_id == user_id,
            OrganizationMemberModel.organization_id == process.owner_org_id
        )
        member_result = await db.execute(member_query)
        if not member_result.scalars().first():
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN, 
                detail="You must be a member of the organization to merge (commit) this PR"
            )

    from ..models.version import BranchModel, VersionModel
    from ..models.file import FileModel
    
    source_branch = await db.get(BranchModel, pr.source_branch_id)
    target_branch = await db.get(BranchModel, pr.target_branch_id)

    merge_version = VersionModel(
        process_id=pr.process_id,
        author_id=user_id,
        parent_id=target_branch.current_version_id,
        message=f"Merge commit PR #{str(pr.id)[:8]} from {source_branch.name}",
        data={}
    )
    db.add(merge_version)
    await db.flush()

    source_files_query = select(FileModel).where(FileModel.version_id == source_branch.current_version_id)
    source_files_result = await db.execute(source_files_query)
    source_files = source_files_result.scalars().all()
    
    for s_file in source_files:
        new_file = FileModel(
            version_id=merge_version.id,
            last_modified_version_id=s_file.last_modified_version_id,
            path=s_file.path,
            name=s_file.name,
            content=s_file.content
        )
        db.add(new_file)

    target_branch.current_version_id = merge_version.id
    
    pr.status = PRStatus.MERGED
    
    await db.commit()
    await db.refresh(pr)
    return pr
