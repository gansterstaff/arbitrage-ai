# Diseño — Vista espectador y simulador de mercado

## Propósito
Contrastar el precio objetivo del catálogo con los precios que el usuario observa en Marketplace y detectar rivales cuyo video presiona la reventa.

## Flujo
1. En **Evaluar**, seleccionar un modelo y abrir «Vista espectador · mercado real».
2. Anotar el anuncio más barato, el precio que rota rápido y el nivel donde los anuncios se estancan.
3. Revisar el termómetro, el techo de catálogo frente al techo real y los rivales dentro de S/ 100 o marcados como competidores directos.
4. Tocar el precio de un rival para registrar su precio rápido observado; las observaciones se guardan automáticamente en el dispositivo.

## Cálculo
- Venta de calle del modelo: `rápido`, o `piso` si aún no hay precio rápido.
- Venta base: el menor valor entre venta objetivo del catálogo y venta de calle disponible.
- Rival dominante: mejor nota de video y precio observado (o de catálogo) igual o inferior a la venta base.
- Venta real: el menor valor entre venta base y el precio del rival dominante menos el redondeo definido en `market.json`.
- Techo real: el menor valor entre techo de catálogo y venta real menos el margen mínimo configurado.
- El precio de estancamiento genera una advertencia; no se toma como estimación de venta rápida.

## Interfaz y límites
- Resumen plegable dentro de Evaluar; al abrirlo, muestra ambos techos, advertencia si el anuncio supera el techo real, termómetro sin etiquetas superpuestas, campos de calle y radar de rivales.
- Los estados usan los tokens semánticos del tema (`go`, `wait`, `stop`).
- El techo real es una recomendación de mercado complementaria: no reemplaza ni modifica el veredicto principal.
- Los datos son locales al dispositivo y reflejan observaciones manuales, no una captura automática de Marketplace.