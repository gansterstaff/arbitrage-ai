import { useEffect, useState } from "react";
import { ChevronDown, Radar, Trash2, TrendingDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";
import { getContainer } from "@/config/container";
import { displayName, type MarketSnapshot, type PhoneModel } from "@/core/domain/PhoneModel";
import { MarketPulsePolicy, type Amenaza } from "@/core/domain/policies/MarketPulsePolicy";
import { formatSoles } from "@/core/domain/Money";
import { useStreetPrices } from "./stores";
import { Label, Panel } from "./panels";

const AMENAZA: Record<Amenaza, { t: string; c: string }> = {
  DOMINANTE: { t: "Mejor video", c: "border-stop/50 text-stop" },
  PAR: { t: "Mismo nivel", c: "border-wait/50 text-wait" },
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
    setDraft({
      piso: own?.piso?.toString() ?? "",
      rapido: own?.rapido?.toString() ?? "",
      estancado: own?.estancado?.toString() ?? "",
    });
  }, [model?.id, own?.actualizado]);

  if (!model) return null;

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
  const marks = [
    { v: pulse.techoReal, l: "Techo real", c: "bg-foreground" },
    own?.piso != null && { v: own.piso, l: "Piso activo", c: "bg-go" },
    own?.rapido != null && { v: own.rapido, l: "Rotación rápida", c: "bg-primary" },
    own?.estancado != null && { v: own.estancado, l: "Zona estancada", c: "bg-stop" },
    precio != null && precio > 0 ? { v: precio, l: "Anuncio actual", c: "bg-wait" } : null,
  ].filter((x): x is { v: number; l: string; c: string } => Boolean(x));

  return (
    <Collapsible defaultOpen className="w-full">
      <Panel className="space-y-4">
        <div className="flex items-start gap-2">
          <CollapsibleTrigger asChild>
            <Button type="button" variant="ghost" className="h-auto min-h-12 min-w-0 flex-1 justify-between px-1 py-1 text-left">
              <span className="min-w-0">
                <span className="block font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">Vista espectador · mercado real</span>
                <span className="mt-1 flex flex-wrap items-center gap-x-1.5 text-sm">
                  <span>Techo de calle</span>
                  <span className={cn("font-mono font-semibold tabular-nums", ajustado ? "text-wait" : "text-go")}>{formatSoles(pulse.techoReal)}</span>
                  <span className="text-muted-foreground">· {pulse.rivales.length} rivales</span>
                </span>
              </span>
              <ChevronDown className="ml-2 shrink-0 text-muted-foreground" />
            </Button>
          </CollapsibleTrigger>
          {own && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Borrar precios de calle de ${displayName(model.id)}`}
              title="Borrar precios anotados"
              onClick={() => repo.clear(model.id)}
              className="mt-1 shrink-0 text-muted-foreground hover:text-stop"
            >
              <Trash2 />
            </Button>
          )}
        </div>

        <CollapsibleContent className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded border border-border p-3">
              <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Techo catálogo</div>
              <div className={cn("font-mono text-xl tabular-nums", ajustado && "text-muted-foreground line-through")}>{formatSoles(pulse.techoCatalogo)}</div>
            </div>
            <div className={cn("rounded border p-3", ajustado ? "border-wait/60 bg-wait/5" : "border-go/50 bg-go/5")}>
              <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Techo real (calle)</div>
              <div className={cn("font-mono text-xl font-bold tabular-nums", ajustado ? "text-wait" : "text-go")}>{formatSoles(pulse.techoReal)}</div>
            </div>
          </div>

          {over && precio != null && (
            <p className="flex items-center gap-1.5 rounded border border-stop/40 bg-stop/5 p-2 text-sm text-stop">
              <TrendingDown className="h-4 w-4 shrink-0" /> Publicado {formatSoles(precio)} está sobre el techo real. Ofrece máximo {formatSoles(pulse.techoReal)}.
            </p>
          )}

          <div aria-label="Termómetro de precios" className="space-y-2">
            <div className="relative h-8">
              <div className="absolute inset-x-0 top-3 h-2 rounded-full bg-gradient-to-r from-go via-wait to-stop opacity-70" />
              {marks.map((mark) => (
                <span
                  key={mark.l}
                  aria-hidden="true"
                  title={`${mark.l}: ${formatSoles(mark.v)}`}
                  className={cn("absolute top-1 h-6 w-1 -translate-x-1/2 rounded", mark.c)}
                  style={{ left: pos(mark.v) }}
                />
              ))}
            </div>
            <ul className="grid grid-cols-2 gap-x-3 gap-y-1.5 sm:grid-cols-3">
              {marks.map((mark) => (
                <li key={mark.l} className="flex min-w-0 items-center gap-1.5 text-[10px] text-muted-foreground">
                  <span aria-hidden="true" className={cn("h-2 w-2 shrink-0 rounded-full", mark.c)} />
                  <span className="min-w-0 flex-1 truncate">{mark.l}</span>
                  <span className="shrink-0 font-mono tabular-nums">{formatSoles(mark.v)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <Label n="◉">Lo que ves hoy · {displayName(model.id)}</Label>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {FIELDS.map((field) => (
                <label key={field.k} className="space-y-1">
                  <span className="block text-[10px] uppercase tracking-wider text-muted-foreground">{field.l}</span>
                  <input
                    aria-label={field.l}
                    inputMode="decimal"
                    value={draft[field.k] ?? ""}
                    placeholder="S/"
                    onChange={(event) => setDraft((current) => ({ ...current, [field.k]: event.target.value.replace(/[^\d.,]/g, "") }))}
                    onBlur={save}
                    onKeyDown={(event) => event.key === "Enter" && (event.target as HTMLInputElement).blur()}
                    className="h-11 w-full rounded-md border border-input bg-background px-2 font-mono text-sm outline-none focus:border-primary"
                  />
                </label>
              ))}
            </div>
            {own && <div className="mt-1 text-[10px] text-muted-foreground">Actualizado {new Date(own.actualizado).toLocaleDateString("es-PE")}</div>}
          </div>

          {pulse.motivos.length > 0 && (
            <ul className="space-y-1 text-sm">
              {pulse.motivos.map((reason) => <li key={reason} className="text-muted-foreground">▸ {reason}</li>)}
            </ul>
          )}

          <div>
            <div className="mb-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
              <Radar className="h-3.5 w-3.5 text-primary" /> Rivales en tu rango · tu video {pulse.videoScore ?? "?"}/10
            </div>
            <div className="max-h-72 space-y-1.5 overflow-y-auto pr-1">
              {pulse.rivales.slice(0, 10).map((rival) => (
                <div key={rival.id} className={cn("flex items-center gap-2 rounded border border-border p-2", pulse.rivalTope?.id === rival.id && "border-stop/60 bg-stop/5")}>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">
                      {displayName(rival.id)}{rival.directo && <span className="ml-1 text-[10px] text-primary">· directo</span>}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="font-mono">🎥 {rival.videoScore ?? "?"}</span>
                      <span className={cn("rounded border px-1", AMENAZA[rival.amenaza].c)}>{AMENAZA[rival.amenaza].t}</span>
                    </div>
                  </div>
                  {rivalEdit === rival.id ? (
                    <input
                      autoFocus
                      aria-label={`Precio observado de ${displayName(rival.id)}`}
                      inputMode="decimal"
                      value={rivalDraft}
                      onChange={(event) => setRivalDraft(event.target.value.replace(/[^\d.,]/g, ""))}
                      onBlur={() => {
                        const amount = Number(rivalDraft.replace(",", "."));
                        if (amount > 0) repo.set(rival.id, { ...street[rival.id], rapido: amount });
                        setRivalEdit(null);
                      }}
                      onKeyDown={(event) => event.key === "Enter" && (event.target as HTMLInputElement).blur()}
                      className="h-10 w-24 rounded border border-primary bg-background px-2 text-right font-mono text-sm outline-none"
                    />
                  ) : (
                    <Button
                      type="button"
                      variant="ghost"
                      aria-label={`Anotar precio de ${displayName(rival.id)}`}
                      onClick={() => { setRivalEdit(rival.id); setRivalDraft(String(rival.precio)); }}
                      className={cn("h-auto min-h-10 shrink-0 flex-col gap-0 rounded px-2 py-1 text-right font-mono text-sm tabular-nums", !rival.observado && "text-muted-foreground")}
                    >
                      <span>{formatSoles(rival.precio)}</span>
                      <span className="text-[9px] uppercase">{rival.observado ? "visto" : "catálogo"}</span>
                    </Button>
                  )}
                </div>
              ))}
              {pulse.rivales.length === 0 && <p className="py-2 text-sm text-muted-foreground">No hay rivales registrados en este rango.</p>}
            </div>
          </div>
        </CollapsibleContent>
      </Panel>
    </Collapsible>
  );
}