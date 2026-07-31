import { motion } from "framer-motion";
import { Cpu, Sparkles, TrendingUp } from "lucide-react";
import { useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { FadeIn, GlassPanel, Pill, SectionHeading } from "@/components/iq/primitives";
import { demandSeries, featureImportance, models, revenueForecast } from "@/lib/dataset";
import { cn } from "@/lib/utils";

const HORIZONS = ["7d", "30d", "90d", "12m"] as const;

export function ForecastingPage() {
  const [horizon, setHorizon] = useState<(typeof HORIZONS)[number]>("90d");
  const champion = models.find((m) => m.best)!;

  return (
    <div className="space-y-6 pb-8">
      <FadeIn>
        <SectionHeading
          eyebrow="Predictive engine"
          title="Multi-horizon demand & revenue forecasting"
          action={
            <div className="flex items-center gap-1 rounded-xl border border-border bg-white/[0.03] p-1">
              {HORIZONS.map((h) => (
                <button
                  key={h}
                  onClick={() => setHorizon(h)}
                  className={cn(
                    "numeric rounded-lg px-3 py-1 text-[11px] transition-colors",
                    horizon === h
                      ? "text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                  style={horizon === h ? { background: "var(--gradient-primary)" } : undefined}
                >
                  {h}
                </button>
              ))}
            </div>
          }
        />
      </FadeIn>

      <div className="grid gap-6 xl:grid-cols-[1.45fr_1fr]">
        <FadeIn delay={0.05}>
          <GlassPanel glow className="p-5">
            <SectionHeading
              eyebrow={`Horizon ${horizon}`}
              title="Revenue projection with confidence band"
              action={<Pill tone="primary">₹ Cr</Pill>}
            />
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueForecast}>
                  <defs>
                    <linearGradient id="band" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.28} />
                      <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="oklch(0.98 0.005 250 / 0.06)" vertical={false} />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "oklch(0.18 0.02 265 / 0.92)",
                      border: "1px solid oklch(0.98 0.005 250 / 0.12)",
                      borderRadius: 12,
                      fontSize: 12,
                    }}
                  />
                  <Area dataKey="upper" stroke="none" fill="url(#band)" />
                  <Area dataKey="lower" stroke="none" fill="oklch(0.06 0.01 265 / 0.9)" />
                  <Line
                    dataKey="predicted"
                    stroke="var(--primary)"
                    strokeWidth={2}
                    dot={false}
                    strokeDasharray="5 4"
                  />
                  <Line
                    dataKey="actual"
                    stroke="var(--success)"
                    strokeWidth={2.4}
                    dot={false}
                    connectNulls={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </GlassPanel>
        </FadeIn>

        <FadeIn delay={0.1}>
          <GlassPanel className="p-5">
            <SectionHeading eyebrow="Signal" title="30-day demand pulse" />
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={demandSeries}>
                  <defs>
                    <linearGradient id="pulse" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.5} />
                      <stop offset="100%" stopColor="var(--accent)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="oklch(0.98 0.005 250 / 0.06)" vertical={false} />
                  <XAxis
                    dataKey="day"
                    tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "oklch(0.18 0.02 265 / 0.92)",
                      border: "1px solid oklch(0.98 0.005 250 / 0.12)",
                      borderRadius: 12,
                      fontSize: 12,
                    }}
                  />
                  <Area
                    dataKey="demand"
                    stroke="var(--accent)"
                    strokeWidth={2}
                    fill="url(#pulse)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </GlassPanel>
        </FadeIn>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.3fr_1fr]">
        <FadeIn delay={0.15}>
          <GlassPanel className="p-5">
            <SectionHeading
              eyebrow="Model leaderboard"
              title="Ensemble performance"
              action={
                <Pill tone="success">
                  <Sparkles className="h-3 w-3" /> champion {champion.name}
                </Pill>
              }
            />
            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full min-w-[620px] text-sm">
                <thead className="bg-white/[0.03] text-left text-[10px] uppercase tracking-widest text-muted-foreground">
                  <tr>
                    {["Model", "RMSE", "MAE", "MAPE", "R²", "Accuracy", "Train"].map((h) => (
                      <th key={h} className="px-4 py-3 font-medium">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {models.map((m) => (
                    <tr
                      key={m.name}
                      className={cn(
                        "border-t border-border transition-colors hover:bg-white/[0.04]",
                        m.best && "bg-primary/[0.07]",
                      )}
                    >
                      <td className="px-4 py-3 text-xs font-medium">
                        <span className="flex items-center gap-2">
                          <Cpu className="h-3.5 w-3.5 text-primary" />
                          {m.name}
                          {m.best && <Pill tone="primary">best</Pill>}
                        </span>
                      </td>
                      <td className="numeric px-4 py-3 text-xs">{m.rmse}</td>
                      <td className="numeric px-4 py-3 text-xs">{m.mae}</td>
                      <td className="numeric px-4 py-3 text-xs">{m.mape}%</td>
                      <td className="numeric px-4 py-3 text-xs">{m.r2}</td>
                      <td className="numeric px-4 py-3 text-xs">{m.accuracy}%</td>
                      <td className="numeric px-4 py-3 text-xs text-muted-foreground">
                        {m.trainingSeconds}s
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </GlassPanel>
        </FadeIn>

        <FadeIn delay={0.2}>
          <GlassPanel className="p-5">
            <SectionHeading
              eyebrow="Explainability"
              title="Feature importance"
              action={
                <Pill tone="info">
                  <TrendingUp className="h-3 w-3" /> SHAP
                </Pill>
              }
            />
            <div className="space-y-3">
              {featureImportance.map((f, i) => (
                <div key={f.feature}>
                  <div className="flex items-center justify-between text-[11px]">
                    <span>{f.feature}</span>
                    <span className="numeric text-muted-foreground">
                      {(f.weight * 100).toFixed(0)}%
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${f.weight * 400}%` }}
                      transition={{ duration: 0.9, delay: i * 0.06 }}
                      className="h-full rounded-full"
                      style={{ background: "var(--gradient-primary)" }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </GlassPanel>
        </FadeIn>
      </div>
    </div>
  );
}
