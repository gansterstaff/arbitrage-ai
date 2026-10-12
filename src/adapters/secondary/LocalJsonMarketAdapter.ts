import raw from "@/data/market.json";
import type { MarketSnapshot } from "@/core/domain/PhoneModel";
import type { IMarketRepository } from "@/core/ports/outbound";
import { createLocalStore } from "./localStore";

/** Bundled market.json as base; user edits persist as a local override. */
export class LocalJsonMarketAdapter implements IMarketRepository {
  private store = createLocalStore<MarketSnapshot>("cta.market", () => raw as unknown as MarketSnapshot);
  getSnapshot = () => this.store.getSnapshot();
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
    return raw as unknown as MarketSnapshot;
  }
}
