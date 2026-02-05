from fastapi import APIRouter, Depends, status, HTTPException, Body
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
from uuid import UUID

from . import router
from ...config.database.postgres.engine import get_db
from ...auth.services.auth import get_current_user
from ...users.models.user import UserModel
from ..services import services
from ..schemas import InviteCreate, InviteOutput, InviteAccept


@router.post("/accept", status_code=status.HTTP_200_OK)
async def accept_invite(
    payload: InviteAccept,
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    """
    Accepts an invitation.
    """
    return await services.accept_invite(db, payload.token, current_user)


@router.get("/my", response_model=List[InviteOutput])
async def list_my_invites(
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    """
    List captures all invites for the current logged in user.
    """
    return await services.get_user_invites(db, current_user.email)


@router.post("/{org_id_or_slug}", response_model=InviteOutput, status_code=status.HTTP_201_CREATED)
async def create_invite(
    org_id_or_slug: str,
    invite_in: InviteCreate,
    db: AsyncSession = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    """
    Creates a new invite.
    """
    from ...organizations.services import organization as org_service
    org = await org_service.get_organization(db, org_id_or_slug)
    
    invite = await services.create_invite(db, invite_in, org.id, current_user)
    return invite


