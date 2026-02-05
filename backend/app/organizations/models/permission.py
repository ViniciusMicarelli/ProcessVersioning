import uuid
from sqlalchemy import String, UUID, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
from ...config.database.postgres.base import Base


class PermissionModel(Base):
    __tablename__ = "permissions"

    id: Mapped[uuid.UUID] = mapped_column(UUID, primary_key=True, default=uuid.uuid4)
    codename: Mapped[str] = mapped_column(String(100), unique=True, index=True, nullable=False)
    description: Mapped[str] = mapped_column(String(255), nullable=True)

    def __repr__(self) -> str:
        return f"<Permission {self.codename}>"


class MemberPermissionModel(Base):
    __tablename__ = "member_permissions"

    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id"), primary_key=True)
    organization_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("organizations.id"), primary_key=True)
    permission_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("permissions.id"), primary_key=True)

    user: Mapped["UserModel"] = relationship()
    organization: Mapped["OrganizationModel"] = relationship()
    permission: Mapped["PermissionModel"] = relationship()


class ProcessPermissionModel(Base):
    __tablename__ = "process_permissions"

    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id"), primary_key=True)
    process_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("processes.id"), primary_key=True)
    permission_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("permissions.id"), primary_key=True)

    user: Mapped["UserModel"] = relationship()
    process: Mapped["ProcessModel"] = relationship()
    permission: Mapped["PermissionModel"] = relationship()
