import type { MarketSnapshot, PhoneModel } from "../PhoneModel";
import type { StreetPrice, StreetPrices } from "../StreetPrice";
import { VideoPolicy } from "./VideoPolicy";

export type Amenaza = "DOMINANTE" | "PAR" | "INFERIOR";
export interface RivalView {
  id: string;
  precio: number; // observed fast-rotation price, else catalog target
  observado: boolean;
  videoScore: number | null;
  directo: boolean;
  amenaza: Amenaza;
}
export interface MarketPulse {
  ventaCatalogo: number;
  ventaCalle: number | null; // from street prices
  ventaReal: number; // min of catalog, street, dominant-rival cap
  techoCatalogo: number;
  techoReal: number;
  videoScore: number | null;
  rivales: RivalView[];
  rivalTope: RivalView | null; // cheapest dominant rival that caps our resale
  motivos: string[];
}

const norm = (s: string) => s.toUpperCase().replace(/^(XIAOMI|SAMSUNG|MOTOROLA)_/, "");

/** Spectator mode: recalibrate the ceiling with real street prices and rival pressure. Pure. */
export const MarketPulsePolicy = {
  /** Resale reference from street observations: fast-rotation price, else floor. */
  ventaCalle(s: StreetPrice | undefined): number | null {
    return s?.rapido ?? s?.piso ?? null;
  },

  analyze(m: PhoneModel, market: MarketSnapshot, street: StreetPrices, banda = 100): MarketPulse {
    const cfg = market.config_global;
    const step = cfg.redondeo_soles ?? 10;
    const videoScore = VideoPolicy.score(m.video, cfg);
    const ventaCatalogo = m.precio_venta_objetivo;
    const ventaCalle = this.ventaCalle(street[m.id]);
    const base = Math.min(ventaCatalogo, ventaCalle ?? Infinity);
    const directos = m.competidor_directo.map(norm);

    const rivales: RivalView[] = Object.values(market.market_graph)
      .filter((r) => r.id !== m.id && r.activo !== false)
      .map((r) => {
        const obs = this.ventaCalle(street[r.id]);
        const precio = obs ?? r.precio_venta_objetivo;
        const vs = VideoPolicy.score(r.video, cfg);
        const diff = (vs ?? 5) - (videoScore ?? 5);
        const amenaza: Amenaza = diff >= 1 ? "DOMINANTE" : diff <= -1 ? "INFERIOR" : "PAR";
        return { id: r.id, precio, observado: obs != null, videoScore: vs, directo: directos.includes(norm(r.id)), amenaza };
      })
      .filter((r) => r.directo || Math.abs(r.precio - base) <= banda)
      .sort((a, b) => Number(b.directo) - Number(a.directo) || (b.videoScore ?? 0) - (a.videoScore ?? 0));

    // A buyer won't pay the same for us if a better-video rival costs the same or less.
    const rivalTope =
      rivales.filter((r) => r.amenaza === "DOMINANTE" && r.precio <= base).sort((a, b) => a.precio - b.precio)[0] ?? null;
    const capRival = rivalTope ? rivalTope.precio - step : Infinity;
    const ventaReal = Math.min(base, capRival);

    const motivos: string[] = [];
    if (ventaCalle != null && ventaCalle < ventaCatalogo) motivos.push(`La calle rota a S/ ${ventaCalle}, debajo del catálogo (S/ ${ventaCatalogo}).`);
    if (rivalTope) motivos.push(`Rival con mejor video a S/ ${rivalTope.precio}: debes revender por debajo.`);
    const est = street[m.id]?.estancado;
    if (est != null) motivos.push(`Desde S/ ${est} los anuncios se estancan: no compres pensando en vender ahí.`);

    const techoCatalogo = Math.min(m.precio_caza_maximo, ventaCatalogo - cfg.margen_minimo);
    const techoReal = Math.min(techoCatalogo, ventaReal - cfg.margen_minimo);
    return { ventaCatalogo, ventaCalle, ventaReal, techoCatalogo, techoReal, videoScore, rivales, rivalTope, motivos };
  },
};
