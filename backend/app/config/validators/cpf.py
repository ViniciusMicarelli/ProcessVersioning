from typing import Annotated
from pydantic import BeforeValidator

from .._helpers import validate_and_format_cpf

CPF = Annotated[str, BeforeValidator(validate_and_format_cpf)]
