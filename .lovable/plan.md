# Mejoras: datos de video, modelos ganadores nuevos y mejoras de uso

## Investigación (verificada en la web)
Fuentes: fabricantes (mi.com, Motorola), GSMArena, SamMobile y precios de Perú (Falabella, Hiraoka, MercadoLibre, vendedores de seminuevos).

Hallazgos clave:
- Video verificado: POCO M8 Pro 5G (4K30 + OIS), Honor Magic8 Lite (4K30 + OIS), Honor X8c (1080p30 + OIS), Honor 400 (4K + OIS), Honor 400 Lite (1080p30, sin OIS), Galaxy A56/A36 (4K30 + OIS + HDR 10-bit), Galaxy A26 5G (4K30), Galaxy A17 5G (1080p30 + OIS), Moto G85 (1080p30 + OIS), Edge 60 (4K30 + OIS), Infinix Hot 60 Pro+ (1440p30, sin OIS), Realme 14 Pro (4K30 + OIS).
- Samsung A54 seminuevo en Perú tiene ancla real: S/ 879–999 en vendedores locales.
- Aviso: los precios de seminuevo en Perú de los modelos 2025/2026 son poco verificables en línea; los precios nuevos baratos (A56 S/ 1,299; Note 14 Pro 5G S/ 1,075; X7 Pro S/ 1,399) pueden pisar el techo de reventa.
- iPhone: sigue prohibido en el sistema (riesgo iCloud), aunque es lo mejor documentado en seminuevos; no se agrega.

## 1. Completar datos de video de los modelos existentes
Actualizar `src/data/market.json` con las especificaciones verificadas:
- POCO_M8_PRO → 4K, 30fps, OIS. POCO_X6_PRO_X7_PRO → 4K, 60fps, OIS.
- HONOR_MAGIC8_LITE → 4K, 30fps, OIS. HONOR_MAGIC6_LITE ya tenía datos (quedan).
- SAMSUNG_A55_A56 → 4K, 30fps, OIS, HDR. SAMSUNG_A27_A36 → 4K, 30fps, OIS, HDR. SAMSUNG_A26 → 4K, 30fps (OIS por verificar).
- INFINIX_HOT_60_PRO_PLUS → 1440p (2.5K), 30fps, sin OIS, nota sin OIS.
- XIAOMI_13T_14T, Redmi Note 15 Base/Pro, Note 12, 13C/14C/15C, Magic5 Lite → quedan "por_verificar" (no hay fuente fiable de esa generación); el campo ya lo indica en la app.

## 2. Agregar modelos nuevos ganadores (market.json, sin tocar código)
Cada uno con nota "precio provisional: confirmar en calle" y activo:

| Modelo | Regular 2da | Caza ideal | Caza máx | Venta obj. | Liquidez | Video |
|---|---|---|---|---|---|---|
| HONOR_400 | 950 | 700 | 760 | 900 | 36 h | 4K + OIS |
| HONOR_X8C | 550 | 380 | 420 | 520 | 36 h | 1080p + OIS |
| HONOR_400_LITE | 550 | 350 | 400 | 500 | 48 h | 1080p, sin OIS |
| SAMSUNG_A54 | 750 | 620 | 680 | 800 | 24 h | 4K30 + OIS + HDR |
| MOTOROLA_G85 | 600 | 420 | 470 | 580 | 48 h | 1080p + OIS |
| MOTOROLA_EDGE_60 | 900 | 680 | 730 | 850 | 36 h | 4K + OIS |
| SAMSUNG_A17 | 450 | 280 | 330 | 420 | 48 h | 1080p + OIS |
| REDMI_NOTE_14_PRO_5G | 700 | 500 | 560 | 680 | 36 h | 4K + OIS |

Honor 400 es el que pediste ("honor 600" no existe aún; el 400 es su sucesor de gama). Los precios salen de los anclas de seminuevos/venta nueva convertidos a tu lógica de escalera; ajústalos en Precios cuando confírmelos en la calle.

## 3. Mejoras de uso diario
- **Historial:** campo de búsqueda por nombre de modelo + botón para volver a evaluar ese anuncio en la calculadora (rellena modelo, precio y riesgos).
- **Inventario:** aviso cuando un equipo lleva más horas en stock que la liquidez de su modelo ("se está enfriando").

## 4. Cazador de modelos (tu prompt de Claude, dentro de la app)
Botón en la pantalla Precios: "Copiar prompt de investigación". Copia al portapapeles un prompt listo para Claude que pide raspear Facebook Marketplace / MercadoLibre Perú y devolver modelos ganadores ya en formato market.json (campos exactos: tipo, precios, liquidez, video), con reglas: solo Android, sin iPhone, marcar precios no verificados como provisionales. Así actualizas el catálogo cada mes sin escribir el prompt de nuevo.

## 5. Pruebas y verificación
- Correr las pruebas existentes (T1–T15, T16–T20) y añadir una que evalúe un modelo nuevo (Honor 400) para confirmar que el motor los acepta.
- Revisar en el navegador: Evaluar con un modelo nuevo, Comparar con datos de video reales, Historial con búsqueda, Inventario con el aviso de enfriamiento.

## Notas técnicas
- Todo lo nuevo son datos en `src/data/market.json` y UI en `src/adapters/primary/web/`; el núcleo (`src/core/`) no cambia salvo la prueba nueva.
- Campos `max_res: "1440p"` requieren aceptar ese valor en VideoSpec; se amplía la lista de resoluciones válidas.
