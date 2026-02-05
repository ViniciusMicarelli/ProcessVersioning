from decouple import config

from .base import MongoConnection



class MongoDb(MongoConnection):
    def __init__(self):
        super().__init__(
            mongo_uri=config('MONGO_URI'),
            database_name=config('MONGO_DATABASE'),
            collection_name=config('MONGO_COLLECTION')
        )