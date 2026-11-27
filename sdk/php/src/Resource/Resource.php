<?php

declare(strict_types=1);

namespace SmartLombard\Sdk\Resource;

use SmartLombard\Sdk\ApiResponse;
use SmartLombard\Sdk\ApiServer;
use SmartLombard\Sdk\Exception\ApiException;

abstract class Resource
{
    /** @param \Closure(string, string, array, ?array, ApiServer, bool, bool): ApiResponse $transport */
    final public function __construct(private readonly \Closure $transport)
    {
    }

    /**
     * @param array<string, mixed> $query
     * @param array<string, mixed>|null $body
     */
    final protected function call(
        string $method,
        string $path,
        array $query = [],
        ?array $body = null,
        ApiServer $server = ApiServer::Exchange,
        bool $authenticated = true,
        bool $multipart = false,
    ): ApiResponse {
        return ($this->transport)($method, $path, $query, $body, $server, $authenticated, $multipart);
    }

    /**
     * @param \Closure(array): ApiResponse $fetch
     * @param array<string, mixed> $query
     * @param list<string> $path
     * @return \Generator<int, ApiResponse>
     */
    final protected function paginate(\Closure $fetch, array $query, string $mode, array $path): \Generator
    {
        $next = $query;
        $next['limit'] = self::paginationInteger($next['limit'] ?? 20, 'limit', 1, 100);
        $position = $mode === 'page' ? 'page' : 'offset';
        $minimum = $mode === 'page' ? 1 : 0;
        $next[$position] = self::paginationInteger($next[$position] ?? $minimum, $position, $minimum, PHP_INT_MAX);
        $previousPageHash = null;
        $requests = 0;
        do {
            if (++$requests > 10_000) {
                throw new \UnexpectedValueException('Pagination exceeded the 10,000-page safety limit.');
            }
            try {
                $response = $fetch($next);
            } catch (ApiException $exception) {
                $httpStatus = $exception->response->httpResponse->getStatusCode();
                $data = $exception->response->data;
                $errors = $exception->response->decodedData?->error ?? null;
                $code = $data['http_code'] ?? null;
                // Пустой список может приходить как ошибка с кодом 204 или с проверкой страницы.
                if ($httpStatus === 200 && ($data['status'] ?? null) === false
                    && ($code === 204 || $code === 204.0 || $code === '204')) {
                    break;
                }
                if ($mode === 'page' && $httpStatus === 412 && ($data['status'] ?? null) === false
                    && ($code === 412 || $code === 412.0 || $code === '412')
                    && is_array($errors) && count($errors) === 1 && $errors[0] instanceof \stdClass
                    && ($errors[0]->field ?? null) === 'page'
                    && ($errors[0]->message ?? null) === 'Значение поля превышает максимальное количество страниц: 0') {
                    break;
                }
                throw $exception;
            }
            if ($response->httpResponse->getStatusCode() === 204) {
                break;
            }
            $value = $response->result();
            $original = $response->decodedData?->result ?? null;
            foreach ($path as $key) {
                if (!is_array($value) || !array_key_exists($key, $value)) {
                    throw new \UnexpectedValueException('Paginated response is missing its documented collection.');
                }
                $value = $value[$key];
                $original = $original instanceof \stdClass ? ($original->$key ?? null) : null;
            }
            if (!is_array($value) || !array_is_list($value)
                || ($response->decodedData !== null && !is_array($original))) {
                throw new \UnexpectedValueException('Paginated response collection must be a list.');
            }
            foreach ($value as $index => $record) {
                if (!is_array($record) || (is_array($original) && !($original[$index] instanceof \stdClass))) {
                    throw new \UnexpectedValueException('Paginated response contains a non-object record.');
                }
            }
            if ($value === []) {
                break;
            }
            if ($mode === 'offset') {
                $pageHash = hash('sha256', json_encode(
                    self::canonicalizePage($original ?? $value),
                    JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE | JSON_PRESERVE_ZERO_FRACTION,
                ));
                if ($pageHash === $previousPageHash) {
                    throw new \UnexpectedValueException('Offset pagination repeated a page.');
                }
                $previousPageHash = $pageHash;
            }
            yield $response;
            if ($mode === 'page') {
                $header = $response->httpResponse->getHeaderLine('Pagination-NextPage');
                if ($header === '') {
                    break;
                }
                $following = preg_match('/^[0-9]+$/D', $header) ? filter_var(ltrim($header, '0') ?: '0', FILTER_VALIDATE_INT) : false;
                if ($following === false || $following < 1) {
                    throw new \UnexpectedValueException('Invalid Pagination-NextPage header.');
                }
                if ($following <= $next['page']) {
                    throw new \UnexpectedValueException('Pagination-NextPage did not advance.');
                }
                $next['page'] = $following;
            } else {
                if (count($value) < $next['limit']) {
                    break;
                }
                if ($next['offset'] > PHP_INT_MAX - count($value)) {
                    throw new \OverflowException('Pagination offset exceeds the integer range.');
                }
                $next['offset'] += count($value);
            }
        } while (true);
    }

    private static function canonicalizePage(mixed $value): mixed
    {
        if ($value instanceof \stdClass) {
            $properties = get_object_vars($value);
            ksort($properties, SORT_STRING);
            foreach ($properties as $key => $item) {
                $properties[$key] = self::canonicalizePage($item);
            }
            return (object) $properties;
        }
        if (is_array($value)) {
            // Порядок элементов JSON-массива значим, порядок полей объекта нет.
            if (!array_is_list($value)) {
                ksort($value, SORT_STRING);
            }
            foreach ($value as $key => $item) {
                $value[$key] = self::canonicalizePage($item);
            }
        }
        return $value;
    }

    private static function paginationInteger(mixed $value, string $name, int $minimum, int $maximum): int
    {
        if (is_string($value) && preg_match('/^[0-9]+$/D', $value)) {
            $value = filter_var(ltrim($value, '0') ?: '0', FILTER_VALIDATE_INT);
        }
        if (!is_int($value) || $value < $minimum || $value > $maximum) {
            throw new \InvalidArgumentException(sprintf('Pagination parameter %s must be an integer from %d through %d.', $name, $minimum, $maximum));
        }
        return $value;
    }
}
