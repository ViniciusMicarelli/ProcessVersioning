import uuid
from datetime import datetime
from sqlalchemy import String, UUID, ForeignKey, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from ...config.database.postgres.base import Base


class FileModel(Base):
    __tablename__ = "process_files"

    id: Mapped[uuid.UUID] = mapped_column(UUID, primary_key=True, default=uuid.uuid4)
    version_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("process_versions.id"), nullable=False)
    last_modified_version_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("process_versions.id"), nullable=False)
    path: Mapped[str] = mapped_column(String(512), nullable=False)  
    name: Mapped[str] = mapped_column(String(255), nullable=False)  
    content: Mapped[str] = mapped_column(Text, nullable=True)        

    version: Mapped["VersionModel"] = relationship(back_populates="files", foreign_keys=[version_id])
    last_modified_version: Mapped["VersionModel"] = relationship(foreign_keys=[last_modified_version_id])

    @property
    def commit_message(self) -> str:
        if "last_modified_version" in self.__dict__ and self.last_modified_version:
            return self.last_modified_version.message
        return ""

    @property
    def author_name(self) -> str:
        if "last_modified_version" in self.__dict__ and self.last_modified_version:
            if self.last_modified_version.author:
                return self.last_modified_version.author.name
        return "Unknown"

    @property
    def last_modified_at(self) -> datetime:
        if "last_modified_version" in self.__dict__ and self.last_modified_version:
            return self.last_modified_version.created_at
        return getattr(self, "created_at", datetime.utcnow())

    def __repr__(self) -> str:
        return f"<File {self.path}/{self.name} in version {self.version_id}>"
