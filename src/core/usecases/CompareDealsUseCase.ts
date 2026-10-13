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
        const verdict = this.evaluation.evaluate(
          { modeloId: c.modeloId, precioPublicado: c.precioPublicado, capital, flags: { ...emptyFlags(), ...c.flags }, ...(c.color ? { color: c.color } : {}) },
          market,
        );
        const venta = verdict.calculo?.ventaObjetivo ?? 0;
        const pagar = verdict.color === "VERDE" ? (verdict.ofertaInicial ?? c.precioPublicado) : Math.min(c.precioPublicado, verdict.techoCompra ?? c.precioPublicado);
        return {
          candidato: c,
          nombre: displayName(c.modeloId),
          verdict,
          margenAjustado: verdict.color === "ROJO" ? -Infinity : venta - pagar,
          scoreVideo: verdict.calculo?.video.score ?? null,
          videoResumen: verdict.calculo?.video.resumen ?? "",
        };
      })
      .sort((a, b) => RANK[a.verdict.color] - RANK[b.verdict.color] || b.margenAjustado - a.margenAjustado || (b.verdict.techoCompra ?? 0) - (a.verdict.techoCompra ?? 0));

    const ganador = filas.length > 1 && filas[0]!.verdict.color !== "ROJO" ? filas[0]! : null;
    return { filas, ganador, explicacion: ganador ? explain(ganador, filas[1]!) : "" };
  }
}

function explain(a: CompareRow, b: CompareRow): string {
  const tag = (r: CompareRow) => `${r.nombre}${r.candidato.etiqueta ? " " + r.candidato.etiqueta : ""} a ${formatSoles(r.candidato.precioPublicado)}`;
  const va = a.verdict.calculo?.video.ajuste ?? 0;
  const vb = b.verdict.calculo?.video.ajuste ?? 0;
  let por: string;
  if (va > vb && a.videoResumen) por = `por video ${a.videoResumen}`;
  else if (b.verdict.color === "ROJO") por = `porque el otro es ABORTAR (${b.verdict.motivos[0] ?? ""})`;
  else por = `por mayor margen (+${formatSoles(a.margenAjustado)} vs +${formatSoles(b.margenAjustado)})`;
  return `${tag(a)} supera a ${tag(b)} ${por}`.trim();
}
