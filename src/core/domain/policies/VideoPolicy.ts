import { known, type VideoScoreBreakdown, type VideoSpec } from "../VideoSpec";
import type { MarketConfig } from "../PhoneModel";

export interface VideoResult {
  score: number | null; // null = resolution unknown, not reliable
  ajuste: number;
  peso: number;
  porVerificar: boolean;
  desglose: VideoScoreBreakdown;
}

const emptyBreakdown = (): VideoScoreBreakdown => ({ resolucion: null, fps: null, ois: null, hdr: null });

const scoreBreakdown = (v: VideoSpec | undefined, cfg: MarketConfig): VideoScoreBreakdown => {
  const points = cfg.video_puntos;
  if (!v || !points) return emptyBreakdown();
  return {
    resolucion: known(v.max_res) ? (points.res[v.max_res] ?? 0) : null,
    fps: known(v.max_fps) ? (points.fps.find((f) => v.max_fps >= f.min)?.pts ?? 0) : null,
    ois: known(v.ois) ? (v.ois ? points.ois : 0) : null,
    hdr: known(v.hdr) ? (v.hdr ? points.hdr : 0) : null,
  };
};

export const VideoPolicy = {
  score(v: VideoSpec | undefined, cfg: MarketConfig): number | null {
    const pts = cfg.video_puntos;
    if (!v || !pts || !known(v.max_res)) return null;
    const parts = scoreBreakdown(v, cfg);
    const s = (parts.resolucion ?? 0) + (parts.fps ?? 0) + (parts.ois ?? 0) + (parts.hdr ?? 0);
    return Math.min(pts.tope, s);
  },

  /** Signed soles adjustment over base sale price, rounded to the configured step. */
  evaluate(v: VideoSpec | undefined, venta: number, cfg: MarketConfig): VideoResult {
    const peso = cfg.peso_video ?? 0;
    const score = this.score(v, cfg);
    const porVerificar = !v || [v.max_res, v.max_fps, v.ois, v.hdr].some((x) => !known(x));
    const desglose = scoreBreakdown(v, cfg);
    if (score == null) return { score, ajuste: 0, peso, porVerificar: true, desglose };
    const step = cfg.redondeo_soles ?? 10;
    const raw = (venta * peso * (score - (cfg.video_score_neutro ?? 5))) / 10;
    const ajuste = Math.round(raw / step) * step || 0;
    return { score, ajuste, peso, porVerificar, desglose };
  },

  clampPeso(p: number, cfg: MarketConfig): number {
    const lo = cfg.peso_video_min ?? 0;
    const hi = cfg.peso_video_max ?? 1;
    return Math.min(hi, Math.max(lo, Number.isFinite(p) ? p : lo));
  },
};
