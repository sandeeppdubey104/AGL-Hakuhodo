# AGL Hakuhodo vehicle assessment

## Overview

This repository completes both assessment tracks:

- `client`: a React 19, Apollo Client, TypeScript, and Material UI car browser. It reads the existing `GetCars` mock, uses responsive image sources, searches by model, filters by multiple years, sorts immutably, and adds cars with local-first state.
- `server`: an Express, Apollo Server, TypeScript, and MongoDB service that fetches NHTSA XML, validates and parses it, transforms it into a unified model, upserts it, and exposes it through one GraphQL endpoint.

The datasets intentionally remain separate: the frontend mock models display cars, while NHTSA provides manufacturers and vehicle categories rather than inventory.

## Architecture

```text
client/src: components → pages; graphql → hooks; tests; types
server/src: presentation/infrastructure → application → domain
```

The client separates presentational MUI components, GraphQL operations, Apollo/state hooks, reusable filter logic, page composition, tests, and types. The server separates domain entities and ports, the ingestion use case, NHTSA/Mongo/logging adapters, configuration, and GraphQL presentation. The ingestion service knows interfaces rather than Mongoose or HTTP details.

## Tech stack

Frontend: React 19, Vite, TypeScript, Apollo Client, Material UI, MSW, Vitest, Testing Library.

Backend: Node.js 20+, Express, Apollo Server 5, GraphQL, TypeScript, Mongoose/MongoDB, fast-xml-parser, Zod, Pino, Vitest. Docker Compose provides MongoDB 8 and the API.

## Prerequisites

- Node.js 20 or newer and npm 10+
- MongoDB 7+ locally, or Docker with Compose

## Installation

```bash
cd client && npm install
cd ../server && npm install
```

## Environment variables

Copy `server/.env.example` to `server/.env`. Configuration is validated before any connection opens.

| Variable | Default | Purpose |
|---|---|---|
| `NODE_ENV` | `development` | `development`, `test`, or `production` |
| `PORT` | `4000` | HTTP port |
| `MONGODB_URI` | `mongodb://localhost:27017/vehicle_catalog` | persistent database |
| `NHTSA_MAKES_URL` | NHTSA all-makes XML URL | source endpoint |
| `NHTSA_TYPES_URL_TEMPLATE` | NHTSA make-types URL | must contain `{makeId}` |
| `HTTP_TIMEOUT_MS` | `10000` | per-request deadline |
| `HTTP_RETRIES` | `3` | retries after the first attempt |
| `INGESTION_CONCURRENCY` | `5` | simultaneous type requests |
| `LOG_LEVEL` | `info` | Pino level |
| `ENABLE_GRAPHQL_PLAYGROUND` | `true` | introspection feature flag |
| `INGESTION_API_KEY` | unset | optional mutation protection |

Frontend variables: `VITE_ENABLE_MOCKS=false` disables MSW; `VITE_GRAPHQL_URL` changes the car GraphQL URL.

## Running locally

Start MongoDB, then run `npm run dev` from both `server` and `client` in separate terminals. Run ingestion with `npm run ingest` in `server`, or call the mutation below. API health is `GET /health`; GraphQL is `POST /graphql`.

## Docker

Run `docker compose up --build` from the root. This starts a persistent MongoDB volume and the non-root, multi-stage API image on port 4000.

## Database and data model

MongoDB was selected because one manufacturer naturally owns a bounded array of vehicle types. One document satisfies the common read, while `makeId` is a stable unique upsert key.

```ts
VehicleMake {
  makeId: number                 // unique index
  name: string                   // index
  vehicleTypes: Array<{ typeId: number; name: string; isPrimary: boolean | null }>
  source: "NHTSA"
  ingestedAt: Date
}
```

Vehicle-type names are multikey indexed. Prefix filters are regex-escaped and can use indexes; query limits are capped at 100.

## Ingestion flow

1. Fetch all-makes XML with a hard timeout.
2. Validate XML before parsing and transform source fields into strict domain types.
3. Process makes through a worker pool capped by `INGESTION_CONCURRENCY`.
4. Retry transient requests using exponential backoff plus jitter.
5. Record per-make failures without cancelling unrelated work.
6. Bulk-upsert by unique `makeId`, so reruns update rather than duplicate.

`Promise.all` is used only for the small fixed worker pool—not once per make. Unbounded `Promise.all(makes.map(...))` can exhaust sockets, trigger rate limits, and amplify retries. Tune concurrency from latency, rate-limit headers, and source guidance. Batching writes reduces database round trips. Each manufacturer is one atomic document, so a cross-document transaction adds cost without improving this idempotent snapshot; staging plus a transaction/version swap would be appropriate if all-or-nothing snapshots become required.

Partial enrichment failures keep the make with an empty type list and appear in the report. A production scheduler could retry only failed IDs and preserve the previous successful type array.

## GraphQL endpoint and examples

The schema is documented via descriptions and development introspection. Queries are typed, filtered, and bounded.

```graphql
query BrowseMakes($filter: VehicleFilterInput!, $limit: Int!) {
  vehicleMakes(filter: $filter, limit: $limit) {
    total
    items { makeId name ingestedAt vehicleTypes { typeId name isPrimary } }
  }
}
```

Variables: `{ "filter": { "name": "aston", "vehicleType": "passenger" }, "limit": 20 }`.

```graphql
query OneMake { vehicleMake(makeId: 440) { name vehicleTypes { name } } }

mutation RefreshCatalog {
  ingestVehicles {
    totalMakes enrichedMakes persistedMakes durationMs
    failures { makeId makeName message }
  }
}
```

When `INGESTION_API_KEY` is set, pass it as `x-ingestion-api-key`.

## Testing

Run `npm test` in both `client` and `server`. Frontend tests cover GraphQL rendering through MSW, responsive breakpoints, case-insensitive searching, controlled creation, and immutable filters. Backend unit tests cover XML, transformations, malformed/edge data, concurrency, partial failures, and idempotency. Service tests mock external fetch and use an in-memory repository where database behavior is not the subject. The integration test keeps application, persistence-port behavior, schema, and resolvers real while replacing only NHTSA and Mongo processes; it proves ingestion → persistence → GraphQL. Mongoose should also be deployment-smoke-tested against disposable MongoDB rather than mocked, because mocks cannot validate indexes or drivers.

## Error handling
Production GraphQL responses hide unexpected details. `SIGINT`/`SIGTERM` handling stops HTTP and disconnects MongoDB with a 10-second guard.

## Logging

Pino emits JSON to stdout. Events include `application_startup`, `external_api_failure`, `transformation_failure`, `vehicle_enrichment_failure`, `ingestion_complete`, `graphql_error`, `unexpected_exception`, and `graceful_shutdown`. Logs carry IDs, attempts, duration, and counts; secrets and raw bodies are excluded.

## Configuration

Zod supplies defaults and rejects invalid ports, URLs/templates, retry counts, concurrency, modes, and log levels at startup. Environment variables cover source APIs, MongoDB, timeout/retry policy, logging, port, optional mutation authentication, and introspection.

## Architecture decisions

For this assignment, Express + Apollo + MongoDB is the recommendation and implemented choice. Express has the shortest implementation time, direct GraphQL integration, simple Docker setup, and explicit composition that is easy to explain. MongoDB fits the aggregate and makes ID-based upserts compact. Interface-driven services keep testing and maintenance clean.

NestJS provides stronger modules, dependency injection, and conventions—useful for a larger team—but adds decorators and framework ceremony to this small API. PostgreSQL would be preferable for shared relational vehicle types, analytical joins, or cross-aggregate transactions. Here, the embedded read shape and assessment time favor MongoDB; that is a contextual tradeoff, not a universal rule.

## Known limitations

- Offset pagination degrades at very deep pages.
- Ingestion runs in-request; a large production import belongs on a queue/worker.
- A failed type refresh currently replaces prior types with an empty list.
- No distributed lock prevents two replicas from ingesting simultaneously, though unique upserts prevent duplicates.
- The frontend car mock schema is independent of the NHTSA manufacturer schema.

## Future improvements

- Queue jobs, expose job status, and add a distributed lock.
- Honor `Retry-After`, add a circuit breaker, and checkpoint failures.
- Add cursor pagination and DataLoader if types become separate documents.
- Preserve successful data via staging/versioned snapshots.
- Add Testcontainers MongoDB smoke tests, OpenTelemetry, auth, and rate limiting.
- Generate TypeScript types and persisted operations from the GraphQL schema.
