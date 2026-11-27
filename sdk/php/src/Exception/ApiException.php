<?php

declare(strict_types=1);

namespace SmartLombard\Sdk\Exception;

use SmartLombard\Sdk\ApiResponse;

final class ApiException extends \RuntimeException
{
    public function __construct(public readonly ApiResponse $response)
    {
        $code = $response->data['http_code'] ?? null;
        if (!is_numeric($code) || (int) $code < 400) {
            $code = $response->httpResponse->getStatusCode();
        }
        parent::__construct('SmartLombard API request failed.', (int) $code);
    }
}
