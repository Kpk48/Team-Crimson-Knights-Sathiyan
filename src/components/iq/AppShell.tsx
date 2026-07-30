import { Link, useRouterState } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  Activity,
  Bell,
  Bot,
  Boxes,
  BrainCircuit,
  ChevronDown,
  Command,
  Gauge,
  Map,
  Plus,
  Search,
  Sparkles,
  Truck,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { EnterpriseBackground } from "@/components/atmosphere/EnterpriseBackground";
import { Pill, StatusDot } from "@/components/iq/primitives";
import { CommandCenter } from "@/components/iq/CommandCenter";
import { branches } from "@/lib/dataset";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/", label: "Decision Hub", icon: Gauge, ready: true },
  { to: "/forecasting", label: "Forecasting", icon: BrainCircuit, ready: true },
  { to: "/inventory", label: "Inventory", icon: Boxes, ready: true },
  { to: "/logistics", label: "Logistics", icon: Truck, ready: true },
  { to: "/network", label: "Network Map", icon: Map, ready: true },
  { to: "/copilot", label: "AI Copilot", icon: Bot, ready: true },
] as const;

function LiveClock() {
  const [now, setNow] = useState<string | null>(null);
  useEffect(() => {
    const tick = () =>
      setNow(
        new Date().toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        }),
      );
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return <span className="numeric text-xs text-muted-foreground tabular-nums">{now ?? "--:--:--"}</span>;
}

function Sidebar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <aside className="fixed inset-y-4 left-4 z-30 hidden w-[15.5rem] flex-col rounded-3xl glass p-4 lg:flex">
      <div className="flex items-center gap-3 px-1 pb-5">
        <div
          className="grid h-10 w-10 place-items-center rounded-xl shadow-[var(--shadow-glow)]"
          style={{ background: "var(--gradient-primary)" }}
        >
          <BrainCircuit className="h-5 w-5 text-primary-foreground" />
        </div>
        <div>
          <p className="text-sm font-semibold leading-tight tracking-tight">InventoryIQ</p>
          <p className="numeric text-[10px] uppercase tracking-[0.22em] text-muted-foreground">AI Platform</p>
        </div>
      </div>

      <nav className="flex flex-1 flex-col gap-1">
        {NAV.map((item) => {
          const active = pathname === item.to;
          const Icon = item.icon;
          const inner = (
            <>
              {active && (
                <motion.span
                  layoutId="nav-active"
                  className="absolute inset-0 rounded-xl"
                  style={{ background: "var(--gradient-primary)", opacity: 0.16 }}
                  transition={{ type: "spring", stiffness: 320, damping: 30 }}
                />
              )}
              <span
                className={cn(
                  "relative grid h-8 w-8 place-items-center rounded-lg transition-all duration-300",
                  active ? "text-primary-foreground" : "text-muted-foreground group-hover:text-foreground",
                )}
                style={active ? { background: "var(--gradient-primary)" } : undefined}
              >
                <Icon className="h-4 w-4" />
              </span>
              <span className="relative flex-1 text-left">{item.label}</span>
              {!item.ready && <span className="relative text-[9px] uppercase tracking-wider text-muted-foreground">soon</span>}
            </>
          );

          const classes = cn(
            "group relative flex items-center gap-3 rounded-xl px-2 py-2 text-sm transition-colors duration-300",
            active ? "text-foreground" : "text-muted-foreground hover:bg-white/5 hover:text-foreground",
          );

          return item.ready ? (
            <Link key={item.to} to={item.to} className={classes}>
              {inner}
            </Link>
          ) : (
            <button key={item.to} type="button" disabled className={cn(classes, "cursor-not-allowed opacity-55")}>
              {inner}
            </button>
          );
        })}
      </nav>

      <div className="gradient-border mt-4 rounded-2xl p-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary" />
          <p className="text-xs font-medium">Model ensemble live</p>
        </div>
        <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
          LightGBM selected as champion — 94.9% accuracy across 8 branches.
        </p>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-[94.9%] rounded-full" style={{ background: "var(--gradient-primary)" }} />
        </div>
      </div>
    </aside>
  );
}

function TopBar() {
  return (
    <header className="sticky top-4 z-20 mb-6 flex flex-wrap items-center gap-3 rounded-2xl glass px-4 py-3">
      <div className="flex min-w-[16rem] flex-1 items-center gap-2 rounded-xl border border-border bg-white/[0.03] px-3 py-2">
        <Search className="h-4 w-4 text-muted-foreground" />
        <input
          placeholder="Search SKUs, branches, shipments, insights…"
          className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
        <kbd className="numeric hidden items-center gap-1 rounded-md border border-border px-1.5 py-0.5 text-[10px] text-muted-foreground sm:flex">
          <Command className="h-3 w-3" />K
        </kbd>
      </div>

      <div className="flex items-center gap-2">
        <Pill tone="success">
          <StatusDot tone="success" /> AI online
        </Pill>
        <Pill tone="info">
          <Activity className="h-3 w-3" /> sync 12s
        </Pill>
      </div>

      <button className="flex items-center gap-2 rounded-xl border border-border bg-white/[0.03] px-3 py-2 text-xs transition-colors hover:bg-white/[0.07]">
        <span className="text-muted-foreground">Branch</span>
        <span className="font-medium">All ({branches.length})</span>
        <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
      </button>

      <LiveClock />

      <button className="relative grid h-9 w-9 place-items-center rounded-xl border border-border bg-white/[0.03] transition-colors hover:bg-white/[0.07]">
        <Bell className="h-4 w-4" />
        <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full" style={{ background: "var(--critical)" }} />
      </button>

      <button
        className="hidden items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium text-primary-foreground shadow-[var(--shadow-glow)] transition-transform hover:-translate-y-0.5 sm:flex"
        style={{ background: "var(--gradient-primary)" }}
      >
        <Plus className="h-3.5 w-3.5" /> Quick action
      </button>

      <div className="flex items-center gap-2 rounded-xl border border-border bg-white/[0.03] px-2 py-1.5">
        <div
          className="grid h-6 w-6 place-items-center rounded-lg text-[10px] font-semibold text-primary-foreground"
          style={{ background: "var(--gradient-secondary)" }}
        >
          AR
        </div>
        <span className="hidden text-xs font-medium md:block">A. Rao</span>
      </div>
    </header>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen">
      <EnterpriseBackground />
      <CommandCenter />
      <Sidebar />
      <div className="px-4 pb-10 lg:pl-[17.5rem] lg:pr-6">
        <TopBar />
        <main>{children}</main>
      </div>
    </div>
  );
}
