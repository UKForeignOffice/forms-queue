# Copilot instructions for forms-queue

Read [AGENTS.md](../AGENTS.md) for the startup flow, local commands, and queue safety rules. Make targeted changes to the `@forms-queue/worker` workspace; do not add another service or CI pipeline to solve a worker-only task.

- Use the worker's existing TypeScript, ESLint, and Prettier configuration. Use the actual TypeScript type in config reads (for example `config.get<string>(...)`), and parse numeric environment values where the worker consumes them.
- Put focused Jest regressions in the nearest `__tests__` directory. Mock the PostgreSQL client or Axios as the neighbouring tests do; do not introduce a database or network dependency into unit tests.
- Preserve structured Pino fields such as `jobId` so failures can be correlated with queue rows. Avoid adding logs of raw job payloads, response bodies, or connection strings.
- Keep the runtime consistent across development, CI, and Docker. Use `.nvmrc` as the Node version source for new GitHub Actions setup.

## Maintenance matrix

| When changing | Check or update where affected |
| --- | --- |
| Queue name or registration | `worker/src/index.ts` → `worker/src/queues/submission/index.ts` → `worker/src/queues/submission/workers/index.ts`. Keep the name consistent in queue creation, polling, and `drainQueue` calls. Check the producer contract before changing the name. |
| Submission payload, webhook, or response handling | Update `worker/src/queues/submission/workers/types.ts`, `submit.ts` in the same directory, and `worker/src/queues/submission/__tests__/submitHandler.test.ts` as applicable. Keep `worker/src/README.md` and operator guidance in `TROUBLESHOOTING.md` aligned. |
| Configuration or retention | Check `worker/config/default.js`, `worker/config/custom-environment-variables.json`, and any environment overrides. Trace the setting into `worker/src/Consumer/getConsumer.ts` or the submission worker and update the README's environment table. |
| pg-boss schema or drain behavior | Check `worker/src/Consumer/migrate/drainQueue.ts`, `helpers.ts`, and the sibling `__tests__/` suites. Verify source and target schema versions, state filters, and transaction rollback. Check defaults, the lockfile, and troubleshooting examples for a pg-boss upgrade. |
| Node, Yarn, or dependency upgrades | Check `.nvmrc`, both `package.json` files, `yarn.lock`, `worker/Dockerfile`, `.circleci/config.yml`, and the GitHub release and Copilot setup workflows. Record dependency patching decisions in `docs/monthly-patching.md`. |
