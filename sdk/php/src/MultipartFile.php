<?php

declare(strict_types=1);

namespace SmartLombard\Sdk;

/** A local file part used by multipart API operations. */
final readonly class MultipartFile
{
    public function __construct(public string $path, public string $filename, public string $contentType)
    {
        if (!is_file($path) || !is_readable($path)) {
            throw new \InvalidArgumentException('Upload file must be a readable regular file.');
        }
        if ($filename === '' || preg_match('/[\r\n"\\\\]/', $filename)) {
            throw new \InvalidArgumentException('Invalid upload filename.');
        }
        if (!preg_match('~^[A-Za-z0-9!#$&^_.+-]+/[A-Za-z0-9!#$&^_.+-]+$~', $contentType)) {
            throw new \InvalidArgumentException('Invalid upload content type.');
        }
    }
}
