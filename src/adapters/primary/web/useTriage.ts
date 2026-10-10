import { useEffect, useMemo, useRef, useState } from "react";
import { getContainer } from "@/config/container";
import { emptyFlags, type Deal, type RiskFlags } from "@/core/domain/Deal";
import type { MarketSnapshot } from "@/core/domain/PhoneModel";

/** Primary-adapter state hook: holds UI input, delegates all math to the use case. */
export function useTriage(market: MarketSnapshot) {
  const c = getContainer();
  const [modeloId, setModeloId] = useState<string | null>(null);
  const [textoLibre, setTextoLibre] = useState("");
  const [precio, setPrecio] = useState("");
  const [flags, setFlags] = useState<RiskFlags>(emptyFlags);
  const [color, setColor] = useState<string | undefined>(undefined);
  const [capital, setCapitalState] = useState<number | null>(null);

  useEffect(() => setCapitalState(c.capital.get()), [c]);

  const setCapital = (n: number) => setCapitalState(c.capital.set(n));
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
  const verdict = useMemo(() => {
    if (!hasModel || !(precioNum > 0)) return null;
    const deal: Deal = {
      modeloId,
      textoLibre,
      precioPublicado: precioNum,
      capital: capital ?? 0,
      flags,
      ...(color ? { color } : {}),
    };
    return c.evaluation.evaluate(deal, market);
  }, [c, market, modeloId, textoLibre, precioNum, capital, flags, color, hasModel]);

  const last = useRef<string | null>(null);
  useEffect(() => {
    const key = verdict ? verdict.color : null;
    if (key && key !== last.current) c.haptics.pulse(verdict!.color);
    last.current = key;
  }, [verdict, c]);

  const model = modeloId ? market.market_graph[modeloId] : undefined;
  return { modeloId, textoLibre, model, precio, setPrecio, flags, toggle, color, setColor, capital, setCapital, pickModel, reset, verdict, precioNum };
}

export type Triage = ReturnType<typeof useTriage>;
