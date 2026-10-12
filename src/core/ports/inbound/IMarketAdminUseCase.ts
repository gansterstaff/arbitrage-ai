import type { MarketConfig, MarketSnapshot, PhoneModel } from "../../domain/PhoneModel";

export interface IMarketAdminUseCase {
  get(): MarketSnapshot;
  updateConfig(patch: Partial<MarketConfig>): void;
  upsertModel(model: PhoneModel): void;
  removeModel(id: string): void;
  importJson(text: string): void;
  exportJson(): string;
  reset(): void;
  validate(model: PhoneModel): string[];
}
