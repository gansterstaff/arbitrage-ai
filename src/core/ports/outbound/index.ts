import type { MarketSnapshot } from "../../domain/PhoneModel";
import type { VerdictColor } from "../../domain/Verdict";

export interface IMarketRepository {
  load(): Promise<MarketSnapshot>;
}

export interface ICapitalStoragePort {
  read(): number | null;
  write(amount: number): void;
}

export interface IHapticFeedbackPort {
  pulse(color: VerdictColor): void;
}
