# Plan: Comparador táctico, claro y centrado en video

## Objetivo

Mejorar la comparación del Honor Magic 7 Lite y el Samsung Galaxy S22 base para que se entienda qué equipo graba mejor y cuál ofrece la compra más rentable, sin ocultar datos inciertos ni cambiar las reglas de compra.

## Lo observado

- El comparador ya permite elegir modelos y precios por separado; muestra veredicto, nota y ajuste de video, venta objetivo, techo, oferta inicial y un margen.
- La pantalla no presenta las especificaciones de video una por una ni identifica claramente cuáles están confirmadas y cuáles faltan. La explicación del ganador es breve y mezcla rentabilidad y video.
- El margen mostrado no distingue con claridad el resultado al precio publicado frente al resultado si se consigue la oferta inicial; esto puede hacer difícil juzgar el anuncio real.
- En los datos actuales, Magic 7 Lite tiene 4K, 30 fps y OIS; HDR está por verificar. El S22 base tiene 4K, 60 fps, OIS y HDR confirmados. Sus precios de mercado están marcados como provisionales.

## Cambios propuestos

1. **Dos conclusiones independientes:** destacar “Mejor para video” y “Mejor oportunidad de compra”. Si un modelo gana en video pero el otro deja mejor margen, mostrar ambas conclusiones en vez de forzar un único ganador.
2. **Comparación de video explicable:** mostrar lado a lado resolución, fps, OIS, HDR y nota /10; explicar qué datos aportan a la nota. Cada dato tendrá estado visible: confirmado o por verificar. Un dato desconocido no suma ni resta.
3. **Comparación económica legible:** mostrar para cada teléfono precio publicado, veredicto y motivo, oferta inicial, techo de compra, venta objetivo ajustada y margen estimado en dos escenarios: comprar al precio publicado y comprar a la oferta inicial. Etiquetar el margen como estimado, antes de otros gastos.
4. **Escenarios sin confusión:** conservar precios individuales para comparar anuncios reales y añadir una opción para igualar el precio publicado entre modelos. Esto permitirá distinguir si gana el teléfono o simplemente el anuncio más barato.
5. **Datos de mercado transparentes:** advertir cuando el rango de precios del modelo sea provisional; no presentarlo como precio comprobado. Mantener editables el precio del anuncio y el estado/condición.
6. **Veredicto fiel a la metodología:** las reglas duras siguen prevaleciendo; una buena nota de video nunca convierte en recomendable una operación marcada como ABORTAR. Explicar de forma breve qué factor decidió cada resultado.
7. **Selector y lectura rápida:** conservar búsqueda y filtro por marca, mostrando desde la lista el nombre completo, nota de video y aviso de datos incompletos; ordenar la comparación visualmente para que las diferencias principales se vean sin abrir detalles adicionales.

## Caso de validación

Probar Honor Magic 7 Lite frente a Samsung Galaxy S22 base con precios de anuncio editables. La pantalla debe mostrar claramente la ventaja de video confirmada del S22, el HDR pendiente del Honor, el carácter provisional de los precios del S22 y cuál opción conviene económicamente según los precios ingresados. No fijar precios de anuncio inventados.

## Pruebas y revisión

- Añadir pruebas para márgenes al precio publicado y a la oferta inicial, resultados de video con datos incompletos y separación entre mejor video y mejor compra.
- Confirmar que las reglas duras y los casos existentes T1–T20 siguen pasando.
- Revisar el comparador en escritorio y móvil, incluyendo búsqueda, cambio de modelos, edición de precios y escenario de precio igualado.

## Detalles técnicos

- Reutilizar la ruta y el selector actuales; mantener la arquitectura hexagonal existente.
- Mantener las reglas y los datos de negocio en `src/data/market.json`. Cualquier cálculo nuevo de comparación pertenece a `src/core/`; la presentación y los controles pertenecen a `src/adapters/primary/web/`.
- No agregar todavía análisis de anuncios con fotos; este plan se limita al panel de comparaciones.
