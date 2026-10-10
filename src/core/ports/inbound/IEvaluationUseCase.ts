import type { Deal } from "../../domain/Deal";
import type { MarketSnapshot } from "../../domain/PhoneModel";
import type { Verdict } from "../../domain/Verdict";

export interface IEvaluationUseCase {
  evaluate(deal: Deal, market: MarketSnapshot): Verdict;
}
