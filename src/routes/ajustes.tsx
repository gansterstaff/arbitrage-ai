import { createFileRoute } from "@tanstack/react-router";
import { SettingsScreen } from "@/adapters/primary/web/SettingsScreens";

export const Route = createFileRoute("/ajustes")({
  head: () => ({
    meta: [
      { title: "Ajustes — Calculadora Táctica de Arbitraje" },
      { name: "description", content: "Nombre, color de acento, vibración y capital automático." },
      { property: "og:title", content: "Ajustes — Arbitraje de smartphones" },
      { property: "og:description", content: "Nombre, color de acento, vibración y capital automático." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SettingsScreen,
});
