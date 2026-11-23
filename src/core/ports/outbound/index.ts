import type { MarketSnapshot } from "../../domain/PhoneModel";
import type { VerdictColor } from "../../domain/Verdict";
import type { Operation, Preferences } from "../../domain/Operation";

/** Observable store contract: synchronous snapshot + change subscription (offline-first). */
export interface Observable<T> {
  getSnapshot(): T;
  getServerSnapshot(): T;
  subscribe(cb: () => void): () => void;
}

export interface IMarketRepository extends Observable<MarketSnapshot> {
  load(): Promise<MarketSnapshot>;
  save(snapshot: MarketSnapshot): void;
  reset(): void;
  base(): MarketSnapshot;
}

export interface ICapitalStoragePort {
  read(): number | null;
  write(amount: number): void;
}

export interface IOperationsRepository extends Observable<Operation[]> {
  saveAll(ops: Operation[]): void;
}

export interface IPreferencesPort extends Observable<Preferences> {
  save(p: Preferences): void;
}

export interface IHapticFeedbackPort {
  pulse(color: VerdictColor): void;
}

export interface IClockPort {
  now(): string;
  id(): string;
}

import type { StreetPrices } from "../../domain/StreetPrice";
/** Street prices the user observed in Marketplace. */
export interface IStreetPriceRepository {
  getSnapshot(): StreetPrices;
  getServerSnapshot(): StreetPrices;
  subscribe(cb: () => void): () => void;
  set(modelId: string, p: { piso?: number | undefined; rapido?: number | undefined; estancado?: number | undefined }): void;
  clear(modelId: string): void;
}
