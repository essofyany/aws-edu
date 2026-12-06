# AWS Field Guide

Interactive lessons on AWS, one service at a time. Short chapters, plain words, and something to click in every one.

| Service | Route | Status |
| --- | --- | --- |
| IAM | `/iam` | ready |
| VPC (networking) | `/vpc` | ready |
| EC2 | `/ec2` | ready |
| S3 | `/s3` | ready |
| Containers (ECR, ECS, Fargate) | `/containers` | ready |
| Traffic (Route 53, ACM, load balancers) | `/traffic` | ready |
| Secrets (Secrets Manager, Parameter Store, KMS) | `/secrets` | ready |
| Observability (CloudWatch, CloudTrail) | `/observability` | ready |
| DocumentDB (for MongoDB users) | `/documentdb` | ready |
| Messaging (SQS, SNS, EventBridge) | `/messaging` | ready |
| Deploy pipeline (GitHub Actions, OIDC, ECR, ECS) | `/pipeline` | ready |
| Lambda | `/lambda` | ready |
| CloudFront | `/cloudfront` | ready |
| Capstone: Front door of the court (all services together) | `/capstone` | ready |

## Stack

Next.js (App Router) · TypeScript (strict) · Tailwind CSS v4 · Zustand · Vitest · Playwright · Biome · Docker · GitHub Actions

## Run it

```bash
pnpm install
pnpm dev            # http://localhost:3000
```

| Command | What it does |
| --- | --- |
| `pnpm lint` | Biome lint + format check |
| `pnpm format` | Biome autofix |
| `pnpm typecheck` | `tsc --noEmit` |
| `pnpm test` | Vitest unit tests |
| `pnpm test:e2e` | Playwright (first run: `pnpm exec playwright install chromium`) |
| `pnpm build` | Production build (`output: "standalone"`) |
| `pnpm preview:build <slug>` | One lesson as a single HTML file in `dist/preview/` |

## CI

A ready GitHub Actions workflow (lint, type-check, unit tests, build, then Playwright) is kept in
`docs/ci-workflow.yml`. To turn it on:

```bash
mkdir -p .github/workflows
git mv docs/ci-workflow.yml .github/workflows/ci.yml
git commit -m "Enable CI" && git push
```

## Docker

```bash
docker compose up --build   # http://localhost:3000
```

## Structure

```
src/
  app/                 routes: / (service index), /<service>
  components/          shared UI and exercise shells (Chapter, Bench, Stamp, CheckList,
                       Walkthrough, BlockPicker, PartsExplorer, Checkup, Quiz, ...)
  content/services.ts  the service index
  features/<service>/
    lib/               pure logic, unit-tested (written test-first)
    data/              the sample world used by the lesson
    store/             Zustand state shared between exercises
    components/        one client component per exercise
e2e/                   Playwright specs
```

## Adding a service

1. Add it to `src/content/services.ts`.
2. Write the logic test-first in `src/features/<slug>/lib`.
3. Build the exercises in `src/features/<slug>/components`.
4. Compose the page in `src/app/<slug>/page.tsx`.
