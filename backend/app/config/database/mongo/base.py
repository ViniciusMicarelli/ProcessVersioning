from abc import ABC, abstractmethod
from typing import Optional
from collections import defaultdict

from bson import ObjectId
from pymongo import MongoClient, ReturnDocument


class MongoConnection:

    class Base:
        offset: int = 0
        limit: int = 20
        page: int = 0

    filters_allowed: list = [
        'eq',
        'gt',
        'gte',
        'lt',
        'lte',
        'in',
        'ne'
    ]

    updateds_allowed: list = [
        'set',
        'unset',
        'inc',
        'push',
        'pull'
    ]

    def __init__(self, mongo_uri, database_name: str, collection_name: str):
        self.client = MongoClient(mongo_uri)
        self.db = self.client[database_name]
        self.collection = self.db[collection_name]
        self.agg_pipe: list = []


    def _agg_match(self, field: str, value: any, object_id: bool = False):
        return self.agg_pipe.append(
            {
                "$match": {
                    field: ObjectId(value) if object_id else value
                }
            })

    def _agg(self, one: bool = False) -> list[dict] | dict:

        res = list(self.collection.aggregate(self.agg_pipe))

        if not res:
            return {} if one else []

        if one:
            return list(self.collection.aggregate(self.agg_pipe))[0]

        return list(self.collection.aggregate(self.agg_pipe))

    def find_object(self, id: str | list, projection: list = None, pipe: dict = None) -> dict:
        projections = {}

        if pipe:
            self._agg_match("_id", id, object_id=True)
            self.agg_pipe.append(pipe)
            return self._agg(one=True)

        try:
            if projection:
                projections = {p: True for p in projection}

            if isinstance(id, list):

                if projections:
                    return self.collection.find_one({"_id": {
                        "$in": [ObjectId(i) for i in id]
                    }}, projections)

                return self.collection.find_one({"_id": {
                    "$in": [ObjectId(i) for i in id]
                    }})

            if projections:
                return self.collection.find_one({"_id": ObjectId(id)}, projections)

            return self.collection.find_one({"_id": ObjectId(id)})

        except Exception:
            return {}

    def delete_object(self, id: str | list):
        if isinstance(id, list):
            return self.collection.delete_many({"_id": {
                "$in": [ObjectId(i) for i in id]
            }}).deleted_count
        return self.collection.delete_one({"_id": ObjectId(id)}).deleted_count

    def update_object(self, id: str, params: dict):
        updates = defaultdict(dict)

        for k, v in params.items():
            if k in self.updateds_allowed:
                for ik, iv in v.items():
                    updates[f"${k}"][ik] = iv

        updates = dict(updates)

        return self.collection.update_one({'_id': ObjectId(id)}, updates).modified_count

    def insert(self, data: dict | list[dict]) -> str | list[str]:
        if isinstance(data, list):
            if not all(isinstance(d, dict) for d in data):
                raise ValueError("Todos os itens da lista devem ser dicionários.")
            return [str(_id) for _id in self.collection.insert_many(data).inserted_ids]

        if not isinstance(data, dict):
            raise ValueError("O dado deve ser um dicionário ou uma lista de dicionários.")

        return str(self.collection.insert_one(data).inserted_id)

    def find(
        self,
        params: dict = None,
        projection: list = None,
        first: bool = False,
        limit: Optional[int] = Base.limit,
        offset: int = Base.offset,
        page: Optional[int] = Base.page,
        paginate: bool = True
    ) -> list[dict]:

        query = {}
        projections = {}

        if not params:
            params = {}

        for k, v in params.items():
            allowed_filters = {
                f"${ik}": iv for ik, iv in v.items()
                if ik in self.filters_allowed
            }
            if allowed_filters:
                query[k] = allowed_filters

        cursor = self.collection.find(query)

        if projection:
            projections = {p: True for p in projection}
            cursor = cursor.project(projections)

        if first:
            return [cursor.limit(1)[0]] if cursor.count() else []

        if paginate and limit is not None:
            if page:
                offset = page * limit
            cursor = cursor.skip(offset).limit(limit)

        return list(cursor)
        
    def docs_lenght(self) -> int:
        return self.collection.estimated_document_count()


class MongoCount(ABC):

    @property
    @abstractmethod
    def counter_key(self) -> str: ...

    @property
    def counter(self):
        return self.db["counters"]

    def get_next_id(self, prefix: str = "", length: int = 0) -> str:
        result = self.counter.find_one_and_update(
            {"_id": self.counter_key},
            {"$inc": {"seq": 1}},
            upsert=True,
            return_document=ReturnDocument.AFTER
        )

        if length and prefix:
            number = str(result["seq"]).zfill(length)
            return f"{prefix}{number}"

        if length and not prefix:
            number = str(result["seq"]).zfill(length)
            return number

        if not length and prefix:
            number = str(result["seq"])
            return f"{prefix}{number}"

        return str(result["seq"])