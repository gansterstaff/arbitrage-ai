import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { getContainer } from "@/config/container";
import { TriageCockpit } from "@/adapters/primary/web/TriageCockpit";

const marketQuery = queryOptions({
  queryKey: ["market"],
  queryFn: () => getContainer().market.load(),
  staleTime: Infinity,
});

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
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(marketQuery);
  },
  component: Index,
});

function Index() {
  const { data } = useSuspenseQuery(marketQuery);
  return <TriageCockpit market={data} />;
}
