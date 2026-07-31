import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUp,
  Bot,
  Loader2,
  Sparkles,
  User,
  Plus,
  Trash2,
  Copy,
  RotateCcw,
  MessageSquare,
  ChevronLeft,
  ChevronRight,
  Check,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { FadeIn, GlassPanel, Pill, SectionHeading, StatusDot } from "@/components/iq/primitives";
import { cn } from "@/lib/utils";
import { Markdown } from "./Markdown";
import { queryLocalCopilot } from "@/lib/local_copilot";

type Msg = { id: string; role: "user" | "assistant"; content: string };

interface ChatSession {
  id: string;
  title: string;
  messages: Msg[];
}

const SUGGESTIONS = [
  "Predict Laptop demand.",
  "Which products are low in stock?",
  "Suggest transfers.",
  "Where is Truck TRK-205?",
  "Give me a board-ready summary of network health."
];

export function CopilotPage() {
  const [sessions, setSessions] = useState<ChatSession[]>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("inventoryiq_sessions");
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          console.error("Failed to parse chat sessions", e);
        }
      }
    }
    const defaultId = crypto.randomUUID();
    return [
      {
        id: defaultId,
        title: "New Inventory Audit",
        messages: [
          {
            id: "seed",
            role: "assistant" as const,
            content:
              "I'm your InventoryIQ Copilot. I have live context on 8 branches, the model ensemble, open recommendations and every shipment in flight. Ask me anything about demand, stock cover, or lane economics.",
          },
        ],
      },
    ];
  });

  const [activeSessionId, setActiveSessionId] = useState<string>(() => {
    return sessions[0]?.id || "default";
  });

  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const activeSession = sessions.find((s) => s.id === activeSessionId) || sessions[0];
  const messages = activeSession?.messages || [];

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("inventoryiq_sessions", JSON.stringify(sessions));
    }
  }, [sessions]);

  useEffect(() => {
    // Auto scroll to bottom
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, busy]);

  const createNewSession = () => {
    const newId = crypto.randomUUID();
    const newSession: ChatSession = {
      id: newId,
      title: `Inventory Session #${sessions.length + 1}`,
      messages: [
        {
          id: "seed",
          role: "assistant",
          content:
            "I'm your InventoryIQ Copilot. Ask me anything about stockout points, reorders, logistics, or machine learning details.",
        },
      ],
    };
    setSessions((prev) => [newSession, ...prev]);
    setActiveSessionId(newId);
  };

  const deleteSession = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (sessions.length === 1) {
      toast.error("You must maintain at least one active conversation session.");
      return;
    }
    const remaining = sessions.filter((s) => s.id !== id);
    setSessions(remaining);
    if (activeSessionId === id) {
      setActiveSessionId(remaining[0].id);
    }
    toast.success("Conversation thread removed.");
  };

  const clearCurrentSession = async () => {
    if (busy) return;
    try {
      await fetch("/api/chat/clear", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ session_id: activeSessionId }),
      });
    } catch (e) {
      console.error(e);
    }
    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSessionId
          ? {
              ...s,
              messages: [
                {
                  id: "seed",
                  role: "assistant" as const,
                  content:
                    "Conversation cleared. How can I help optimize supply chain operations today?",
                },
              ],
            }
          : s
      )
    );
    toast.success("Active session history cleared.");
  };

  const handleCopy = async (id: string, text: string) => {
    // Strip chart JSON blocks for clean copy
    const cleanText = text.replace(/<CHART_JSON>([\s\S]*?)<\/CHART_JSON>/g, "").trim();
    await navigator.clipboard.writeText(cleanText);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleRegenerate = async (msgIdx: number) => {
    if (busy) return;
    const historyToKeep = messages.slice(0, msgIdx);
    const lastUserPrompt = messages[msgIdx - 1]?.content;

    if (!lastUserPrompt) return;

    // Reset current messages to clean slate up to user prompt
    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSessionId ? { ...s, messages: historyToKeep } : s
      )
    );

    await send(lastUserPrompt, historyToKeep);
  };

  async function send(text: string, customHistory?: Msg[]) {
    const prompt = text.trim();
    if (!prompt || busy) return;
    setInput("");
    setBusy(true);

    const baseHistory = customHistory || messages;
    const userMessage = { id: crypto.randomUUID(), role: "user" as const, content: prompt };
    const updatedMessages = [...baseHistory, userMessage];

    const assistantId = crypto.randomUUID();
    const emptyAssistantMessage = { id: assistantId, role: "assistant" as const, content: "" };

    // Update session messages state including user prompt and empty bot bubble
    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSessionId
          ? {
              ...s,
              title: s.title.startsWith("Inventory Session") || s.title === "New Inventory Audit"
                ? prompt.slice(0, 24) + (prompt.length > 24 ? "..." : "")
                : s.title,
              messages: [...updatedMessages, emptyAssistantMessage],
            }
          : s
      )
    );

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages.map((m) => ({ role: m.role, content: m.content })),
          session_id: activeSessionId,
        }),
      });

      if (!res.ok) {
        throw new Error("Connection to local FastAPI backend failed.");
      }

      if (!res.body) return;
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        acc += decoder.decode(value, { stream: true });
        
        // Update stream response
        setSessions((prev) =>
          prev.map((s) =>
            s.id === activeSessionId
              ? {
                  ...s,
                  messages: s.messages.map((m) =>
                    m.id === assistantId ? { ...m, content: acc } : m
                  ),
                }
              : s
          )
        );
      }
    } catch (error) {
      console.warn("FastAPI proxy fetch failed. Activating browser-side local NLP engine fallback.", error);
      
      try {
        const fullResponse = queryLocalCopilot(prompt);

        // Simulate streaming character by character directly in client browser
        let currentLength = 0;
        const interval = setInterval(() => {
          currentLength += 8; // typing speed
          if (currentLength >= fullResponse.length) {
            clearInterval(interval);
            setSessions((prev) =>
              prev.map((s) =>
                s.id === activeSessionId
                  ? {
                      ...s,
                      messages: s.messages.map((m) =>
                        m.id === assistantId ? { ...m, content: fullResponse } : m
                      ),
                    }
                  : s
              )
            );
            setBusy(false);
          } else {
            setSessions((prev) =>
              prev.map((s) =>
                s.id === activeSessionId
                  ? {
                      ...s,
                      messages: s.messages.map((m) =>
                        m.id === assistantId
                          ? { ...m, content: fullResponse.substring(0, currentLength) }
                          : m
                      ),
                    }
                  : s
              )
            );
          }
        }, 20);
      } catch (localErr) {
        toast.error("Local Assistant failed to compile response.");
        setSessions((prev) =>
          prev.map((s) =>
            s.id === activeSessionId
              ? {
                  ...s,
                  messages: s.messages.filter((m) => m.id !== assistantId),
                }
              : s
          )
        );
        setBusy(false);
      }
    } finally {
      // Busy state is managed by the fallback typing interval, only set false here if we did not trigger interval
    }
  }

  return (
    <div className="space-y-6 pb-8 h-[calc(100vh-140px)] flex flex-col">
      <FadeIn>
        <SectionHeading
          eyebrow="Conversational Decision Intelligence"
          title="Local Decision Copilot"
          action={
            <div className="flex items-center gap-2">
              <Pill tone="success">
                <StatusDot tone="success" /> FastAPI Local API
              </Pill>
              <button
                onClick={clearCurrentSession}
                disabled={busy}
                className="px-2.5 py-1 text-xs border border-border rounded-md hover:bg-white/5 transition-colors cursor-pointer text-muted-foreground hover:text-foreground"
              >
                Clear Thread
              </button>
            </div>
          }
        />
      </FadeIn>

      <div className="grid grid-cols-1 xl:grid-cols-[280px_1fr] gap-6 flex-1 min-h-0">
        {/* Left Sidebar: Session History */}
        <AnimatePresence initial={false}>
          {sidebarOpen && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 280, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col border border-border bg-surface/50 rounded-2xl overflow-hidden h-full min-h-0"
            >
              <div className="p-4 border-b border-border flex items-center justify-between">
                <span className="text-xs font-semibold text-foreground uppercase tracking-wider">Conversations</span>
                <button
                  onClick={createNewSession}
                  className="p-1.5 bg-primary/20 text-primary hover:bg-primary/30 rounded-lg transition-colors cursor-pointer"
                  title="New Session"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-3 space-y-2">
                {sessions.map((session) => (
                  <div
                    key={session.id}
                    onClick={() => setActiveSessionId(session.id)}
                    className={cn(
                      "flex items-center justify-between p-3 rounded-xl cursor-pointer group transition-all duration-200 border",
                      session.id === activeSessionId
                        ? "bg-primary/10 border-primary text-primary font-semibold"
                        : "bg-transparent border-transparent text-muted-foreground hover:bg-white/[0.02]"
                    )}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <MessageSquare className="w-4 h-4 shrink-0" />
                      <span className="text-xs truncate">{session.title}</span>
                    </div>
                    <button
                      onClick={(e) => deleteSession(session.id, e)}
                      className="opacity-0 group-hover:opacity-100 hover:text-destructive p-1 rounded transition-opacity cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Right Panel: Active Chat Box */}
        <GlassPanel glow className="flex flex-col p-0 h-full min-h-0 relative overflow-hidden">
          {/* Toggle sidebar button */}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="absolute left-3 top-3 z-10 p-1.5 border border-border bg-popover/80 hover:bg-popover rounded-lg cursor-pointer text-muted-foreground hover:text-foreground hidden xl:block"
          >
            {sidebarOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>

          {/* Messages timeline */}
          <div ref={scrollRef} className="flex-1 space-y-6 overflow-y-auto p-6 pt-14 xl:pt-6">
            {messages.map((m, mIdx) => (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn("flex gap-4", m.role === "user" && "flex-row-reverse")}
              >
                <div
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-xl"
                  style={{
                    background:
                      m.role === "assistant"
                        ? "var(--gradient-primary)"
                        : "oklch(0.98 0.005 250 / 0.08)",
                  }}
                >
                  {m.role === "assistant" ? (
                    <Bot className="h-4 w-4 text-primary-foreground" />
                  ) : (
                    <User className="h-4 w-4 text-muted-foreground" />
                  )}
                </div>
                <div className="space-y-2 max-w-[85%]">
                  <div
                    className={cn(
                      "whitespace-pre-wrap rounded-2xl border border-border px-5 py-4 text-sm leading-relaxed text-left",
                      m.role === "assistant"
                        ? "bg-white/[0.02] shadow-sm"
                        : "bg-primary/[0.08]"
                    )}
                  >
                    {m.content ? (
                      <Markdown content={m.content} />
                    ) : (
                      <span className="flex items-center gap-2 text-muted-foreground italic">
                        <Loader2 className="h-3.5 w-3.5 animate-spin" /> analysing inventory patterns…
                      </span>
                    )}
                  </div>

                  {/* Actions Bar under messages (Assistant only, except seed) */}
                  {m.role === "assistant" && m.id !== "seed" && m.content && (
                    <div className="flex gap-3 px-2">
                      <button
                        onClick={() => handleCopy(m.id, m.content)}
                        className="flex items-center gap-1 text-[10px] text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
                      >
                        {copiedId === m.id ? (
                          <>
                            <Check className="w-3 h-3 text-success" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" /> Copy Response
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => handleRegenerate(mIdx)}
                        className="flex items-center gap-1 text-[10px] text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
                      >
                        <RotateCcw className="w-3 h-3" /> Regenerate
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}

            {/* Suggestions list (only shown on startup) */}
            {messages.length === 1 && !busy && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-8 pt-4 border-t border-border max-w-2xl">
                {SUGGESTIONS.map((s, i) => (
                  <button
                    key={i}
                    onClick={() => void send(s)}
                    className="p-3 border border-border hover:border-primary/40 hover:bg-primary/5 rounded-xl text-xs text-left text-muted-foreground hover:text-foreground transition-all duration-200 cursor-pointer"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Typing Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void send(input);
            }}
            className="flex items-center gap-3 border-t border-border p-4 bg-surface/30"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={busy}
              placeholder="Ask about stock level forecasts, vehicle delays, reorders..."
              className="flex-1 rounded-xl border border-border bg-white/[0.02] px-4 py-3.5 text-sm outline-none placeholder:text-muted-foreground focus:border-primary/50 focus:bg-white/[0.04] transition-all disabled:opacity-55"
            />
            <button
              type="submit"
              disabled={!input.trim() || busy}
              className="p-3 bg-primary text-primary-foreground rounded-xl hover:opacity-90 disabled:opacity-30 disabled:pointer-events-none transition-opacity cursor-pointer shrink-0"
            >
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowUp className="w-4 h-4" />}
            </button>
          </form>
        </GlassPanel>
      </div>
    </div>
  );
}
