import { describe, it, expect } from "vitest";
import market from "@/data/market.json";
import { EvaluateDealUseCase } from "./EvaluateDealUseCase";
import { emptyFlags, type RiskFlags } from "../domain/Deal";
import type { MarketSnapshot } from "../domain/PhoneModel";

const uc = new EvaluateDealUseCase();
// T1–T15 son casos previos al factor video: se evalúan con peso_video 0.
const M0 = market as unknown as MarketSnapshot;
const M: MarketSnapshot = { ...M0, config_global: { ...M0.config_global, peso_video: 0 } };
const ev = (id: string | null, p: number, o: { flags?: Partial<RiskFlags>; color?: string; capital?: number; text?: string } = {}) =>
  uc.evaluate(
    { modeloId: id, precioPublicado: p, capital: o.capital ?? 10000, flags: { ...emptyFlags(), ...o.flags }, ...(o.color ? { color: o.color } : {}), ...(o.text ? { textoLibre: o.text } : {}) },
    M,
  );

describe("pipeline (casos T1-T15)", () => {
  it("T1", () => expect(ev("XIAOMI_REDMI_NOTE_15_BASE", 320)).toMatchObject({ color: "VERDE", ofertaInicial: 300, margenEnOferta: 120, techoCompra: 330 }));
  it("T2", () => expect(ev("XIAOMI_REDMI_NOTE_15_BASE", 450)).toMatchObject({ color: "AMARILLO", ofertaInicial: 300, techoCompra: 330 }));
  it("T3", () => expect(ev("XIAOMI_REDMI_NOTE_15_BASE", 700).color).toBe("ROJO"));
  it("T4", () => expect(ev("XIAOMI_REDMI_13C_14C_15C", 140)).toMatchObject({ color: "AMARILLO", ofertaInicial: 120, techoCompra: 130 }));
  it("T5", () => expect(ev("XIAOMI_REDMI_13C_14C_15C", 180)).toMatchObject({ color: "ROJO", reglaId: "R4" }));
  it("T6", () => expect(ev(null, 900, { text: "iphone" })).toMatchObject({ color: "ROJO", reglaId: "R1" }));
  it("T7", () => expect(ev("HONOR_MAGIC7_LITE", 480, { flags: { tapaRajada: true } })).toMatchObject({ color: "AMARILLO", ofertaInicial: 350, techoCompra: 350 }));
  it("T8", () => expect(ev("SAMSUNG_A55_A56", 700, { capital: 500 })).toMatchObject({ color: "VERDE", ofertaInicial: 650, techoCompra: 720, sinCaja: true, alertaLiquidez: true }));
  it("T9", () => expect(ev("SAMSUNG_A27_A36", 400)).toMatchObject({ color: "AMARILLO", ofertaInicial: 350, techoCompra: 380 }));
  it("T10", () => expect(ev("XIAOMI_REDMI_NOTE_15_BASE", 300, { flags: { pantallaRajada: true } })).toMatchObject({ color: "ROJO", reglaId: "R2" }));
  it("T11", () => expect(ev("XIAOMI_REDMI_NOTE_15_PRO", 500, { color: "titanio" })).toMatchObject({ color: "VERDE", ofertaInicial: 400, techoCompra: 520 }));
  it("T12", () => expect(ev("XIAOMI_REDMI_NOTE_15_PRO", 500)).toMatchObject({ color: "AMARILLO", ofertaInicial: 400, techoCompra: 480 }));
  it("T13", () => expect(ev("SAMSUNG_A26", 340, { flags: { soloUnChip: true } })).toMatchObject({ color: "AMARILLO", ofertaInicial: 260, techoCompra: 310 }));
  it("T14", () => expect(ev("HONOR_MAGIC8_LITE", 600)).toMatchObject({ color: "VERDE", ofertaInicial: 600, techoCompra: 630, margenEnOferta: 120 }));
  it("T15", () => expect(ev(null, 300)).toMatchObject({ color: "ROJO", reglaId: "R1" }));
});
