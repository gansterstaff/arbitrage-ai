import { useMemo, useState } from "react";
import { Plus, Trophy, Video, X } from "lucide-react";
import { getContainer } from "@/config/container";
import { formatSoles } from "@/core/domain/Money";
import { displayName, type MarketSnapshot } from "@/core/domain/PhoneModel";
import type { CompareCandidate } from "@/core/ports/inbound/ICompareUseCase";
import { cn } from "@/lib/utils";
import { Brand, NavTabs } from "./NavTabs";
import { Label, Panel } from "./panels";
import { useCapital } from "./stores";

interface Slot {
  modeloId: string;
  precio: string;
  etiqueta: string;
}

const TONE = { VERDE: "text-go border-go", AMARILLO: "text-wait border-wait", ROJO: "text-stop border-stop" } as const;

export function ComparePanel({ market }: { market: MarketSnapshot }) {
  const c = getContainer();
  const capital = useCapital();
  const models = Object.values(market.market_graph).filter((m) => m.activo);
  const [slots, setSlots] = useState<Slot[]>([
    { modeloId: "HONOR_MAGIC7_LITE", precio: "450", etiqueta: "9/10" },
    { modeloId: "INFINIX_HOT_60_PRO_PLUS", precio: "450", etiqueta: "" },
  ]);
  const set = (i: number, p: Partial<Slot>) => setSlots((s) => s.map((x, j) => (j === i ? { ...x, ...p } : x)));

  const result = useMemo(() => {
    const cands: CompareCandidate[] = slots.map((s) => ({
      modeloId: s.modeloId,
      precioPublicado: Number(s.precio.replace(",", ".")) || 0,
      ...(s.etiqueta ? { etiqueta: s.etiqueta } : {}),
    }));
    return c.compare.compare(cands, capital ?? 0, market);
  }, [c, slots, capital, market]);

  const peso = Math.round((market.config_global.peso_video ?? 0) * 100);

  return (
    <div className="min-h-screen pb-[env(safe-area-inset-bottom)]">
      <header className="sticky top-0 z-30 border-b border-border bg-background/90 pt-[env(safe-area-inset-top)] backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2">
          <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
          <span className="font-mono text-sm font-bold uppercase tracking-[0.2em]">
            Arbitraje<span className="text-primary">.</span>tac
          </span>
          <NavTabs />
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-4 px-3 py-4 lg:px-4 lg:py-6">
        <div>
          <h1 className="font-mono text-2xl font-bold tracking-tight">Panel de comparaciones</h1>
          <p className="text-sm text-muted-foreground">Mismo precio, distinto negocio. Rentabilidad ajustada por video (peso {peso} %).</p>
        </div>

        {result.ganador && (
          <div className="flex items-start gap-3 rounded-md border-2 border-go bg-go/10 p-4 shadow-[0_0_40px_-10px_var(--go)]">
            <Trophy className="mt-0.5 h-6 w-6 shrink-0 text-go" />
            <p className="text-base font-medium">{result.explicacion}.</p>
          </div>
        )}

        <div className={cn("grid gap-4", slots.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2")}>
          {slots.map((s, i) => {
            const row = result.filas.find((f) => f.candidato.modeloId === s.modeloId && f.candidato.precioPublicado === (Number(s.precio.replace(",", ".")) || 0));
            const v = row?.verdict;
            const cal = v?.calculo;
            const win = result.ganador && row === result.ganador;
            return (
              <Panel key={i} className={cn("relative", win && "border-go")}>
                {slots.length > 2 && (
                  <button aria-label="Quitar" onClick={() => setSlots((x) => x.filter((_, j) => j !== i))} className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded hover:bg-accent">
                    <X className="h-4 w-4" />
                  </button>
                )}
                <Label n={String(i + 1).padStart(2, "0")}>{win ? "Ganador" : "Candidato"}</Label>
                <select
                  value={s.modeloId}
                  onChange={(e) => set(i, { modeloId: e.target.value })}
                  className="mb-2 h-12 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus:border-primary"
                >
                  {models.map((m) => (
                    <option key={m.id} value={m.id}>
                      {displayName(m.id)}
                    </option>
                  ))}
                </select>
                <div className="mb-4 flex gap-2">
                  <div className="flex flex-1 items-center rounded-md border border-input bg-background focus-within:border-primary">
                    <span className="pl-3 font-mono text-muted-foreground">S/</span>
                    <input inputMode="decimal" value={s.precio} onChange={(e) => set(i, { precio: e.target.value.replace(/[^\d.,]/g, "") })} className="h-12 w-full bg-transparent px-2 font-mono text-2xl font-semibold outline-none" />
                  </div>
                  <input value={s.etiqueta} onChange={(e) => set(i, { etiqueta: e.target.value })} placeholder="9/10" className="h-12 w-20 rounded-md border border-input bg-background px-2 text-center font-mono outline-none focus:border-primary" />
                </div>

                {v && (
                  <>
                    <div className={cn("mb-3 rounded border-l-4 bg-background/60 px-3 py-2 font-mono text-xl font-bold", TONE[v.color])}>{v.titulo}</div>
                    <VideoScore score={cal?.video.score ?? null} resumen={cal?.video.resumen ?? ""} porVerificar={cal?.video.porVerificar ?? true} />
                    <dl className="mt-3 space-y-1 font-mono text-sm">
                      <Line k="Ajuste por video" v={cal ? (cal.video.score == null ? "por verificar" : (cal.video.ajuste >= 0 ? "+" : "−") + formatSoles(Math.abs(cal.video.ajuste))) : "—"} tone={cal && cal.video.ajuste > 0 ? "text-go" : cal && cal.video.ajuste < 0 ? "text-stop" : ""} />
                      <Line k="Venta ajustada" v={cal ? formatSoles(cal.ventaObjetivo) : "—"} />
                      <Line k="Techo de compra" v={v.techoCompra != null ? formatSoles(v.techoCompra) : "—"} />
                      <Line k="Oferta inicial" v={v.ofertaInicial != null ? formatSoles(v.ofertaInicial) : "—"} />
                      <Line k="Margen ajustado" v={row && Number.isFinite(row.margenAjustado) ? "+" + formatSoles(row.margenAjustado) : "—"} tone="font-bold text-foreground" />
                    </dl>
                    {v.color === "ROJO" && <p className="mt-2 text-xs text-stop">{v.motivos[0]}</p>}
                  </>
                )}
              </Panel>
            );
          })}
        </div>

        {slots.length < 3 && (
          <button
            onClick={() => setSlots((s) => [...s, { modeloId: models[0]?.id ?? "", precio: slots[0]?.precio ?? "", etiqueta: "" }])}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-md border border-dashed border-border text-sm text-muted-foreground hover:border-primary hover:text-primary"
          >
            <Plus className="h-4 w-4" /> Agregar tercer modelo
          </button>
        )}
      </main>
    </div>
  );
}

function VideoScore({ score, resumen, porVerificar }: { score: number | null; resumen: string; porVerificar: boolean }) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <Video className="h-3.5 w-3.5 text-primary" /> Nota de video
        </span>
        <span className="text-foreground">{score == null ? "por verificar" : `${score}/10`}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${(score ?? 0) * 10}%` }} />
      </div>
      <div className="mt-1 text-xs text-muted-foreground">
        {resumen || "Sin datos confirmados"}
        {porVerificar && score != null && " · algunos datos por verificar"}
      </div>
    </div>
  );
}

const Line = ({ k, v, tone }: { k: string; v: string; tone?: string }) => (
  <div className={cn("flex justify-between text-muted-foreground", tone)}>
    <dt>{k}</dt>
    <dd className="tabular-nums">{v}</dd>
  </div>
);
