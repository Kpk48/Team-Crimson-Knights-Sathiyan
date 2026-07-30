import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/iq/AppShell";
import { MLTrainingPage } from "@/components/iq/MLTrainingPage";

export const Route = createFileRoute("/ml-training")({
  head: () => ({
    meta: [
      { title: "Machine Learning — InventoryIQ AI" },
      {
        name: "description",
        content: "Train models locally (XGBoost, LightGBM, LSTM) for predictive intelligence.",
      },
    ],
  }),
  component: () => (
    <AppShell>
      <MLTrainingPage />
    </AppShell>
  ),
});
