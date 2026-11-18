import raw from "@/data/market.json";
import type { MarketSnapshot } from "@/core/domain/PhoneModel";
import type { IMarketRepository } from "@/core/ports/outbound";
import { createLocalStore } from "./localStore";

const BASE = raw as unknown as MarketSnapshot;

/** Bundled market.json as base; user edits persist as a local override.
 *  When the bundled version is newer, missing models are merged in (user edits kept). */
export class LocalJsonMarketAdapter implements IMarketRepository {
  private store = createLocalStore<MarketSnapshot>("cta.market", () => BASE);
  private synced = false;
  getSnapshot = () => {
    const s = this.store.getSnapshot();
    if (!this.synced && typeof window !== "undefined") {
      this.synced = true;
      if (s !== BASE && s.version !== BASE.version) {
        const merged: MarketSnapshot = {
          ...BASE,
          ...s,
          version: BASE.version,
          config_global: { ...BASE.config_global, ...s.config_global },
          market_graph: { ...BASE.market_graph, ...s.market_graph },
        };
        // Base video data wins where the local copy has none.
        for (const id of Object.keys(BASE.market_graph)) {
          const b = BASE.market_graph[id] as unknown as Record<string, unknown>;
          const l = merged.market_graph[id] as unknown as Record<string, unknown>;
          if (b.video && !l.video) l.video = b.video;
        }
        this.store.write(merged);
        return this.store.getSnapshot();
      }
    }
    return s;
  };
  getServerSnapshot = () => this.store.getServerSnapshot();
  subscribe = (cb: () => void) => this.store.subscribe(cb);
  async load() {
    return this.getSnapshot();
  }
  save(s: MarketSnapshot) {
    this.store.write(s);
  }
  reset() {
    this.store.clear();
  }
  base() {
    return BASE;
  }
}
