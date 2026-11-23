# ADR 0001 — Arquitectura hexagonal pura
Estado: Aceptado
## Contexto
El motor de evaluación debe poder moverse a un Worker y recalibrarse sin tocar la UI.
## Decisión
- `src/core/` (dominio, puertos, casos de uso) en TypeScript puro, sin React.
- `src/adapters/` primarios (React web) y secundarios (market.json, localStorage, vibración).
- `src/config/container.ts` es la única raíz de composición.
- Ningún número de negocio en código: todo viene de `src/data/market.json`.
## Consecuencias
Motor testeable en aislamiento (T1–T20+); cambiar fuente de datos toca un archivo.
