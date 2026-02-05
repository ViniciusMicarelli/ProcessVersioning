import uuid
from enum import Enum
from sqlalchemy import String, UUID, ForeignKey, Enum as SQLEnum, Boolean
from sqlalchemy.orm import Mapped, mapped_column, relationship
from ...config.database.postgres.base import Base


class Visibility(str, Enum):
    PUBLIC = "PUBLIC"
    PRIVATE = "PRIVATE"


class ProcessModel(Base):
    __tablename__ = "processes"

    id: Mapped[uuid.UUID] = mapped_column(UUID, primary_key=True, default=uuid.uuid4)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    slug: Mapped[str] = mapped_column(String(50), index=True, nullable=False)
    description: Mapped[str] = mapped_column(String(255), nullable=True)
    visibility: Mapped[Visibility] = mapped_column(SQLEnum(Visibility), default=Visibility.PUBLIC)

    owner_user_id: Mapped[uuid.UUID | None] = mapped_column(ForeignKey("users.id"), nullable=True)
    owner_org_id: Mapped[uuid.UUID | None] = mapped_column(ForeignKey("organizations.id"), nullable=True)

    owner_user: Mapped["UserModel"] = relationship(back_populates="owned_processes")
    owner_org: Mapped["OrganizationModel"] = relationship(back_populates="processes")
    branches: Mapped[list["BranchModel"]] = relationship(back_populates="process")
    versions: Mapped[list["VersionModel"]] = relationship(back_populates="process")

    def __repr__(self) -> str:
        return f"<Process {self.slug}>"
