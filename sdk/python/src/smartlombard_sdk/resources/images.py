from __future__ import annotations

from collections.abc import Iterator
from urllib.parse import quote
import os
from typing import BinaryIO, Literal

from smartlombard_sdk._base import Resource
from smartlombard_sdk.models import ApiResponse
from smartlombard_sdk.pagination import iterate_pages
from smartlombard_sdk.schema_types import ImagesUploadQuery, ImagesUploadResult, JsonObject
from smartlombard_sdk.servers import ApiServer


class Images(Resource):
    def upload(self, *, query: dict[str, object] | ImagesUploadQuery | None = None) -> ApiResponse[ImagesUploadResult]:
        """Метод позволяет загрузить одну картинку по ID"""
        path = f'/image/upload'
        return self._call('POST', path, query=query, body=None, server=ApiServer.EXCHANGE, authenticated=True)

    def upload_file(self, file: str | os.PathLike[str] | BinaryIO, *, type: Literal['pawn_good', 'client_file', 'client_avatar'], object_id: int, workplace_id: int | None = None, filename: str | None = None, content_type: str | None = None) -> ApiResponse[ImagesUploadResult]:
        """Upload file bytes with the API-required object metadata."""
        if type not in {'pawn_good', 'client_file', 'client_avatar'}:
            raise ValueError('Unsupported image type.')
        if isinstance(object_id, bool) or not isinstance(object_id, int) or object_id < 1:
            raise ValueError('object_id must be a positive integer.')
        if type in {'client_file', 'client_avatar'} and (isinstance(workplace_id, bool) or not isinstance(workplace_id, int) or workplace_id < 1):
            raise ValueError('workplace_id is required for client files and avatars.')
        query = {'type': type, 'object_id': object_id}
        if workplace_id is not None:
            if isinstance(workplace_id, bool) or not isinstance(workplace_id, int) or workplace_id < 1:
                raise ValueError('workplace_id must be a positive integer.')
            query['workplace_id'] = workplace_id
        return self._call('POST', '/image/upload', query=query, body=None, server=ApiServer.EXCHANGE, authenticated=True, files={'file': (file, filename, content_type)})
