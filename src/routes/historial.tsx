import { createFileRoute } from "@tanstack/react-router";
import { HistoryScreen } from "@/adapters/primary/web/OperationsScreens";

export const Route = createFileRoute("/historial")({
  head: () => ({
    meta: [
      { title: "Historial — Calculadora Táctica de Arbitraje" },
      { name: "description", content: "Registro de todas tus evaluaciones con exportación a CSV." },
      { property: "og:title", content: "Historial — Arbitraje de smartphones" },
      { property: "og:description", content: "Registro de todas tus evaluaciones con exportación a CSV." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: HistoryScreen,
});
