import type { RiskFlags } from "../../domain/Deal";
import type { MarketSnapshot } from "../../domain/PhoneModel";
import type { Verdict } from "../../domain/Verdict";

export interface CompareCandidate {
  id?: string;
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
  margenAlPublicado: number | null;
  margenAOfertaInicial: number | null;
  scoreVideo: number | null;
  videoResumen: string;
  videoPorVerificar: boolean;
  precioProvisional: boolean;
}

export interface CompareResult {
  filas: CompareRow[]; // best first
  ganador: CompareRow | null;
  ganadorVideo: CompareRow | null;
  explicacion: string;
  explicacionVideo: string;
}

export interface ICompareUseCase {
  compare(candidatos: CompareCandidate[], capital: number, market: MarketSnapshot): CompareResult;
}
