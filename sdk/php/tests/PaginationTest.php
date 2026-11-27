<?php

declare(strict_types=1);

namespace SmartLombard\Sdk\Tests;

use GuzzleHttp\Psr7\HttpFactory;
use GuzzleHttp\Psr7\Response;
use PHPUnit\Framework\TestCase;
use Psr\Http\Client\ClientInterface;
use Psr\Http\Message\RequestInterface;
use Psr\Http\Message\ResponseInterface;
use SmartLombard\Sdk\Client;
use SmartLombard\Sdk\ApiResponse;
use SmartLombard\Sdk\Exception\ApiException;
use SmartLombard\Sdk\Resource\PawnTickets;

final class PaginationTest extends TestCase
{
    public function testPageIteratorFollowsNextPageHeaderLazily(): void
    {
        $http = new PaginationRecordingHttpClient([
            $this->json(['result' => ['pawn_tickets' => [['id' => 10]]]], ['Pagination-NextPage' => '3']),
            $this->json(['result' => ['pawn_tickets' => [['id' => 11]]]]),
        ]);
        $client = $this->client($http);
        $pages = $client->pawnTickets()->iterateList(['page' => 2, 'limit' => 1]);

        self::assertCount(0, $http->requests, 'Creating the generator should not request a page.');
        self::assertSame(['pawn_tickets' => [['id' => 10]]], $pages->current()->result());
        self::assertCount(1, $http->requests, 'The first request should start when the generator is advanced.');
        $pages->next();
        self::assertCount(2, $http->requests);
        self::assertSame('https://online.smartlombard.ru/api/exchange/v1/pawn_tickets?page=3&limit=1', (string) $http->requests[1]->getUri());
        self::assertSame(['pawn_tickets' => [['id' => 11]]], $pages->current()->result());
        $pages->next();
        self::assertFalse($pages->valid());
        self::assertCount(2, $http->requests);
    }

    public function testEntityPagesFollowExchangeEnvelope(): void
    {
        $http = new PaginationRecordingHttpClient([
            $this->json(['status' => true, 'http_code' => 200, 'result' => ['entities' => [['id' => 10]]]], ['Pagination-NextPage' => '2']),
            $this->json(['status' => true, 'http_code' => 200, 'result' => ['entities' => [['id' => 11]]]]),
        ]);
        $pages = iterator_to_array($this->client($http)->entities()->iterateList(['limit' => 1]));
        self::assertSame([['entities' => [['id' => 10]]], ['entities' => [['id' => 11]]]], array_map(
            static fn (ApiResponse $page): mixed => $page->result(), $pages,
        ));
        self::assertSame('limit=1&page=2', $http->requests[1]->getUri()->getQuery());
    }

    public function testOperationDetailAndMetalsUseExchangeResultKeys(): void
    {
        $http = new PaginationRecordingHttpClient([
            $this->json(['status' => true, 'http_code' => 200, 'result' => ['operation' => ['id' => 42, 'sum' => '12.30']]]),
            $this->json(['status' => true, 'http_code' => 200, 'result' => ['metals' => [['id' => 7]]]]),
        ]);
        $client = $this->client($http);
        self::assertSame(['operation' => ['id' => 42, 'sum' => '12.30']], $client->operations()->get(42)->result());
        $pages = iterator_to_array($client->metals()->iterateList());
        self::assertSame(['metals' => [['id' => 7]]], $pages[0]->result());
        self::assertSame('/api/exchange/v1/operations/42', $http->requests[0]->getUri()->getPath());
        self::assertSame('/api/exchange/v1/metals', $http->requests[1]->getUri()->getPath());
    }

    public function testPaginationAcceptsLeadingZeroesAndRejectsOverflow(): void
    {
        $http = new PaginationRecordingHttpClient([
            $this->json(['result' => ['pawn_tickets' => [['id' => 10]]]], ['Pagination-NextPage' => '0002']),
            $this->json(['result' => ['pawn_tickets' => []]]),
        ]);
        self::assertCount(1, iterator_to_array($this->client($http)->pawnTickets()->iterateList(['page' => '0001', 'limit' => '001'])));
        self::assertSame('page=1&limit=1', $http->requests[0]->getUri()->getQuery());
        self::assertSame('page=2&limit=1', $http->requests[1]->getUri()->getQuery());

        $http = new PaginationRecordingHttpClient([$this->json(['result' => ['goods' => []]])]);
        self::assertSame([], iterator_to_array($this->client($http)->goods()->iterateList(['offset' => '000', 'limit' => '002'])));
        self::assertSame('offset=0&limit=2', $http->requests[0]->getUri()->getQuery());

        foreach ([(string) PHP_INT_MAX . '0', str_repeat('0', 100) . PHP_INT_MAX . '0'] as $overflow) {
            $http = new PaginationRecordingHttpClient([
                $this->json(['result' => ['pawn_tickets' => [['id' => 10]]]], ['Pagination-NextPage' => $overflow]),
            ]);
            try {
                iterator_to_array($this->client($http)->pawnTickets()->iterateList());
                self::fail('Expected an out-of-range page to be rejected.');
            } catch (\UnexpectedValueException $exception) {
                self::assertSame('Invalid Pagination-NextPage header.', $exception->getMessage());
            }
        }
    }

    public function testOffsetIteratorAdvancesByReturnedItemCountAndStopsOnEmptyPage(): void
    {
        $http = new PaginationRecordingHttpClient([
            $this->json(['result' => ['goods' => [['id' => 1], ['id' => 2]]]]),
            $this->json(['result' => ['goods' => []]]),
        ]);
        $client = $this->client($http);
        self::assertCount(1, iterator_to_array($client->goods()->iterateList(['offset' => 5, 'limit' => 2])));
        self::assertSame('https://goods.api.smartlombard.ru/api/exchange/v1/goods?offset=7&limit=2', (string) $http->requests[1]->getUri());
    }

    public function testEmptyResponsesEndPagination(): void
    {
        $emptyPageError = ['status' => false, 'http_code' => 412, 'error' => [[
            'field' => 'page',
            'message' => 'Значение поля превышает максимальное количество страниц: 0',
        ]]];
        foreach ([
            [new Response(204), 'pawnTickets'],
            [new Response(204), 'goods'],
            [$this->json(['status' => false, 'http_code' => 204, 'error' => ['message' => 'empty']]), 'pawnTickets'],
            [$this->json(['status' => false, 'http_code' => 204, 'error' => ['message' => 'empty']]), 'goods'],
            [$this->json(['status' => false, 'http_code' => '204']), 'pawnTickets'],
            [new Response(200, [], '{"status":false,"http_code":204.0}'), 'goods'],
            [new Response(412, [], json_encode($emptyPageError, JSON_THROW_ON_ERROR)), 'pawnTickets'],
            [new Response(412, [], json_encode(array_replace($emptyPageError, ['http_code' => '412']), JSON_THROW_ON_ERROR)), 'pawnTickets'],
            [new Response(412, [], str_replace('412', '412.0', json_encode($emptyPageError, JSON_THROW_ON_ERROR))), 'pawnTickets'],
        ] as [$response, $resource]) {
            $http = new PaginationRecordingHttpClient([$response]);
            self::assertSame([], iterator_to_array($this->client($http)->$resource()->iterateList()));
            self::assertCount(1, $http->requests);
        }
    }

    public function testPaginationPropagatesUnrelatedApiErrors(): void
    {
        $pageError = ['field' => 'page', 'message' => 'Значение поля превышает максимальное количество страниц: 0'];
        foreach ([
            [412, ['status' => false, 'http_code' => 412, 'error' => [$pageError, ['field' => 'limit']]], 'pawnTickets'],
            [412, ['status' => false, 'http_code' => 412, 'error' => [['field' => 'page', 'message' => 'other']]], 'pawnTickets'],
            [412, ['status' => false, 'http_code' => 412, 'error' => [$pageError]], 'goods'],
            [503, ['status' => false, 'http_code' => 204], 'goods'],
            [201, ['status' => false, 'http_code' => 204], 'pawnTickets'],
            [200, ['status' => false, 'http_code' => 204.9], 'pawnTickets'],
            [200, ['status' => false, 'http_code' => '204.0'], 'pawnTickets'],
            [412, ['status' => false, 'http_code' => 412.9, 'error' => [$pageError]], 'pawnTickets'],
            [412, ['status' => false, 'http_code' => 412, 'error' => (object) ['0' => $pageError]], 'pawnTickets'],
        ] as [$status, $payload, $resource]) {
            $http = new PaginationRecordingHttpClient([new Response($status, [], json_encode($payload, JSON_THROW_ON_ERROR))]);
            try {
                iterator_to_array($this->client($http)->$resource()->iterateList());
                self::fail('Expected the API error to propagate.');
            } catch (ApiException $exception) {
                self::assertSame($status, $exception->response->httpResponse->getStatusCode());
            }
        }
    }

    public function testPageIteratorRejectsNonAdvancingHeader(): void
    {
        $http = new PaginationRecordingHttpClient([
            $this->json(['result' => ['pawn_tickets' => [['id' => 1]]]], ['Pagination-NextPage' => '1']),
        ]);
        $pages = $this->client($http)->pawnTickets()->iterateList();
        try {
            iterator_to_array($pages);
            self::fail('Expected a pagination error.');
        } catch (\UnexpectedValueException $exception) {
            self::assertSame('Pagination-NextPage did not advance.', $exception->getMessage());
        }
    }

    public function testPageIteratorRejectsMalformedHeaderAndMissingCollection(): void
    {
        $headerHttp = new PaginationRecordingHttpClient([
            $this->json(['result' => ['pawn_tickets' => [['id' => 1]]]], ['Pagination-NextPage' => '2x']),
        ]);
        try {
            iterator_to_array($this->client($headerHttp)->pawnTickets()->iterateList());
            self::fail('Expected malformed header to be rejected.');
        } catch (\UnexpectedValueException $exception) {
            self::assertSame('Invalid Pagination-NextPage header.', $exception->getMessage());
        }

        $shapeHttp = new PaginationRecordingHttpClient([
            $this->json(['result' => ['unrelated' => [['id' => 1]]]]),
        ]);
        try {
            iterator_to_array($this->client($shapeHttp)->pawnTickets()->iterateList());
            self::fail('Expected missing collection to be rejected.');
        } catch (\UnexpectedValueException $exception) {
            self::assertSame('Paginated response is missing its documented collection.', $exception->getMessage());
        }
    }

    public function testOffsetIteratorRejectsRepeatedPage(): void
    {
        $payload = ['result' => ['goods' => [['id' => 1], ['id' => 2]]]];
        $http = new PaginationRecordingHttpClient([$this->json($payload), $this->json($payload)]);
        try {
            iterator_to_array($this->client($http)->goods()->iterateList(['limit' => 2]));
            self::fail('Expected a repeated offset page to be rejected.');
        } catch (\UnexpectedValueException $exception) {
            self::assertSame('Offset pagination repeated a page.', $exception->getMessage());
        }
        self::assertSame('https://goods.api.smartlombard.ru/api/exchange/v1/goods?limit=2&offset=2', (string) $http->requests[1]->getUri());
    }

    public function testPaginationLimitsRequestsForBothModes(): void
    {
        foreach (['page', 'offset'] as $mode) {
            $requests = 0;
            $transport = static function (string $method, string $path, array $query) use (&$requests, $mode): ApiResponse {
                ++$requests;
                if ($mode === 'page') {
                    return new ApiResponse(
                        ['result' => ['pawn_tickets' => [['id' => $requests]]]],
                        new Response(200, ['Pagination-NextPage' => (string) ($query['page'] + 1)]),
                    );
                }
                return new ApiResponse(['result' => ['goods' => [['id' => $requests]]]], new Response(200));
            };
            $resource = $mode === 'page' ? new PawnTickets($transport) : new \SmartLombard\Sdk\Resource\Goods($transport);
            $pages = 0;
            try {
                foreach ($resource->iterateList(['limit' => 1]) as $page) {
                    ++$pages;
                }
                self::fail('Expected the pagination safety limit to be enforced.');
            } catch (\UnexpectedValueException $exception) {
                self::assertSame('Pagination exceeded the 10,000-page safety limit.', $exception->getMessage());
            }
            self::assertSame(10_000, $requests, $mode);
            self::assertSame(10_000, $pages, $mode);
        }
    }

    public function testPaginationCanFinishOnTheLastAllowedRequest(): void
    {
        $requests = 0;
        $resource = new PawnTickets(static function (string $method, string $path, array $query) use (&$requests): ApiResponse {
            ++$requests;
            $headers = $requests < 10_000 ? ['Pagination-NextPage' => (string) ($query['page'] + 1)] : [];
            return new ApiResponse(['result' => ['pawn_tickets' => [['id' => $requests]]]], new Response(200, $headers));
        });
        $pages = 0;
        foreach ($resource->iterateList() as $page) {
            ++$pages;
        }
        self::assertSame(10_000, $requests);
        self::assertSame(10_000, $pages);
    }

    public function testOffsetIteratorDetectsRepeatedObjectsWithDifferentFieldOrder(): void
    {
        $first = '{"result":{"goods":[{"id":9007199254740993,"nested":{"a":1,"b":{"x":2,"y":3}},"items":[1,2]}]}}';
        $reordered = '{"result":{"goods":[{"items":[1,2],"nested":{"b":{"y":3,"x":2},"a":1},"id":9007199254740993}]}}';
        $http = new PaginationRecordingHttpClient([new Response(200, [], $first), new Response(200, [], $reordered)]);
        try {
            iterator_to_array($this->client($http)->goods()->iterateList(['limit' => 1]));
            self::fail('Expected reordered fields to identify a repeated page.');
        } catch (\UnexpectedValueException $exception) {
            self::assertSame('Offset pagination repeated a page.', $exception->getMessage());
        }
    }

    public function testOffsetIteratorKeepsArrayOrderAndLargeIntegersDistinct(): void
    {
        $first = '{"result":{"goods":[{"id":9007199254740993,"items":[1,2]}]}}';
        $reordered = '{"result":{"goods":[{"id":9007199254740993,"items":[2,1]}]}}';
        $otherId = '{"result":{"goods":[{"id":9007199254740994,"items":[2,1]}]}}';
        $http = new PaginationRecordingHttpClient([
            new Response(200, [], $first), new Response(200, [], $reordered), new Response(200, [], $otherId), new Response(204),
        ]);
        self::assertCount(3, iterator_to_array($this->client($http)->goods()->iterateList(['limit' => 1])));
    }

    public function testOffsetIteratorCanonicalizesManuallyConstructedResponses(): void
    {
        $values = [
            ['id' => 1, 'nested' => ['b' => 2, 'a' => 1]],
            ['nested' => ['a' => 1, 'b' => 2], 'id' => 1],
        ];
        $resource = new \SmartLombard\Sdk\Resource\Goods(static function () use (&$values): ApiResponse {
            return new ApiResponse(['result' => ['goods' => [array_shift($values)]]], new Response(200));
        });
        $this->expectExceptionMessage('Offset pagination repeated a page.');
        iterator_to_array($resource->iterateList(['limit' => 1]));
    }


    public function testEveryGeneratedIteratorUsesItsDocumentedCollectionAndPath(): void
    {
        $cases = [
            ['accounts', 'iterateList', [], ['accounts'], '/accounts'],
            ['categories', 'iterateList', [], ['categories'], '/categories'],
            ['elementaryOperations', 'iterateList', [], ['operations'], '/elementary_operations'],
            ['entities', 'iterateList', [], ['entities'], '/entities'],
            ['legalPersons', 'iterateList', [], ['clients_legal_persons'], '/clients/legal_persons'],
            ['legalPersons', 'iterateContracts', [123], ['contracts'], '/clients/legal_persons/123/contracts'],
            ['metals', 'iterateList', [], ['metals'], '/metals'],
            ['naturalPersons', 'iterateList', [], ['clients_natural_persons'], '/clients/natural_persons'],
            ['naturalPersons', 'iterateContracts', [123], ['contracts'], '/clients/natural_persons/123/contracts'],
            ['operations', 'iterateList', [], ['operations'], '/operations'],
            ['pawnGoods', 'iterateList', [], ['pawn_goods'], '/pawn_goods'],
            ['tariffs', 'iterateList', [], ['tariffs'], '/tariffs'],
            ['workplaces', 'iterateList', [], ['workplaces'], '/workplaces'],
        ];
        foreach ($cases as [$resource, $iterator, $args, $path, $expectedPath]) {
            $collection = [['id' => 1]];
            foreach (array_reverse($path) as $key) {
                $collection = [$key => $collection];
            }
            $http = new PaginationRecordingHttpClient([$this->json(['result' => $collection])]);
            $client = $this->client($http);
            $pages = iterator_to_array($client->$resource()->$iterator(...$args));
            self::assertCount(1, $pages, $resource . '::' . $iterator);
            self::assertSame($collection, $pages[0]->result());
            self::assertSame('/api/exchange/v1' . $expectedPath, $http->requests[0]->getUri()->getPath());
        }
    }

    public function testInvalidCollectionAndPaginationInputs(): void
    {
        foreach ([
            [['result' => ['pawn_tickets' => ['not-a-list' => []]]], [], 'Paginated response collection must be a list.'],
            [['result' => ['pawn_tickets' => ['not-an-object']]], [], 'Paginated response contains a non-object record.'],
            [['result' => ['pawn_tickets' => [[]]]], [], 'Paginated response contains a non-object record.'],
        ] as [$payload, $query, $message]) {
            $http = new PaginationRecordingHttpClient([$this->json($payload)]);
            try {
                iterator_to_array($this->client($http)->pawnTickets()->iterateList($query));
                self::fail('Expected malformed collection to be rejected.');
            } catch (\UnexpectedValueException $exception) {
                self::assertSame($message, $exception->getMessage());
            }
        }
        $http = new PaginationRecordingHttpClient([$this->json(['result' => ['pawn_tickets' => []]])]);
        self::assertSame([], iterator_to_array($this->client($http)->pawnTickets()->iterateList(['page' => '2', 'limit' => '1'])));
        try {
            iterator_to_array($this->client($http)->pawnTickets()->iterateList(['limit' => 0]));
            self::fail('Expected invalid limit to be rejected.');
        } catch (\InvalidArgumentException $exception) {
            self::assertStringContainsString('Pagination parameter limit', $exception->getMessage());
        }
    }

    public function testOffsetPaginationShortPageAndOverflow(): void
    {
        $payload = ['result' => ['goods' => [['id' => 1]]]];
        $http = new PaginationRecordingHttpClient([$this->json($payload)]);
        self::assertCount(1, iterator_to_array($this->client($http)->goods()->iterateList(['limit' => 2])));
        $http = new PaginationRecordingHttpClient([$this->json($payload)]);
        try {
            iterator_to_array($this->client($http)->goods()->iterateList(['offset' => PHP_INT_MAX, 'limit' => 1]));
            self::fail('Expected offset overflow to be rejected.');
        } catch (\OverflowException $exception) {
            self::assertSame('Pagination offset exceeds the integer range.', $exception->getMessage());
        }
    }

    public function testIteratorRejectsJsonObjectsWhereAListIsRequired(): void
    {
        foreach (['{}', '{"0":{"id":1}}', 'null', '"wrong"'] as $collection) {
            $body = '{"result":{"pawn_tickets":' . $collection . '}}';
            $http = new PaginationRecordingHttpClient([new Response(200, [], $body)]);
            try {
                iterator_to_array($this->client($http)->pawnTickets()->iterateList());
                self::fail('Expected a non-array JSON collection to be rejected.');
            } catch (\UnexpectedValueException $exception) {
                self::assertSame('Paginated response collection must be a list.', $exception->getMessage());
            }
        }
    }

    public function testIteratorAcceptsManuallyConstructedResponsesWithoutDecodedJson(): void
    {
        $response = new ApiResponse(
            ['result' => ['pawn_tickets' => [['id' => 1]]]],
            new Response(200),
        );
        $resource = new PawnTickets(static fn (): ApiResponse => $response);
        self::assertSame([$response], iterator_to_array($resource->iterateList()));
    }

    private function client(PaginationRecordingHttpClient $http): Client
    {
        $factory = new HttpFactory();

        return new Client($http, $factory, $factory, 'test-access-token');
    }

    private function json(array $payload, array $headers = []): Response
    {
        return new Response(200, ['Content-Type' => 'application/json'] + $headers, json_encode($payload, JSON_THROW_ON_ERROR));
    }
}

/** Isolated PSR-18 fake for these focused tests. */
final class PaginationRecordingHttpClient implements ClientInterface
{
    /** @var list<RequestInterface> */
    public array $requests = [];

    /** @param list<ResponseInterface> $responses */
    public function __construct(private array $responses = [])
    {
    }

    public function sendRequest(RequestInterface $request): ResponseInterface
    {
        $this->requests[] = $request;
        return array_shift($this->responses) ?? new Response(200, [], '{"status":true,"http_code":200}');
    }
}
