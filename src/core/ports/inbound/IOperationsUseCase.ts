import type { Deal } from "../../domain/Deal";
import type { Operation } from "../../domain/Operation";
import type { Verdict } from "../../domain/Verdict";
import type { Stats } from "../../domain/policies/StatsPolicy";

export interface IOperationsUseCase {
  list(): Operation[];
  logEvaluation(deal: Deal, verdict: Verdict, modeloNombre: string, ventaObjetivo?: number): Operation;
  markBought(id: string, precioCompra: number): void;
  markSold(id: string, precioVenta: number): void;
  discard(id: string): void;
  update(id: string, patch: Partial<Operation>): void;
  remove(id: string): void;
  stats(): Stats;
  exportCsv(): string;
}
