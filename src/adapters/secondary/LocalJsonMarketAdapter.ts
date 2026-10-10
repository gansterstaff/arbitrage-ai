import raw from "@/data/market.json";
import type { MarketSnapshot } from "@/core/domain/PhoneModel";
import type { IMarketRepository } from "@/core/ports/outbound";

export class LocalJsonMarketAdapter implements IMarketRepository {
  async load(): Promise<MarketSnapshot> {
    return raw as unknown as MarketSnapshot;
  }
}
