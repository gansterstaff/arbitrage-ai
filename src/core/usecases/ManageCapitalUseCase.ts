import type { ICapitalUseCase } from "../ports/inbound/ICapitalUseCase";
import type { ICapitalStoragePort } from "../ports/outbound";

export class ManageCapitalUseCase implements ICapitalUseCase {
  constructor(private storage: ICapitalStoragePort, private fallback = 0) {}
  get() {
    return this.storage.read() ?? this.fallback;
  }
  set(amount: number) {
    const v = Math.max(0, Math.round(Number.isFinite(amount) ? amount : 0));
    this.storage.write(v);
    return v;
  }
}
