export const POR_VERIFICAR = "por_verificar" as const;
type PV = typeof POR_VERIFICAR;

export interface VideoSpec {
  max_res: string | PV; // "4K" | "1080p" | "720p"
  max_fps: number | PV;
  ois: boolean | PV;
  hdr: boolean | PV;
}

export interface VideoPoints {
  res: Record<string, number>;
  fps: { min: number; pts: number }[];
  ois: number;
  hdr: number;
  tope: number;
}

export interface VideoScoreBreakdown {
  resolucion: number | null;
  fps: number | null;
  ois: number | null;
  hdr: number | null;
}

export const known = <T>(v: T | PV | undefined): v is T => v !== undefined && v !== POR_VERIFICAR;

/** Short human label of confirmed strengths, e.g. "4K + OIS". */
export const videoHighlights = (v?: VideoSpec): string => {
  if (!v) return "";
  const parts: string[] = [];
  if (known(v.max_res)) parts.push(known(v.max_fps) && v.max_fps >= 60 ? `${v.max_res}@${v.max_fps}` : v.max_res);
  if (v.ois === true) parts.push("OIS");
  if (v.hdr === true) parts.push("HDR");
  return parts.join(" + ");
};
