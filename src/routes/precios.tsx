import { createFileRoute } from "@tanstack/react-router";
import { PricesScreen } from "@/adapters/primary/web/SettingsScreens";

export const Route = createFileRoute("/precios")({
  head: () => ({
    meta: [
      { title: "Precios y reglas — Calculadora Táctica de Arbitraje" },
      { name: "description", content: "Edita, agrega o desactiva modelos y reglas del mercado." },
      { property: "og:title", content: "Precios y reglas — Arbitraje de smartphones" },
      { property: "og:description", content: "Edita, agrega o desactiva modelos y reglas del mercado." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PricesScreen,
});
