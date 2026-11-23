import type { StreetPrice, StreetPrices } from "@/core/domain/StreetPrice";
import type { IStreetPriceRepository } from "@/core/ports/outbound";
import { createLocalStore } from "./localStore";

export class LocalStorageStreetPriceAdapter implements IStreetPriceRepository {
  private s = createLocalStore<StreetPrices>("arb.street.v1", () => ({}));
  getSnapshot = () => this.s.getSnapshot();
  getServerSnapshot = () => this.s.getServerSnapshot();
  subscribe = (cb: () => void) => this.s.subscribe(cb);
  set = (id: string, p: Omit<StreetPrice, "actualizado">) => {
    const clean = Object.fromEntries(Object.entries(p).filter(([, v]) => typeof v === "number" && v > 0));
    this.s.write({ ...this.s.getSnapshot(), [id]: { ...clean, actualizado: Date.now() } });
  };
  clear = (id: string) => {
    const { [id]: _, ...rest } = this.s.getSnapshot();
    this.s.write(rest);
  };
}
