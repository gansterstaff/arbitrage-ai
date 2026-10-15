import { createFileRoute } from "@tanstack/react-router";
import { ProfitScreen } from "@/adapters/primary/web/OperationsScreens";

export const Route = createFileRoute("/ganancias")({
  head: () => ({
    meta: [
      { title: "Ganancias — Calculadora Táctica de Arbitraje" },
      { name: "description", content: "Ganancia realizada, ROI y gráficos por mes y por modelo." },
      { property: "og:title", content: "Ganancias — Arbitraje de smartphones" },
      { property: "og:description", content: "Ganancia realizada, ROI y gráficos por mes y por modelo." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ProfitScreen,
});
