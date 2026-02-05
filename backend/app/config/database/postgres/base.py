from urllib.parse import quote_plus

from sqlalchemy.orm import DeclarativeBase
import os
from dotenv import load_dotenv

load_dotenv()

DATABASE_ASYNC_URL = (
    f"postgresql+asyncpg://{os.getenv('DB_USER')}:"
    f"{quote_plus(os.getenv('DB_PASS'))}@{os.getenv('DB_HOST')}:"
    f"{os.getenv('DB_PORT')}/{os.getenv('DB_DATABASE')}"
)

DATABASE_SYNC_URL = (
    f"postgresql+psycopg://{os.getenv('DB_USER')}:"
    f"{quote_plus(os.getenv('DB_PASS'))}@{os.getenv('DB_HOST')}:"
    f"{os.getenv('DB_PORT')}/{os.getenv('DB_DATABASE')}"
)

class Base(DeclarativeBase):
    pass