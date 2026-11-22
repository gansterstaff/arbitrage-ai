import type { VideoScoreBreakdown } from "./VideoSpec";

export type VerdictColor = "VERDE" | "AMARILLO" | "ROJO";

export interface CalcBreakdown {
  ventaObjetivo: number; // already video-adjusted
  ventaBase: number;
  video: {
    score: number | null;
    ajuste: number;
    peso: number;
    porVerificar: boolean;
    resumen: string;
    desglose: VideoScoreBreakdown;
  };
  cazaMaximo: number;
  techoPorMargen: number;
  techoBase: number;
  castigos: { label: string; monto: number; enOferta?: number }[];
  techoFinal: number;
}

export interface Verdict {
  color: VerdictColor;
  titulo: string;
  motivos: string[];
  reglaId: string; // which pipeline rule decided
  ofertaInicial?: number;
  techoCompra?: number;
  ofertaGauge?: number; // opening offer shown on gauge for ROJO-inflated
  limiteNegociable?: number; // above this = inflated
  precioPublicado?: number;
  margenEnOferta?: number;
  margenEnPublicado?: number;
  alertaLiquidez: boolean;
  sinCaja: boolean;
  guion?: { id: string; label: string; texto: string }[];
  escalera?: number[];
  checklist?: string[];
  notaModelo?: string;
  calculo?: CalcBreakdown;
}

export const abort = (reglaId: string, motivos: string[], extra: Partial<Verdict> = {}): Verdict => ({
  color: "ROJO",
  titulo: "ABORTAR",
  motivos,
  reglaId,
  alertaLiquidez: false,
  sinCaja: false,
  ...extra,
});
