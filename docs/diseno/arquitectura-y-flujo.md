# Diseño — Arquitectura y flujo
```text
UI (rutas) -> hooks/stores -> container.ts -> casos de uso (core)
                                   |-> LocalJsonMarketAdapter (market.json + override local versionado)
                                   |-> LocalStorage (capital, operaciones)
                                   |-> BrowserHaptic (vibración)
```
## Pipeline de evaluación (EvaluateDealUseCase)
9 reglas: reglas duras -> castigos de condición -> ajuste video -> venta objetivo -> techo -> margen -> veredicto -> escalera de ofertas (de 10 en 10) -> guion táctico.
## Pantallas
Evaluar, Comparar, Inventario, Historial, Ganancias, Precios, Ajustes. Offline-first, sin backend.
## Sincronización de catálogo
Si la versión base de market.json es más nueva que la guardada, se agregan modelos nuevos conservando precios editados por el usuario.
## Estética
Dark fintech táctico: fondo #09090b, montos en monospace, semáforo verde/amarillo/rojo.
