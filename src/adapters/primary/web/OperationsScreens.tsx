import { useState } from "react";
import { Download, Trash2 } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { getContainer } from "@/config/container";
import { formatSoles } from "@/core/domain/Money";
import { hoursBetween, type Operation, type OperationStatus } from "@/core/domain/Operation";
import { StatsPolicy } from "@/core/domain/policies/StatsPolicy";
import { cn } from "@/lib/utils";
import { Shell, btn, btnPrimary, download, input } from "./NavTabs";
import { Label, Panel } from "./panels";
import { useCapital, useMarket, useOperations } from "./stores";
import { useNavigate } from "@tanstack/react-router";

const TONE = { VERDE: "text-go", AMARILLO: "text-wait", ROJO: "text-stop" } as const;
const ESTADO: Record<OperationStatus, string> = { evaluado: "Evaluado", en_stock: "En venta", vendido: "Vendido", descartado: "Descartado" };
const num = (s: string) => Number(s.replace(",", ".")) || 0;
const fecha = (iso?: string) => (iso ? new Date(iso).toLocaleDateString("es-PE", { day: "2-digit", month: "short" }) : "—");

function PriceAction({ label, initial, onOk, primary }: { label: string; initial?: number | undefined; onOk: (n: number) => void; primary?: boolean }) {
  const [v, setV] = useState(initial ? String(initial) : "");
  return (
    <div className="flex gap-2">
      <div className="flex flex-1 items-center rounded-md border border-input bg-background focus-within:border-primary">
        <span className="pl-3 font-mono text-xs text-muted-foreground">S/</span>
        <input inputMode="decimal" value={v} onChange={(e) => setV(e.target.value.replace(/[^\d.,]/g, ""))} className="h-11 w-full min-w-0 bg-transparent px-2 font-mono outline-none" />
      </div>
      <button className={primary ? btnPrimary : btn} disabled={!(num(v) > 0)} onClick={() => onOk(num(v))}>
        {label}
      </button>
    </div>
  );
}

/* ---------------- Inventario ---------------- */
export function InventoryScreen() {
  const ops = useOperations();
  const capital = useCapital();
  const c = getContainer().operations;
  const market = useMarket();
  const stock = ops.filter((o) => o.estado === "en_stock");
  const s = StatsPolicy.compute(ops);
  return (
    <Shell title="Inventario" subtitle="Equipos comprados y en venta. Al venderlos se suma al capital.">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Kpi k="En stock" v={String(s.enStock)} />
        <Kpi k="Invertido" v={formatSoles(s.invertidoEnStock)} />
        <Kpi k="Ganancia potencial" v={formatSoles(s.gananciaPotencialStock)} tone="text-go" />
        <Kpi k="Capital libre" v={capital == null ? "—" : formatSoles(capital)} />
      </div>
      {stock.length === 0 ? (
        <Empty text="No tienes equipos en venta. En Evaluar, usa «Lo compré» o márcalo desde el Historial." />
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {stock.map((o) => {
            const h = hoursBetween(o.compradoEn, new Date().toISOString()) ?? 0;
            const liq = o.modeloId ? market.market_graph[o.modeloId]?.liquidez_horas : undefined;
            const frio = liq != null && h > liq;
            return (
              <Panel key={o.id} className={frio ? "border-wait" : ""}>
                {frio && <div className="mb-2 rounded border border-wait/50 bg-wait/10 px-2 py-1 text-xs text-wait">Se está enfriando: lleva más de {liq} h en venta. Considera bajar el precio.</div>}
                <div className="mb-1 flex items-start justify-between gap-2">
                  <div className="font-mono font-bold">{o.modeloNombre}</div>
                  <span className="font-mono text-xs text-muted-foreground">{h < 48 ? `${Math.round(h)} h` : `${Math.round(h / 24)} d`}</span>
                </div>
                <dl className="mb-3 space-y-1 font-mono text-sm">
                  <Row k="Compra" v={formatSoles(o.precioCompra ?? 0)} />
                  <Row k="Venta objetivo" v={o.ventaObjetivo ? formatSoles(o.ventaObjetivo) : "—"} />
                  <Row k="Margen esperado" v={o.ventaObjetivo ? "+" + formatSoles(o.ventaObjetivo - (o.precioCompra ?? 0)) : "—"} tone="text-go" />
                </dl>
                <PriceAction label="Vendido" primary initial={o.ventaObjetivo} onOk={(n) => c.markSold(o.id, n)} />
              </Panel>
            );
          })}
        </div>
      )}
    </Shell>
  );
}

/* ---------------- Historial ---------------- */
export function HistoryScreen() {
  const ops = useOperations();
  const c = getContainer().operations;
  const [filtro, setFiltro] = useState<OperationStatus | "todos">("todos");
  const [open, setOpen] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const list = (filtro === "todos" ? ops : ops.filter((o) => o.estado === filtro)).filter((o) => o.modeloNombre.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <Shell
      title="Historial"
      subtitle={`${ops.length} evaluaciones guardadas`}
      actions={
        <button className={btn} disabled={!ops.length} onClick={() => download(`arbitraje-${new Date().toISOString().slice(0, 10)}.csv`, c.exportCsv())}>
          <Download className="h-4 w-4" /> Exportar CSV
        </button>
      }
    >
      <input className={input} placeholder="Buscar modelo…" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="no-scrollbar flex gap-2 overflow-x-auto">
        {(["todos", "evaluado", "en_stock", "vendido", "descartado"] as const).map((f) => (
          <button key={f} onClick={() => setFiltro(f)} className={cn("min-h-10 shrink-0 rounded-full border px-4 text-sm", filtro === f ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground")}>
            {f === "todos" ? "Todos" : ESTADO[f]}
          </button>
        ))}
      </div>
      {list.length === 0 ? (
        <Empty text="Aún no hay registros. En Evaluar, pulsa «Guardar» para anotar un anuncio." />
      ) : (
        <div className="divide-y divide-border overflow-hidden rounded-md border border-border bg-card/80">
          {list.map((o) => (
            <div key={o.id}>
              <button onClick={() => setOpen(open === o.id ? null : o.id)} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-accent/40">
                <span className={cn("w-16 shrink-0 font-mono text-xs font-bold", TONE[o.veredicto])}>{o.veredicto}</span>
                <span className="min-w-0 flex-1 truncate font-medium">{o.modeloNombre}</span>
                <span className="hidden font-mono text-sm text-muted-foreground sm:block">{formatSoles(o.precioPublicado)}</span>
                <span className="w-20 shrink-0 text-right text-xs text-muted-foreground">{ESTADO[o.estado]}</span>
                <span className="hidden w-14 shrink-0 text-right text-xs text-muted-foreground md:block">{fecha(o.creadoEn)}</span>
              </button>
              {open === o.id && <OpDetail o={o} />}
            </div>
          ))}
        </div>
      )}
    </Shell>
  );
}

function OpDetail({ o }: { o: Operation }) {
  const c = getContainer().operations;
  const [notas, setNotas] = useState(o.notas ?? "");
  const navigate = useNavigate();
  const gan = o.precioVenta != null && o.precioCompra != null ? o.precioVenta - o.precioCompra : null;
  return (
    <div className="grid gap-4 bg-background/40 px-4 py-4 md:grid-cols-2">
      <dl className="space-y-1 font-mono text-sm">
        {o.modeloId && (
          <button className={cn(btn, "mb-2")} onClick={() => navigate({ to: "/", search: { m: o.modeloId!, p: o.precioPublicado } as never })}>
            Volver a evaluar
          </button>
        )}
        <Row k="Publicado" v={formatSoles(o.precioPublicado)} />
        <Row k="Oferta sugerida" v={o.ofertaSugerida ? formatSoles(o.ofertaSugerida) : "—"} />
        <Row k="Techo" v={o.techo ? formatSoles(o.techo) : "—"} />
        <Row k="Compra" v={o.precioCompra ? `${formatSoles(o.precioCompra)} · ${fecha(o.compradoEn)}` : "—"} />
        <Row k="Venta" v={o.precioVenta ? `${formatSoles(o.precioVenta)} · ${fecha(o.vendidoEn)}` : "—"} />
        {gan != null && <Row k="Ganancia" v={(gan >= 0 ? "+" : "−") + formatSoles(Math.abs(gan))} tone={gan >= 0 ? "text-go" : "text-stop"} />}
      </dl>
      <div className="space-y-2">
        {o.estado === "evaluado" && <PriceAction label="Lo compré" primary initial={o.ofertaSugerida ?? o.precioPublicado} onOk={(n) => c.markBought(o.id, n)} />}
        {o.estado === "en_stock" && <PriceAction label="Vendido" primary initial={o.ventaObjetivo} onOk={(n) => c.markSold(o.id, n)} />}
        <textarea value={notas} onChange={(e) => setNotas(e.target.value)} onBlur={() => c.update(o.id, { notas })} placeholder="Notas (vendedor, zona, detalles…)" className="min-h-20 w-full rounded-md border border-input bg-background p-3 text-sm outline-none focus:border-primary" />
        <div className="flex gap-2">
          {o.estado === "evaluado" && (
            <button className={btn} onClick={() => c.discard(o.id)}>
              Descartar
            </button>
          )}
          <button className={cn(btn, "text-stop hover:border-stop hover:text-stop")} onClick={() => confirm("¿Borrar este registro?") && c.remove(o.id)}>
            <Trash2 className="h-4 w-4" /> Borrar
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Ganancias ---------------- */
export function ProfitScreen() {
  const ops = useOperations();
  const s = StatsPolicy.compute(ops);
  const tip = { contentStyle: { background: "var(--card)", border: "1px solid var(--border)", borderRadius: 6, fontFamily: "monospace" }, formatter: (v: number) => formatSoles(v) };
  return (
    <Shell title="Ganancias" subtitle="Lo que ya ganaste con equipos vendidos.">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Kpi k="Ganancia realizada" v={formatSoles(s.gananciaRealizada)} tone="text-go" big />
        <Kpi k="Ingresos" v={formatSoles(s.ingresos)} />
        <Kpi k="ROI" v={`${s.roi.toFixed(1)} %`} />
        <Kpi k="Vendidos" v={String(s.vendidos)} />
        <Kpi k="Margen promedio" v={formatSoles(s.margenPromedio)} />
        <Kpi k="Tiempo de venta" v={s.horasPromedioVenta ? `${s.horasPromedioVenta.toFixed(0)} h` : "—"} />
        <Kpi k="Tasa de compra" v={`${s.tasaCompra.toFixed(0)} %`} />
        <Kpi k="Veredictos" v={`${s.porVeredicto.VERDE}·${s.porVeredicto.AMARILLO}·${s.porVeredicto.ROJO}`} />
      </div>
      {s.vendidos === 0 ? (
        <Empty text="Cuando marques equipos como vendidos, aquí verás tus gráficos." />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          <Panel>
            <Label n="▸">Ganancia por mes</Label>
            <div className="h-64">
              <ResponsiveContainer>
                <LineChart data={s.porMes}>
                  <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                  <XAxis dataKey="mes" stroke="var(--muted-foreground)" fontSize={11} />
                  <YAxis stroke="var(--muted-foreground)" fontSize={11} />
                  <Tooltip {...tip} />
                  <Line type="monotone" dataKey="ganancia" name="Ganancia" stroke="var(--go)" strokeWidth={2} />
                  <Line type="monotone" dataKey="ingresos" name="Ingresos" stroke="var(--primary)" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Panel>
          <Panel>
            <Label n="▸">Ganancia por modelo</Label>
            <div className="h-64">
              <ResponsiveContainer>
                <BarChart data={s.porModelo.slice(0, 8)} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                  <XAxis type="number" stroke="var(--muted-foreground)" fontSize={11} />
                  <YAxis type="category" dataKey="modelo" width={120} stroke="var(--muted-foreground)" fontSize={10} />
                  <Tooltip {...tip} cursor={{ fill: "var(--accent)" }} />
                  <Bar dataKey="ganancia" name="Ganancia" fill="var(--primary)" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Panel>
        </div>
      )}
    </Shell>
  );
}

/* ---------------- shared bits ---------------- */
export const Kpi = ({ k, v, tone, big }: { k: string; v: string; tone?: string; big?: boolean }) => (
  <div className="rounded-md border border-border bg-card/80 p-3">
    <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">{k}</div>
    <div className={cn("mt-1 font-mono font-bold tabular-nums", big ? "text-2xl" : "text-lg", tone)}>{v}</div>
  </div>
);
const Row = ({ k, v, tone }: { k: string; v: string; tone?: string }) => (
  <div className={cn("flex justify-between gap-3 text-muted-foreground", tone)}>
    <dt>{k}</dt>
    <dd className="tabular-nums">{v}</dd>
  </div>
);
const Empty = ({ text }: { text: string }) => <div className="rounded-md border border-dashed border-border p-8 text-center text-sm text-muted-foreground">{text}</div>;
export { input };
