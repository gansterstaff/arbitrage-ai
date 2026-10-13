import { createFileRoute } from "@tanstack/react-router";
import { useMarket } from "@/adapters/primary/web/stores";
import { TriageCockpit } from "@/adapters/primary/web/TriageCockpit";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Calculadora Táctica de Arbitraje — Smartphones S/" },
      { name: "description", content: "Decide en segundos si comprar, negociar o abortar un smartphone de segunda mano en Marketplace Perú." },
      { property: "og:title", content: "Calculadora Táctica de Arbitraje" },
      { property: "og:description", content: "Veredicto instantáneo, escalera de ofertas y guiones de WhatsApp para revender smartphones en Perú." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const market = useMarket();
  return <TriageCockpit market={market} />;
}
