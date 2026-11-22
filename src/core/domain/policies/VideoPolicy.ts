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
  const maxRes = known(v.max_res) ? v.max_res : undefined;
  const maxFps = typeof v.max_fps === "number" ? v.max_fps : undefined;
  const ois = known(v.ois) ? v.ois : undefined;
  const hdr = known(v.hdr) ? v.hdr : undefined;
  return {
    resolucion: maxRes === undefined ? null : (points.res[maxRes] ?? 0),
    fps: maxFps === undefined ? null : (points.fps.find((f) => maxFps >= f.min)?.pts ?? 0),
    ois: ois === undefined ? null : (ois ? points.ois : 0),
    hdr: hdr === undefined ? null : (hdr ? points.hdr : 0),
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
