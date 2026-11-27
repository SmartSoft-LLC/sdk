<?php

declare(strict_types=1);

namespace SmartLombard\Sdk\Exception;

use Psr\Http\Message\ResponseInterface;

final class UnexpectedResponseException extends \RuntimeException
{
    public function __construct(public readonly ResponseInterface $response, ?\Throwable $previous = null)
    {
        parent::__construct('SmartLombard returned an unexpected response.', $response->getStatusCode(), $previous);
    }
}
