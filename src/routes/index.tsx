import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/iq/AppShell";
import { DashboardPage } from "@/components/iq/DashboardPage";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "InventoryIQ AI — Enterprise Decision Intelligence" },
      {
        name: "description",
        content:
          "Predictive inventory, demand forecasting and logistics intelligence for multi-branch retail and distribution networks.",
      },
      { property: "og:title", content: "InventoryIQ AI — Enterprise Decision Intelligence" },
      {
        property: "og:description",
        content:
          "AI-powered demand forecasting, inventory optimization and logistics intelligence.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <AppShell>
      <DashboardPage />
    </AppShell>
  );
}
