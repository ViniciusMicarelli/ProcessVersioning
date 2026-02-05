from uuid import UUID
from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi import HTTPException, status
from ..models.organization import OrganizationModel, OrganizationMemberModel, MemberRole
from ..models.permission import PermissionModel, MemberPermissionModel
from ..schemas.entry import OrganizationCreate, OrganizationUpdate
from ...users.models.user import UserModel


async def _get_member_permissions(db: AsyncSession, user_id: UUID, org_id: UUID, role: MemberRole) -> List[str]:
    """
    Calculate granular permissions (capabilities) based on role and explicit grants.
    """
    permissions = ["org:view"]
    
    if role == MemberRole.OWNER:
        permissions.extend(["org:edit", "org:delete", "org:manage_members", "org:admin"])
    elif role == MemberRole.ADMIN:
        permissions.extend(["org:edit", "org:manage_members", "org:admin"])
        
    stmt = (
        select(PermissionModel.codename)
        .join(MemberPermissionModel)
        .where(
            MemberPermissionModel.user_id == user_id,
            MemberPermissionModel.organization_id == org_id
        )
    )
    result = await db.execute(stmt)
    explicit_perms = result.scalars().all()
    
    for p in explicit_perms:
        if p not in permissions:
            permissions.append(p)
            
    return permissions


async def create_organization(db: AsyncSession, org_in: OrganizationCreate, user: UserModel) -> OrganizationModel:
    """
    Create a new organization and add the creator as OWNER.
    """
    db_org = OrganizationModel(
        name=org_in.name,
        slug=org_in.slug,
        description=org_in.description
    )
    db.add(db_org)
    await db.flush() 
    
    member = OrganizationMemberModel(
        user_id=user.id,
        organization_id=db_org.id,
        role=MemberRole.OWNER
    )
    db.add(member)
    
    await db.commit()
    await db.refresh(db_org)
    
    db_org.role = MemberRole.OWNER
    db_org.permissions = await _get_member_permissions(db, user.id, db_org.id, MemberRole.OWNER)
    
    return db_org


async def get_user_organizations(db: AsyncSession, user_id: UUID) -> List[OrganizationModel]:
    """
    List organizations where the user is a member.
    """
    stmt = (
        select(OrganizationModel, OrganizationMemberModel.role)
        .join(OrganizationMemberModel)
        .where(OrganizationMemberModel.user_id == user_id)
    )
    result = await db.execute(stmt)
    orgs_with_roles = result.all()
    
    final_orgs = []
    for org, role in orgs_with_roles:
        org.role = role
        org.permissions = await _get_member_permissions(db, user_id, org.id, role)
        final_orgs.append(org)
        
    return final_orgs


async def get_organizations(db: AsyncSession, skip: int = 0, limit: int = 100):
    """
    List all organizations (Admin view).
    """
    result = await db.execute(select(OrganizationModel).offset(skip).limit(limit))
    return result.scalars().all()


async def get_organization(db: AsyncSession, org_id_or_slug: UUID | str, user_id: Optional[UUID] = None) -> OrganizationModel:
    """
    Get organization by ID or slug, optionally including user context.
    """
    if isinstance(org_id_or_slug, UUID):
        stmt = select(OrganizationModel).where(OrganizationModel.id == org_id_or_slug)
    else:
        try:
            val = UUID(org_id_or_slug)
            stmt = select(OrganizationModel).where(OrganizationModel.id == val)
        except ValueError:
            stmt = select(OrganizationModel).where(OrganizationModel.slug == org_id_or_slug)
            
    result = await db.execute(stmt)
    org = result.scalars().first()
    if not org:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Organization not found")
        
    if user_id:
        member_stmt = select(OrganizationMemberModel.role).where(
            OrganizationMemberModel.user_id == user_id,
            OrganizationMemberModel.organization_id == org.id
        )
        member_result = await db.execute(member_stmt)
        role = member_result.scalars().first()
        if role:
            org.role = role
            org.permissions = await _get_member_permissions(db, user_id, org.id, role)
        else:
            org.role = None
            org.permissions = []
            
    return org


async def update_organization(db: AsyncSession, org_id: UUID, org_in: OrganizationUpdate) -> OrganizationModel:
    """
    Update organization.
    """
    org = await get_organization(db, org_id)
    update_data = org_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(org, field, value)
    await db.commit()
    await db.refresh(org)
    return org

async def delete_organization(db: AsyncSession, org_id: UUID):
    """
    Delete organization.
    """
    org = await get_organization(db, org_id)
    await db.delete(org)
    await db.commit()
    return {"message": "Organization deleted successfully"}


async def search_organizations(db: AsyncSession, query: str) -> List[OrganizationModel]:
    """
    Search for organizations by name or slug.
    """
    from sqlalchemy import or_
    stmt = select(OrganizationModel).where(
        or_(
            OrganizationModel.name.ilike(f"%{query}%"),
            OrganizationModel.slug.ilike(f"%{query}%")
        )
    )
    result = await db.execute(stmt)
    return result.scalars().all()


async def get_organization_members(db: AsyncSession, org_id_or_slug: UUID | str) -> List[OrganizationMemberModel]:
    """
    List all members of an organization.
    """
    org = await get_organization(db, org_id_or_slug)
    
    from sqlalchemy.orm import joinedload
    stmt = (
        select(OrganizationMemberModel)
        .where(OrganizationMemberModel.organization_id == org.id)
        .options(joinedload(OrganizationMemberModel.user))
    )
    result = await db.execute(stmt)
    return result.scalars().all()
