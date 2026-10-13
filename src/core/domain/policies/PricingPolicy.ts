import type { Deal } from "../Deal";
import { findColorModifier, type MarketSnapshot, type PhoneModel } from "../PhoneModel";
import type { CalcBreakdown } from "../Verdict";
import { VideoPolicy } from "./VideoPolicy";
import { videoHighlights } from "../VideoSpec";

/** Rules 6-7: effective purchase ceiling and opening offer. */
export const PricingPolicy = {
  techo(deal: Deal, m: PhoneModel, market: MarketSnapshot): CalcBreakdown {
    const cfg = market.config_global;
    const ventaBase = findColorModifier(m, deal.color)?.precio_venta_objetivo ?? m.precio_venta_objetivo;
    const vr = VideoPolicy.evaluate(m.video, ventaBase, cfg);
    const venta = ventaBase + vr.ajuste;
    const techoPorMargen = venta - cfg.margen_minimo;
    const techoBase = Math.min(m.precio_caza_maximo + vr.ajuste, techoPorMargen);
    let techo = techoBase;
    const castigos: CalcBreakdown["castigos"] = [];
    if (deal.flags.tapaRajada) {
      if (m.castigo_tapa_override) {
        const next = Math.min(techo, m.castigo_tapa_override.precio_max_con_tapa_rajada);
        castigos.push({ label: "Tapa rajada (tope del modelo)", monto: techo - next, enOferta: cfg.castigo_tapa_rajada });
        techo = next;
      } else {
        castigos.push({ label: "Tapa rajada", monto: cfg.castigo_tapa_rajada });
        techo -= cfg.castigo_tapa_rajada;
      }
    }
    if (deal.flags.soloUnChip && m.penalizacion_solo_un_chip) {
      castigos.push({ label: "Solo 1 chip", monto: cfg.castigo_solo_un_chip });
      techo -= cfg.castigo_solo_un_chip;
    }
    return { ventaObjetivo: venta, ventaBase, video: { ...vr, resumen: videoHighlights(m.video) }, cazaMaximo: m.precio_caza_maximo + vr.ajuste, techoPorMargen, techoBase, castigos, techoFinal: techo };
  },
  ofertaInicial(m: PhoneModel, calc: CalcBreakdown): number {
    const totalCastigos = calc.castigos.reduce((a, c) => a + (c.enOferta ?? c.monto), 0);
    return Math.min(m.precio_caza_ideal - totalCastigos, calc.techoFinal);
  },
  techoNegociable(m: PhoneModel, market: MarketSnapshot): number {
    return m.precio_regular_2da * market.config_global.techo_negociable_sobre_regular;
  },
};
