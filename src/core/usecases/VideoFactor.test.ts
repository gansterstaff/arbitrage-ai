import { describe, it, expect } from "vitest";
import market from "@/data/market.json";
import { EvaluateDealUseCase } from "./EvaluateDealUseCase";
import { CompareDealsUseCase } from "./CompareDealsUseCase";
import { emptyFlags } from "../domain/Deal";
import type { MarketSnapshot } from "../domain/PhoneModel";
import { VideoPolicy } from "../domain/policies/VideoPolicy";

const M = market as unknown as MarketSnapshot;
const withPeso = (p: number): MarketSnapshot => ({ ...M, config_global: { ...M.config_global, peso_video: p } });
const uc = new EvaluateDealUseCase();
const ev = (id: string, p: number, mk = M) => uc.evaluate({ modeloId: id, precioPublicado: p, capital: 10000, flags: emptyFlags() }, mk);

describe("Factor Video (T16-T20)", () => {
  it("T16 Magic7 Lite a 450 → COMPRAR YA, techo 520, ajuste +40", () => {
    const v = ev("HONOR_MAGIC7_LITE", 450);
    expect(v).toMatchObject({ color: "VERDE", techoCompra: 520 });
    expect(v.calculo?.video).toMatchObject({ score: 8, ajuste: 40 });
  });
  it("T17 Infinix a 450 → techo menor que Magic7", () => {
    expect(ev("INFINIX_HOT_60_PRO_PLUS", 450).techoCompra!).toBeLessThan(ev("HONOR_MAGIC7_LITE", 450).techoCompra!);
  });
  it("T18 Magic7 a 500: peso 0% NEGOCIAR / 30% COMPRAR", () => {
    expect(ev("HONOR_MAGIC7_LITE", 500, withPeso(0))).toMatchObject({ color: "AMARILLO", techoCompra: 480 });
    const v = ev("HONOR_MAGIC7_LITE", 500, withPeso(0.3));
    expect(v).toMatchObject({ color: "VERDE", techoCompra: 530 });
    expect(v.calculo?.video.ajuste).toBe(50);
  });
  it("T19 comparador: gana Magic7 por video 4K + OIS", () => {
    const r = new CompareDealsUseCase(uc).compare(
      [
        { modeloId: "INFINIX_HOT_60_PRO_PLUS", precioPublicado: 450 },
        { modeloId: "HONOR_MAGIC7_LITE", precioPublicado: 450, etiqueta: "9/10" },
      ],
      10000,
      M,
    );
    expect(r.ganador?.candidato.modeloId).toBe("HONOR_MAGIC7_LITE");
    expect(r.explicacion).toContain("por video 4K + OIS");
  });
  it("T20 peso fuera de rango se corrige a 25–30%", () => {
    expect(VideoPolicy.clampPeso(0.5, M.config_global)).toBe(0.3);
    expect(VideoPolicy.clampPeso(0.1, M.config_global)).toBe(0.25);
    expect(VideoPolicy.clampPeso(0.27, M.config_global)).toBe(0.27);
  });
});
