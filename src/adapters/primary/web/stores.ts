import { useSyncExternalStore } from "react";
import { getContainer } from "@/config/container";

const noop = () => () => {};

export function useMarket() {
  const m = getContainer().market;
  return useSyncExternalStore(m.subscribe, m.getSnapshot, m.getServerSnapshot);
}
export function useOperations() {
  const r = getContainer().operationsRepo;
  return useSyncExternalStore(r.subscribe, r.getSnapshot, r.getServerSnapshot);
}
export function usePreferences() {
  const p = getContainer().preferences;
  return useSyncExternalStore(p.subscribe, p.getSnapshot, p.getServerSnapshot);
}
/** Capital; null during SSR/hydration. */
export function useCapital() {
  const c = getContainer().capital;
  return useSyncExternalStore<number | null>(c.subscribe ?? noop, () => c.get(), () => null);
}
