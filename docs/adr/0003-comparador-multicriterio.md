# ADR 0003 — Comparador táctico multicriterio
Estado: Aceptado
## Contexto
Un único "ganador" mezclaba video y rentabilidad y confundía (ej. Magic 7 Lite vs S22).
## Decisión
- Dos conclusiones independientes: "Mejor para video" y "Mejor oportunidad de compra".
- Margen estimado en dos escenarios: al precio publicado y a la oferta inicial.
- Opción de igualar precio para aislar el teléfono del anuncio.
- Reglas duras prevalecen: un buen video nunca revierte ABORTAR.
- Precios provisionales se advierten explícitamente.
## Consecuencias
Lógica en `CompareDealsUseCase`; presentación en `ComparePanel`/`ModelPicker`.
