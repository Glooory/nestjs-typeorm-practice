# Auth Role And CRUD Test Coverage Design

## Goal

Add a lean but real-world automated test baseline for authentication, authorization, and the main CRUD flows so the API has meaningful behavioral coverage at the HTTP level.

## Scope

- Add e2e coverage for auth flows.
- Add e2e coverage for role-based access checks.
- Add e2e coverage for the main CRUD flows in tasks, teams, and projects.
- Add reusable e2e test helpers for app bootstrap, authentication, and database cleanup.
- Use a dedicated test database with real migrations.

## Non-Goals

- Exhaustive endpoint-by-endpoint coverage for every route permutation.
- Full pagination and filtering matrix coverage.
- Load, stress, or performance testing.
- Replacing all unit tests with e2e tests.
- Refactoring production modules unless it is required to make testing practical.

## Approach

### Test Strategy

- Prefer e2e tests for auth, guards, validation pipes, interceptors, and response shaping because those behaviors are easy to miss with mocked controller tests.
- Keep pure unit tests for isolated helpers and framework-independent logic in `src/**/*.spec.ts`.
- Add new HTTP behavior tests under `test/**/*.e2e-spec.ts`.
- Use the real Nest application wiring through `AppModule` rather than constructing narrow test-only modules.

### Baseline Coverage

#### Auth

- `POST /api/v1/auth/signup`
  - creates a user successfully
  - rejects invalid payloads
- `POST /api/v1/auth/signin`
  - succeeds with valid credentials
  - returns `401` for nonexistent email
  - returns `401` for wrong password
- `GET /api/v1/users/me`
  - returns the authenticated user
  - rejects unauthenticated requests

#### Role Checks

- Cover at least one known admin-only route using the real JWT flow.
- Verify:
  - admin user receives success
  - normal user receives forbidden
  - unauthenticated request is rejected
- Preferred candidate routes:
  - `PATCH /api/v1/users/batch`
  - `POST /api/v1/projects`
  - `POST /api/v1/teams`

#### Tasks

- `POST /api/v1/tasks`
  - create task successfully
  - reject invalid payload
- `GET /api/v1/tasks`
  - list tasks for the authenticated user
- `GET /api/v1/tasks/:id`
  - return the owned task
  - return not found for missing or inaccessible task
- `PATCH /api/v1/tasks/:id`
  - update task successfully
  - reject empty update payload if applicable
- `DELETE /api/v1/tasks/:id`
  - delete task successfully

#### Teams

- `POST /api/v1/teams`
  - admin can create a team
  - normal user is forbidden
- `GET /api/v1/teams`
  - list teams
- `GET /api/v1/teams/:id`
  - return team by id
- `POST /api/v1/teams/:id/users`
  - add users to team
- `DELETE /api/v1/teams/:id/users`
  - remove users from team

#### Projects

- `POST /api/v1/projects`
  - admin can create a project
  - normal user is forbidden
- `GET /api/v1/projects`
  - list projects
- `PATCH /api/v1/projects/:id`
  - update project successfully
- `DELETE /api/v1/projects/:id`
  - delete project successfully
- `POST /api/v1/projects/:id/members`
  - add members
- `DELETE /api/v1/projects/:id/users`
  - remove members
- `POST /api/v1/projects/:id/teams`
  - add teams
- `DELETE /api/v1/projects/:id/teams`
  - remove teams

## Test Infrastructure

### App Bootstrap

- Create a reusable e2e bootstrap helper that:
  - creates the Nest application from `AppModule`
  - applies the same global configuration as production bootstrap
  - returns the app instance and useful repository/data-source handles if needed

### Authentication Helpers

- Add helper utilities to:
  - create users directly through repositories or factories
  - sign in through the real HTTP endpoint
  - build bearer auth headers for admin and normal users
- Avoid manually crafting JWTs in tests unless there is a specific reason.

### Database Strategy

- Use a dedicated test database configuration rather than the development database.
- Run real migrations before the e2e suite.
- Clean database state between suites or tests to keep results deterministic.
- Prefer truncation or ordered cleanup helpers over ad hoc deletion scattered across tests.

### File Layout

- `test/helpers/`
  - app bootstrap helper
  - auth helper
  - database cleanup helper
- `test/auth.e2e-spec.ts`
- `test/roles.e2e-spec.ts`
- `test/tasks.e2e-spec.ts`
- `test/teams.e2e-spec.ts`
- `test/projects.e2e-spec.ts`

## Trade-Offs

### Recommended: Lean E2E Baseline

- Focus on the highest-value routes and failure modes first.
- Pros:
  - strong confidence in real Nest wiring
  - manageable maintenance cost
  - good fit for the current project maturity
- Cons:
  - not every branch or filter combination is covered yet

### Alternative: Full Endpoint Matrix

- Test nearly every route and branch via HTTP.
- Pros:
  - broader confidence
- Cons:
  - slower to write
  - slower to run
  - more brittle and noisier for a learning project at this stage

### Alternative: Mostly Mocked Controller Tests

- Add narrow tests around controllers and services with mocked dependencies.
- Pros:
  - fast and isolated
- Cons:
  - weaker confidence for guards, interceptors, pipes, auth, and response envelopes

## Risks And Mitigations

- Shared database state can make e2e tests flaky.
  - Mitigation: centralize cleanup and isolate data per suite.
- Auth setup can become repetitive and unreadable.
  - Mitigation: create reusable login and header helpers.
- Role checks can appear covered while bypassing the real guard stack.
  - Mitigation: use the real sign-in flow and real JWT auth in e2e tests.
- E2E tests can become slow if setup is duplicated.
  - Mitigation: share bootstrap helpers and keep the baseline intentionally lean.

## Success Criteria

- The project has a lean but meaningful e2e baseline for auth, role checks, tasks, teams, and projects.
- The suite covers happy paths and the most important denial or failure paths.
- Tests run against a dedicated test database with real migrations.
- Test helpers reduce repeated setup logic.
- The suite is small enough to remain maintainable and easy to extend.

## Verification

- Run the targeted e2e suite and confirm it passes.
- Run `npm test -- --runInBand` to keep existing unit tests green.
- Run `npm run build` to confirm the application still compiles.
