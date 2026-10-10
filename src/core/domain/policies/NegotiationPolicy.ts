import type { Deal } from "../Deal";
import { displayName, type MarketSnapshot, type PhoneModel } from "../PhoneModel";
import { formatSoles } from "../Money";

const DEFAULT_STEP = 10;

export const NegotiationPolicy = {
  /** Offer ladder from opening offer up to the hidden ceiling, in steps of 10. Last rung = ceiling. */
  escalera(oferta: number, techo: number, step = DEFAULT_STEP): number[] {
    if (techo <= oferta) return [techo];
    const out: number[] = [];
    for (let v = oferta; v < techo; v += step) out.push(v);
    out.push(techo);
    return out;
  },

  resolveCompetidor(m: PhoneModel, market: MarketSnapshot): PhoneModel | undefined {
    for (const c of m.competidor_directo) {
      const hit = Object.values(market.market_graph).find(
        (x) => x.activo && x.id !== m.id && (x.id === c || x.id.startsWith(c) || x.id.includes(c)),
      );
      if (hit) return hit;
    }
    return undefined;
  },

  guion(deal: Deal, m: PhoneModel, market: MarketSnapshot, oferta: number) {
    const nombre = displayName(m.id);
    const lines = [
      {
        id: "apertura",
        label: "Apertura",
        texto: `Hola, buenas. Vi tu ${nombre}. Puedo ir hoy mismo con efectivo. Te ofrezco ${formatSoles(oferta)}, ¿cómo lo ves?`,
      },
    ];
    if (deal.flags.tapaRajada)
      lines.push({
        id: "defecto",
        label: "Defecto",
        texto: `Vi que la tapa trasera está rajada, eso me baja la reventa. Por eso mi oferta es ${formatSoles(oferta)}.`,
      });
    const comp = this.resolveCompetidor(m, market);
    if (comp)
      lines.push({
        id: "comparativa",
        label: "Comparativa",
        texto: `Hay ${displayName(comp.id)} en buen estado alrededor de ${formatSoles(comp.precio_regular_2da)}.`,
      });
    lines.push({ id: "cierre", label: "Cierre", texto: "Si hoy te sirve, cerramos y listo. Si no, no hay problema." });
    return lines;
  },
};
