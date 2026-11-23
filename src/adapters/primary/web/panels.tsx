import { useState, type ReactNode } from "react";
import { Check, ChevronDown, Copy, Lock, Search, ShieldAlert, ShieldCheck, TriangleAlert, Wallet, XOctagon } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { formatSoles } from "@/core/domain/Money";
import { colorOptions, displayName, type MarketSnapshot } from "@/core/domain/PhoneModel";
import type { RiskFlags } from "@/core/domain/Deal";
import type { Verdict, VerdictColor } from "@/core/domain/Verdict";
import type { Triage } from "./useTriage";

export const Label = ({ children, n }: { children: ReactNode; n?: string }) => (
  <div className="mb-2 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
    {n && <span className="text-primary">{n}</span>}
    {children}
  </div>
);

export const Panel = ({ className, children }: { className?: string; children: ReactNode }) => (
  <section className={cn("rounded-md border border-border bg-card/80 p-4 backdrop-blur", className)}>{children}</section>
);

/* ---------- Capital ---------- */
export function CapitalWidget({ t, compact }: { t: Triage; compact?: boolean }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  return (
    <div className={cn("flex items-center justify-between gap-3", compact ? "" : "rounded-md border border-border bg-card/80 p-4")}>
      <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
        <Wallet className="h-4 w-4 text-primary" /> Capital líquido
      </div>
      {editing ? (
        <input
          autoFocus
          inputMode="decimal"
          value={draft}
          onChange={(e) => setDraft(e.target.value.replace(/[^\d.,]/g, ""))}
          onBlur={() => {
            t.setCapital(Number(draft.replace(",", ".")));
            setEditing(false);
          }}
          onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
          className="h-11 w-40 rounded border border-primary bg-background px-2 text-right font-mono text-xl outline-none"
        />
      ) : (
        <button
          onClick={() => {
            setDraft(String(t.capital ?? ""));
            setEditing(true);
          }}
          className="min-h-11 rounded px-2 font-mono text-xl font-semibold tabular-nums hover:bg-accent"
          aria-label="Editar capital"
        >
          {t.capital == null ? "—" : formatSoles(t.capital)}
        </button>
      )}
    </div>
  );
}

/* ---------- Model picker with tags ---------- */
export function ModelPicker({ t, market }: { t: Triage; market: MarketSnapshot }) {
  const [q, setQ] = useState("");
  const models = Object.values(market.market_graph).filter((m) => m.activo);
  const norm = q.trim().toLowerCase();
  const list = norm ? models.filter((m) => displayName(m.id).toLowerCase().includes(norm) || m.tipo.toLowerCase().includes(norm)) : models;
  return (
    <div>
      <div className="relative mb-3">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Buscar modelo…"
          className="h-12 w-full rounded-md border border-input bg-background pl-9 pr-3 text-base outline-none focus:border-primary"
        />
      </div>
      <div className="flex flex-wrap gap-2">
        {list.map((m) => {
          const on = t.modeloId === m.id;
          return (
            <button
              key={m.id}
              onClick={() => t.pickModel(on ? null : m.id)}
              className={cn(
                "min-h-12 rounded-md border px-3 py-1.5 text-left transition-colors",
                on ? "border-primary bg-primary/10 text-foreground" : "border-border bg-background/60 hover:border-muted-foreground",
              )}
            >
              <div className="text-sm font-medium leading-tight">{displayName(m.id)}</div>
              <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                {m.tipo.replace(/_/g, " ")} · {m.liquidez_horas}h
              </div>
            </button>
          );
        })}
        {norm && list.length === 0 && (
          <button
            onClick={() => t.pickModel(null, q)}
            className={cn(
              "min-h-12 rounded-md border border-dashed px-3 text-sm",
              t.textoLibre === q ? "border-stop text-stop" : "border-muted-foreground text-muted-foreground",
            )}
          >
            Modelo no listado: “{q}”
          </button>
        )}
      </div>
    </div>
  );
}

/* ---------- Price ---------- */
export function PriceInput({ t, big }: { t: Triage; big?: boolean }) {
  return (
    <label className="block">
      <Label n="01">Precio publicado (S/)</Label>
      <div className="flex items-center rounded-md border border-input bg-background focus-within:border-primary">
        <span className="pl-4 font-mono text-muted-foreground">S/</span>
        <input
          inputMode="decimal"
          value={t.precio}
          onChange={(e) => t.setPrecio(e.target.value.replace(/[^\d.,]/g, ""))}
          placeholder="0"
          className={cn("w-full bg-transparent px-3 font-mono font-semibold tabular-nums outline-none", big ? "h-16 text-4xl" : "h-14 text-3xl")}
        />
      </div>
    </label>
  );
}

/* ---------- Risks ---------- */
const RISKS: { k: keyof RiskFlags; label: string; kill?: boolean }[] = [
  { k: "pantallaRajada", label: "Pantalla rajada", kill: true },
  { k: "pantallaManchada", label: "Pantalla manchada", kill: true },
  { k: "cuentaVinculada", label: "Cuenta vinculada (Mi / Google / Knox / PayJoy)", kill: true },
  { k: "bloqueoOperadora", label: "Bloqueo de operadora", kill: true },
  { k: "tapaRajada", label: "Tapa trasera rajada" },
  { k: "soloUnChip", label: "Solo 1 chip" },
];

export function RiskSwitches({ t }: { t: Triage }) {
  const colors = t.model ? colorOptions(t.model) : [];
  return (
    <div className="space-y-1">
      {RISKS.map((r) => (
        <label key={r.k} className="flex min-h-12 cursor-pointer items-center justify-between gap-3 rounded px-1 hover:bg-accent/40">
          <span className="flex items-center gap-2 text-sm">
            {r.kill ? <XOctagon className="h-4 w-4 text-stop" /> : <TriangleAlert className="h-4 w-4 text-wait" />}
            {r.label}
          </span>
          <Switch checked={t.flags[r.k]} onCheckedChange={() => t.toggle(r.k)} />
        </label>
      ))}
      {colors.length > 0 && (
        <div className="pt-3">
          <Label n="04">Color</Label>
          <div className="flex flex-wrap gap-2">
            {[...colors, "otro"].map((c) => {
              const on = (t.color ?? "otro") === c;
              return (
                <button
                  key={c}
                  onClick={() => t.setColor(c === "otro" ? undefined : c)}
                  className={cn("min-h-11 rounded-md border px-4 text-sm capitalize", on ? "border-primary bg-primary/10" : "border-border")}
                >
                  {c.replace(/_/g, " ")}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- Verdict HUD ---------- */
const TONE: Record<VerdictColor, { box: string; text: string; Icon: typeof ShieldCheck }> = {
  VERDE: { box: "border-go bg-go/10 shadow-[0_0_40px_-10px_var(--go)]", text: "text-go", Icon: ShieldCheck },
  AMARILLO: { box: "border-wait bg-wait/10 shadow-[0_0_40px_-10px_var(--wait)]", text: "text-wait", Icon: ShieldAlert },
  ROJO: { box: "border-stop bg-stop/10 shadow-[0_0_40px_-10px_var(--stop)]", text: "text-stop", Icon: XOctagon },
};

export function VerdictHUD({ v, compact }: { v: Verdict | null; compact?: boolean }) {
  const [open, setOpen] = useState(false);
  if (!v)
    return (
      <div className={cn("rounded-md border border-dashed border-border bg-card/60 text-center text-muted-foreground", compact ? "p-4" : "p-10")}>
        <div className="font-mono text-xs uppercase tracking-[0.2em]">Esperando objetivo</div>
        <div className="mt-1 text-sm">Elige un modelo y escribe el precio</div>
      </div>
    );
  const tone = TONE[v.color];
  const dim = v.color === "VERDE" && v.sinCaja;
  return (
    <div role="status" aria-live="polite" className={cn("rounded-md border-2 transition-all", tone.box, dim && "opacity-75")}>
      <button onClick={() => setOpen((o) => !o)} className={cn("w-full text-left", compact ? "p-3" : "p-6")}>
        <div className="flex items-center gap-3">
          <tone.Icon className={cn(tone.text, compact ? "h-8 w-8" : "h-12 w-12")} />
          <div className={cn("font-mono font-bold tracking-tight", tone.text, compact ? "text-2xl" : "text-5xl xl:text-6xl")}>{v.titulo}</div>
          <ChevronDown className={cn("ml-auto h-5 w-5 text-muted-foreground transition-transform", open && "rotate-180")} />
        </div>
        {v.ofertaInicial != null ? (
          <div className={cn("grid grid-cols-3 gap-3", compact ? "mt-2" : "mt-6")}>
            <Stat label="Ofrece" value={formatSoles(v.ofertaInicial)} big={!compact} accent={tone.text} />
            <Stat label="Margen" value={"+" + formatSoles(v.margenEnOferta ?? 0)} big={!compact} />
            <Stat label="Límite" value={formatSoles(v.techoCompra ?? 0)} big={!compact} muted />
          </div>
        ) : (
          <ul className={cn("space-y-1 text-sm", compact ? "mt-2" : "mt-4 text-base")}>
            {v.motivos.slice(0, 3).map((m) => (
              <li key={m} className="flex gap-2">
                <span className={tone.text}>▸</span>
                {m}
              </li>
            ))}
          </ul>
        )}
        {!compact && <PriceGauge v={v} />}
        {v.alertaLiquidez && (
          <div className="mt-3 flex items-center gap-2 rounded border border-wait/60 bg-wait/10 px-3 py-2 text-sm text-wait">
            <TriangleAlert className="h-4 w-4" /> Falta de liquidez para esta operación
          </div>
        )}
      </button>
      {open && v.calculo && (
        <div className="border-t border-border px-6 py-4 font-mono text-sm">
          <Row k="Venta objetivo base" v={formatSoles(v.calculo.ventaBase)} />
          <Row
            k={`Ajuste por video (peso ${Math.round(v.calculo.video.peso * 100)} %)${v.calculo.video.score != null ? ` · nota ${v.calculo.video.score}/10` : ""}`}
            v={v.calculo.video.score == null ? "por verificar" : (v.calculo.video.ajuste >= 0 ? "+" : "−") + formatSoles(Math.abs(v.calculo.video.ajuste))}
            className={v.calculo.video.ajuste > 0 ? "text-go" : v.calculo.video.ajuste < 0 ? "text-stop" : ""}
          />
          <Row k="Venta objetivo ajustada" v={formatSoles(v.calculo.ventaObjetivo)} />
          <Row k="Caza máximo (+video)" v={formatSoles(v.calculo.cazaMaximo)} />
          <Row k="Venta − margen mínimo" v={formatSoles(v.calculo.techoPorMargen)} />
          <Row k="Techo base" v={formatSoles(v.calculo.techoBase)} />
          {v.calculo.castigos.map((c) => (
            <Row key={c.label} k={c.label} v={"−" + formatSoles(c.monto)} className="text-stop" />
          ))}
          <Row k="Techo final" v={formatSoles(v.calculo.techoFinal)} className="font-bold text-foreground" />
          <div className="mt-2 text-[11px] text-muted-foreground">Regla decisiva: {v.reglaId}</div>
        </div>
      )}
    </div>
  );
}

/** Interactive price simulator: drag to preview margin, ROI or distance to ceiling. */
type GaugeMetric = "margen" | "roi" | "techo";
export function PriceGauge({ v }: { v: Verdict }) {
  const oferta = v.ofertaInicial ?? v.ofertaGauge;
  const { techoCompra: techo, limiteNegociable: lim, precioPublicado: p } = v;
  const venta = v.calculo?.ventaObjetivo ?? (p != null && v.margenEnPublicado != null ? p + v.margenEnPublicado : undefined);
  const [sim, setSim] = useState<number | null>(null);
  const [metric, setMetric] = useState<GaugeMetric>("margen");
  if (oferta == null || techo == null || lim == null || p == null) return null;
  const max = Math.ceil(Math.max(lim * 1.15, p * 1.05) / 10) * 10;
  const pctN = (n: number) => Math.min(100, Math.max(0, (n / max) * 100));
  const pct = (n: number) => `${pctN(n)}%`;
  const x = sim ?? p;
  const margen = venta != null ? venta - x : null;
  const roi = margen != null && x > 0 ? (margen / x) * 100 : null;
  const dTecho = techo - x;
  const zona = x <= oferta ? { n: "Zona caza", c: "text-go" } : x <= techo ? { n: "Negociable", c: "text-go" } : x <= lim ? { n: "Riesgo", c: "text-wait" } : { n: "Inflado", c: "text-stop" };
  const main = metric === "margen" ? (margen == null ? "—" : `${margen >= 0 ? "+" : ""}${formatSoles(margen)}`)
    : metric === "roi" ? (roi == null ? "—" : `${roi.toFixed(0)}%`)
    : `${dTecho >= 0 ? "-" : "+"}${formatSoles(Math.abs(dTecho))} ${dTecho >= 0 ? "bajo techo" : "sobre techo"}`;
  return (
    <div className="mt-6">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Simulador · arrastra para probar un precio</span>
        <div className="flex gap-1">
          {([ ["margen", "Margen S/"], ["roi", "ROI %"], ["techo", "Δ Techo"] ] as const).map(([k, l]) => (
            <button key={k} type="button" onClick={() => setMetric(k)}
              className={cn("rounded border px-2 py-0.5 font-mono text-[10px] uppercase", metric === k ? "border-primary text-primary" : "border-border text-muted-foreground")}>{l}</button>
          ))}
          {sim != null && <button type="button" onClick={() => setSim(null)} className="rounded border border-border px-2 py-0.5 font-mono text-[10px] uppercase text-muted-foreground">Reset</button>}
        </div>
      </div>
      <div className="relative h-14">
        <div className="absolute -translate-x-1/2 whitespace-nowrap rounded border border-border bg-card px-2 py-1 text-center shadow transition-[left] duration-150" style={{ left: `clamp(70px, ${pct(x)}, calc(100% - 70px))` }}>
          <div className={cn("font-mono text-sm font-bold tabular-nums", zona.c)}>{main}</div>
          <div className="font-mono text-[9px] uppercase text-muted-foreground">{formatSoles(x)} · {zona.n}</div>
        </div>
      </div>
      <div className="relative">
        <div className="relative h-3 overflow-hidden rounded-full bg-muted">
          <div className="absolute inset-y-0 left-0 bg-go" style={{ width: pct(oferta) }} />
          <div className="absolute inset-y-0 bg-go/60" style={{ left: pct(oferta), width: `calc(${pct(techo)} - ${pct(oferta)})` }} />
          <div className="absolute inset-y-0 bg-wait/70" style={{ left: pct(techo), width: `calc(${pct(lim)} - ${pct(techo)})` }} />
          <div className="absolute inset-y-0 right-0 bg-stop/70" style={{ left: pct(lim) }} />
          <div className="absolute inset-y-0 w-0.5 bg-foreground/50" style={{ left: pct(p) }} title="Publicado" />
        </div>
        <input type="range" aria-label="Simular precio" min={0} max={max} step={10} value={x}
          onChange={(e) => setSim(Number(e.target.value))}
          className="absolute inset-0 h-3 w-full cursor-grab appearance-none bg-transparent accent-foreground [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-background [&::-webkit-slider-thumb]:bg-foreground" />
      </div>
      <div className="relative mt-1 h-4 font-mono text-[9px] uppercase text-muted-foreground">
        <span className="absolute -translate-x-1/2" style={{ left: pct(p) }}>▲ Publicado</span>
      </div>
      <div className="mt-1 grid grid-cols-3 gap-2 font-mono text-[10px] uppercase tracking-wider">
        <button type="button" onClick={() => setSim(oferta)} className="text-left text-go">Caza ≤ {formatSoles(oferta)}</button>
        <button type="button" onClick={() => setSim(techo)} className="text-center text-wait">Techo {formatSoles(techo)}</button>
        <button type="button" onClick={() => setSim(lim)} className="text-right text-stop">Inflado &gt; {formatSoles(lim)}</button>
      </div>
    </div>
  );
}

const Stat = ({ label, value, big, accent, muted }: { label: string; value: string; big?: boolean; accent?: string; muted?: boolean }) => (
  <div>
    <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">{label}</div>
    <div className={cn("font-mono font-semibold tabular-nums", big ? "text-2xl xl:text-3xl" : "text-lg", accent, muted && "text-muted-foreground")}>{value}</div>
  </div>
);
const Row = ({ k, v, className }: { k: string; v: string; className?: string }) => (
  <div className={cn("flex justify-between py-0.5 text-muted-foreground", className)}>
    <span>{k}</span>
    <span className="tabular-nums">{v}</span>
  </div>
);

/* ---------- Ladder ---------- */
export function OfferLadder({ v }: { v: Verdict }) {
  if (!v.escalera?.length || v.color === "ROJO") return null;
  return (
    <div>
      <div className="flex flex-wrap items-center gap-1.5">
        {v.escalera.map((s, i) => {
          const last = i === v.escalera!.length - 1;
          return (
            <div key={s} className="flex items-center gap-1.5">
              <div
                className={cn(
                  "rounded border px-3 py-2 font-mono text-sm tabular-nums",
                  i === 0 && "border-primary text-primary",
                  last && "border-stop bg-stop/10 text-stop",
                  !last && i !== 0 && "border-border",
                )}
              >
                {s}
                {last && <span className="ml-1.5 text-[10px] font-bold">LÍMITE</span>}
              </div>
              {!last && <span className="text-muted-foreground">→</span>}
            </div>
          );
        })}
      </div>
      <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
        <Lock className="h-3.5 w-3.5" /> El límite es tuyo, no lo reveles. Si no acepta el último escalón, levántate.
      </p>
    </div>
  );
}

/* ---------- Scripts ---------- */
export function ScriptPanel({ v }: { v: Verdict }) {
  const [copied, setCopied] = useState<string | null>(null);
  if (!v.guion) return null;
  const copy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(id);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      /* ignore */
    }
  };
  return (
    <div className="space-y-2">
      {v.guion.map((g) => (
        <div key={g.id} className="flex items-start gap-3 rounded-md border border-border bg-background/60 p-3">
          <div className="flex-1">
            <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-primary">{g.label}</div>
            <p className="mt-1 text-sm leading-relaxed">{g.texto}</p>
          </div>
          <button
            onClick={() => copy(g.id, g.texto)}
            aria-label={`Copiar ${g.label}`}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded border border-border hover:border-primary hover:text-primary"
          >
            {copied === g.id ? <Check className="h-4 w-4 text-go" /> : <Copy className="h-4 w-4" />}
          </button>
        </div>
      ))}
    </div>
  );
}

/* ---------- Inspection checklist ---------- */
const BASE = ["IMEI coincide con caja (*#06#)", "Cuenta Google cerrada", "Sin financiamiento PayJoy", "Táctil, cámaras, parlantes, carga"];
const EXTRA: Record<string, string> = {
  cuenta_mi: "Cuenta Mi cerrada (obligatorio)",
  knox: "Sin bloqueo Knox (obligatorio)",
  payjoy: "Sin PayJoy (obligatorio)",
};
export function InspectionChecklist({ v, t }: { v: Verdict | null; t: Triage }) {
  const [done, setDone] = useState<Record<string, boolean>>({});
  const items = [...(v?.checklist ?? t.model?.checklist_obligatorio ?? []).map((k) => EXTRA[k] ?? k), ...BASE];
  const nota = v?.notaModelo ?? t.model?.notas;
  return (
    <div>
      <ul className="space-y-1">
        {items.map((i) => (
          <li key={i}>
            <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded px-1 text-sm hover:bg-accent/40">
              <input type="checkbox" checked={!!done[i]} onChange={() => setDone((d) => ({ ...d, [i]: !d[i] }))} className="h-5 w-5 accent-[var(--go)]" />
              <span className={cn(done[i] && "text-muted-foreground line-through", i.includes("obligatorio") && "font-medium text-wait")}>{i}</span>
            </label>
          </li>
        ))}
      </ul>
      {nota && (
        <div className="mt-3 rounded border-l-2 border-primary bg-primary/5 px-3 py-2 text-sm">
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-primary">Tip de cacería · </span>
          {nota}
        </div>
      )}
    </div>
  );
}
