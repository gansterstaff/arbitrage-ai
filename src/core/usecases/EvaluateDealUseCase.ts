import type { Deal } from "../domain/Deal";
import type { MarketSnapshot } from "../domain/PhoneModel";
import { abort, type Verdict } from "../domain/Verdict";
import { HardRulesPolicy } from "../domain/policies/HardRulesPolicy";
import { PricingPolicy } from "../domain/policies/PricingPolicy";
import { NegotiationPolicy } from "../domain/policies/NegotiationPolicy";
import { formatSoles } from "../domain/Money";
import type { IEvaluationUseCase } from "../ports/inbound/IEvaluationUseCase";

/** 9-rule pipeline. First rule that fires short-circuits. */
export class EvaluateDealUseCase implements IEvaluationUseCase {
  evaluate(deal: Deal, market: MarketSnapshot): Verdict {
    // R1 modelo
    const mOrV = HardRulesPolicy.modelo(deal, market);
    if ("reglaId" in mOrV) return mOrV;
    const m = mOrV;
    const ctx = { checklist: m.checklist_obligatorio ?? [], notaModelo: m.notas };

    // R2-R5 hard rules
    const hard =
      HardRulesPolicy.pantalla(deal) ??
      HardRulesPolicy.bloqueos(deal) ??
      HardRulesPolicy.ancla(deal, m) ??
      HardRulesPolicy.liquidez(deal, m, market);
    if (hard) return { ...hard, ...ctx };

    // R6 techo
    const calculo = PricingPolicy.techo(deal, m, market);
    const techo = calculo.techoFinal;
    if (techo <= 0) return abort("R6", ["Sin margen: el techo efectivo es ≤ 0."], { ...ctx, calculo });

    // R7 oferta inicial
    const ofertaBase = PricingPolicy.ofertaInicial(m, calculo);
    const p = deal.precioPublicado;
    const venta = calculo.ventaObjetivo;

    // R8 veredicto por precio
    let v: Verdict;
    if (p <= techo) {
      const oferta = Math.min(p, ofertaBase);
      v = {
        color: "VERDE",
        titulo: "COMPRAR YA",
        reglaId: "R8",
        motivos: [`Publicado ${formatSoles(p)} ≤ techo ${formatSoles(techo)}.`],
        ofertaInicial: oferta,
        techoCompra: techo,
        margenEnOferta: venta - oferta,
        margenEnPublicado: venta - p,
        escalera: NegotiationPolicy.escalera(oferta, Math.min(p, techo), market.config_global.paso_escalera),
        alertaLiquidez: false,
        sinCaja: false,
        calculo,
        ...ctx,
      };
    } else {
      const negociable = PricingPolicy.techoNegociable(m, market);
      if (p > negociable)
        return abort("R8", [`Precio inflado: ${formatSoles(p)} > ${formatSoles(negociable)} (120% del regular).`], {
          ...ctx,
          calculo,
          techoCompra: techo,
          ofertaGauge: ofertaBase,
          limiteNegociable: negociable,
          precioPublicado: p,
        });
      v = {
        color: "AMARILLO",
        titulo: "NEGOCIAR",
        reglaId: "R8",
        motivos: [`Publicado ${formatSoles(p)} sobre tu techo. Hay espacio para negociar.`],
        ofertaInicial: ofertaBase,
        techoCompra: techo,
        margenEnOferta: venta - ofertaBase,
        escalera: NegotiationPolicy.escalera(ofertaBase, techo, market.config_global.paso_escalera),
        guion: NegotiationPolicy.guion(deal, m, market, ofertaBase, calculo.video.ajuste !== 0 ? calculo.video : undefined),
        alertaLiquidez: false,
        sinCaja: false,
        calculo,
        ...ctx,
      };
    }

    v.limiteNegociable = PricingPolicy.techoNegociable(m, market);
    v.precioPublicado = p;
    // R9 capas de caja
    v.alertaLiquidez = techo > deal.capital;
    v.sinCaja = (v.ofertaInicial ?? 0) > deal.capital;
    if (v.color === "VERDE" && v.sinCaja) v.titulo = "VERDE, PERO SIN CAJA";
    return v;
  }
}
