import { Link } from "@tanstack/react-router";
import { Crosshair, Scale } from "lucide-react";

export function NavTabs() {
  const base = "flex min-h-10 items-center gap-1.5 rounded px-3 font-mono text-[11px] uppercase tracking-[0.15em] transition-colors";
  return (
    <nav className="flex items-center gap-1">
      <Link to="/" activeOptions={{ exact: true }} className={base} activeProps={{ className: "bg-primary/10 text-primary" }} inactiveProps={{ className: "text-muted-foreground hover:text-foreground" }}>
        <Crosshair className="h-3.5 w-3.5" /> Evaluar
      </Link>
      <Link to="/comparar" className={base} activeProps={{ className: "bg-primary/10 text-primary" }} inactiveProps={{ className: "text-muted-foreground hover:text-foreground" }}>
        <Scale className="h-3.5 w-3.5" /> Comparar
      </Link>
    </nav>
  );
}
