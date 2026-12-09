# Arbitrage AI

Construir la "Calculadora Táctica de Arbitraje" para smartphones de segunda mano en Marketplace (Perú, moneda S/) siguiendo rigurosamente las especificaciones de PLAN_MAESTRO_CONSOLIDADO.md y los datos de market.json adjuntos.

Requisitos clave:
1. Arquitectura Hexagonal estricta:
   - src/core/domain/ (entidades Deal, PhoneModel; value objects Money, Verdict; policies HardRulesPolicy, PricingPolicy, NegotiationPolicy en TypeScript puro sin dependencias de UI).
   - src/core/ports/ (inbound: IEvaluationUseCase, ICapitalUseCase; outbound: IMarketRepository, ICapitalStoragePort, IHapticFeedbackPort).
   - src/core/usecases/ (EvaluateDealUseCase con pipeline de 9 reglas, ManageCapitalUseCase).
   - src/adapters/ (primary: React Web para Desktop y Mobile; secondary: LocalJsonMarketAdapter que carga market.json, LocalStorageAdapter para capital, BrowserHapticAdapter con navigator.vibrate).
   - src/config/container.ts (inyección de dependencias / composition root).

2. Experiencia de Usuario y UI/UX dual:
   - Estética Dark Fintech / Cyberpunk táctico (fondo oscuro #09090b, bordes sutiles, fuentes monospace para montos S/ y márgenes, semáforo de alto contraste en verde #22c55e, amarillo #eab308, rojo #ef4444).
   - Vista Desktop: Cockpit de triage en 2 columnas (izquierda: selección de modelo con tags, precio publicado, switches de riesgo y color; derecha: HUD de veredicto gigante en vivo, escalera de ofertas de 10 en 10 con advertencia de límite oculto, guiones tácticos para WhatsApp con copia en 1 clic y checklist de inspección física).
   - Vista Mobile: Terminal ergonómica one-hand para calle con veredicto sticky, inputMode="decimal" y feedback táctil.

3. Datos:
   - Integrar market.json completo como fuente de datos del adaptador local.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/b6bbcba3-dc33-4695-9250-9b76d97407cb).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
