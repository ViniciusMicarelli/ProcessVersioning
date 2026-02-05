import uuid
from enum import Enum

from sqlalchemy import String, UUID, ForeignKey, Enum as SQLEnum
from sqlalchemy.orm import Mapped, mapped_column, relationship

from ...config.database.postgres.base import Base


class MemberRole(str, Enum):
    OWNER = "OWNER"
    ADMIN = "ADMIN"
    MEMBER = "MEMBER"


class OrganizationModel(Base):
    __tablename__ = "organizations"

    id: Mapped[uuid.UUID] = mapped_column(UUID, primary_key=True, default=uuid.uuid4)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    slug: Mapped[str] = mapped_column(String(50), unique=True, index=True, nullable=False)
    description: Mapped[str] = mapped_column(String(255), nullable=True)

    members: Mapped[list["OrganizationMemberModel"]] = relationship(back_populates="organization")
    processes: Mapped[list["ProcessModel"]] = relationship(back_populates="owner_org")

    def __repr__(self) -> str:
        return f"<Organization {self.slug}>"


class OrganizationMemberModel(Base):
    __tablename__ = "organization_members"

    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id"), primary_key=True)
    organization_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("organizations.id"), primary_key=True)
    role: Mapped[MemberRole] = mapped_column(SQLEnum(MemberRole), default=MemberRole.MEMBER, nullable=False)

    user: Mapped["UserModel"] = relationship(back_populates="organizations")
    organization: Mapped["OrganizationModel"] = relationship(back_populates="members")
