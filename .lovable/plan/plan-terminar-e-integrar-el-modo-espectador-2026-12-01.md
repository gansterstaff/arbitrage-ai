# Plan: terminar e integrar el Modo Espectador

## Objetivo

Conectar a **Evaluar** el panel ya creado de precios reales y rivales, validar que cargue correctamente y dejar pruebas y documentación. Se conserva el veredicto actual: el techo de calle se presenta como recomendación informativa, sin cambiar el motor de evaluación.

## Estado confirmado

- Ya existen el cálculo de mercado y rivales, el guardado local y `MarketPulsePanel`.
- El panel todavía no está conectado a `TriageCockpit`.
- El panel utiliza `warn`, mientras que el tema define `wait` para alertas amarillas.
- Las 24 pruebas actuales pasan y los registros recientes muestran el build correcto; falta comprobar la experiencia real en el navegador.
- No existe aún documentación del simulador ni pruebas propias de `MarketPulsePolicy`.

## Trabajo propuesto

1. **Integrar en Evaluar:** añadir una sección desplegable «Vista espectador · mercado real», disponible al elegir un modelo; pasarle el modelo, catálogo y precio publicado. Mostrar allí el techo real, precios observados y rivales, sin ocultar ni sustituir el veredicto existente.
2. **Completar la interfaz:** usar los tokens de alerta ya definidos (`wait`), evitar aserciones inseguras y asegurar que la sección funcione en móvil y escritorio.
3. **Probar las reglas de dominio:** cubrir catálogo sin observaciones, ajuste por precio de rotación/precio más bajo, y presión de un rival con mejor video en el mismo rango; conservar verdes los casos T1–T24.
4. **Documentar:** crear `docs/adr/0004-radar-rivales-y-profundidad-mercado.md` y `docs/diseno/simulador-espectador.md`; añadir la función a `CHANGELOG.md` y actualizar `roadmap.md` sin borrar el pendiente de análisis de anuncios con fotos.
5. **Verificar de extremo a extremo:** abrir Evaluar en navegador, elegir un modelo, anotar precios de calle, confirmar el nuevo techo y rivales, recargar y comprobar que los precios persistan; revisar móvil/escritorio y errores de consola.
6. **Guardar los cambios** con un commit descriptivo.

## Límites

- Sin backend: los datos de calle siguen guardados localmente en el teléfono.
- No se cambia el catálogo ni las reglas actuales del veredicto de compra.
- El análisis de anuncios con fotos queda como tarea posterior.