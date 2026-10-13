# Factor Video + Panel de comparaciones

## Qué se agrega

1. **Datos de video por modelo** (en market.json): resolución máxima, fps máximos, estabilizador óptico (OIS), HDR y una nota de video de 0 a 10 que se calcula sola.
2. **Peso del video**: 27 % por defecto, ajustable entre 25 y 30 %. Mueve la venta objetivo, el techo de compra y la escalera de ofertas (de 10 en 10; el último escalón sigue marcado LÍMITE).
3. **Panel de comparaciones** (pantalla nueva "Comparar"): eliges 2 o 3 modelos con su precio publicado y ves, lado a lado, la nota de video, la venta objetivo ajustada, el techo, el margen y un ganador explicado en una línea. Ejemplo: "Magic 7 Lite 9/10 a S/ 450 supera a Infinix Hot 60 Pro+ a S/ 450 por video 4K + OIS".
4. **Ver cálculo**: línea nueva "Ajuste por video: +S/ X (peso 27 %)".
5. **WhatsApp**: un mensaje nuevo con un argumento de video cuando aplique (por ejemplo "graba en 4K con estabilizador").
6. Se mantiene todo lo actual: dos columnas, veredicto fijo en celular, teclado numérico, vibración y capital.
7. Menú simple arriba con **Evaluar | Comparar**.

## Datos de video (sin inventar)

| Modelo | Resolución | fps | OIS | HDR |
|---|---|---|---|---|
| Honor Magic 7 Lite | 4K | 30 | Sí | por verificar |
| Honor Magic 6 Lite | por verificar | por verificar | No | Sí |
| Infinix Hot 60 Pro+ (nuevo) | por verificar | por verificar | por verificar | por verificar |
| Todos los demás | por verificar | por verificar | por verificar | por verificar |

- Un dato "por verificar" no suma ni resta.
- Si un modelo no tiene ningún dato de video, su ajuste es S/ 0 y se muestra la etiqueta "video por verificar".
- Esos datos los puedes completar más adelante.

**Infinix Hot 60 Pro+ hoy no existe en tu lista.** Para poder compararlo hace falta agregarlo con precios. La única referencia que tengo es ~S/ 450 en Marketplace. Lo cargaría con estos valores provisionales, marcados como "asumido", para que tú los confirmes:

| Regular 2da | Caza ideal | Caza máximo | Venta objetivo | Liquidez |
|---|---|---|---|---|
| 450 | 320 | 360 | 430 | 48 h |

## Nota de video (0 a 10)

- **Resolución:** 4K = 5, 1080p = 3, 720p = 1
- **fps:** 60 o más = +1.5, 30 = +0.5
- **OIS:** sí = +2.5
- **HDR:** sí = +1
- **Tope:** 10

Ejemplo: Magic 7 Lite = 5 + 0.5 + 2.5 = **8.0** (sube a 9.0 si se confirma que tiene HDR).

## Cómo afecta los precios (conservador, redondeado a 10)

```text
ajuste       = redondear10( venta_objetivo × peso × (nota_video − 5) / 10 )
venta_ajust. = venta_objetivo + ajuste
techo        = min( caza_maximo + ajuste , venta_ajust. − margen mínimo 70 )
oferta       = igual que hoy, nunca por encima del techo
```

- Una nota de 5 es neutra. Por encima de 5 suma y por debajo resta.
- Magic 7 Lite (nota 8, peso 27 %): 550 × 0.27 × 0.3 = 44.5, que redondea a **+S/ 40**. Venta 590, techo min(525, 520) = **S/ 520**.
- El efecto máximo posible (nota 10) es cerca de 13 % de la venta. Con la nota 0, la rebaja es equivalente.
- Los topes duros siguen mandando: la tapa rajada del Magic 7 Lite mantiene su máximo de S/ 350.

## Impacto en T1–T15

Ningún resultado debería cambiar. Los modelos de esas pruebas quedan con video "por verificar" (ajuste S/ 0). El único con datos es el Magic 7 Lite en T7, y ahí manda el tope de S/ 350 por tapa rajada. Lo confirmo corriendo las pruebas. Si alguna cambia, me detengo y te aviso cuál y por qué.

## Pruebas nuevas

- **T16:** Magic 7 Lite a S/ 450 → COMPRAR YA, techo 520, línea "Ajuste por video +S/ 40".
- **T17:** Infinix Hot 60 Pro+ a S/ 450 → techo más bajo que el Magic 7 Lite.
- **T18:** Magic 7 Lite a S/ 500, peso 0 % → NEGOCIAR (techo 480). Con peso 30 % → COMPRAR YA (ajuste +S/ 50, techo 520).
- **T19:** comparador Magic 7 Lite vs Infinix, ambos a S/ 450 → gana Magic 7 Lite, explicado por video 4K + OIS.
- **T20:** un peso fuera de 25–30 % en Ajustes se corrige al rango; 0 % solo se permite en pruebas.

## Detalles técnicos

- **Datos:** campos nuevos `video` en `market_graph` (`max_res`, `max_fps`, `ois`, `hdr`, cada uno con el valor o `"por_verificar"`). En `config_global`: `peso_video: 0.27`, `peso_video_min/max: 0.25/0.30` y `video_score_neutro: 5`. Las tablas de puntos van en `config_global.video_puntos`, así no queda ningún número de negocio en el código.
- **Lógica nueva (solo en `src/core`):**
  - `domain/VideoSpec.ts`
  - `policies/VideoPolicy.ts`, con `score()` y `ajuste()`
  - `PricingPolicy.techo` integra el ajuste y agrega un castigo/bono con signo en el desglose
  - `NegotiationPolicy` agrega el mensaje de video
  - `usecases/CompareDealsUseCase.ts` con su puerto `ICompareUseCase`, que reutiliza `EvaluateDealUseCase` por candidato y ordena por margen ajustado
- **Pantallas:**
  - Ruta nueva `src/routes/comparar.tsx` con su `head()` propio
  - Menú en `__root.tsx` con dos enlaces (Evaluar | Comparar)
  - Línea extra en `VerdictHUD`
- **Pruebas:** T16–T20 en un archivo nuevo de vitest. T1–T15 quedan sin cambios.
