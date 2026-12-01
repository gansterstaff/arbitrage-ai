import { describe, expect, it } from "vitest";
import market from "@/data/market.json";
import type { MarketSnapshot, PhoneModel } from "../PhoneModel";
import { MarketPulsePolicy } from "./MarketPulsePolicy";

const M = market as unknown as MarketSnapshot;
const redmi = M.market_graph["REDMI_NOTE_14_PRO_5G"];

if (!redmi) throw new Error("Falta REDMI_NOTE_14_PRO_5G en market.json");

const isolatedMarket = (models: PhoneModel[]): MarketSnapshot => ({
  ...M,
  market_graph: Object.fromEntries(models.map((model) => [model.id, model])),
});

describe("Vista espectador · profundidad de mercado", () => {
  it("conserva el techo del catálogo cuando no hay precios de calle ni rivales", () => {
    const model = { ...redmi, competidor_directo: [] };
    const result = MarketPulsePolicy.analyze(model, isolatedMarket([model]), {});

    expect(result.techoCatalogo).toBe(560);
    expect(result.techoReal).toBe(560);
    expect(result.ventaCalle).toBeNull();
  });

  it("recalcula el techo desde el precio de rotación rápida, sin usar el anuncio estancado", () => {
    const model = { ...redmi, competidor_directo: [] };
    const result = MarketPulsePolicy.analyze(model, isolatedMarket([model]), {
      [model.id]: { piso: 500, rapido: 550, estancado: 650, actualizado: 1 },
    });

    expect(result.ventaCalle).toBe(550);
    expect(result.techoReal).toBe(480);
    expect(result.motivos).toContain("La calle rota a S/ 550, debajo del catálogo (S/ 680).");
  });

  it("limita la reventa y el techo ante un rival con mejor video a S/ 600", () => {
    const model: PhoneModel = { ...redmi, competidor_directo: ["RIVAL_VIDEO_PRO"] };
    const rival: PhoneModel = {
      ...redmi,
      id: "RIVAL_VIDEO_PRO",
      competidor_directo: [],
      precio_venta_objetivo: 600,
      video: { max_res: "4K", max_fps: 60, ois: true, hdr: true },
    };
    const result = MarketPulsePolicy.analyze(model, isolatedMarket([model, rival]), {
      [rival.id]: { rapido: 600, actualizado: 1 },
    });

    expect(result.rivalTope).toMatchObject({ id: "RIVAL_VIDEO_PRO", precio: 600, amenaza: "DOMINANTE" });
    expect(result.ventaReal).toBe(590);
    expect(result.techoReal).toBe(520);
    expect(result.motivos).toContain("Rival con mejor video a S/ 600: debes revender por debajo.");
  });
});