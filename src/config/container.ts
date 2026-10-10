// Composition root: the only place that wires ports to adapters.
import { EvaluateDealUseCase } from "@/core/usecases/EvaluateDealUseCase";
import { ManageCapitalUseCase } from "@/core/usecases/ManageCapitalUseCase";
import { LocalJsonMarketAdapter } from "@/adapters/secondary/LocalJsonMarketAdapter";
import { LocalStorageAdapter } from "@/adapters/secondary/LocalStorageAdapter";
import { BrowserHapticAdapter } from "@/adapters/secondary/BrowserHapticAdapter";
import type { IEvaluationUseCase } from "@/core/ports/inbound/IEvaluationUseCase";
import type { ICapitalUseCase } from "@/core/ports/inbound/ICapitalUseCase";
import type { IHapticFeedbackPort, IMarketRepository } from "@/core/ports/outbound";

export interface Container {
  market: IMarketRepository;
  evaluation: IEvaluationUseCase;
  capital: ICapitalUseCase;
  haptics: IHapticFeedbackPort;
}

let instance: Container | null = null;

export function getContainer(): Container {
  if (!instance) {
    instance = {
      market: new LocalJsonMarketAdapter(),
      evaluation: new EvaluateDealUseCase(),
      capital: new ManageCapitalUseCase(new LocalStorageAdapter(), 10000),
      haptics: new BrowserHapticAdapter(),
    };
  }
  return instance;
}
