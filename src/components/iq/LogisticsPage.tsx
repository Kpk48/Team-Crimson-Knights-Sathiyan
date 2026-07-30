import { motion } from "framer-motion";
import { AlertTriangle, Fuel, Gauge, Timer, Truck } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { FadeIn, GlassPanel, Pill, SectionHeading, StatusDot } from "@/components/iq/primitives";
import { shipments } from "@/lib/dataset";

const laneCost = [
  { lane: "DEL→MUM", cost: 182, benchmark: 168 },
  { lane: "MUM→BLR", cost: 141, benchmark: 152 },
  { lane: "BLR→CHN", cost: 96, benchmark: 104 },
  { lane: "HYD→BLR", cost: 88, benchmark: 82 },
  { lane: "DEL→KOL", cost: 214, benchmark: 198 },
  { lane: "AHM→MUM", cost: 74, benchmark: 79 },
];

const fleetKpis = [
  { label: "On-time delivery", value: "93.4%", icon: Timer, tone: "success" as const },
  { label: "Fleet utilization", value: "86.1%", icon: Truck, tone: "primary" as const },
  { label: "Cost per km", value: "₹41.2", icon: Fuel, tone: "info" as const },
  { label: "At-risk shipments", value: "3", icon: AlertTriangle, tone: "warning" as const },
];

const statusTone = (s: string) =>
  s === "At risk" ? "critical" : s === "Delivered" ? "success" : s === "Loading" ? "warning" : "info";

export function LogisticsPage() {
  return (
    <div className="space-y-6 pb-8">
      <FadeIn>
        <SectionHeading
          eyebrow="Logistics intelligence"
          title="Fleet, lanes and shipment risk"
          action={
            <Pill tone="success">
              <StatusDot tone="success" /> telemetry streaming
            </Pill>
          }
        />
      </FadeIn>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {fleetKpis.map((k, i) => (
          <FadeIn key={k.label} delay={i * 0.05}>
            <GlassPanel glow className="p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs text-muted-foreground">{k.label}</p>
                <k.icon className="h-4 w-4" style={{ color: `var(--${k.tone})` }} />
              </div>
              <p className="numeric mt-3 text-3xl font-semibold tracking-tight">{k.value}</p>
            </GlassPanel>
          </FadeIn>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.3fr_1fr]">
        <FadeIn delay={0.1}>
          <GlassPanel className="p-5">
            <SectionHeading eyebrow="Cost analytics" title="Lane cost vs benchmark (₹/000 km)" />
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={laneCost} barGap={4}>
                  <CartesianGrid stroke="oklch(0.98 0.005 250 / 0.06)" vertical={false} />
                  <XAxis dataKey="lane" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} />
                  <Tooltip
                    cursor={{ fill: "oklch(0.98 0.005 250 / 0.04)" }}
                    contentStyle={{
                      background: "oklch(0.18 0.02 265 / 0.92)",
                      border: "1px solid oklch(0.98 0.005 250 / 0.12)",
                      borderRadius: 12,
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="benchmark" fill="oklch(0.98 0.005 250 / 0.14)" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="cost" fill="var(--primary)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </GlassPanel>
        </FadeIn>

        <FadeIn delay={0.15}>
          <GlassPanel className="p-5">
            <SectionHeading eyebrow="Risk engine" title="Delay probability" />
            <div className="space-y-4">
              {shipments.map((s) => (
                <div key={s.id} className="rounded-xl border border-border bg-white/[0.03] p-3">
                  <div className="flex items-center justify-between">
                    <span className="numeric text-xs">{s.id}</span>
                    <Pill tone={statusTone(s.status) as "info"}>{s.status}</Pill>
                  </div>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    {s.from} → {s.to} · {s.vehicle} · ETA {s.eta}
                  </p>
                  <div className="mt-2 flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${s.delayRisk}%` }}
                        transition={{ duration: 1 }}
                        className="h-full rounded-full"
                        style={{
                          background:
                            s.delayRisk > 45 ? "var(--critical)" : s.delayRisk > 20 ? "var(--warning)" : "var(--success)",
                        }}
                      />
                    </div>
                    <span className="numeric text-[10px] text-muted-foreground">{s.delayRisk}% risk</span>
                  </div>
                </div>
              ))}
            </div>
          </GlassPanel>
        </FadeIn>
      </div>

      <FadeIn delay={0.2}>
        <GlassPanel className="p-5">
          <SectionHeading
            eyebrow="Fleet"
            title="Vehicle health telemetry"
            action={
              <Pill tone="info">
                <Gauge className="h-3 w-3" /> predictive maintenance
              </Pill>
            }
          />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {shipments.map((s) => (
              <div key={s.id} className="rounded-xl border border-border bg-white/[0.03] p-4">
                <p className="numeric text-[10px] uppercase tracking-widest text-muted-foreground">{s.vehicle}</p>
                <p className="numeric mt-2 text-2xl font-semibold">{s.health}%</p>
                <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${s.health}%`,
                      background: s.health > 90 ? "var(--success)" : s.health > 78 ? "var(--warning)" : "var(--critical)",
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </GlassPanel>
      </FadeIn>
    </div>
  );
}
