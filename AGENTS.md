# Working on forms-queue

`forms-queue` is a Yarn workspace with one TypeScript worker. It consumes `submission` jobs from PostgreSQL via pg-boss and POSTs the form payload to the job's webhook. The producer is outside this repository.

## Code map

| Area | Where to start |
| --- | --- |
| Startup and queue registration | `worker/src/index.ts` imports `worker/src/queues/submission/index.ts`, which starts the consumer and calls `setupSubmissionWorkers` in `worker/src/queues/submission/workers/index.ts`. |
| PostgreSQL and pg-boss | `worker/src/Consumer/getConsumer.ts` configures the connection and archive retention. pg-boss creates its tables at startup; `init.sql` creates the optional `notarial` database, not the queue tables. |
| Legacy queue drain | `worker/src/Consumer/migrate/` handles the optional pg-boss v9 drain and tests its version checks and transaction behavior. |
| Submission delivery | `worker/src/queues/submission/workers/submit.ts` sends the webhook and reports the result; `worker/src/queues/submission/workers/types.ts` defines the job payload. |
| Runtime configuration | `worker/config/default.js` and `worker/config/custom-environment-variables.json` define defaults and environment mappings. The default queue database is `queue` and the default schema is `pgboss_v10`; use the deployment's `QUEUE_SCHEMA` when it differs. |

## Local development and checks

From the repository root, use the Node version in [`.nvmrc`](.nvmrc) and the Yarn version pinned in [`package.json`](package.json). Enable Corepack if necessary (`corepack enable`).

```sh
yarn install --immutable
yarn worker lint
yarn worker build --noEmit
yarn worker test
```

Jest tests live in `worker/src/**/__tests__/` and do not require a live database or webhook. To run one suite, use `yarn worker test --runInBand submitHandler.test.ts` (substitute the applicable filename). To start the worker locally, run `docker compose up -d postgres` and then `yarn worker start:local`.

## Change conventions

- For a new queue, follow the existing startup chain: register its entry in `worker/src/index.ts`, reuse the consumer, create the queue if missing, then register its worker. Do not overwrite an existing queue's settings as a side effect of startup.
- Keep the queue name, job payload, webhook response, and retry behavior compatible with existing producers and queued jobs. Use synthetic data for tests and troubleshooting; do not include form answers, webhook URLs, or credentials in fixtures, issues, or PRs.
- Keep any v9-to-v10 drain changes separately tested. Do not use shared or production databases or send live webhooks just to validate a change.
- See the [Copilot maintenance matrix](.github/copilot-instructions.md#maintenance-matrix) for dependent files and checks.

## CI and documentation

CircleCI runs worker lint and tests and owns image publishing and test deployment. GitHub Actions runs CodeQL and semantic-release; the Copilot setup workflow prepares cloud-agent dependencies without running deployments.

See the [README](README.md) for setup, the [worker guide](worker/src/README.md) for the submission flow, and [monthly patching](docs/monthly-patching.md) for dependency history. [Troubleshooting](TROUBLESHOOTING.md) includes older schema examples and job-changing SQL: check the effective schema and start with read-only queries. [Release notes](CHANGELOG.md) come from semantic-release.
