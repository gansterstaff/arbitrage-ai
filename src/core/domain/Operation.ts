import type { VerdictColor } from "./Verdict";

export type OperationStatus = "evaluado" | "en_stock" | "vendido" | "descartado";

/** One field record: an evaluated listing that may become stock and then a sale. */
export interface Operation {
  id: string;
  creadoEn: string; // ISO
  modeloId: string | null;
  modeloNombre: string;
  precioPublicado: number;
  veredicto: VerdictColor;
  ofertaSugerida?: number;
  techo?: number;
  ventaObjetivo?: number;
  estado: OperationStatus;
  precioCompra?: number;
  compradoEn?: string;
  precioVenta?: number;
  vendidoEn?: string;
  notas?: string;
}

export interface Preferences {
  nombreNegocio: string;
  acento: "cian" | "verde" | "magenta" | "ambar";
  vibracion: boolean;
  capitalAutomatico: boolean; // buy subtracts, sell adds
}

export const defaultPreferences = (): Preferences => ({
  nombreNegocio: "Arbitraje.tac",
  acento: "cian",
  vibracion: true,
  capitalAutomatico: true,
});

export const hoursBetween = (a?: string, b?: string) =>
  a && b ? Math.max(0, (new Date(b).getTime() - new Date(a).getTime()) / 36e5) : undefined;
