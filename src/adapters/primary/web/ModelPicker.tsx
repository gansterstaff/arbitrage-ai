import { useMemo, useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import { displayName, type MarketConfig, type PhoneModel } from "@/core/domain/PhoneModel";
import { VideoPolicy } from "@/core/domain/policies/VideoPolicy";
import { cn } from "@/lib/utils";

const brandOf = (id: string) => {
  const n = displayName(id);
  if (/redmi|poco|xiaomi/i.test(id)) return /poco/i.test(id) ? "POCO" : "Redmi";
  return n.split(" ")[0] ?? n;
};
const norm = (s: string) => s.toLowerCase().replace(/[_\s+-]/g, "");

export function ModelPicker({ models, value, onChange, cfg }: { models: PhoneModel[]; cfg: MarketConfig; value: string; onChange: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [brand, setBrand] = useState("Todas");
  const brands = useMemo(() => ["Todas", ...Array.from(new Set(models.map((m) => brandOf(m.id)))).sort()], [models]);
  const list = useMemo(() => {
    const nq = norm(q);
    return models
      .filter((m) => (brand === "Todas" || brandOf(m.id) === brand) && (!nq || norm(displayName(m.id)).includes(nq) || norm(m.id).includes(nq)))
      .sort((a, b) => displayName(a.id).localeCompare(displayName(b.id), "es", { numeric: true }));
  }, [models, q, brand]);
  const score = (m: PhoneModel) => VideoPolicy.score(m.video, cfg);

  return (
    <div className="relative mb-2">
      <button type="button" onClick={() => setOpen((o) => !o)} className="flex h-12 w-full items-center justify-between rounded-md border border-input bg-background px-3 text-left text-sm hover:border-primary">
        <span className="truncate font-medium">{displayName(value)}</span>
        <ChevronDown className="h-4 w-4 text-muted-foreground" />
      </button>
      {open && (
        <div className="absolute z-40 mt-1 w-full rounded-md border border-border bg-popover p-2 shadow-xl">
          <div className="mb-2 flex items-center gap-2 rounded border border-input px-2">
            <Search className="h-4 w-4 text-muted-foreground" />
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar: note 15, a55, edge…" className="h-10 w-full bg-transparent text-sm outline-none" />
          </div>
          <div className="mb-2 flex flex-wrap gap-1">
            {brands.map((b) => (
              <button key={b} type="button" onClick={() => setBrand(b)} className={cn("rounded-full border px-2.5 py-1 font-mono text-[11px]", brand === b ? "border-primary bg-primary/15 text-primary" : "border-border text-muted-foreground hover:text-foreground")}>
                {b}
              </button>
            ))}
          </div>
          <ul className="max-h-72 overflow-y-auto">
            {list.map((m) => (
              <li key={m.id}>
                <button type="button" onClick={() => { onChange(m.id); setOpen(false); setQ(""); }} className={cn("flex w-full items-center justify-between rounded px-2 py-2 text-left text-sm hover:bg-accent", m.id === value && "text-primary")}>
                  <span>{displayName(m.id)}</span>
                  <span className="font-mono text-xs text-muted-foreground">{score(m) != null ? `🎥 ${score(m)}` : "—"}</span>
                </button>
              </li>
            ))}
            {!list.length && <li className="px-2 py-3 text-sm text-muted-foreground">Sin resultados</li>}
          </ul>
        </div>
      )}
    </div>
  );
}
