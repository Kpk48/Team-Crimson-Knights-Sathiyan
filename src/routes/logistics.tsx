import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/iq/AppShell";
import { LogisticsPage } from "@/components/iq/LogisticsPage";

export const Route = createFileRoute("/logistics")({
  head: () => ({
    meta: [
      { title: "Logistics Intelligence — InventoryIQ AI" },
      {
        name: "description",
        content:
          "Fleet telemetry, lane cost benchmarking and predictive delay risk scoring for every active shipment.",
      },
      { property: "og:title", content: "Logistics Intelligence — InventoryIQ AI" },
      {
        property: "og:description",
        content: "Lane economics, fleet health and shipment delay-risk prediction.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <AppShell>
      <LogisticsPage />
    </AppShell>
  ),
});
