import asyncio
from sqlalchemy import text
from app.config.database.postgres.engine import engine

async def migrate():
    async with engine.begin() as conn:
        print("Migrating avatar_url column size...")
        await conn.execute(text("ALTER TABLE users ALTER COLUMN avatar_url TYPE VARCHAR(1048576);"))
        print("Migration complete!")

if __name__ == "__main__":
    asyncio.run(migrate())
