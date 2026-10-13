import { createFileRoute } from "@tanstack/react-router";
import { useMarket } from "@/adapters/primary/web/stores";
import { ComparePanel } from "@/adapters/primary/web/ComparePanel";

export const Route = createFileRoute("/comparar")({
  head: () => ({
    meta: [
      { title: "Comparar modelos — Calculadora Táctica de Arbitraje" },
      { name: "description", content: "Compara 2 o 3 smartphones al mismo precio y descubre cuál deja más margen ajustado por calidad de video." },
      { property: "og:title", content: "Panel de comparaciones — Arbitraje de smartphones" },
      { property: "og:description", content: "Rentabilidad ajustada por video: 4K, OIS y HDR deciden quién gana al mismo precio." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Comparar,
});

function Comparar() {
  const market = useMarket();
  return <ComparePanel market={market} />;
}
