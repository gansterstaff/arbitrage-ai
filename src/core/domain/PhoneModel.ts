// Pure domain entity: a phone model from the market graph. No UI imports.
import type { VideoPoints, VideoSpec } from "./VideoSpec";

export interface ColorModifier {
  colores: string[];
  precio_venta_objetivo?: number;
  liquidez_horas_delta?: number;
}

export interface PhoneModel {
  id: string;
  tipo: string;
  activo: boolean;
  competidor_directo: string[];
  precio_regular_2da: number;
  precio_caza_ideal: number;
  precio_caza_maximo: number;
  precio_venta_objetivo: number;
  liquidez_horas: number;
  notas: string;
  checklist_obligatorio?: string[];
  regla_ancla?: { umbral_publicado: number; ignora_liquidez: boolean };
  castigo_tapa_override?: { precio_max_con_tapa_rajada: number };
  modificadores_color?: ColorModifier[];
  penalizacion_solo_un_chip?: boolean;
  video?: VideoSpec;
  _asumido?: boolean;
}

export interface MarketConfig {
  margen_minimo: number;
  castigo_tapa_rajada: number;
  castigo_solo_un_chip: number;
  liquidez_max_horas: number;
  liquidez_comparador: "<=" | "<";
  techo_negociable_sobre_regular: number;
  paso_escalera?: number;
  peso_video?: number;
  peso_video_min?: number;
  peso_video_max?: number;
  video_score_neutro?: number;
  redondeo_soles?: number;
  video_puntos?: VideoPoints;
}

export interface MarketSnapshot {
  version: string;
  config_global: MarketConfig;
  reglas_duras: Record<string, string | string[]>;
  market_graph: Record<string, PhoneModel>;
}

export const displayName = (id: string) =>
  id.replace(/_/g, " ").replace(/\b(\d+C) (\d+C) (\d+C)\b/, "$1/$2/$3");

export const findColorModifier = (m: PhoneModel, color?: string) =>
  color ? m.modificadores_color?.find((c) => c.colores.includes(color)) : undefined;

export const colorOptions = (m: PhoneModel): string[] =>
  Array.from(new Set((m.modificadores_color ?? []).flatMap((c) => c.colores)));
