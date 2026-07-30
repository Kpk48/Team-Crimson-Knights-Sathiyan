import { createFileRoute } from "@tanstack/react-router";
import { LoginPage } from "@/components/iq/LoginPage";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Login — InventoryIQ AI" },
      {
        name: "description",
        content: "Authenticate to the Enterprise Predictive Intelligence Platform.",
      },
    ],
  }),
  component: LoginPage,
});
