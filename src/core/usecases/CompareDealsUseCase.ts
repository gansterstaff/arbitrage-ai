import { emptyFlags } from "../domain/Deal";
import { displayName, type MarketSnapshot } from "../domain/PhoneModel";
import { formatSoles } from "../domain/Money";
import type { IEvaluationUseCase } from "../ports/inbound/IEvaluationUseCase";
import type { CompareCandidate, CompareResult, CompareRow, ICompareUseCase } from "../ports/inbound/ICompareUseCase";

const RANK = { VERDE: 0, AMARILLO: 1, ROJO: 2 } as const;

export class CompareDealsUseCase implements ICompareUseCase {
  constructor(private evaluation: IEvaluationUseCase) {}

  compare(candidatos: CompareCandidate[], capital: number, market: MarketSnapshot): CompareResult {
    const filas: CompareRow[] = candidatos
      .filter((c) => c.modeloId && c.precioPublicado > 0)
      .map((c) => {
        const modelo = market.market_graph[c.modeloId];
        const verdict = this.evaluation.evaluate(
          { modeloId: c.modeloId, precioPublicado: c.precioPublicado, capital, flags: { ...emptyFlags(), ...c.flags }, ...(c.color ? { color: c.color } : {}) },
          market,
        );
        const venta = verdict.calculo?.ventaObjetivo;
        return {
          candidato: c,
          nombre: displayName(c.modeloId),
          verdict,
          margenAlPublicado: venta == null ? null : venta - c.precioPublicado,
          margenAOfertaInicial: venta == null || verdict.ofertaInicial == null ? null : venta - verdict.ofertaInicial,
          scoreVideo: verdict.calculo?.video.score ?? null,
          videoResumen: verdict.calculo?.video.resumen ?? "",
          videoPorVerificar: verdict.calculo?.video.porVerificar ?? true,
          precioProvisional: modelo?._asumido === true,
        };
      })
      .sort(
        (a, b) =>
          RANK[a.verdict.color] - RANK[b.verdict.color] ||
          (b.margenAlPublicado ?? Number.NEGATIVE_INFINITY) - (a.margenAlPublicado ?? Number.NEGATIVE_INFINITY) ||
          (b.verdict.techoCompra ?? 0) - (a.verdict.techoCompra ?? 0),
      );

    const first = filas[0];
    const second = filas[1];
    const ganador = first && second && first.verdict.color !== "ROJO" ? first : null;
    const video = videoWinner(filas);
    return {
      filas,
      ganador,
      ganadorVideo: video.winner,
      explicacion: ganador && second ? explain(ganador, second) : "",
      explicacionVideo: video.explanation,
    };
  }
}

function explain(a: CompareRow, b: CompareRow): string {
  const tag = (r: CompareRow) => `${r.nombre}${r.candidato.etiqueta ? " " + r.candidato.etiqueta : ""} a ${formatSoles(r.candidato.precioPublicado)}`;
  const margenA = a.margenAlPublicado;
  const margenB = b.margenAlPublicado;
  let motivo: string;
  if (a.scoreVideo != null && b.scoreVideo != null && a.scoreVideo > b.scoreVideo && a.videoResumen) motivo = `por video ${a.videoResumen}`;
  else if (b.verdict.color === "ROJO") motivo = `porque el otro es ABORTAR (${b.verdict.motivos[0] ?? ""})`;
  else if (margenA != null && margenB != null) motivo = `por mayor margen al precio publicado (${signedSoles(margenA)} vs ${signedSoles(margenB)})`;
  else motivo = `por mejor veredicto (${a.verdict.titulo})`;
  return `${tag(a)} es la mejor oportunidad frente a ${tag(b)} ${motivo}`.trim();
}

function videoWinner(filas: CompareRow[]): { winner: CompareRow | null; explanation: string } {
  if (filas.length < 2) return { winner: null, explanation: "Ingresa precios para comparar los perfiles de video." };
  const missing = filas.filter((r) => r.scoreVideo == null);
  if (missing.length > 0) {
    return {
      winner: null,
      explanation: `Faltan datos base de video para: ${missing.map((r) => r.nombre).join(", ")}.`,
    };
  }
  const ordered = [...filas].sort((a, b) => (b.scoreVideo ?? 0) - (a.scoreVideo ?? 0));
  const first = ordered[0];
  const second = ordered[1];
  if (!first || !second || first.scoreVideo === second.scoreVideo) {
    return { winner: null, explanation: "Empate en la nota de video con los datos cargados." };
  }
  const pending = filas.filter((r) => r.videoPorVerificar).map((r) => r.nombre);
  const completeness = pending.length > 0 ? ` Datos por verificar: ${pending.join(", ")}.` : " Todos los datos de video están completos.";
  const highlights = first.videoResumen ? ` (${first.videoResumen})` : "";
  return {
    winner: first,
    explanation: `${first.nombre} tiene la mayor nota con datos cargados: ${first.scoreVideo}/10${highlights}.${completeness}`,
  };
}

function signedSoles(value: number): string {
  return `${value >= 0 ? "+" : "−"}${formatSoles(Math.abs(value))}`;
}
