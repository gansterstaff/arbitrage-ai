import { useEffect, useMemo, useRef, useState } from "react";
import { getContainer } from "@/config/container";
import { emptyFlags, type Deal, type RiskFlags } from "@/core/domain/Deal";
import { displayName, findColorModifier, type MarketSnapshot } from "@/core/domain/PhoneModel";
import { useCapital } from "./stores";

/** Primary-adapter state hook: holds UI input, delegates all math to the use case. */
export function useTriage(market: MarketSnapshot) {
  const c = getContainer();
  const [modeloId, setModeloId] = useState<string | null>(null);
  const [textoLibre, setTextoLibre] = useState("");
  const [precio, setPrecio] = useState("");
  const [flags, setFlags] = useState<RiskFlags>(emptyFlags);
  const [color, setColor] = useState<string | undefined>(undefined);
  const capital = useCapital();

  const setCapital = (n: number) => c.capital.set(n);
  const toggle = (k: keyof RiskFlags) => setFlags((f) => ({ ...f, [k]: !f[k] }));
  const pickModel = (id: string | null, free = "") => {
    setModeloId(id);
    setTextoLibre(free);
    setColor(undefined);
  };
  const reset = () => {
    pickModel(null);
    setPrecio("");
    setFlags(emptyFlags());
  };

  const precioNum = Number(precio.replace(",", "."));
  const hasModel = modeloId !== null || textoLibre.trim().length > 0;
  const deal: Deal | null = useMemo(
    () =>
      !hasModel || !(precioNum > 0)
        ? null
        : { modeloId, textoLibre, precioPublicado: precioNum, capital: capital ?? 0, flags, ...(color ? { color } : {}) },
    [hasModel, precioNum, modeloId, textoLibre, capital, flags, color],
  );
  const verdict = useMemo(() => (deal ? c.evaluation.evaluate(deal, market) : null), [c, deal, market]);

  const last = useRef<string | null>(null);
  useEffect(() => {
    // Prefill from "Volver a evaluar" without adding another hook to this
    // long-lived cockpit component (important for React Fast Refresh).
    const sp = new URLSearchParams(window.location.search);
    const m = sp.get("m");
    if (m && market.market_graph[m]) {
      setModeloId(m);
      setPrecio(sp.get("p") ?? "");
      window.history.replaceState(null, "", window.location.pathname);
    }

    const key = verdict ? verdict.color : null;
    if (key && key !== last.current && verdict) c.haptics.pulse(verdict.color);
    last.current = key;
  }, [verdict, c, market]);

  const model = modeloId ? market.market_graph[modeloId] : undefined;

  /** Log the current evaluation into the field record; optionally mark as bought. */
  const save = (precioCompra?: number) => {
    if (!deal || !verdict) return null;
    const nombre = model ? displayName(model.id) : textoLibre || "No listado";
    const venta = model ? (findColorModifier(model, color)?.precio_venta_objetivo ?? model.precio_venta_objetivo) : undefined;
    const op = c.operations.logEvaluation(deal, verdict, nombre, venta);
    if (precioCompra) c.operations.markBought(op.id, precioCompra);
    return op;
  };

  return { modeloId, textoLibre, model, precio, setPrecio, flags, toggle, color, setColor, capital, setCapital, pickModel, reset, verdict, precioNum, save };
}

export type Triage = ReturnType<typeof useTriage>;
