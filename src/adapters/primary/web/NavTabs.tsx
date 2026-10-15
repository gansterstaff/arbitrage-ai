import { useEffect, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { BarChart3, Crosshair, History, Package, Scale, Settings, Tags } from "lucide-react";
import { usePreferences } from "./stores";

const TABS = [
  { to: "/", label: "Evaluar", icon: Crosshair, exact: true },
  { to: "/comparar", label: "Comparar", icon: Scale },
  { to: "/inventario", label: "Inventario", icon: Package },
  { to: "/historial", label: "Historial", icon: History },
  { to: "/ganancias", label: "Ganancias", icon: BarChart3 },
  { to: "/precios", label: "Precios", icon: Tags },
  { to: "/ajustes", label: "Ajustes", icon: Settings },
] as const;

export function NavTabs() {
  const prefs = usePreferences();
  useEffect(() => {
    document.documentElement.dataset["accent"] = prefs.acento;
  }, [prefs.acento]);
  const base = "flex min-h-10 shrink-0 items-center gap-1.5 rounded px-3 font-mono text-[11px] uppercase tracking-[0.15em] transition-colors";
  return (
    <nav className="no-scrollbar -mx-1 flex min-w-0 flex-1 items-center gap-1 overflow-x-auto px-1">
      {TABS.map(({ to, label, icon: Icon, ...r }) => (
        <Link
          key={to}
          to={to}
          activeOptions={{ exact: "exact" in r }}
          className={base}
          activeProps={{ className: "bg-primary/10 text-primary" }}
          inactiveProps={{ className: "text-muted-foreground hover:text-foreground" }}
        >
          <Icon className="h-3.5 w-3.5" /> {label}
        </Link>
      ))}
    </nav>
  );
}

export function Brand() {
  const prefs = usePreferences();
  const [a, b] = splitName(prefs.nombreNegocio);
  return (
    <div className="flex shrink-0 items-center gap-2">
      <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
      <span className="font-mono text-sm font-bold uppercase tracking-[0.2em]">
        {a}
        {b != null && <span className="text-primary">.</span>}
        {b}
      </span>
    </div>
  );
}
const splitName = (n: string): [string, string | null] => {
  const i = n.indexOf(".");
  return i < 0 ? [n, null] : [n.slice(0, i), n.slice(i + 1)];
};

/** Shared page shell for secondary screens. */
export function Shell({ title, subtitle, actions, children }: { title: string; subtitle?: string; actions?: ReactNode; children: ReactNode }) {
  return (
    <div className="min-h-screen pb-[env(safe-area-inset-bottom)]">
      <header className="sticky top-0 z-30 border-b border-border bg-background/90 pt-[env(safe-area-inset-top)] backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2">
          <Brand />
          <NavTabs />
        </div>
      </header>
      <main className="mx-auto max-w-7xl space-y-4 px-3 py-4 lg:px-4 lg:py-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-mono text-2xl font-bold tracking-tight">{title}</h1>
            {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
          </div>
          {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </div>
        {children}
      </main>
    </div>
  );
}

export const btn = "inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-border px-4 text-sm font-medium hover:border-primary hover:text-primary disabled:opacity-40";
export const btnPrimary = "inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-40";
export const input = "h-11 w-full rounded-md border border-input bg-background px-3 font-mono text-sm outline-none focus:border-primary";

export function download(name: string, text: string, type = "text/csv") {
  const url = URL.createObjectURL(new Blob([text], { type: `${type};charset=utf-8` }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}
