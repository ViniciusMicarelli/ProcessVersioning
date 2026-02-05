from typing import Annotated
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession

from .base import DATABASE_ASYNC_URL


engine = create_async_engine(DATABASE_ASYNC_URL)


async def get_db():
    async with AsyncSession(engine, expire_on_commit=False) as session:
        yield session


Session = Annotated[AsyncSession, get_db]