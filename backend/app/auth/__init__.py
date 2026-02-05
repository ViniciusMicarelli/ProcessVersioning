import pkgutil
import importlib
import pathlib
import inspect

from types import ModuleType


routers = []


this_path = pathlib.Path(__file__).parent
for module_info in pkgutil.iter_modules([str(this_path)]):
    if not module_info.name.startswith('_'):
        module_import = importlib.import_module(f'{__name__}.{module_info.name}')
        if hasattr(module_import, 'router'):
            routers.append(getattr(module_import, 'router'))


__all__ = ['routers']
