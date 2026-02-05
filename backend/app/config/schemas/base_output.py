from pydantic import BaseModel
from datetime import datetime



class BaseOutputSchema(BaseModel):
    model_config = {
        "from_attributes": True
    }