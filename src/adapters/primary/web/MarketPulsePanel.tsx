import { useEffect, useState } from "react";
import { Radar, Trash2, TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { getContainer } from "@/config/container";
import { displayName, type MarketSnapshot, type PhoneModel } from "@/core/domain/PhoneModel";
import { MarketPulsePolicy, type Amenaza } from "@/core/domain/policies/MarketPulsePolicy";
import { formatSoles } from "@/core/domain/Money";
import { useStreetPrices } from "./stores";
import { Label, Panel } from "./panels";

const AMENAZA: Record<Amenaza, { t: string; c: string }> = {
  DOMINANTE: { t: "Mejor video", c: "border-stop/50 text-stop" },
  PAR: { t: "Mismo nivel", c: "border-warn/50 text-warn" },
  INFERIOR: { t: "Peor video", c: "border-go/50 text-go" },
};
const FIELDS = [
  { k: "piso", l: "Más barato visto" },
  { k: "rapido", l: "Se vende rápido a" },
  { k: "estancado", l: "Se estanca desde" },
] as const;

/** Spectator mode: street prices + rival radar that recalibrate the real ceiling. */
export function MarketPulsePanel({ model, market, precio }: { model: PhoneModel | undefined; market: MarketSnapshot; precio?: number }) {
  const street = useStreetPrices();
  const repo = getContainer().street;
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [rivalEdit, setRivalEdit] = useState<string | null>(null);
  const [rivalDraft, setRivalDraft] = useState("");
  const own = model ? street[model.id] : undefined;
  useEffect(() => {
    setDraft({ piso: own?.piso?.toString() ?? "", rapido: own?.rapido?.toString() ?? "", estancado: own?.estancado?.toString() ?? "" });
  }, [model?.id, own?.actualizado]);

  if (!model)
    return (
      <Panel>
        <Label n="◉">Vista espectador · mercado real</Label>
        <p className="text-sm text-muted-foreground">Elige un modelo para ver sus rivales y anotar los precios que ves en Marketplace.</p>
      </Panel>
    );

  const pulse = MarketPulsePolicy.analyze(model, market, street);
  const save = () => {
    const n = (k: string) => Number((draft[k] ?? "").replace(",", ".")) || undefined;
    repo.set(model.id, { piso: n("piso"), rapido: n("rapido"), estancado: n("estancado") });
  };
  const ajustado = pulse.techoReal < pulse.techoCatalogo;
  const over = precio != null && precio > 0 && precio > pulse.techoReal;
  const lo = Math.min(pulse.techoReal, own?.piso ?? Infinity, precio || Infinity) - 50;
  const hi = Math.max(pulse.ventaCatalogo, own?.estancado ?? 0, precio ?? 0) + 50;
  const pos = (v: number) => `${Math.min(100, Math.max(0, ((v - lo) / (hi - lo)) * 100))}%`;

  return (
    <Panel className="space-y-4">
      <div className="flex items-center justify-between">
        <Label n="◉">Vista espectador · mercado real</Label>
        {own && (
          <button onClick={() => repo.clear(model.id)} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-stop">
            <Trash2 className="h-3.5 w-3.5" /> Borrar
          </button>
        )}
      </div>

      {/* Techo real vs catálogo */}
      <div className="grid grid-cols-2 gap-2">
        <div className="rounded border border-border p-3">
          <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Techo catálogo</div>
          <div className={cn("font-mono text-xl tabular-nums", ajustado && "text-muted-foreground line-through")}>{formatSoles(pulse.techoCatalogo)}</div>
        </div>
        <div className={cn("rounded border p-3", ajustado ? "border-warn/60 bg-warn/5" : "border-go/50 bg-go/5")}>
          <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Techo real (calle)</div>
          <div className={cn("font-mono text-xl font-bold tabular-nums", ajustado ? "text-warn" : "text-go")}>{formatSoles(pulse.techoReal)}</div>
        </div>
      </div>
      {over && (
        <p className="flex items-center gap-1.5 rounded border border-stop/40 bg-stop/5 p-2 text-sm text-stop">
          <TrendingDown className="h-4 w-4 shrink-0" /> Publicado {formatSoles(precio!)} está sobre el techo real. Ofrece máximo {formatSoles(pulse.techoReal)}.
        </p>
      )}

      {/* Termómetro */}
      <div className="relative h-10">
        <div className="absolute inset-x-0 top-4 h-2 rounded-full bg-gradient-to-r from-go via-warn to-stop opacity-70" />
        {[
          { v: pulse.techoReal, l: "Techo", c: "bg-foreground" },
          own?.piso != null && { v: own.piso, l: "Piso", c: "bg-go" },
          own?.rapido != null && { v: own.rapido, l: "Rota", c: "bg-primary" },
          own?.estancado != null && { v: own.estancado, l: "Estanca", c: "bg-stop" },
          precio ? { v: precio, l: "Este", c: "bg-warn" } : null,
        ]
          .filter((x): x is { v: number; l: string; c: string } => !!x)
          .map((x) => (
            <div key={x.l} className="absolute top-2 -translate-x-1/2 text-center" style={{ left: pos(x.v) }}>
              <div className={cn("mx-auto h-6 w-1 rounded", x.c)} />
              <div className="whitespace-nowrap font-mono text-[9px] text-muted-foreground">{x.l} {x.v}</div>
            </div>
          ))}
      </div>

      {/* Indicadores del mismo modelo */}
      <div>
        <div className="mb-1.5 text-xs text-muted-foreground">Lo que ves hoy en Marketplace · {displayName(model.id)}</div>
        <div className="grid grid-cols-3 gap-2">
          {FIELDS.map((f) => (
            <label key={f.k} className="space-y-1">
              <span className="block text-[10px] uppercase tracking-wider text-muted-foreground">{f.l}</span>
              <input
                inputMode="decimal"
                value={draft[f.k] ?? ""}
                placeholder="S/"
                onChange={(e) => setDraft((d) => ({ ...d, [f.k]: e.target.value.replace(/[^\d.,]/g, "") }))}
                onBlur={save}
                onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
                className="h-11 w-full rounded-md border border-input bg-background px-2 font-mono text-sm outline-none focus:border-primary"
              />
            </label>
          ))}
        </div>
        {own && <div className="mt-1 text-[10px] text-muted-foreground">Actualizado {new Date(own.actualizado).toLocaleDateString("es-PE")}</div>}
      </div>

      {pulse.motivos.length > 0 && (
        <ul className="space-y-1 text-sm">
          {pulse.motivos.map((m) => <li key={m} className="text-muted-foreground">▸ {m}</li>)}
        </ul>
      )}

      {/* Radar de rivales */}
      <div>
        <div className="mb-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
          <Radar className="h-3.5 w-3.5 text-primary" /> Rivales en tu rango · tu video {pulse.videoScore ?? "?"}/10 · toca el precio para anotarlo
        </div>
        <div className="max-h-72 space-y-1.5 overflow-y-auto pr-1">
          {pulse.rivales.slice(0, 10).map((r) => (
            <div key={r.id} className={cn("flex items-center gap-2 rounded border border-border p-2", pulse.rivalTope?.id === r.id && "border-stop/60 bg-stop/5")}>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium">{displayName(r.id)}{r.directo && <span className="ml-1 text-[10px] text-primary">· directo</span>}</div>
                <div className="flex items-center gap-2 text-[11px]">
                  <span className="font-mono">🎥 {r.videoScore ?? "?"}</span>
                  <span className={cn("rounded border px-1", AMENAZA[r.amenaza].c)}>{AMENAZA[r.amenaza].t}</span>
                </div>
              </div>
              {rivalEdit === r.id ? (
                <input
                  autoFocus
                  inputMode="decimal"
                  value={rivalDraft}
                  onChange={(e) => setRivalDraft(e.target.value.replace(/[^\d.,]/g, ""))}
                  onBlur={() => {
                    const n = Number(rivalDraft.replace(",", "."));
                    if (n > 0) repo.set(r.id, { ...street[r.id], rapido: n });
                    setRivalEdit(null);
                  }}
                  onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
                  className="h-10 w-24 rounded border border-primary bg-background px-2 text-right font-mono text-sm outline-none"
                />
              ) : (
                <button
                  onClick={() => { setRivalEdit(r.id); setRivalDraft(String(r.precio)); }}
                  className={cn("min-h-10 rounded px-2 text-right font-mono text-sm tabular-nums hover:bg-accent", !r.observado && "text-muted-foreground")}
                >
                  {formatSoles(r.precio)}
                  <div className="text-[9px] uppercase">{r.observado ? "visto" : "catálogo"}</div>
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </Panel>
  );
}
