import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/iq/AppShell";
import { ForecastingPage } from "@/components/iq/ForecastingPage";

export const Route = createFileRoute("/forecasting")({
  head: () => ({
    meta: [
      { title: "Forecasting — InventoryIQ AI" },
      {
        name: "description",
        content:
          "Multi-horizon demand and revenue forecasting with a live ML model leaderboard and SHAP explainability.",
      },
      { property: "og:title", content: "Forecasting — InventoryIQ AI" },
      {
        property: "og:description",
        content: "Multi-horizon demand forecasts, model leaderboard and feature importance.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <AppShell>
      <ForecastingPage />
    </AppShell>
  ),
});
