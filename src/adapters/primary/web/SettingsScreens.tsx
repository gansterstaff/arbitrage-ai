import { useRef, useState } from "react";
import { Download, Plus, RotateCcw, Upload } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { getContainer } from "@/config/container";
import { displayName, type MarketConfig, type PhoneModel } from "@/core/domain/PhoneModel";
import type { Preferences } from "@/core/domain/Operation";
import { cn } from "@/lib/utils";
import { Shell, btn, btnPrimary, download, input } from "./NavTabs";
import { Label, Panel } from "./panels";
import { useCapital, useMarket, usePreferences } from "./stores";

const PRICE_FIELDS = [
  ["precio_regular_2da", "Regular 2da"],
  ["precio_caza_ideal", "Caza ideal"],
  ["precio_caza_maximo", "Caza máximo"],
  ["precio_venta_objetivo", "Venta objetivo"],
  ["liquidez_horas", "Liquidez (h)"],
] as const;

const CONFIG_FIELDS: [keyof MarketConfig, string][] = [
  ["margen_minimo", "Margen mínimo (S/)"],
  ["castigo_tapa_rajada", "Castigo tapa rajada"],
  ["castigo_solo_un_chip", "Castigo solo un chip"],
  ["liquidez_max_horas", "Liquidez máx. (h)"],
  ["techo_negociable_sobre_regular", "Techo sobre regular"],
  ["paso_escalera", "Paso escalera"],
  ["peso_video", "Peso video (0–1)"],
];

/* ---------------- Precios ---------------- */
export function PricesScreen() {
  const market = useMarket();
  const admin = getContainer().marketAdmin;
  const [q, setQ] = useState("");
  const [edit, setEdit] = useState<PhoneModel | null>(null);
  const [err, setErr] = useState<string[]>([]);
  const file = useRef<HTMLInputElement>(null);
  const models = Object.values(market.market_graph).filter((m) => displayName(m.id).toLowerCase().includes(q.toLowerCase()));

  const save = () => {
    if (!edit) return;
    const e = admin.validate(edit);
    setErr(e);
    if (e.length) return;
    admin.upsertModel(edit);
    setEdit(null);
  };
  const blank = (): PhoneModel => ({ id: "", tipo: "gama_media", activo: true, competidor_directo: [], precio_regular_2da: 0, precio_caza_ideal: 0, precio_caza_maximo: 0, precio_venta_objetivo: 0, liquidez_horas: 48, notas: "" });

  return (
    <Shell
      title="Precios y reglas"
      subtitle={`Versión ${market.version} · ${Object.keys(market.market_graph).length} modelos`}
      actions={
        <>
          <button className={btnPrimary} onClick={() => { setErr([]); setEdit(blank()); }}>
            <Plus className="h-4 w-4" /> Modelo
          </button>
          <button className={btn} onClick={() => { void navigator.clipboard?.writeText(researchPrompt(market.version)); }}>
            Copiar prompt de investigación
          </button>
          <button className={btn} onClick={() => download("market.json", admin.exportJson(), "application/json")}>
            <Download className="h-4 w-4" /> Exportar
          </button>
          <button className={btn} onClick={() => file.current?.click()}>
            <Upload className="h-4 w-4" /> Importar
          </button>
          <button className={btn} onClick={() => confirm("¿Restaurar los precios originales? Se pierden tus cambios.") && admin.reset()}>
            <RotateCcw className="h-4 w-4" /> Restaurar
          </button>
          <input
            ref={file}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              try {
                admin.importJson(await f.text());
              } catch (x) {
                alert((x as Error).message);
              }
              e.target.value = "";
            }}
          />
        </>
      }
    >
      <Panel>
        <Label n="▸">Reglas globales</Label>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-7">
          {CONFIG_FIELDS.map(([k, l]) => (
            <label key={k} className="text-xs text-muted-foreground">
              {l}
              <input
                key={String(market.config_global[k])}
                inputMode="decimal"
                defaultValue={String(market.config_global[k] ?? "")}
                onBlur={(e) => {
                  const n = Number(e.target.value.replace(",", "."));
                  if (Number.isFinite(n) && n !== market.config_global[k]) admin.updateConfig({ [k]: n } as Partial<MarketConfig>);
                }}
                className={cn(input, "mt-1")}
              />
            </label>
          ))}
        </div>
      </Panel>

      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar modelo…" className={input} />

      {edit && (
        <Panel className="border-primary">
          <Label n="▸">{market.market_graph[edit.id] ? "Editar modelo" : "Nuevo modelo"}</Label>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
            <label className="col-span-2 text-xs text-muted-foreground md:col-span-1">
              Código
              <input value={edit.id} onChange={(e) => setEdit({ ...edit, id: e.target.value.toUpperCase().replace(/\s+/g, "_") })} className={cn(input, "mt-1")} />
            </label>
            {PRICE_FIELDS.map(([k, l]) => (
              <label key={k} className="text-xs text-muted-foreground">
                {l}
                <input inputMode="decimal" value={String(edit[k])} onChange={(e) => setEdit({ ...edit, [k]: Number(e.target.value.replace(/[^\d.]/g, "")) || 0 })} className={cn(input, "mt-1")} />
              </label>
            ))}
            <label className="col-span-2 text-xs text-muted-foreground md:col-span-3 lg:col-span-6">
              Notas
              <input value={edit.notas} onChange={(e) => setEdit({ ...edit, notas: e.target.value })} className={cn(input, "mt-1 font-sans")} />
            </label>
          </div>
          {err.length > 0 && <p className="mt-2 text-sm text-stop">{err.join(" ")}</p>}
          <div className="mt-3 flex gap-2">
            <button className={btnPrimary} onClick={save}>Guardar</button>
            <button className={btn} onClick={() => setEdit(null)}>Cancelar</button>
          </div>
        </Panel>
      )}

      <div className="overflow-x-auto rounded-md border border-border bg-card/80">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="font-mono text-[10px] uppercase tracking-[0.15em] text-muted-foreground">
            <tr className="border-b border-border">
              <th className="p-3 text-left">Modelo</th>
              {PRICE_FIELDS.map(([k, l]) => (
                <th key={k} className="p-3 text-right">{l}</th>
              ))}
              <th className="p-3 text-center">Activo</th>
              <th className="p-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-border font-mono">
            {models.map((m) => (
              <tr key={m.id} className={cn(!m.activo && "opacity-50")}>
                <td className="p-3 font-sans font-medium">{displayName(m.id)}</td>
                {PRICE_FIELDS.map(([k]) => (
                  <td key={k} className="p-3 text-right tabular-nums">{m[k]}</td>
                ))}
                <td className="p-3 text-center">
                  <Switch checked={m.activo} onCheckedChange={(v) => { try { admin.upsertModel({ ...m, activo: v }); } catch (x) { alert((x as Error).message); } }} />
                </td>
                <td className="whitespace-nowrap p-3 text-right">
                  <button className="rounded px-2 py-1 text-primary hover:bg-accent" onClick={() => { setErr([]); setEdit(structuredClone(m)); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Editar</button>
                  <button className="rounded px-2 py-1 text-stop hover:bg-accent" onClick={() => confirm(`¿Eliminar ${displayName(m.id)}?`) && admin.removeModel(m.id)}>Quitar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Shell>
  );
}

/* ---------------- Ajustes ---------------- */
const ACCENTS: { id: Preferences["acento"]; label: string; cls: string }[] = [
  { id: "cian", label: "Cian", cls: "bg-[oklch(0.86_0.15_195)]" },
  { id: "verde", label: "Verde", cls: "bg-[oklch(0.82_0.2_150)]" },
  { id: "magenta", label: "Magenta", cls: "bg-[oklch(0.72_0.24_340)]" },
  { id: "ambar", label: "Ámbar", cls: "bg-[oklch(0.83_0.17_75)]" },
];

export function SettingsScreen() {
  const prefs = usePreferences();
  const capital = useCapital();
  const c = getContainer();
  const set = (p: Partial<Preferences>) => c.preferences.save({ ...prefs, ...p });
  return (
    <Shell title="Ajustes" subtitle="Personaliza la app. Todo se guarda en este dispositivo.">
      <div className="grid gap-4 md:grid-cols-2">
        <Panel>
          <Label n="01">Nombre del negocio</Label>
          <input key={prefs.nombreNegocio} defaultValue={prefs.nombreNegocio} onBlur={(e) => e.target.value.trim() && set({ nombreNegocio: e.target.value.trim() })} className={input} />
          <p className="mt-2 text-xs text-muted-foreground">Usa un punto para resaltar: «Mi.tienda».</p>
        </Panel>
        <Panel>
          <Label n="02">Color de acento</Label>
          <div className="flex flex-wrap gap-2">
            {ACCENTS.map((a) => (
              <button key={a.id} onClick={() => set({ acento: a.id })} className={cn("flex min-h-11 items-center gap-2 rounded-md border px-3 text-sm", prefs.acento === a.id ? "border-primary" : "border-border")}>
                <span className={cn("h-4 w-4 rounded-full", a.cls)} /> {a.label}
              </button>
            ))}
          </div>
        </Panel>
        <Panel>
          <Label n="03">Capital</Label>
          <input key={capital ?? "x"} inputMode="decimal" defaultValue={capital ?? ""} onBlur={(e) => { const n = Number(e.target.value.replace(",", ".")); if (n >= 0) c.capital.set(n); }} className={input} />
          <Toggle label="Ajuste automático" desc="Comprar resta del capital y vender suma." on={prefs.capitalAutomatico} set={(v) => set({ capitalAutomatico: v })} />
        </Panel>
        <Panel>
          <Label n="04">Celular</Label>
          <Toggle label="Vibración" desc="Vibra al cambiar el veredicto (si tu celular lo permite)." on={prefs.vibracion} set={(v) => set({ vibracion: v })} />
        </Panel>
        <Panel className="md:col-span-2">
          <Label n="05">Datos</Label>
          <button className={cn(btn, "text-stop hover:border-stop hover:text-stop")} onClick={() => confirm("¿Borrar todo el historial e inventario?") && c.operationsRepo.saveAll([])}>
            Borrar historial
          </button>
        </Panel>
      </div>
    </Shell>
  );
}

const Toggle = ({ label, desc, on, set }: { label: string; desc: string; on: boolean; set: (v: boolean) => void }) => (
  <label className="mt-3 flex min-h-11 items-center justify-between gap-3">
    <span>
      <span className="block text-sm font-medium">{label}</span>
      <span className="block text-xs text-muted-foreground">{desc}</span>
    </span>
    <Switch checked={on} onCheckedChange={set} />
  </label>
);

function researchPrompt(version: string): string {
  return `Eres analista de reventa de smartphones de segunda mano en Perú (moneda S/).
Investiga Facebook Marketplace Lima y MercadoLibre Perú (últimos 30 días) y propón hasta 8 modelos Android "ganadores" para arbitraje.
Reglas: solo Android; NUNCA iPhone (riesgo iCloud); prioriza liquidez < 48 h y margen >= S/ 70.
Devuelve SOLO un objeto JSON para "market_graph" (catálogo actual: ${version}). Cada modelo:
{
  "ID_EN_MAYUSCULAS": {
    "id": "ID_EN_MAYUSCULAS", "tipo": "gama_media", "activo": true, "competidor_directo": [],
    "precio_regular_2da": 0, "precio_caza_ideal": 0, "precio_caza_maximo": 0, "precio_venta_objetivo": 0,
    "liquidez_horas": 48, "notas": "fuentes y fecha",
    "video": { "max_res": "4K|1440p|1080p|720p", "max_fps": 30, "ois": true, "hdr": "por_verificar" },
    "_asumido": true
  }
}
Usa "por_verificar" en datos de video sin fuente y "_asumido": true si el precio no está confirmado con anuncios reales.`;
}
