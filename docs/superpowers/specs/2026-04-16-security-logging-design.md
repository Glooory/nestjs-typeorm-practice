# Security Middleware And Structured Logging Design

## Goal

Upgrade the NestJS API to use production-style security middleware and structured request logging without changing the existing API contract.

## Scope

- Add `helmet` as global security middleware.
- Add structured logging with `nestjs-pino` and `pino-http`.
- Keep Swagger usable in development.
- Harden request validation for unexpected input.
- Remove or replace the custom latency logging interceptor.
- Add tests for the new observable behavior where practical.

## Non-Goals

- Rate limiting.
- CORS policy changes beyond preserving current behavior.
- Full observability stack such as metrics, tracing, or log shipping.
- Authentication redesign.

## Approach

### Security Middleware

- Register `helmet` globally in `main.ts`.
- Disable `x-powered-by`.
- Use a development-friendly Content Security Policy so Swagger UI continues to work locally.
- Use stricter defaults in production.
- Keep `ValidationPipe` with `transform: true` and `whitelist: true`.
- Add `forbidNonWhitelisted: true` so unexpected fields are rejected instead of silently stripped.

### Structured Logging

- Register `LoggerModule` from `nestjs-pino` in `AppModule`.
- Use `pino-http` request logging so each request produces structured logs with:
  - request id
  - method
  - url
  - status code
  - response time
- Use pretty logs in development and JSON logs in staging/production.
- Redact sensitive request data, including:
  - `req.headers.authorization`
  - `req.headers.cookie`
  - `req.body.password`
  - `req.body.accessToken`
  - `req.body.refreshToken`
- Reuse the same logger for Nest internal logs by wiring `app.useLogger(app.get(Logger))` or the equivalent `nestjs-pino` integration.

### Error Logging

- Keep the existing response envelope.
- Ensure unexpected server errors are logged with stack traces through the structured logger.
- Avoid logging secrets in error objects or request payloads.

## Code Changes

- `package.json`
  - Add `helmet`, `nestjs-pino`, `pino`, and `pino-pretty`.
- `src/app.module.ts`
  - Register the logger module globally with environment-aware configuration.
- `src/main.ts`
  - Apply `helmet`.
  - Disable `x-powered-by`.
  - Tighten the global validation pipe.
  - Use the structured logger for Nest logs.
- `src/common/interceptors/latency-logging.interceptor.ts`
  - Remove from the global interceptor chain or delete if no longer needed.
- `src/common/filters/global-exception.filter.ts`
  - Log unexpected exceptions through the structured logger.
- `src/config.schema.ts`
  - Add any logging-related env values only if needed. Avoid config sprawl unless a setting is actually used.
- New logging helper file(s) if needed
  - Centralize pino options instead of hardcoding them in `AppModule`.

## Testing

- Add or update tests to cover validation rejection for non-whitelisted fields.
- Add unit tests for logging config helpers if extracted.
- Run:
  - `npm test -- --runInBand`
  - `npm run build`

## Risks And Mitigations

- Swagger UI can break if CSP is too strict.
  - Mitigation: allow a development-specific CSP policy.
- Structured logging can expose sensitive data if redaction is incomplete.
  - Mitigation: redact common auth and credential fields by default.
- Replacing the custom interceptor can change log format.
  - Mitigation: rely on `pino-http` as the single source of request logs.

## Success Criteria

- Responses keep the current JSON envelope.
- Unknown request fields are rejected with `400`.
- Requests and errors are logged in structured form.
- Sensitive fields are redacted from logs.
- Swagger remains usable in development.
- Tests and build pass.
