from uuid import UUID
from typing import List
from fastapi import Depends, status, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from . import router
from ...config.database.postgres.engine import get_db
from ..schemas.entry import OrganizationCreate, OrganizationUpdate
from ..schemas.output import OrganizationOutput, OrganizationMemberOutput
from ..services import organization as org_service, check_user_permission
from ...auth.services.auth import get_current_user
from ...users.models.user import UserModel


@router.post("/", response_model=OrganizationOutput, status_code=status.HTTP_201_CREATED)
async def create_new_org(
    org_in: OrganizationCreate, 
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    """
    Creates a new organization.
    """
    return await org_service.create_organization(db, org_in, current_user)


@router.get("/my", response_model=List[OrganizationOutput])
async def list_my_orgs(
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    """
    List organizations where the current user is a member.
    """
    return await org_service.get_user_organizations(db, current_user.id)


@router.get("/search", response_model=List[OrganizationOutput])
async def search_orgs(
    q: str,
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    """
    Search for organizations.
    """
    return await org_service.search_organizations(db, q)


@router.get("/", response_model=List[OrganizationOutput])
async def list_orgs(
    skip: int = 0, 
    limit: int = 100, 
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    """
    List organizations.
    """
    return await org_service.get_organizations(db, skip, limit)


@router.get("/{org_id_or_slug}", response_model=OrganizationOutput)
async def get_org(
    org_id_or_slug: str, 
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    """
    Get an organization.
    """
    return await org_service.get_organization(db, org_id_or_slug, user_id=current_user.id)


@router.patch("/{org_id}", response_model=OrganizationOutput)
async def update_org(
    org_id: UUID, 
    org_in: OrganizationUpdate, 
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    """
    Update an organization.
    """
    has_perm = await check_user_permission(db, current_user.id, "org:edit", org_id=org_id)
    if not has_perm:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not enough permissions to update organization")
        
    return await org_service.update_organization(db, org_id, org_in)


@router.delete("/{org_id}", status_code=status.HTTP_200_OK)
async def delete_org(
    org_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    """
    Delete an organization.
    """
    has_perm = await check_user_permission(db, current_user.id, "org:delete", org_id=org_id)
    if not has_perm:
        from ..models.organization import OrganizationMemberModel, MemberRole
        from sqlalchemy import select
        member_stmt = select(OrganizationMemberModel.role).where(
            OrganizationMemberModel.user_id == current_user.id,
            OrganizationMemberModel.organization_id == org_id
        )
        member_result = await db.execute(member_stmt)
        role = member_result.scalars().first()
        if role != MemberRole.OWNER:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only organization owners can delete it")

    return await org_service.delete_organization(db, org_id)


@router.post("/grant", status_code=status.HTTP_200_OK)
async def grant_perm(
    user_id: UUID,
    org_id: UUID,
    codename: str,
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    """
    Grant a permission to a member. Only OWNERs can do this.
    """
    
    from ..models.organization import OrganizationMemberModel, MemberRole
    from sqlalchemy import select
    member_stmt = select(OrganizationMemberModel.role).where(
        OrganizationMemberModel.user_id == current_user.id,
        OrganizationMemberModel.organization_id == org_id
    )
    member_result = await db.execute(member_stmt)
    role = member_result.scalars().first()
    
    if role != MemberRole.OWNER:
        raise HTTPException(status_code=403, detail="Only owners can grant permissions")
    
    await org_service.grant_permission_to_member(db, user_id, org_id, codename)
    return {"message": f"Permission '{codename}' granted successfully"}


@router.get("/{org_id_or_slug}/members", response_model=List[OrganizationMemberOutput])
async def list_org_members(
    org_id_or_slug: str,
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    """
    List members of an organization.
    """
    return await org_service.get_organization_members(db, org_id_or_slug)


