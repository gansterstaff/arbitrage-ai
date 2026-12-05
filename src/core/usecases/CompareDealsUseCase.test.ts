import { describe, expect, it } from "vitest";
import market from "@/data/market.json";
import type { MarketSnapshot } from "../domain/PhoneModel";
import { VideoPolicy } from "../domain/policies/VideoPolicy";
import { CompareDealsUseCase } from "./CompareDealsUseCase";
import { EvaluateDealUseCase } from "./EvaluateDealUseCase";

const M = market as unknown as MarketSnapshot;
const compare = new CompareDealsUseCase(new EvaluateDealUseCase());

describe("Comparador táctico", () => {
  it("desglosa la nota del Magic 7 Lite y deja HDR pendiente", () => {
    const result = VideoPolicy.evaluate(M.market_graph["HONOR_MAGIC7_LITE"]?.video, 550, M.config_global);

    expect(result).toMatchObject({
      score: 8,
      porVerificar: true,
      desglose: { resolucion: 5, fps: 0.5, ois: 2.5, hdr: null },
    });
  });

  it("identifica la mayor nota del S22 y conserva sus datos de video completos", () => {
    const result = VideoPolicy.evaluate(M.market_graph["SAMSUNG_S22_BASE"]?.video, 820, M.config_global);

    expect(result).toMatchObject({
      score: 10,
      porVerificar: false,
      desglose: { resolucion: 5, fps: 1.5, ois: 2.5, hdr: 1 },
    });
  });

  it("separa mejor compra de mejor video y calcula los dos márgenes", () => {
    const result = compare.compare(
      [
        { id: "honor", modeloId: "HONOR_MAGIC7_LITE", precioPublicado: 450 },
        { id: "s22", modeloId: "SAMSUNG_S22_BASE", precioPublicado: 900 },
      ],
      10000,
      M,
    );

    expect(result.ganador?.candidato.modeloId).toBe("HONOR_MAGIC7_LITE");
    expect(result.ganadorVideo?.candidato.modeloId).toBe("SAMSUNG_S22_BASE");
    expect(result.filas.find((row) => row.candidato.id === "honor")).toMatchObject({
      margenAlPublicado: 140,
      margenAOfertaInicial: 140,
      videoPorVerificar: true,
      precioProvisional: false,
    });
    expect(result.filas.find((row) => row.candidato.id === "s22")).toMatchObject({
      margenAlPublicado: 30,
      margenAOfertaInicial: 310,
      videoPorVerificar: false,
      precioProvisional: true,
    });
    expect(result.explicacionVideo).toContain("Datos por verificar: HONOR MAGIC7 LITE");
  });

  it("permite comparar el POCO X8 Pro Max y marca su precio como provisional", () => {
    const result = compare.compare(
      [{ id: "poco-x8", modeloId: "POCO_X8_PRO_MAX", precioPublicado: 1800 }],
      10000,
      M,
    );

    expect(result.filas[0]).toMatchObject({
      scoreVideo: 9,
      videoPorVerificar: true,
      precioProvisional: true,
    });
    expect(result.filas[0]?.candidato.modeloId).toBe("POCO_X8_PRO_MAX");
  });
});