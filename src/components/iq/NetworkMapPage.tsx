import { motion } from "framer-motion";
import { Layers, MapPin, Radio, Route as RouteIcon } from "lucide-react";
import { useState } from "react";
import { FadeIn, GlassPanel, Pill, SectionHeading, StatusDot } from "@/components/iq/primitives";
import { branches, routes, shipments, type Branch } from "@/lib/dataset";
import { cn } from "@/lib/utils";

const toneFor = (s: Branch["status"]) =>
  s === "optimal" ? "success" : s === "watch" ? "warning" : "critical";

export function NetworkMapPage() {
  const [active, setActive] = useState<Branch>(branches[0]);
  const byId = Object.fromEntries(branches.map((b) => [b.id, b]));

  return (
    <div className="space-y-6 pb-8">
      <FadeIn>
        <SectionHeading
          eyebrow="Geospatial intelligence"
          title="National distribution network"
          action={
            <div className="flex items-center gap-2">
              <Pill tone="info">
                <Radio className="h-3 w-3" /> live telemetry
              </Pill>
              <Pill tone="primary">
                <Layers className="h-3 w-3" /> {branches.length} nodes · {routes.length} lanes
              </Pill>
            </div>
          }
        />
      </FadeIn>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <FadeIn delay={0.05}>
          <GlassPanel glow className="p-4">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-border bg-[oklch(0.16_0.02_265_/_0.35)]">
              <svg
                viewBox="0 0 100 100"
                className="absolute inset-0 h-full w-full"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id="lane" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.1" />
                    <stop offset="50%" stopColor="var(--primary)" stopOpacity="0.85" />
                    <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.1" />
                  </linearGradient>
                  <pattern id="grid" width="5" height="5" patternUnits="userSpaceOnUse">
                    <path
                      d="M5 0 L0 0 0 5"
                      fill="none"
                      stroke="oklch(0.98 0.005 250 / 0.045)"
                      strokeWidth="0.2"
                    />
                  </pattern>
                </defs>
                <rect width="100" height="100" fill="url(#grid)" />
                {routes.map(([from, to], i) => {
                  const a = byId[from];
                  const b = byId[to];
                  if (!a || !b) return null;
                  const highlight = active.id === from || active.id === to;
                  return (
                    <g key={`${from}-${to}`}>
                      <line
                        x1={a.x}
                        y1={a.y}
                        x2={b.x}
                        y2={b.y}
                        stroke="url(#lane)"
                        strokeWidth={highlight ? 0.7 : 0.35}
                        strokeDasharray="2 2"
                        opacity={highlight ? 1 : 0.5}
                        style={{
                          animation: `iq-dash 3s linear infinite`,
                          animationDelay: `${i * 0.2}s`,
                        }}
                      />
                    </g>
                  );
                })}
              </svg>

              {branches.map((b) => {
                const isActive = active.id === b.id;
                return (
                  <button
                    key={b.id}
                    onMouseEnter={() => setActive(b)}
                    onFocus={() => setActive(b)}
                    onClick={() => setActive(b)}
                    className="absolute -translate-x-1/2 -translate-y-1/2"
                    style={{ left: `${b.x}%`, top: `${b.y}%` }}
                    aria-label={b.name}
                  >
                    <span className="relative grid place-items-center">
                      <span
                        className="absolute h-8 w-8 rounded-full opacity-40"
                        style={{
                          background: `radial-gradient(circle, color-mix(in oklab, var(--${toneFor(b.status)}) 60%, transparent), transparent 70%)`,
                          animation: "iq-pulse-ring 3s ease-out infinite",
                        }}
                      />
                      <span
                        className={cn(
                          "relative h-2.5 w-2.5 rounded-full ring-2 transition-transform duration-300",
                          isActive && "scale-150",
                        )}
                        style={{
                          background: `var(--${toneFor(b.status)})`,
                          boxShadow: `0 0 14px var(--${toneFor(b.status)})`,
                          // @ts-expect-error css var
                          "--tw-ring-color": "oklch(0.98 0.005 250 / 0.25)",
                        }}
                      />
                    </span>
                    <span
                      className={cn(
                        "numeric absolute left-4 top-1/2 -translate-y-1/2 whitespace-nowrap text-[9px] uppercase tracking-widest transition-opacity",
                        isActive
                          ? "text-foreground opacity-100"
                          : "text-muted-foreground opacity-60",
                      )}
                    >
                      {b.id}
                    </span>
                  </button>
                );
              })}

              <motion.div
                key={active.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute bottom-3 left-3 rounded-xl glass px-3 py-2"
              >
                <div className="flex items-center gap-2">
                  <StatusDot tone={toneFor(active.status)} />
                  <p className="text-xs font-semibold">{active.name}</p>
                </div>
                <p className="numeric mt-1 text-[10px] text-muted-foreground">
                  {active.city}, {active.state} · health {active.health}% · util{" "}
                  {active.utilization}%
                </p>
              </motion.div>
            </div>
          </GlassPanel>
        </FadeIn>

        <FadeIn delay={0.1}>
          <div className="space-y-4">
            <GlassPanel className="p-5">
              <p className="numeric text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                Selected node
              </p>
              <h3 className="mt-1 text-xl font-semibold tracking-tight">{active.name}</h3>
              <p className="text-xs text-muted-foreground">
                {active.city}, {active.state}
              </p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                {[
                  { label: "Health", value: `${active.health}%` },
                  { label: "Utilization", value: `${active.utilization}%` },
                  { label: "Revenue", value: `₹${active.revenue}Cr` },
                  { label: "Active SKUs", value: active.skus.toLocaleString("en-IN") },
                ].map((m) => (
                  <div
                    key={m.label}
                    className="rounded-xl border border-border bg-white/[0.03] p-3"
                  >
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                      {m.label}
                    </p>
                    <p className="numeric mt-1 text-lg font-semibold">{m.value}</p>
                  </div>
                ))}
              </div>
            </GlassPanel>

            <GlassPanel className="p-5">
              <SectionHeading eyebrow="Lanes" title="Connected corridors" />
              <div className="space-y-2">
                {routes
                  .filter(([f, t]) => f === active.id || t === active.id)
                  .map(([f, t]) => (
                    <div
                      key={`${f}-${t}`}
                      className="flex items-center justify-between rounded-xl border border-border bg-white/[0.03] px-3 py-2 text-xs"
                    >
                      <span className="flex items-center gap-2">
                        <RouteIcon className="h-3.5 w-3.5 text-primary" />
                        {byId[f]?.city} → {byId[t]?.city}
                      </span>
                      <Pill tone="info">active</Pill>
                    </div>
                  ))}
              </div>
            </GlassPanel>

            <GlassPanel className="p-5">
              <SectionHeading eyebrow="Live" title="Shipments in flight" />
              <div className="space-y-3">
                {shipments.slice(0, 4).map((s) => (
                  <div key={s.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="numeric text-muted-foreground">{s.id}</span>
                      <span className="flex items-center gap-1.5">
                        <MapPin className="h-3 w-3 text-primary" />
                        {s.to}
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${s.progress}%` }}
                        transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
                        className="h-full rounded-full"
                        style={{ background: "var(--gradient-primary)" }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </GlassPanel>
          </div>
        </FadeIn>
      </div>
    </div>
  );
}
