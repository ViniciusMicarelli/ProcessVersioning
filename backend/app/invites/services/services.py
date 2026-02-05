import secrets
from datetime import datetime, timedelta
from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi import HTTPException, status

from ..models import InviteModel, InviteRole
from ..schemas import InviteCreate
from ...users.models.user import UserModel
from ...organizations.models.organization import OrganizationMemberModel, OrganizationModel

INVITE_EXPIRATION_HOURS = 24 * 7

async def create_invite(db: AsyncSession, invite_in: InviteCreate, owner_org_id: UUID, creator_user: UserModel) -> InviteModel:
    """
    Create a new invite.
    """
    from ...organizations.models.organization import OrganizationMemberModel, MemberRole
    stmt = select(OrganizationMemberModel.role).where(
        OrganizationMemberModel.organization_id == owner_org_id,
        OrganizationMemberModel.user_id == creator_user.id
    )
    result = await db.execute(stmt)
    creator_role = result.scalars().first()
    
    if not creator_role:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You are not a member of this organization")
        
    if creator_role == MemberRole.MEMBER and invite_in.role == InviteRole.ADMIN:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Members cannot invite administrators")

    token = secrets.token_urlsafe(32)
    expires_at = datetime.utcnow() + timedelta(hours=INVITE_EXPIRATION_HOURS)
    
    invite = InviteModel(
        email=invite_in.email,
        role=invite_in.role,
        token=token,
        expires_at=expires_at,
        owner_org_id=owner_org_id,
        created_by_user_id=creator_user.id
    )
    
    db.add(invite)
    await db.commit()
    
    from sqlalchemy.orm import joinedload
    stmt = select(InviteModel).where(InviteModel.id == invite.id).options(joinedload(InviteModel.organization))
    result = await db.execute(stmt)
    invite = result.scalars().first()
    
    return invite

async def get_invite_by_token(db: AsyncSession, token: str) -> InviteModel:
    """
    Get an invite by token.
    """
    query = select(InviteModel).where(InviteModel.token == token)
    result = await db.execute(query)
    invite = result.scalars().first()
    
    if not invite:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Invite not found or invalid")
        
    if invite.expires_at < datetime.utcnow():
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invite expired")
        
    return invite

async def accept_invite(db: AsyncSession, token: str, user: UserModel):
    """
    Accepts an invitation and adds the user to the organization.
    """
    invite = await get_invite_by_token(db, token)
    
    query_member = select(OrganizationMemberModel).where(
        OrganizationMemberModel.organization_id == invite.owner_org_id,
        OrganizationMemberModel.user_id == user.id
    )
    result = await db.execute(query_member)
    if result.scalars().first():
         await db.delete(invite)
         await db.commit()
         return {"message": "User already in organization"}
    new_member = OrganizationMemberModel(
        organization_id=invite.owner_org_id,
        user_id=user.id,
        role=invite.role
    )
    
    db.add(new_member)
    await db.delete(invite)
    await db.commit()
    
    return {"message": "Invite accepted successfully", "organization_id": invite.owner_org_id}

async def get_user_invites(db: AsyncSession, email: str) -> list[InviteModel]:
    """
    Returns all pending invites for an email.
    """
    from sqlalchemy.orm import joinedload
    query = select(InviteModel).where(
        InviteModel.email == email,
        InviteModel.expires_at > datetime.utcnow()
    ).options(joinedload(InviteModel.organization))
    result = await db.execute(query)
    return result.scalars().all()
