import { createFileRoute } from "@tanstack/react-router";
import { InventoryScreen } from "@/adapters/primary/web/OperationsScreens";

export const Route = createFileRoute("/inventario")({
  head: () => ({
    meta: [
      { title: "Inventario — Calculadora Táctica de Arbitraje" },
      { name: "description", content: "Equipos comprados en venta, inversión y ganancia potencial." },
      { property: "og:title", content: "Inventario — Arbitraje de smartphones" },
      { property: "og:description", content: "Equipos comprados en venta, inversión y ganancia potencial." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: InventoryScreen,
});
