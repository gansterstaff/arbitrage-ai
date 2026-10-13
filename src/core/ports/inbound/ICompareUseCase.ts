import type { RiskFlags } from "../../domain/Deal";
import type { MarketSnapshot } from "../../domain/PhoneModel";
import type { Verdict } from "../../domain/Verdict";

export interface CompareCandidate {
  modeloId: string;
  precioPublicado: number;
  etiqueta?: string; // e.g. "9/10"
  flags?: Partial<RiskFlags>;
  color?: string;
}

export interface CompareRow {
  candidato: CompareCandidate;
  nombre: string;
  verdict: Verdict;
  margenAjustado: number; // adjusted sale - price you'd pay
  scoreVideo: number | null;
  videoResumen: string;
}

export interface CompareResult {
  filas: CompareRow[]; // best first
  ganador: CompareRow | null;
  explicacion: string;
}

export interface ICompareUseCase {
  compare(candidatos: CompareCandidate[], capital: number, market: MarketSnapshot): CompareResult;
}
