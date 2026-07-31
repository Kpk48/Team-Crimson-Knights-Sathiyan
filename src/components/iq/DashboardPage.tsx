import { motion } from "framer-motion";
import {
  ArrowDownRight,
  ArrowUpRight,
  BadgeCheck,
  Boxes,
  Gauge,
  IndianRupee,
  Radar as RadarIcon,
  Target,
  TrendingUp,
  Truck,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Pie,
  PieChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  CountUp,
  FadeIn,
  GlassPanel,
  Pill,
  SectionHeading,
  Sparkline,
  StatusDot,
} from "@/components/iq/primitives";
import {
  branches,
  categoryMix,
  demandSeries,
  executiveKpis,
  inventoryHealth,
  recommendations,
  revenueForecast,
  shipments,
  supplyChainRadar,
} from "@/lib/dataset";

const KPI_ICONS = { revenue: IndianRupee, accuracy: Target, health: Boxes, util: Gauge } as const;

interface TooltipPayloadItem {
  dataKey?: string | number;
  color?: string;
  name?: string;
  value?: number | string;
}

interface ChartTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string | number;
}

function ChartTooltip({ active, payload, label }: ChartTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass rounded-xl px-3 py-2 text-xs">
      <p className="numeric mb-1 text-[10px] uppercase tracking-widest text-muted-foreground">
        {label}
      </p>
      {payload.map((p) => (
        <p key={p.dataKey ?? p.name} className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full" style={{ background: p.color }} />
          <span className="text-muted-foreground">{p.name}</span>
          <span className="numeric ml-auto font-medium text-foreground">
            {typeof p.value === "number" ? p.value.toLocaleString("en-IN") : p.value}
          </span>
        </p>
      ))}
    </div>
  );
}

function HeroBanner() {
  return (
    <GlassPanel className="relative mb-6 p-7" glow>
      <div
        aria-hidden
        className="absolute -right-24 -top-24 h-72 w-72 rounded-full opacity-40 blur-3xl"
        style={{
          background: "var(--gradient-primary)",
          animation: "iq-drift 24s ease-in-out infinite",
        }}
      />
      <div className="relative flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <Pill tone="primary">
              <BadgeCheck className="h-3 w-3" /> AI confidence 96.4%
            </Pill>
            <Pill tone="success">
              <StatusDot tone="success" /> Live sync active
            </Pill>
            <Pill tone="info">8 branches · 35,370 SKUs</Pill>
          </div>
          <h1 className="mt-4 text-4xl font-semibold leading-[1.05] tracking-tight md:text-5xl">
            Enterprise <span className="text-gradient">Decision Intelligence</span>
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
            The ensemble reviewed 1.24M demand signals in the last 24 hours and surfaced{" "}
            <span className="text-foreground">{recommendations.length} high-impact decisions</span>{" "}
            worth ₹6.78 Cr in protected margin across the national network.
          </p>
        </div>
        <div className="flex gap-3">
          {[
            { label: "Decisions today", value: 48, tone: "primary" },
            { label: "Savings locked", value: 6.78, tone: "success", suffix: " Cr" },
            { label: "Risk events", value: 3, tone: "warning" },
          ].map((s) => (
            <div
              key={s.label}
              className="rounded-2xl border border-border bg-white/[0.03] px-4 py-3"
            >
              <p className="numeric text-2xl font-semibold" style={{ color: `var(--${s.tone})` }}>
                <CountUp value={s.value} decimals={s.suffix ? 2 : 0} />
                {s.suffix}
              </p>
              <p className="mt-1 text-[11px] text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </GlassPanel>
  );
}

function KpiGrid() {
  return (
    <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {executiveKpis.map((kpi, i) => {
        const Icon = KPI_ICONS[kpi.key as keyof typeof KPI_ICONS];
        const up = kpi.delta >= 0;
        return (
          <FadeIn key={kpi.key} delay={i * 0.08}>
            <motion.div
              whileHover={{ y: -6 }}
              transition={{ type: "spring", stiffness: 300, damping: 22 }}
            >
              <GlassPanel className="p-5" glow>
                <div className="flex items-start justify-between">
                  <div
                    className="grid h-10 w-10 place-items-center rounded-xl"
                    style={{
                      background: `color-mix(in oklab, var(--${kpi.tone}) 22%, transparent)`,
                      border: `1px solid color-mix(in oklab, var(--${kpi.tone}) 40%, transparent)`,
                    }}
                  >
                    <Icon className="h-4.5 w-4.5" style={{ color: `var(--${kpi.tone})` }} />
                  </div>
                  <Pill tone={up ? "success" : "critical"}>
                    {up ? (
                      <ArrowUpRight className="h-3 w-3" />
                    ) : (
                      <ArrowDownRight className="h-3 w-3" />
                    )}
                    {Math.abs(kpi.delta)}%
                  </Pill>
                </div>
                <p className="mt-4 text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                  {kpi.label}
                </p>
                <p className="numeric mt-1 text-3xl font-semibold tracking-tight">
                  {kpi.prefix}
                  <CountUp value={kpi.value} decimals={1} />
                  <span className="ml-1 text-base text-muted-foreground">{kpi.suffix}</span>
                </p>
                <div className="mt-3">
                  <Sparkline points={kpi.spark} tone={kpi.tone} />
                </div>
              </GlassPanel>
            </motion.div>
          </FadeIn>
        );
      })}
    </div>
  );
}

function RevenueForecast() {
  return (
    <GlassPanel className="p-5 xl:col-span-2" glow>
      <SectionHeading
        eyebrow="Ensemble forecast · LightGBM champion"
        title="Revenue: actual vs predicted"
        action={
          <div className="flex gap-1 rounded-xl border border-border p-1 text-[11px]">
            {["30D", "3M", "6M", "12M"].map((t, i) => (
              <span
                key={t}
                className="numeric rounded-lg px-2.5 py-1"
                style={
                  i === 3
                    ? { background: "var(--gradient-primary)", color: "var(--primary-foreground)" }
                    : { color: "var(--muted-foreground)" }
                }
              >
                {t}
              </span>
            ))}
          </div>
        }
      />
      <div className="h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={revenueForecast} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
            <defs>
              <linearGradient id="gActual" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.5} />
                <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gBand" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--chart-2)" stopOpacity={0.22} />
                <stop offset="100%" stopColor="var(--chart-2)" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="var(--border)" vertical={false} />
            <XAxis
              dataKey="month"
              tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              content={<ChartTooltip />}
              cursor={{ stroke: "var(--primary)", strokeDasharray: "4 4" }}
            />
            <Area
              type="monotone"
              dataKey="upper"
              name="Confidence"
              stroke="none"
              fill="url(#gBand)"
            />
            <Area
              type="monotone"
              dataKey="lower"
              name="Lower band"
              stroke="none"
              fill="var(--background)"
              fillOpacity={0.0}
            />
            <Area
              type="monotone"
              dataKey="actual"
              name="Actual"
              stroke="var(--chart-1)"
              strokeWidth={2.4}
              fill="url(#gActual)"
              animationDuration={1400}
            />
            <Line
              type="monotone"
              dataKey="predicted"
              name="Predicted"
              stroke="var(--chart-2)"
              strokeWidth={2}
              strokeDasharray="6 5"
              dot={false}
              animationDuration={1600}
            />
            <Legend wrapperStyle={{ fontSize: 11, color: "var(--muted-foreground)" }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </GlassPanel>
  );
}

function InventoryHealthDonut() {
  const total = inventoryHealth.reduce((a, b) => a + b.value, 0);
  return (
    <GlassPanel className="p-5" glow>
      <SectionHeading eyebrow="Portfolio" title="Inventory health" />
      <div className="relative h-[190px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={inventoryHealth}
              dataKey="value"
              innerRadius={58}
              outerRadius={82}
              paddingAngle={3}
              stroke="none"
            >
              {inventoryHealth.map((d) => (
                <Cell key={d.name} fill={d.color} />
              ))}
            </Pie>
            <Tooltip content={<ChartTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <div className="text-center">
            <p className="numeric text-2xl font-semibold">{total.toLocaleString("en-IN")}</p>
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground">
              SKUs tracked
            </p>
          </div>
        </div>
      </div>
      <div className="mt-3 space-y-2">
        {inventoryHealth.map((d) => (
          <div key={d.name} className="flex items-center gap-2 text-xs">
            <span className="h-2 w-2 rounded-full" style={{ background: d.color }} />
            <span className="text-muted-foreground">{d.name}</span>
            <span className="numeric ml-auto font-medium">{d.value.toLocaleString("en-IN")}</span>
          </div>
        ))}
      </div>
    </GlassPanel>
  );
}

function RecommendationFeed() {
  const toneFor = (p: string): "critical" | "warning" | "info" =>
    p === "Critical" ? "critical" : p === "High" ? "warning" : "info";
  return (
    <GlassPanel className="p-5 xl:col-span-2" glow>
      <SectionHeading
        eyebrow="Decision engine"
        title="AI recommendations"
        action={<Pill tone="primary">auto-generated</Pill>}
      />
      <div className="space-y-3">
        {recommendations.slice(0, 4).map((r, i) => (
          <FadeIn key={r.id} delay={i * 0.06}>
            <motion.div
              whileHover={{ x: 4 }}
              className="group rounded-2xl border border-border bg-white/[0.03] p-4 transition-colors hover:bg-white/[0.06]"
            >
              <div className="flex flex-wrap items-center gap-2">
                <Pill tone={toneFor(r.priority)}>{r.priority}</Pill>
                <Pill>{r.type}</Pill>
                <span className="numeric text-[10px] text-muted-foreground">
                  {r.id} · {r.branch}
                </span>
                <span className="numeric ml-auto text-xs" style={{ color: "var(--success)" }}>
                  ₹{(r.savings / 100000).toFixed(1)}L saved · {r.roi}x ROI
                </span>
              </div>
              <p className="mt-2 text-sm font-medium leading-snug">{r.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{r.rationale}</p>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <div className="flex flex-1 items-center gap-2">
                  <span className="text-[10px] uppercase tracking-widest text-muted-foreground">
                    Confidence
                  </span>
                  <div className="h-1.5 min-w-24 flex-1 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${r.confidence}%`, background: "var(--gradient-primary)" }}
                    />
                  </div>
                  <span className="numeric text-xs">{r.confidence}%</span>
                </div>
                <span className="text-[11px] text-muted-foreground">Risk: {r.risk}</span>
                <button className="rounded-lg border border-border px-3 py-1 text-[11px] transition-colors group-hover:border-primary group-hover:text-primary">
                  {r.action}
                </button>
              </div>
            </motion.div>
          </FadeIn>
        ))}
      </div>
    </GlassPanel>
  );
}

function SupplyChainRadarPanel() {
  return (
    <GlassPanel className="p-5" glow>
      <SectionHeading
        eyebrow="Network"
        title="Supply chain health"
        action={<RadarIcon className="h-4 w-4 text-primary" />}
      />
      <div className="h-[250px]">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={supplyChainRadar} outerRadius="72%">
            <PolarGrid stroke="var(--border)" />
            <PolarAngleAxis
              dataKey="axis"
              tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
            />
            <Radar
              name="Target"
              dataKey="target"
              stroke="var(--chart-2)"
              fill="var(--chart-2)"
              fillOpacity={0.12}
            />
            <Radar
              name="Score"
              dataKey="score"
              stroke="var(--chart-1)"
              fill="var(--chart-1)"
              fillOpacity={0.3}
              animationDuration={1400}
            />
            <Tooltip content={<ChartTooltip />} />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </GlassPanel>
  );
}

function DemandPanel() {
  return (
    <GlassPanel className="p-5" glow>
      <SectionHeading eyebrow="Last 30 days" title="Demand vs fulfilment" />
      <div className="h-[210px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={demandSeries} margin={{ top: 4, right: 4, left: -22, bottom: 0 }}>
            <defs>
              <linearGradient id="gDemand" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--chart-5)" stopOpacity={0.45} />
                <stop offset="100%" stopColor="var(--chart-5)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="var(--border)" vertical={false} />
            <XAxis
              dataKey="day"
              tick={{ fill: "var(--muted-foreground)", fontSize: 9 }}
              axisLine={false}
              tickLine={false}
              interval={4}
            />
            <YAxis
              tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<ChartTooltip />} />
            <Area
              type="monotone"
              dataKey="demand"
              name="Demand"
              stroke="var(--chart-5)"
              fill="url(#gDemand)"
              strokeWidth={2}
            />
            <Line
              type="monotone"
              dataKey="fulfilled"
              name="Fulfilled"
              stroke="var(--chart-3)"
              strokeWidth={2}
              dot={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </GlassPanel>
  );
}

function CategoryPanel() {
  return (
    <GlassPanel className="p-5" glow>
      <SectionHeading eyebrow="Quarterly" title="Category throughput" />
      <div className="h-[210px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={categoryMix} margin={{ top: 4, right: 4, left: -22, bottom: 0 }}>
            <CartesianGrid stroke="var(--border)" vertical={false} />
            <XAxis
              dataKey="category"
              tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<ChartTooltip />} cursor={{ fill: "oklch(1 0 0 / 0.04)" }} />
            <Bar dataKey="q1" name="Q1" stackId="a" fill="var(--chart-1)" radius={[0, 0, 0, 0]} />
            <Bar dataKey="q2" name="Q2" stackId="a" fill="var(--chart-2)" />
            <Bar dataKey="q3" name="Q3" stackId="a" fill="var(--chart-3)" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </GlassPanel>
  );
}

function LogisticsPanel() {
  return (
    <GlassPanel className="p-5" glow>
      <SectionHeading
        eyebrow="Live"
        title="Logistics overview"
        action={<Truck className="h-4 w-4 text-cyan" />}
      />
      <div className="space-y-3">
        {shipments.map((s) => {
          const tone: "critical" | "success" | "warning" | "info" =
            s.status === "At risk"
              ? "critical"
              : s.status === "Delivered"
                ? "success"
                : s.status === "Loading"
                  ? "warning"
                  : "info";
          return (
            <div key={s.id} className="rounded-xl border border-border bg-white/[0.03] p-3">
              <div className="flex items-center gap-2 text-xs">
                <StatusDot tone={tone} />
                <span className="numeric font-medium">{s.id}</span>
                <span className="text-muted-foreground">
                  {s.from} → {s.to}
                </span>
                <span className="numeric ml-auto text-muted-foreground">ETA {s.eta}</span>
              </div>
              <div className="relative mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${s.progress}%` }}
                  transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full rounded-full"
                  style={{
                    background: `var(--gradient-${tone === "critical" ? "critical" : "secondary"})`,
                  }}
                />
              </div>
              <div className="mt-2 flex items-center gap-3 text-[10px] text-muted-foreground">
                <span className="numeric">{s.vehicle}</span>
                <span className="numeric">health {s.health}%</span>
                <span
                  className="numeric ml-auto"
                  style={{
                    color: s.delayRisk > 40 ? "var(--critical)" : "var(--muted-foreground)",
                  }}
                >
                  delay risk {s.delayRisk}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </GlassPanel>
  );
}

function BranchPanel() {
  return (
    <GlassPanel className="p-5 xl:col-span-2" glow>
      <SectionHeading
        eyebrow="National network"
        title="Branch performance"
        action={<TrendingUp className="h-4 w-4 text-success" />}
      />
      <div className="grid gap-3 sm:grid-cols-2">
        {branches.map((b) => {
          const tone: "critical" | "warning" | "success" =
            b.status === "critical" ? "critical" : b.status === "watch" ? "warning" : "success";
          return (
            <motion.div
              key={b.id}
              whileHover={{ y: -3 }}
              className="rounded-xl border border-border bg-white/[0.03] p-3 transition-colors hover:bg-white/[0.06]"
            >
              <div className="flex items-center gap-2">
                <StatusDot tone={tone} />
                <p className="text-sm font-medium">{b.name}</p>
                <span className="numeric ml-auto text-xs" style={{ color: `var(--${tone})` }}>
                  {b.health}%
                </span>
              </div>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                {b.city}, {b.state} · {b.skus.toLocaleString("en-IN")} SKUs
              </p>
              <div className="mt-2 flex items-center gap-3">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${b.utilization}%`, background: "var(--gradient-secondary)" }}
                  />
                </div>
                <span className="numeric text-[10px] text-muted-foreground">
                  util {b.utilization}%
                </span>
                <span className="numeric text-[10px]">₹{b.revenue} Cr</span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </GlassPanel>
  );
}

export function DashboardPage() {
  return (
    <div className="pb-6">
      <FadeIn>
        <HeroBanner />
      </FadeIn>
      <KpiGrid />
      <div className="grid gap-4 xl:grid-cols-3">
        <FadeIn delay={0.05} className="xl:col-span-2">
          <RevenueForecast />
        </FadeIn>
        <FadeIn delay={0.1}>
          <InventoryHealthDonut />
        </FadeIn>
        <FadeIn delay={0.12} className="xl:col-span-2">
          <RecommendationFeed />
        </FadeIn>
        <FadeIn delay={0.16}>
          <SupplyChainRadarPanel />
        </FadeIn>
        <FadeIn delay={0.18}>
          <DemandPanel />
        </FadeIn>
        <FadeIn delay={0.2}>
          <CategoryPanel />
        </FadeIn>
        <FadeIn delay={0.22}>
          <LogisticsPanel />
        </FadeIn>
        <FadeIn delay={0.24} className="xl:col-span-2">
          <BranchPanel />
        </FadeIn>
      </div>
    </div>
  );
}
