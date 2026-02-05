import pkgutil
import importlib
import pathlib
from fastapi import APIRouter

router = APIRouter(
    prefix="/organization",
    tags=["Organization"],
)

this_path = pathlib.Path(__file__).parent
for module_info in pkgutil.iter_modules(path=[str(this_path)]):
    if not module_info.name.startswith('_'):
        importlib.import_module(f'{__name__}.{module_info.name}')

__all__ = ['router']
