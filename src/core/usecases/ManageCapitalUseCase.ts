import type { ICapitalUseCase } from "../ports/inbound/ICapitalUseCase";
import type { ICapitalStoragePort } from "../ports/outbound";

export class ManageCapitalUseCase implements ICapitalUseCase {
  private subs = new Set<() => void>();
  constructor(private storage: ICapitalStoragePort, private fallback = 0) {}
  get() {
    return this.storage.read() ?? this.fallback;
  }
  set(amount: number) {
    const v = Math.max(0, Math.round(Number.isFinite(amount) ? amount : 0));
    this.storage.write(v);
    this.subs.forEach((s) => s());
    return v;
  }
  adjust(delta: number) {
    return this.set(this.get() + delta);
  }
  // Arrow property so it stays bound when passed to useSyncExternalStore.
  subscribe = (cb: () => void) => {
    this.subs.add(cb);
    return () => {
      this.subs.delete(cb);
    };
  };
}
