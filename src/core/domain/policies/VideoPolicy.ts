import { known, type VideoSpec } from "../VideoSpec";
import type { MarketConfig } from "../PhoneModel";

export interface VideoResult {
  score: number | null; // null = resolution unknown, not reliable
  ajuste: number;
  peso: number;
  porVerificar: boolean;
}

export const VideoPolicy = {
  score(v: VideoSpec | undefined, cfg: MarketConfig): number | null {
    const pts = cfg.video_puntos;
    if (!v || !pts || !known(v.max_res)) return null;
    let s = pts.res[v.max_res] ?? 0;
    if (known(v.max_fps)) s += pts.fps.find((f) => (v.max_fps as number) >= f.min)?.pts ?? 0;
    if (v.ois === true) s += pts.ois;
    if (v.hdr === true) s += pts.hdr;
    return Math.min(pts.tope, s);
  },

  /** Signed soles adjustment over base sale price, rounded to the configured step. */
  evaluate(v: VideoSpec | undefined, venta: number, cfg: MarketConfig): VideoResult {
    const peso = cfg.peso_video ?? 0;
    const score = this.score(v, cfg);
    const porVerificar = !v || [v.max_res, v.max_fps, v.ois, v.hdr].some((x) => !known(x));
    if (score == null) return { score, ajuste: 0, peso, porVerificar: true };
    const step = cfg.redondeo_soles ?? 10;
    const raw = (venta * peso * (score - (cfg.video_score_neutro ?? 5))) / 10;
    const ajuste = Math.round(raw / step) * step || 0;
    return { score, ajuste, peso, porVerificar };
  },

  clampPeso(p: number, cfg: MarketConfig): number {
    const lo = cfg.peso_video_min ?? 0;
    const hi = cfg.peso_video_max ?? 1;
    return Math.min(hi, Math.max(lo, Number.isFinite(p) ? p : lo));
  },
};
