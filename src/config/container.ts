// Composition root: the only place that wires ports to adapters.
import { EvaluateDealUseCase } from "@/core/usecases/EvaluateDealUseCase";
import { ManageCapitalUseCase } from "@/core/usecases/ManageCapitalUseCase";
import { ManageOperationsUseCase } from "@/core/usecases/ManageOperationsUseCase";
import { ManageMarketUseCase } from "@/core/usecases/ManageMarketUseCase";
import { CompareDealsUseCase } from "@/core/usecases/CompareDealsUseCase";
import type { ICompareUseCase } from "@/core/ports/inbound/ICompareUseCase";
import { LocalJsonMarketAdapter } from "@/adapters/secondary/LocalJsonMarketAdapter";
import { LocalStorageAdapter } from "@/adapters/secondary/LocalStorageAdapter";
import { LocalStorageStreetPriceAdapter } from "@/adapters/secondary/LocalStorageStreetPriceAdapter";
import { BrowserHapticAdapter } from "@/adapters/secondary/BrowserHapticAdapter";
import {
  BrowserClockAdapter,
  LocalStorageOperationsAdapter,
  LocalStoragePreferencesAdapter,
} from "@/adapters/secondary/LocalStorageOperationsAdapter";
import type { IEvaluationUseCase } from "@/core/ports/inbound/IEvaluationUseCase";
import type { ICapitalUseCase } from "@/core/ports/inbound/ICapitalUseCase";
import type { IOperationsUseCase } from "@/core/ports/inbound/IOperationsUseCase";
import type { IMarketAdminUseCase } from "@/core/ports/inbound/IMarketAdminUseCase";
import type { IHapticFeedbackPort, IMarketRepository, IOperationsRepository, IPreferencesPort, IStreetPriceRepository } from "@/core/ports/outbound";

export interface Container {
  market: IMarketRepository;
  marketAdmin: IMarketAdminUseCase;
  evaluation: IEvaluationUseCase;
  compare: ICompareUseCase;
  capital: ICapitalUseCase;
  operationsRepo: IOperationsRepository;
  operations: IOperationsUseCase;
  preferences: IPreferencesPort;
  haptics: IHapticFeedbackPort;
  street: IStreetPriceRepository;
}

let instance: Container | null = null;

export function getContainer(): Container {
  if (!instance) {
    const market = new LocalJsonMarketAdapter();
    const preferences = new LocalStoragePreferencesAdapter();
    const capital = new ManageCapitalUseCase(new LocalStorageAdapter(), 10000);
    const operationsRepo = new LocalStorageOperationsAdapter();
    const evaluation = new EvaluateDealUseCase();
    instance = {
      compare: new CompareDealsUseCase(evaluation),
      market,
      marketAdmin: new ManageMarketUseCase(market),
      evaluation,
      capital,
      operationsRepo,
      operations: new ManageOperationsUseCase(operationsRepo, capital, preferences, new BrowserClockAdapter()),
      preferences,
      haptics: new BrowserHapticAdapter(preferences),
      street: new LocalStorageStreetPriceAdapter(),
    };
  }
  return instance;
}
