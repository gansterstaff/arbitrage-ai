# ADR 0004 — Profundidad de mercado y radar de rivales
Estado: Aceptado

## Contexto
El techo calculado con datos del catálogo no refleja necesariamente los anuncios activos, los precios con rotación rápida ni los modelos rivales que ofrecen mejor video por un precio similar. Comprar con el techo teórico puede dejar capital detenido.

## Decisión
- Añadir a **Evaluar** una vista desplegable con precios observados para el mismo modelo, termómetro y rivales relevantes por video y precio.
- Usar el precio de rotación rápida como referencia de calle, con el piso como alternativa; el precio estancado se conserva como advertencia, no como precio de reventa.
- Limitar la reventa estimada cuando un rival con mejor video se ofrece al mismo precio o por debajo, y recalcular un techo real informativo.
- Mantener la evaluación original como veredicto principal; la vista de mercado no altera sus reglas ni su resultado.
- Guardar las observaciones en el almacenamiento local del dispositivo, sin requerir conexión.

## Consecuencias
El usuario puede contrastar el techo de catálogo con los precios que ve en Marketplace y editar el precio observado de cada rival. Las observaciones no se sincronizan entre dispositivos y dependen de la actualización manual del usuario.

## Arquitectura
`MarketPulsePolicy` permanece como lógica pura del dominio. `IStreetPriceRepository` define el puerto, `LocalStorageStreetPriceAdapter` conserva las observaciones y `MarketPulsePanel` las presenta dentro del cockpit de Evaluar.