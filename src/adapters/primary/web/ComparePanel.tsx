import { useMemo, useState, type ReactNode } from "react";
import { AlertTriangle, Plus, Trophy, Video, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { getContainer } from "@/config/container";
import { formatSoles } from "@/core/domain/Money";
import { displayName, type MarketSnapshot, type PhoneModel } from "@/core/domain/PhoneModel";
import type { CompareCandidate, CompareRow } from "@/core/ports/inbound/ICompareUseCase";
import type { CalcBreakdown, Verdict } from "@/core/domain/Verdict";
import { cn } from "@/lib/utils";
import { NavTabs } from "./NavTabs";
import { Label, Panel } from "./panels";
import { ModelPicker } from "./ModelPicker";
import { useCapital } from "./stores";

interface Slot {
  modeloId: string;
  precio: string;
  etiqueta: string;
}

type PriceMode = "individual" | "igualado";

const TONE = { VERDE: "text-go border-go", AMARILLO: "text-wait border-wait", ROJO: "text-stop border-stop" } as const;
const initialSlots: Slot[] = [
  { modeloId: "HONOR_MAGIC7_LITE", precio: "", etiqueta: "" },
  { modeloId: "HONOR_MAGIC8_LITE", precio: "", etiqueta: "" },
];

const parsePrice = (value: string) => Number(value.replace(",", ".")) || 0;
const signedSoles = (value: number | null) =>
  value == null ? "—" : `${value >= 0 ? "+" : "−"}${formatSoles(Math.abs(value))}`;

export function ComparePanel({ market }: { market: MarketSnapshot }) {
  const c = getContainer();
  const capital = useCapital();
  const models = Object.values(market.market_graph).filter((m) => m.activo);
  const [slots, setSlots] = useState<Slot[]>(initialSlots);
  const [priceMode, setPriceMode] = useState<PriceMode>("individual");
  const [commonPrice, setCommonPrice] = useState("");
  const setSlot = (i: number, patch: Partial<Slot>) => setSlots((current) => current.map((slot, j) => (j === i ? { ...slot, ...patch } : slot)));

  const result = useMemo(() => {
    const candidates: CompareCandidate[] = slots.map((slot, index) => ({
      id: String(index),
      modeloId: slot.modeloId,
      precioPublicado: parsePrice(priceMode === "igualado" ? commonPrice : slot.precio),
      ...(slot.etiqueta.trim() ? { etiqueta: slot.etiqueta.trim() } : {}),
    }));
    return c.compare.compare(candidates, capital ?? 0, market);
  }, [c, slots, priceMode, commonPrice, capital, market]);

  const peso = Math.round((market.config_global.peso_video ?? 0) * 100);
  const validCount = result.filas.length;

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

      <main className="mx-auto max-w-7xl space-y-5 px-3 py-4 lg:px-4 lg:py-6">
        <div>
          <h1 className="font-mono text-2xl font-bold">Comparar modelos</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Video y rentabilidad se evalúan por separado. El factor de video usa {peso}% de la metodología.
          </p>
        </div>

        <section className="flex flex-col gap-3 border-y border-border py-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Label n="01">Precio a comparar</Label>
            <ToggleGroup
              type="single"
              value={priceMode}
              onValueChange={(value) => {
                if (value === "individual" || value === "igualado") setPriceMode(value);
              }}
              variant="outline"
              aria-label="Modo de comparación de precios"
              className="justify-start"
            >
              <ToggleGroupItem value="individual" aria-label="Comparar precios de anuncios reales">Anuncios reales</ToggleGroupItem>
              <ToggleGroupItem value="igualado" aria-label="Comparar los modelos al mismo precio">Mismo precio</ToggleGroupItem>
            </ToggleGroup>
          </div>
          {priceMode === "igualado" && (
            <label className="block w-full sm:max-w-xs">
              <span className="mb-1 block text-xs text-muted-foreground">Precio publicado común (S/)</span>
              <div className="flex items-center rounded-md border border-input bg-background focus-within:border-primary">
                <span className="pl-3 font-mono text-muted-foreground">S/</span>
                <input
                  aria-label="Precio publicado común"
                  inputMode="decimal"
                  value={commonPrice}
                  onChange={(event) => setCommonPrice(event.target.value.replace(/[^\d.,]/g, ""))}
                  placeholder="Ingresa el precio"
                  className="h-11 w-full bg-transparent px-2 font-mono text-xl font-semibold outline-none"
                />
              </div>
            </label>
          )}
        </section>

        {validCount >= 2 && (
          <div className="grid gap-3 md:grid-cols-2" aria-live="polite">
            <Outcome
              icon={<Video className="h-5 w-5" />}
              label="Mayor nota de video"
              winner={result.ganadorVideo}
              detail={result.explicacionVideo}
              tone="text-primary"
            />
            <Outcome
              icon={<Trophy className="h-5 w-5" />}
              label="Mejor oportunidad al precio ingresado"
              winner={result.ganador}
              detail={result.ganador ? result.explicacion : "Ninguna opción supera las reglas de compra."}
              tone={result.ganador ? "text-go" : "text-stop"}
            />
          </div>
        )}

        <div className={cn("grid items-start gap-4", slots.length === 3 ? "xl:grid-cols-3" : "lg:grid-cols-2")}>
          {slots.map((slot, index) => {
            const row = result.filas.find((candidate) => candidate.candidato.id === String(index));
            const verdict = row?.verdict;
            const model = market.market_graph[slot.modeloId];
            const videoWinner = row != null && row === result.ganadorVideo;
            const buyWinner = row != null && row === result.ganador;
            return (
              <Panel key={index} className={cn("relative space-y-4", buyWinner && "border-go", videoWinner && !buyWinner && "border-primary")}>
                {slots.length > 2 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Quitar candidato ${index + 1}`}
                    onClick={() => setSlots((current) => current.filter((_, itemIndex) => itemIndex !== index))}
                    className="absolute right-2 top-2"
                  >
                    <X />
                  </Button>
                )}
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pr-10">
                  <Label n={String(index + 1).padStart(2, "0")}>{buyWinner ? "Mejor compra" : videoWinner ? "Mejor video" : "Candidato"}</Label>
                  {videoWinner && buyWinner && <span className="text-xs font-semibold text-primary">Lidera en ambos</span>}
                </div>

                <ModelPicker cfg={market.config_global} models={models} value={slot.modeloId} onChange={(modeloId) => setSlot(index, { modeloId })} />

                {row?.precioProvisional && (
                  <div className="flex items-start gap-2 border-l-2 border-wait px-3 py-2 text-xs text-wait" role="status">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>El rango base de este modelo es provisional; confirma los precios en calle. Tu precio de anuncio es independiente.</span>
                  </div>
                )}
                {!row && model?._asumido && (
                  <div className="flex items-start gap-2 border-l-2 border-wait px-3 py-2 text-xs text-wait" role="status">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>El rango base de este modelo es provisional; confirma los precios en calle.</span>
                  </div>
                )}

                <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_7rem]">
                  {priceMode === "individual" ? (
                    <label className="block">
                      <span className="mb-1 block text-xs text-muted-foreground">Precio publicado (S/)</span>
                      <div className="flex items-center rounded-md border border-input bg-background focus-within:border-primary">
                        <span className="pl-3 font-mono text-muted-foreground">S/</span>
                        <input
                          aria-label={`Precio publicado de ${displayName(slot.modeloId)}`}
                          inputMode="decimal"
                          value={slot.precio}
                          onChange={(event) => setSlot(index, { precio: event.target.value.replace(/[^\d.,]/g, "") })}
                          placeholder="Precio del anuncio"
                          className="h-12 w-full bg-transparent px-2 font-mono text-xl font-semibold outline-none"
                        />
                      </div>
                    </label>
                  ) : (
                    <div className="rounded-md border border-border px-3 py-2">
                      <div className="text-xs text-muted-foreground">Precio comparado</div>
                      <div className="font-mono text-xl font-semibold">{parsePrice(commonPrice) > 0 ? formatSoles(parsePrice(commonPrice)) : "—"}</div>
                    </div>
                  )}
                  <label className="block">
                    <span className="mb-1 block text-xs text-muted-foreground">Estado</span>
                    <input
                      aria-label={`Estado del equipo ${index + 1}`}
                      value={slot.etiqueta}
                      onChange={(event) => setSlot(index, { etiqueta: event.target.value })}
                      placeholder="9/10"
                      className="h-12 w-full rounded-md border border-input bg-background px-2 text-center font-mono outline-none focus:border-primary"
                    />
                  </label>
                </div>

                {verdict ? (
                  <>
                    <div className={cn("border-l-4 bg-background/60 px-3 py-2", TONE[verdict.color])}>
                      <div className="font-mono text-lg font-bold">{verdict.titulo}</div>
                      <p className="mt-1 text-xs text-muted-foreground">{verdict.motivos[0]}</p>
                    </div>
                    <VideoDetails model={model} calc={verdict.calculo} />
                    <Economics row={row} verdict={verdict} />
                  </>
                ) : (
                  <p className="border-t border-border pt-3 text-sm text-muted-foreground">
                    Ingresa el precio publicado para calcular el veredicto y comparar el margen.
                  </p>
                )}
              </Panel>
            );
          })}
        </div>

        {validCount === 1 && <p className="text-center text-sm text-muted-foreground">Completa el precio del otro modelo para ver ambos resultados.</p>}

        {slots.length < 3 && (
          <Button
            type="button"
            variant="outline"
            onClick={() => setSlots((current) => [...current, { modeloId: models[0]?.id ?? "", precio: "", etiqueta: "" }])}
            className="min-h-12 w-full border-dashed text-muted-foreground"
          >
            <Plus /> Agregar tercer modelo
          </Button>
        )}
      </main>
    </div>
  );
}

function Outcome({
  icon,
  label,
  winner,
  detail,
  tone,
}: {
  icon: ReactNode;
  label: string;
  winner: CompareRow | null;
  detail: string;
  tone: string;
}) {
  return (
    <section className="flex min-h-24 items-start gap-3 border-l-2 border-border bg-card/50 px-4 py-3">
      <span className={cn("mt-0.5 shrink-0", tone)}>{icon}</span>
      <div className="min-w-0">
        <div className="text-xs font-semibold uppercase text-muted-foreground">{label}</div>
        <div className={cn("mt-1 font-mono text-base font-bold", tone)}>{winner?.nombre ?? "Sin ganador claro"}</div>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{detail}</p>
      </div>
    </section>
  );
}

function VideoDetails({ model, calc }: { model: PhoneModel | undefined; calc: CalcBreakdown | undefined }) {
  if (!calc) return <p className="text-sm text-muted-foreground">Datos de video no disponibles para este veredicto.</p>;
  const video = model?.video;
  const parts = calc.video.desglose;
  const rows = [
    { label: "Resolución", value: specValue(video?.max_res), points: parts.resolucion },
    { label: "Cuadros por segundo", value: specValue(video?.max_fps, " fps"), points: parts.fps },
    { label: "Estabilizador OIS", value: specValue(video?.ois), points: parts.ois },
    { label: "HDR", value: specValue(video?.hdr), points: parts.hdr },
  ];
  const score = calc.video.score;
  return (
    <section aria-label="Perfil de video">
      <div className="mb-2 flex items-center justify-between gap-2">
        <Label><Video className="h-3.5 w-3.5 text-primary" /> Perfil de video</Label>
        <span className="font-mono text-sm font-bold">{score == null ? "— / 10" : `${score} / 10`}</span>
      </div>
      <div className="mb-3 h-2 overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-primary transition-all duration-300" style={{ width: `${Math.max(0, Math.min(100, (score ?? 0) * 10))}%` }} />
      </div>
      <dl className="divide-y divide-border/70 border-y border-border/70 text-xs">
        {rows.map((item) => (
          <div key={item.label} className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2 py-1.5">
            <dt className="text-muted-foreground">{item.label}</dt>
            <dd className="text-right font-medium">{item.value}</dd>
            <dd className="min-w-16 text-right font-mono text-muted-foreground">{item.points == null ? "—" : `+${formatPoints(item.points)} pts`}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-xs text-muted-foreground">
        {calc.video.porVerificar ? "La nota usa solo datos confirmados; hay especificaciones pendientes." : "Nota completa según las especificaciones cargadas."}
      </p>
    </section>
  );
}

function Economics({ row, verdict }: { row: CompareRow | undefined; verdict: Verdict }) {
  const calc = verdict.calculo;
  if (!row || !calc) return null;
  return (
    <section aria-label="Rentabilidad estimada">
      <Label n="02">Números de la operación</Label>
      <dl className="space-y-1 font-mono text-xs sm:text-sm">
        <Line k="Precio publicado" v={formatSoles(row.candidato.precioPublicado)} />
        <Line k="Venta objetivo ajustada" v={formatSoles(calc.ventaObjetivo)} />
        <Line k="Oferta inicial" v={verdict.ofertaInicial == null ? "—" : formatSoles(verdict.ofertaInicial)} />
        <Line k="Techo de compra" v={verdict.techoCompra == null ? "—" : formatSoles(verdict.techoCompra)} />
        <Line k="Margen si compras al publicado" v={signedSoles(row.margenAlPublicado)} tone="font-semibold text-foreground" />
        <Line k="Margen si consigues la oferta" v={signedSoles(row.margenAOfertaInicial)} tone="font-semibold text-foreground" />
      </dl>
      <p className="mt-2 text-[11px] text-muted-foreground">Estimación antes de otros gastos. No reemplaza las reglas duras del veredicto.</p>
    </section>
  );
}

function specValue(value: string | number | boolean | undefined, suffix = ""): string {
  if (value === undefined || value === "por_verificar") return "Por verificar";
  if (typeof value === "boolean") return value ? "Sí" : "No";
  return `${value}${suffix}`;
}

function formatPoints(value: number): string {
  return value.toLocaleString("es-PE", { maximumFractionDigits: 1 });
}

const Line = ({ k, v, tone }: { k: string; v: string; tone?: string }) => (
  <div className={cn("flex justify-between gap-3 text-muted-foreground", tone)}>
    <dt>{k}</dt>
    <dd className="shrink-0 tabular-nums">{v}</dd>
  </div>
);