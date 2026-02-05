from datetime import datetime, timedelta
import uuid
from sqlalchemy import Column, String, DateTime, ForeignKey, Enum
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from ...config.database.postgres.base import Base
import enum

class InviteRole(str, enum.Enum):
    MEMBER = "MEMBER"
    ADMIN = "ADMIN"

class InviteModel(Base):
    __tablename__ = "invites"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email = Column(String, nullable=False)
    role = Column(String, default=InviteRole.MEMBER)
    token = Column(String, unique=True, nullable=False)
    expires_at = Column(DateTime, nullable=False)
    
    owner_org_id = Column(UUID(as_uuid=True), ForeignKey("organizations.id"), nullable=False)
    created_by_user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    
    organization = relationship("OrganizationModel")
    creator = relationship("UserModel")

    created_at = Column(DateTime, default=datetime.utcnow)
