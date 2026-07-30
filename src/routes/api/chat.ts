import { createFileRoute } from "@tanstack/react-router";
import { streamText, type ModelMessage } from "ai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { branches, models, recommendations, shipments } from "@/lib/dataset";

const SYSTEM = `You are InventoryIQ Copilot, an enterprise supply-chain and inventory intelligence analyst.
You answer with crisp, executive-grade analysis: short paragraphs, decisive recommendations, concrete numbers.
Always ground answers in the live network snapshot below. Use ₹ Cr for revenue. Never invent branches that do not exist.

NETWORK SNAPSHOT
Branches: ${branches
  .map((b) => `${b.id} ${b.name} (${b.city}) health ${b.health}% util ${b.utilization}% rev ₹${b.revenue}Cr ${b.skus} SKUs status ${b.status}`)
  .join("; ")}
Champion model: ${models.find((m) => m.best)?.name} at ${models.find((m) => m.best)?.accuracy}% accuracy.
Open AI recommendations: ${recommendations
  .map((r) => `${r.title} [${r.priority}] savings ₹${(r.savings / 100000).toFixed(1)}L ROI ${r.roi}x confidence ${r.confidence}%`)
  .join("; ")}
Active shipments: ${shipments.map((s) => `${s.id} ${s.from}→${s.to} ${s.progress}% eta ${s.eta} delay-risk ${s.delayRisk}%`).join("; ")}`;

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const body = (await request.json()) as { messages?: ModelMessage[] };
        const messages = body.messages;
        if (!Array.isArray(messages) || messages.length === 0) {
          return new Response("Messages are required", { status: 400 });
        }

        const key = process.env.LOVABLE_API_KEY || process.env.GEMINI_API_KEY;
        if (!key) return new Response("Missing API Key", { status: 500 });

        try {
          const google = createGoogleGenerativeAI({ apiKey: key });
          const result = streamText({
            model: google("gemini-3.6-flash"),
            system: SYSTEM,
            messages,
          });
          return result.toTextStreamResponse();
        } catch (error) {
          const message = error instanceof Error ? error.message : "AI request failed";
          const status = message.includes("429") ? 429 : message.includes("402") ? 402 : 500;
          return new Response(message, { status });
        }
      },
    },
  },
});
