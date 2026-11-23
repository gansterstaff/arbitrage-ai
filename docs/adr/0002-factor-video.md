# ADR 0002 — Factor de video en el precio
Estado: Aceptado
## Contexto
El negocio prioriza teléfonos buenos para grabar; el video mueve la demanda real.
## Decisión
- `VideoPolicy` puntúa resolución, fps, OIS y HDR (pesos en market.json).
- Un dato "por_verificar" no suma ni resta (conservador).
- `PricingPolicy` ajusta venta objetivo/techo según `peso_video`.
- T1–T15 se evalúan con `peso_video: 0` (casos previos al factor).
## Consecuencias
Precios coherentes con la calidad de grabación; datos inciertos visibles al usuario.
