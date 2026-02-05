from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi import HTTPException, status
from ..models.permission import PermissionModel, MemberPermissionModel, ProcessPermissionModel
from ..models.organization import OrganizationMemberModel, MemberRole

async def check_user_permission(
    db: AsyncSession, 
    user_id: UUID, 
    codename: str, 
    org_id: UUID = None, 
    process_id: UUID = None
) -> bool:
    """
    Check if a user has a specific permission at Organization or Process level.
    OWNERs and ADMINs of the organization generally have all permissions.
    """
    if org_id:
        member_result = await db.execute(
            select(OrganizationMemberModel).where(
                (OrganizationMemberModel.user_id == user_id) & 
                (OrganizationMemberModel.organization_id == org_id)
            )
        )
        member = member_result.scalars().first()
        if member and member.role in [MemberRole.OWNER, MemberRole.ADMIN]:
            return True

    if org_id:
        perm_result = await db.execute(
            select(MemberPermissionModel).join(PermissionModel).where(
                (MemberPermissionModel.user_id == user_id) &
                (MemberPermissionModel.organization_id == org_id) &
                (PermissionModel.codename == codename)
            )
        )
        if perm_result.scalars().first():
            return True

    if process_id:
        proc_perm_result = await db.execute(
            select(ProcessPermissionModel).join(PermissionModel).where(
                (ProcessPermissionModel.user_id == user_id) &
                (ProcessPermissionModel.process_id == process_id) &
                (PermissionModel.codename == codename)
            )
        )
        if proc_perm_result.scalars().first():
            return True

    return False

async def grant_permission_to_member(
    db: AsyncSession, 
    user_id: UUID, 
    org_id: UUID, 
    codename: str
):
    """
    Grant an organization-level permission to a member.
    """
    perm_result = await db.execute(select(PermissionModel).where(PermissionModel.codename == codename))
    permission = perm_result.scalars().first()
    if not permission:
        permission = PermissionModel(codename=codename)
        db.add(permission)
        await db.flush()
    
    grant = MemberPermissionModel(
        user_id=user_id,
        organization_id=org_id,
        permission_id=permission.id
    )
    db.add(grant)
    await db.commit()
    return True
