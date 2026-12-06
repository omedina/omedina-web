# Oscar Medina (`omedina-web`)

Personal and professional website for Oscar Medina — showcasing work, perspective, and availability for recruiters, potential employers, and select consulting engagements.

## Design Labs (`/labs`)

We are exploring 10 distinct, human-first design directions under `apps/web/app/labs/` before locking in the final look and feel for the main site:

- `/labs` — Overview of all 10 explorations
- `/labs/01-warm-editorial` — Option 01: Warm Editorial (The Monograph) *(Live)*

## Development

Node 22+ and pnpm 10 (`corepack enable`).

```bash
pnpm install          # Install workspace dependencies
pnpm dev              # Start Next.js dev server (apps/web)
pnpm lint             # ESLint across all packages
pnpm typecheck        # Strict TypeScript across all packages
pnpm verify:arch      # Architectural guardrail check
pnpm test             # Vitest across all packages
pnpm build            # Production Next.js + Turborepo build
```

## Studio Operating Model

See [`AGENTS.md`](AGENTS.md) and [`docs/PRODUCT_TASTE.md`](docs/PRODUCT_TASTE.md) for product taste, multi-agent workflow rules, and the `main` → `production` release pipeline.
