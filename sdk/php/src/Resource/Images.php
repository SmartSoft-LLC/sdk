<?php

declare(strict_types=1);

namespace SmartLombard\Sdk\Resource;

use SmartLombard\Sdk\ApiResponse;
use SmartLombard\Sdk\ApiServer;
use SmartLombard\Sdk\MultipartFile;

/**
 */
final class Images extends Resource
{
    /**
     * Метод позволяет загрузить одну картинку по ID
     * @param array{object_id?: int|numeric-string, type?: "pawn_good"|"client_avatar"|"client_file", file?: string, workplace_id?: int|numeric-string, ...} $query Query parameters.
     * @return ApiResponse<array{message?: string, ...}>
     */
    public function upload(array $query = []): ApiResponse
    {
        return $this->call(
            method: 'POST',
            path: '/image/upload',
            query: $query,
            body: null,
            server: ApiServer::Exchange,
            authenticated: true,
            multipart: false,
        );
    }

    /**
     * Upload one image as the API's multipart `file` form part.
     * @param array{object_id: positive-int|numeric-string, type: 'pawn_good'|'client_file'|'client_avatar', workplace_id?: positive-int|numeric-string, ...} $fields Query parameters.
     * @return ApiResponse<array{message?: string, ...}>
     */
    public function uploadFile(string $filePath, array $fields = []): ApiResponse
    {
        if (array_key_exists('file', $fields)) {
            throw new \InvalidArgumentException('The file must be sent as a multipart part, not a query field.');
        }
        if (!is_file($filePath) || !is_readable($filePath)) {
            throw new \InvalidArgumentException('Upload file must be a readable regular file.');
        }
        $type = $fields['type'] ?? null;
        if (!in_array($type, ['pawn_good', 'client_file', 'client_avatar'], true)) {
            throw new \InvalidArgumentException('type must be pawn_good, client_file, or client_avatar.');
        }
        $positiveId = static function (mixed $value): bool {
            return (is_int($value) && $value > 0)
                || (is_string($value) && preg_match('/^[0-9]+$/D', $value) && preg_match('/[1-9]/', $value));
        };
        if (!$positiveId($fields['object_id'] ?? null)) {
            throw new \InvalidArgumentException('object_id must be a positive integer or decimal string.');
        }
        if (($type !== 'pawn_good' || array_key_exists('workplace_id', $fields)) && !$positiveId($fields['workplace_id'] ?? null)) {
            throw new \InvalidArgumentException('workplace_id must be a positive integer or decimal string.');
        }
        $filename = basename($filePath);
        $contentType = (new \finfo(FILEINFO_MIME_TYPE))->file($filePath) ?: 'application/octet-stream';
        $file = new MultipartFile($filePath, $filename, $contentType);

        return $this->call('POST', '/image/upload', query: $fields, body: ['file' => $file], server: ApiServer::Exchange, authenticated: true, multipart: true);
    }

}
