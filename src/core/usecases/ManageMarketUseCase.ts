import type { MarketConfig, MarketSnapshot, PhoneModel } from "../domain/PhoneModel";
import type { IMarketAdminUseCase } from "../ports/inbound/IMarketAdminUseCase";
import type { IMarketRepository } from "../ports/outbound";
import { VideoPolicy } from "../domain/policies/VideoPolicy";

export class ManageMarketUseCase implements IMarketAdminUseCase {
  constructor(private repo: IMarketRepository) {}

  get() {
    return this.repo.getSnapshot();
  }

  private save(fn: (m: MarketSnapshot) => MarketSnapshot) {
    const next = fn(structuredClone(this.get()));
    next.version = bumpVersion(next.version);
    this.repo.save(next);
  }

  updateConfig(patch: Partial<MarketConfig>) {
    this.save((m) => {
      const cfg = { ...m.config_global, ...patch };
      if (patch.peso_video != null) cfg.peso_video = VideoPolicy.clampPeso(patch.peso_video, cfg);
      return { ...m, config_global: cfg };
    });
  }

  validate(p: PhoneModel): string[] {
    const e: string[] = [];
    if (!/^[A-Z0-9_]+$/.test(p.id)) e.push("El código solo admite MAYÚSCULAS, números y _.");
    if (p.activo) {
      if (p.precio_caza_ideal > p.precio_caza_maximo) e.push("Caza ideal no puede superar caza máximo.");
      if (p.precio_caza_maximo >= p.precio_venta_objetivo) e.push("Caza máximo debe ser menor que la venta objetivo.");
      if (p.liquidez_horas <= 0) e.push("Liquidez debe ser mayor a 0 h.");
    }
    return e;
  }

  upsertModel(model: PhoneModel) {
    const errs = this.validate(model);
    if (errs.length) throw new Error(errs.join(" "));
    this.save((m) => ({ ...m, market_graph: { ...m.market_graph, [model.id]: model } }));
  }

  removeModel(id: string) {
    this.save((m) => {
      const g = { ...m.market_graph };
      delete g[id];
      return { ...m, market_graph: g };
    });
  }

  importJson(text: string) {
    const parsed = JSON.parse(text) as MarketSnapshot;
    if (!parsed?.config_global || !parsed?.market_graph) throw new Error("JSON inválido: faltan config_global o market_graph.");
    this.repo.save(parsed);
  }

  exportJson() {
    return JSON.stringify(this.get(), null, 2);
  }

  reset() {
    this.repo.reset();
  }
}

const bumpVersion = (v: string) => {
  const m = /-edit(\d+)$/.exec(v);
  return m ? v.replace(/-edit\d+$/, `-edit${Number(m[1]) + 1}`) : `${v}-edit1`;
};
