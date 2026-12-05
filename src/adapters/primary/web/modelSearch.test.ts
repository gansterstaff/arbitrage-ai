import { describe, expect, it } from "vitest";
import { matchesModelSearch } from "./modelSearch";

describe("búsqueda de modelos para Comparar", () => {
  it("encuentra Honor Magic8 Lite al buscar Honor 8 Lite", () => {
    expect(matchesModelSearch("HONOR_MAGIC8_LITE", "Honor 8 Lite")).toBe(true);
  });

  it("mantiene disponibles los nombres oficiales y las búsquedas parciales", () => {
    expect(matchesModelSearch("HONOR_MAGIC8_LITE", "Magic 8 Lite")).toBe(true);
    expect(matchesModelSearch("HONOR_MAGIC8_LITE", "8 lite")).toBe(true);
  });

  it("no confunde el alias con Honor Magic7 Lite", () => {
    expect(matchesModelSearch("HONOR_MAGIC7_LITE", "Honor 8 Lite")).toBe(false);
  });

  it("encuentra POCO X8 Pro Max en el selector de Comparar", () => {
    expect(matchesModelSearch("POCO_X8_PRO_MAX", "Poco X8 Pro Max")).toBe(true);
  });
});