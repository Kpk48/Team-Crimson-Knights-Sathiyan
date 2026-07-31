import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/iq/AppShell";
import { InventoryPage } from "@/components/iq/InventoryPage";

export const Route = createFileRoute("/inventory")({
  head: () => ({
    meta: [
      { title: "Inventory Positions — InventoryIQ AI" },
      {
        name: "description",
        content:
          "SKU-level inventory positions, stock cover, velocity and status across every branch in the network.",
      },
      { property: "og:title", content: "Inventory Positions — InventoryIQ AI" },
      {
        property: "og:description",
        content: "SKU-level stock cover, velocity and replenishment status by branch.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <AppShell>
      <InventoryPage />
    </AppShell>
  ),
});
