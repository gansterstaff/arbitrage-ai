import type { Deal } from "../Deal";
import { findColorModifier, type MarketSnapshot, type PhoneModel } from "../PhoneModel";
import { abort, type Verdict } from "../Verdict";
import { formatSoles } from "../Money";

/** Rules 1-5: binary kill switches. Return a ROJO verdict or null to continue. */
export const HardRulesPolicy = {
  modelo(deal: Deal, market: MarketSnapshot): PhoneModel | Verdict {
    const m = deal.modeloId ? market.market_graph[deal.modeloId] : undefined;
    const free = (deal.textoLibre ?? "").toLowerCase();
    if (!m && free.includes("iphone")) return abort("R1", ["iPhone: modelo prohibido (riesgo iCloud, baterías)."]);
    if (!m) return abort("R1", ["Modelo no listado en el grafo de mercado."]);
    if (!m.activo) return abort("R1", [`Modelo prohibido: ${m.notas}`], { notaModelo: m.notas });
    return m;
  },
  pantalla(deal: Deal): Verdict | null {
    const r: string[] = [];
    if (deal.flags.pantallaRajada) r.push("Pantalla rajada.");
    if (deal.flags.pantallaManchada) r.push("Pantalla manchada.");
    return r.length ? abort("R2", r) : null;
  },
  bloqueos(deal: Deal): Verdict | null {
    const r: string[] = [];
    if (deal.flags.cuentaVinculada) r.push("Cuenta vinculada (Mi/Google/Knox/PayJoy).");
    if (deal.flags.bloqueoOperadora) r.push("Bloqueo de operadora / financiamiento.");
    return r.length ? abort("R3", r) : null;
  },
  ancla(deal: Deal, m: PhoneModel): Verdict | null {
    if (m.regla_ancla && deal.precioPublicado >= m.regla_ancla.umbral_publicado)
      return abort("R4", [`Regla ancla: publicado ≥ ${formatSoles(m.regla_ancla.umbral_publicado)}.`]);
    return null;
  },
  liquidez(deal: Deal, m: PhoneModel, market: MarketSnapshot): Verdict | null {
    if (m.regla_ancla?.ignora_liquidez) return null;
    const cfg = market.config_global;
    const horas = m.liquidez_horas + (findColorModifier(m, deal.color)?.liquidez_horas_delta ?? 0);
    const ok = cfg.liquidez_comparador === "<" ? horas < cfg.liquidez_max_horas : horas <= cfg.liquidez_max_horas;
    return ok ? null : abort("R5", [`Liquidez lenta: ${horas} h (máx ${cfg.liquidez_max_horas} h).`]);
  },
};
