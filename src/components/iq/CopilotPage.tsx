import { motion } from "framer-motion";
import { ArrowUp, Bot, Loader2, Sparkles, User } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { FadeIn, GlassPanel, Pill, SectionHeading, StatusDot } from "@/components/iq/primitives";
import { cn } from "@/lib/utils";

type Msg = { id: string; role: "user" | "assistant"; content: string };

const SUGGESTIONS = [
  "Which branch is closest to a stockout and what should I do today?",
  "Summarise the highest-ROI recommendations with expected savings.",
  "Where is my logistics network losing the most money?",
  "Give me a board-ready summary of network health this week.",
];

export function CopilotPage() {
  const [messages, setMessages] = useState<Msg[]>([
    {
      id: "seed",
      role: "assistant",
      content:
        "I'm your InventoryIQ Copilot. I have live context on 8 branches, the model ensemble, open recommendations and every shipment in flight. Ask me anything about demand, stock cover, or lane economics.",
    },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  async function send(text: string) {
    const prompt = text.trim();
    if (!prompt || busy) return;
    setInput("");
    setBusy(true);

    const history = [...messages, { id: crypto.randomUUID(), role: "user" as const, content: prompt }];
    const assistantId = crypto.randomUUID();
    setMessages([...history, { id: assistantId, role: "assistant", content: "" }]);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: history.filter((m) => m.id !== "seed").map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      if (!res.ok || !res.body) {
        const detail = await res.text().catch(() => "");
        if (res.status === 429) throw new Error("Rate limit reached — please retry in a moment.");
        if (res.status === 402) throw new Error("AI credits exhausted. Add credits to continue.");
        throw new Error(detail || "The copilot is unavailable right now.");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        setMessages((prev) => prev.map((m) => (m.id === assistantId ? { ...m, content: acc } : m)));
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Something went wrong.";
      toast.error(message);
      setMessages((prev) => prev.filter((m) => m.id !== assistantId));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6 pb-8">
      <FadeIn>
        <SectionHeading
          eyebrow="Conversational intelligence"
          title="AI Copilot"
          action={
            <Pill tone="success">
              <StatusDot tone="success" /> streaming
            </Pill>
          }
        />
      </FadeIn>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <FadeIn delay={0.05}>
          <GlassPanel glow className="flex h-[620px] flex-col p-0">
            <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto p-5">
              {messages.map((m) => (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={cn("flex gap-3", m.role === "user" && "flex-row-reverse")}
                >
                  <div
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-xl"
                    style={{
                      background: m.role === "assistant" ? "var(--gradient-primary)" : "oklch(0.98 0.005 250 / 0.08)",
                    }}
                  >
                    {m.role === "assistant" ? (
                      <Bot className="h-4 w-4 text-primary-foreground" />
                    ) : (
                      <User className="h-4 w-4 text-muted-foreground" />
                    )}
                  </div>
                  <div
                    className={cn(
                      "max-w-[80%] whitespace-pre-wrap rounded-2xl border border-border px-4 py-3 text-sm leading-relaxed",
                      m.role === "assistant" ? "bg-white/[0.04]" : "bg-primary/[0.12]",
                    )}
                  >
                    {m.content || (
                      <span className="flex items-center gap-2 text-muted-foreground">
                        <Loader2 className="h-3.5 w-3.5 animate-spin" /> analysing network…
                      </span>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void send(input);
              }}
              className="flex items-center gap-2 border-t border-border p-4"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about stock cover, demand spikes, lane costs…"
                className="flex-1 rounded-xl border border-border bg-white/[0.03] px-4 py-3 text-sm outline-none placeholder:text-muted-foreground focus:border-primary/50"
              />
              <button
                type="submit"
                disabled={busy || !input.trim()}
                className="grid h-11 w-11 place-items-center rounded-xl text-primary-foreground shadow-[var(--shadow-glow)] transition-transform hover:-translate-y-0.5 disabled:opacity-40"
                style={{ background: "var(--gradient-primary)" }}
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowUp className="h-4 w-4" />}
              </button>
            </form>
          </GlassPanel>
        </FadeIn>

        <FadeIn delay={0.1}>
          <div className="space-y-4">
            <GlassPanel className="p-5">
              <SectionHeading eyebrow="Starters" title="Suggested prompts" />
              <div className="space-y-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => void send(s)}
                    disabled={busy}
                    className="group flex w-full items-start gap-2 rounded-xl border border-border bg-white/[0.03] px-3 py-3 text-left text-xs transition-colors hover:bg-white/[0.07] disabled:opacity-50"
                  >
                    <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                    <span>{s}</span>
                  </button>
                ))}
              </div>
            </GlassPanel>

            <GlassPanel className="p-5">
              <SectionHeading eyebrow="Grounding" title="Live context in scope" />
              <ul className="space-y-2 text-xs text-muted-foreground">
                {[
                  "8 distribution nodes with health & utilization",
                  "Champion model metrics and accuracy",
                  "Open AI recommendations with ROI",
                  "All shipments in flight and delay risk",
                ].map((c) => (
                  <li key={c} className="flex items-center gap-2">
                    <StatusDot tone="info" /> {c}
                  </li>
                ))}
              </ul>
            </GlassPanel>
          </div>
        </FadeIn>
      </div>
    </div>
  );
}
