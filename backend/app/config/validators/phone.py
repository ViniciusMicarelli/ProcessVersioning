from typing import Annotated
from pydantic import BeforeValidator

from .._helpers.phone import phone_validator


PHONE = Annotated[str, BeforeValidator(phone_validator)]