import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/iq/AppShell";
import { CopilotPage } from "@/components/iq/CopilotPage";

export const Route = createFileRoute("/copilot")({
  head: () => ({
    meta: [
      { title: "AI Copilot — InventoryIQ AI" },
      {
        name: "description",
        content:
          "Ask the InventoryIQ Copilot about stock cover, demand spikes and lane economics with streaming answers.",
      },
      { property: "og:title", content: "AI Copilot — InventoryIQ AI" },
      {
        property: "og:description",
        content: "Streaming AI analyst grounded in your live inventory and logistics data.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <AppShell>
      <CopilotPage />
    </AppShell>
  ),
});
