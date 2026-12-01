import { useState } from "react";
import { BookmarkPlus, Check, RotateCcw, ShoppingCart } from "lucide-react";
import type { MarketSnapshot } from "@/core/domain/PhoneModel";
import { useTriage } from "./useTriage";
import { Brand, NavTabs } from "./NavTabs";
import { MarketPulsePanel } from "./MarketPulsePanel";
import { CapitalWidget, InspectionChecklist, Label, ModelPicker, OfferLadder, Panel, PriceInput, RiskSwitches, ScriptPanel, VerdictHUD } from "./panels";

export function TriageCockpit({ market }: { market: MarketSnapshot }) {
  const t = useTriage(market);
  const v = t.verdict;

  const tactical = v && v.color !== "ROJO" && (
    <>
      <Panel>
        <Label n="▸">Escalera de ofertas · de 10 en 10</Label>
        <OfferLadder v={v} />
      </Panel>
      {v.guion && (
        <Panel>
          <Label n="▸">Guion táctico · WhatsApp</Label>
          <ScriptPanel v={v} />
        </Panel>
      )}
    </>
  );

  return (
    <div className="min-h-screen pb-[env(safe-area-inset-bottom)]">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-border bg-background/90 pt-[env(safe-area-inset-top)] backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2">
          <Brand />
          <NavTabs />
          <div className="ml-auto flex items-center gap-1">
            <div className="hidden lg:block">
              <CapitalWidget t={t} compact />
            </div>
            <button onClick={t.reset} aria-label="Nueva evaluación" className="flex h-11 w-11 items-center justify-center rounded hover:bg-accent">
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>
        {/* Mobile sticky verdict */}
        <div className="px-3 pb-3 lg:hidden">
          <VerdictHUD v={v} compact />
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl gap-4 px-3 py-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-6 lg:px-4 lg:py-6">
        {/* Left: inputs */}
        <div className="space-y-4">
          <div className="lg:hidden">
            <CapitalWidget t={t} />
          </div>
          <Panel>
            <PriceInput t={t} big />
          </Panel>
          <Panel>
            <Label n="02">Modelo objetivo</Label>
            <ModelPicker t={t} market={market} />
          </Panel>
          {t.model && (
            <MarketPulsePanel
              model={t.model}
              market={market}
              {...(t.precioNum > 0 ? { precio: t.precioNum } : {})}
            />
          )}
          <Panel>
            <Label n="03">Riesgos detectados</Label>
            <RiskSwitches t={t} />
          </Panel>
          <SaveBar t={t} />
          <div className="space-y-4 lg:hidden">{tactical}</div>
          <Panel className="lg:hidden">
            <Label n="▸">Inspección física</Label>
            <InspectionChecklist v={v} t={t} />
          </Panel>
        </div>

        {/* Right: HUD (desktop) */}
        <div className="hidden space-y-4 lg:block">
          <div className="sticky top-16 space-y-4">
            <VerdictHUD v={v} />
            {tactical}
            <Panel>
              <Label n="▸">Checklist de inspección física</Label>
              <InspectionChecklist v={v} t={t} />
            </Panel>
          </div>
        </div>
      </main>
    </div>
  );
}

function SaveBar({ t }: { t: ReturnType<typeof useTriage> }) {
  const [done, setDone] = useState<string | null>(null);
  const [compra, setCompra] = useState("");
  const v = t.verdict;
  if (!v) return null;
  const sugerido = v.ofertaInicial ?? t.precioNum;
  const flash = (m: string) => {
    setDone(m);
    setTimeout(() => setDone(null), 2000);
  };
  return (
    <Panel>
      <Label n="04">Registrar</Label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <button onClick={() => { t.save(); flash("Guardado en el historial"); }} className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-md border border-border text-sm font-medium hover:border-primary hover:text-primary">
          <BookmarkPlus className="h-4 w-4" /> Guardar
        </button>
        <div className="flex flex-[2] gap-2">
          <div className="flex flex-1 items-center rounded-md border border-input bg-background focus-within:border-primary">
            <span className="pl-3 font-mono text-xs text-muted-foreground">S/</span>
            <input inputMode="decimal" value={compra} placeholder={String(sugerido)} onChange={(e) => setCompra(e.target.value.replace(/[^\d.,]/g, ""))} className="h-12 w-full min-w-0 bg-transparent px-2 font-mono outline-none" />
          </div>
          <button onClick={() => { const n = Number(compra.replace(",", ".")) || sugerido; t.save(n); setCompra(""); flash("Agregado al inventario"); }} className="inline-flex min-h-12 items-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground hover:opacity-90">
            <ShoppingCart className="h-4 w-4" /> Lo compré
          </button>
        </div>
      </div>
      {done && <p className="mt-2 flex items-center gap-1.5 text-sm text-go"><Check className="h-4 w-4" /> {done}</p>}
    </Panel>
  );
}
