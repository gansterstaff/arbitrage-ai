# Architecture rules

- Hexagonal: business logic lives only in `src/core/` (domain, ports, usecases) as pure TypeScript with no React/UI imports — so the engine can move to a Worker unchanged.
- Adapters live in `src/adapters/` (primary = React web UI, secondary = market JSON, localStorage, haptics); they depend on core ports, never the reverse.
- `src/config/container.ts` is the only composition root wiring ports to adapters — swapping a data source touches one file.
- No business numbers (margins, penalties, thresholds, prices) in code; they come from `src/data/market.json` via `IMarketRepository` — so prices recalibrate without code changes.
- The engine runs client-side (offline-first); no backend is required to evaluate a deal.
- Engine changes must keep `src/core/usecases/EvaluateDealUseCase.test.ts` (plan cases T1–T15) green.
- Decisions are recorded as ADRs in `docs/adr/` and user-visible changes in `CHANGELOG.md` — keeps chat lean.
