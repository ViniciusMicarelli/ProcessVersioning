from fastapi import APIRouter, Depends, Request, status
from starlette.responses import RedirectResponse
from sqlalchemy.ext.asyncio import AsyncSession

from . import router
from ...config.database.postgres.engine import get_db
from ...core.oauth import oauth
from ..services import handle_auth
from ..schemas import GoogleAuthInfo, UserLogin, Token


@router.post("/login", response_model=Token, status_code=status.HTTP_200_OK)
async def login(auth_data: UserLogin, db: AsyncSession = Depends(get_db)):
    """
    Authenticate user with email and password.
    """
    access_token = await handle_auth(db, auth_data)
    return {"access_token": access_token, "token_type": "bearer"}


@router.get("/login/google")
async def login_google(request: Request):
    """
    Redirect the user to Google login page.
    """
    redirect_uri = request.url_for('auth_callback')
    return await oauth.google.authorize_redirect(request, redirect_uri)


@router.get("/callback", name="auth_callback")
async def auth_callback(request: Request, db: AsyncSession = Depends(get_db)):
    """
    Handle Google OAuth callback.
    """
    token = await oauth.google.authorize_access_token(request)
    user_info = token.get('userinfo')
    if user_info:
        google_user = GoogleAuthInfo(**user_info)
        access_token = await handle_auth(db, google_user)
        return {"access_token": access_token, "token_type": "bearer"}
    
    return {"error": "Failed to login with Google"}
