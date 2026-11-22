import { useMemo, useState } from "react";
import { Check, ChevronDown, Search, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { displayName, type MarketConfig, type PhoneModel } from "@/core/domain/PhoneModel";
import { VideoPolicy } from "@/core/domain/policies/VideoPolicy";
import { cn } from "@/lib/utils";

const brandOf = (id: string) => {
  const name = displayName(id);
  if (/redmi|poco|xiaomi/i.test(id)) return /poco/i.test(id) ? "POCO" : "Redmi";
  return name.split(" ")[0] ?? name;
};
const norm = (value: string) => value.toLowerCase().replace(/[_\s+-]/g, "");

export function ModelPicker({ models, value, onChange, cfg }: { models: PhoneModel[]; cfg: MarketConfig; value: string; onChange: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [brand, setBrand] = useState("Todas");
  const brands = useMemo(() => ["Todas", ...Array.from(new Set(models.map((model) => brandOf(model.id)))).sort()], [models]);
  const list = useMemo(() => {
    const normalized = norm(query.trim());
    return models
      .filter((model) => (brand === "Todas" || brandOf(model.id) === brand) && (!normalized || norm(displayName(model.id)).includes(normalized) || norm(model.id).includes(normalized)))
      .sort((a, b) => displayName(a.id).localeCompare(displayName(b.id), "es", { numeric: true }));
  }, [models, query, brand]);

  return (
    <div className="relative">
      <Button
        type="button"
        variant="outline"
        aria-expanded={open}
        aria-label={`Modelo seleccionado: ${displayName(value)}`}
        onClick={() => setOpen((current) => !current)}
        className="h-12 w-full justify-between px-3 text-left"
      >
        <span className="truncate font-medium">{displayName(value)}</span>
        <ChevronDown className="text-muted-foreground" />
      </Button>
      {open && (
        <div className="absolute z-40 mt-1 w-full rounded-md border border-border bg-popover p-2 shadow-xl">
          <div className="mb-2 flex items-center gap-2 rounded border border-input px-2">
            <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
            <input
              autoFocus
              aria-label="Buscar modelo"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar: Note 15, S22, A55…"
              className="h-10 w-full bg-transparent text-sm outline-none"
            />
          </div>
          <ToggleGroup
            type="single"
            value={brand}
            onValueChange={(next) => next && setBrand(next)}
            variant="outline"
            aria-label="Filtrar por marca"
            className="mb-2 flex-wrap justify-start"
          >
            {brands.map((item) => (
              <ToggleGroupItem key={item} value={item} aria-label={`Marca ${item}`} className="h-8 px-2.5 text-[11px]">
                {item}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <ul className="max-h-72 overflow-y-auto" aria-label="Modelos disponibles">
            {list.map((model) => {
              const video = VideoPolicy.evaluate(model.video, model.precio_venta_objetivo, cfg);
              return (
                <li key={model.id}>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => {
                      onChange(model.id);
                      setOpen(false);
                      setQuery("");
                    }}
                    className={cn("h-auto min-h-11 w-full justify-between gap-2 whitespace-normal px-2 py-2 text-left", model.id === value && "text-primary")}
                  >
                    <span className="min-w-0 truncate">{displayName(model.id)}</span>
                    <span className="flex shrink-0 items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
                      <Video className="h-3.5 w-3.5 text-primary" />
                      {video.score == null ? "Por verificar" : `${video.score}/10`}
                      {video.porVerificar && video.score != null && "*"}
                      {model.id === value && <Check className="h-3.5 w-3.5 text-primary" />}
                    </span>
                  </Button>
                </li>
              );
            })}
            {!list.length && <li className="px-2 py-3 text-sm text-muted-foreground">Sin resultados</li>}
          </ul>
          <p className="mt-1 text-[10px] text-muted-foreground">* Nota calculada con especificaciones parciales</p>
        </div>
      )}
    </div>
  );
}