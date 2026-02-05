import uuid
from datetime import datetime
from sqlalchemy import String, UUID, ForeignKey, DateTime, JSON
from sqlalchemy.orm import Mapped, mapped_column, relationship
from ...config.database.postgres.base import Base


class VersionModel(Base):
    __tablename__ = "process_versions"

    id: Mapped[uuid.UUID] = mapped_column(UUID, primary_key=True, default=uuid.uuid4)
    process_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("processes.id"), nullable=False)
    author_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id"), nullable=False)
    
    parent_id: Mapped[uuid.UUID | None] = mapped_column(ForeignKey("process_versions.id"), nullable=True)
    message: Mapped[str] = mapped_column(String(255), nullable=False)
    data: Mapped[dict] = mapped_column(JSON, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    process: Mapped["ProcessModel"] = relationship(back_populates="versions")
    author: Mapped["UserModel"] = relationship()
    parent: Mapped["VersionModel | None"] = relationship(remote_side=[id])
    files: Mapped[list["FileModel"]] = relationship(
        back_populates="version", 
        cascade="all, delete-orphan",
        primaryjoin="VersionModel.id == FileModel.version_id",
        foreign_keys="[FileModel.version_id]"
    )


class BranchModel(Base):
    __tablename__ = "branches"

    id: Mapped[uuid.UUID] = mapped_column(UUID, primary_key=True, default=uuid.uuid4)
    process_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("processes.id"), nullable=False)
    name: Mapped[str] = mapped_column(String(50), nullable=False)
    
    current_version_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("process_versions.id"), nullable=False)

    process: Mapped["ProcessModel"] = relationship(back_populates="branches")
    current_version: Mapped["VersionModel"] = relationship()

    def __repr__(self) -> str:
        return f"<Branch {self.name} on {self.process_id}>"
