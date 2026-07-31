import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/iq/AppShell";
import { NetworkMapPage } from "@/components/iq/NetworkMapPage";

export const Route = createFileRoute("/network")({
  head: () => ({
    meta: [
      { title: "Network Map — InventoryIQ AI" },
      {
        name: "description",
        content:
          "Interactive geospatial view of distribution nodes, corridors and shipments moving across the network.",
      },
      { property: "og:title", content: "Network Map — InventoryIQ AI" },
      {
        property: "og:description",
        content: "Interactive map of distribution hubs, lanes and live shipments.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <AppShell>
      <NetworkMapPage />
    </AppShell>
  ),
});
