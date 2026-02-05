import uuid
from datetime import datetime
from sqlalchemy import String, UUID, Boolean, DateTime
from sqlalchemy.orm import Mapped, mapped_column, relationship
from ...config.database.postgres.base import Base

class UserModel(Base):
    __tablename__ = "users"

    id: Mapped[uuid.UUID] = mapped_column(UUID, primary_key=True, default=uuid.uuid4)
    username: Mapped[str] = mapped_column(String(50), unique=True, index=True, nullable=False)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    full_name: Mapped[str] = mapped_column(String(100), nullable=True)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=True)
    active: Mapped[bool] = mapped_column(Boolean, default=True)
    verified: Mapped[bool] = mapped_column(Boolean, default=False)
    avatar_url: Mapped[str | None] = mapped_column(String(1048576), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    organizations: Mapped[list["OrganizationMemberModel"]] = relationship(back_populates="user")
    owned_processes: Mapped[list["ProcessModel"]] = relationship(back_populates="owner_user")

    def __repr__(self) -> str:
        return f"<User {self.username}>"
