import { hoursBetween, type Operation } from "../Operation";

export interface Stats {
  evaluaciones: number;
  porVeredicto: { VERDE: number; AMARILLO: number; ROJO: number };
  enStock: number;
  invertidoEnStock: number;
  gananciaPotencialStock: number;
  vendidos: number;
  ingresos: number;
  costoVendidos: number;
  gananciaRealizada: number;
  margenPromedio: number;
  roi: number; // %
  horasPromedioVenta: number;
  tasaCompra: number; // % of evaluated that were bought
  porModelo: { modelo: string; ganancia: number; unidades: number }[];
  porMes: { mes: string; ganancia: number; ingresos: number }[];
}

export const StatsPolicy = {
  compute(ops: Operation[]): Stats {
    const sold = ops.filter((o) => o.estado === "vendido" && o.precioCompra != null && o.precioVenta != null);
    const stock = ops.filter((o) => o.estado === "en_stock");
    const bought = ops.filter((o) => o.precioCompra != null);
    const profit = (o: Operation) => (o.precioVenta ?? 0) - (o.precioCompra ?? 0);
    const ingresos = sum(sold.map((o) => o.precioVenta ?? 0));
    const costo = sum(sold.map((o) => o.precioCompra ?? 0));
    const gan = ingresos - costo;
    const horas = sold.map((o) => hoursBetween(o.compradoEn, o.vendidoEn)).filter((h): h is number => h != null);

    const byModel = new Map<string, { ganancia: number; unidades: number }>();
    for (const o of sold) {
      const e = byModel.get(o.modeloNombre) ?? { ganancia: 0, unidades: 0 };
      e.ganancia += profit(o);
      e.unidades += 1;
      byModel.set(o.modeloNombre, e);
    }
    const byMonth = new Map<string, { ganancia: number; ingresos: number }>();
    for (const o of sold) {
      const k = (o.vendidoEn ?? o.creadoEn).slice(0, 7);
      const e = byMonth.get(k) ?? { ganancia: 0, ingresos: 0 };
      e.ganancia += profit(o);
      e.ingresos += o.precioVenta ?? 0;
      byMonth.set(k, e);
    }
    return {
      evaluaciones: ops.length,
      porVeredicto: {
        VERDE: ops.filter((o) => o.veredicto === "VERDE").length,
        AMARILLO: ops.filter((o) => o.veredicto === "AMARILLO").length,
        ROJO: ops.filter((o) => o.veredicto === "ROJO").length,
      },
      enStock: stock.length,
      invertidoEnStock: sum(stock.map((o) => o.precioCompra ?? 0)),
      gananciaPotencialStock: sum(stock.map((o) => (o.ventaObjetivo ?? 0) - (o.precioCompra ?? 0))),
      vendidos: sold.length,
      ingresos,
      costoVendidos: costo,
      gananciaRealizada: gan,
      margenPromedio: sold.length ? gan / sold.length : 0,
      roi: costo ? (gan / costo) * 100 : 0,
      horasPromedioVenta: horas.length ? sum(horas) / horas.length : 0,
      tasaCompra: ops.length ? (bought.length / ops.length) * 100 : 0,
      porModelo: [...byModel].map(([modelo, v]) => ({ modelo, ...v })).sort((a, b) => b.ganancia - a.ganancia),
      porMes: [...byMonth].map(([mes, v]) => ({ mes, ...v })).sort((a, b) => a.mes.localeCompare(b.mes)),
    };
  },

  toCsv(ops: Operation[]): string {
    const cols: (keyof Operation)[] = ["creadoEn", "modeloNombre", "precioPublicado", "veredicto", "ofertaSugerida", "techo", "estado", "precioCompra", "compradoEn", "precioVenta", "vendidoEn", "notas"];
    const esc = (v: unknown) => {
      const s = v == null ? "" : String(v);
      return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const extra = ["ganancia", "horasVenta"];
    const rows = ops.map((o) =>
      [...cols.map((c) => esc(o[c])), o.precioVenta != null && o.precioCompra != null ? o.precioVenta - o.precioCompra : "", hoursBetween(o.compradoEn, o.vendidoEn)?.toFixed(1) ?? ""].join(","),
    );
    return [[...cols, ...extra].join(","), ...rows].join("\n");
  },
};

const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
