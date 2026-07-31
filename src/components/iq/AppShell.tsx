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
  return (
    <span className="numeric text-xs text-muted-foreground tabular-nums">{now ?? "--:--:--"}</span>
  );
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
          <p className="numeric text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
            AI Platform
          </p>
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
                  active
                    ? "text-primary-foreground"
                    : "text-muted-foreground group-hover:text-foreground",
                )}
                style={active ? { background: "var(--gradient-primary)" } : undefined}
              >
                <Icon className="h-4 w-4" />
              </span>
              <span className="relative flex-1 text-left">{item.label}</span>
              {!item.ready && (
                <span className="relative text-[9px] uppercase tracking-wider text-muted-foreground">
                  soon
                </span>
              )}
            </>
          );

          const classes = cn(
            "group relative flex items-center gap-3 rounded-xl px-2 py-2 text-sm transition-colors duration-300",
            active
              ? "text-foreground"
              : "text-muted-foreground hover:bg-white/5 hover:text-foreground",
          );

          return item.ready ? (
            <Link key={item.to} to={item.to} className={classes}>
              {inner}
            </Link>
          ) : (
            <button
              key={item.to}
              type="button"
              disabled
              className={cn(classes, "cursor-not-allowed opacity-55")}
            >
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
          <div
            className="h-full w-[94.9%] rounded-full"
            style={{ background: "var(--gradient-primary)" }}
          />
        </div>
      </div>
    </aside>
  );
}

import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { LogOut, Settings, MapPin, CheckCircle2, RefreshCw } from "lucide-react";

function TopBar() {
  const navigate = useNavigate();
  
  // Popover state flags
  const [showBranches, setShowBranches] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showQuickActions, setShowQuickActions] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  
  const [selectedBranch, setSelectedBranch] = useState<string | null>(null);

  const handleBranchSelect = (branchName: string) => {
    setSelectedBranch(branchName);
    setShowBranches(false);
    toast.success(`Filter applied: ${branchName}`);
  };

  const handleQuickAction = (route: string, label: string) => {
    setShowQuickActions(false);
    navigate({ to: route });
    toast.info(`Navigated to ${label}`);
  };

  const handleMLTrainingAction = () => {
    setShowQuickActions(false);
    navigate({ to: "/ml-training" });
    toast.success("Loaded Local ML training dashboard.");
  };

  return (
    <header className="sticky top-4 z-20 mb-6 flex flex-wrap items-center gap-3 rounded-2xl glass px-4 py-3">
      {/* Click outside catchers */}
      {(showBranches || showNotifications || showQuickActions || showProfile) && (
        <div 
          className="fixed inset-0 z-10" 
          onClick={() => {
            setShowBranches(false);
            setShowNotifications(false);
            setShowQuickActions(false);
            setShowProfile(false);
          }}
        />
      )}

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

      {/* Branch Popover */}
      <div className="relative z-20">
        <button 
          onClick={() => setShowBranches(!showBranches)}
          className="flex items-center gap-2 rounded-xl border border-border bg-white/[0.03] px-3 py-2 text-xs transition-colors hover:bg-white/[0.07] cursor-pointer"
        >
          <span className="text-muted-foreground">Branch</span>
          <span className="font-medium">{selectedBranch || `All (${branches.length})`}</span>
          <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
        </button>

        {showBranches && (
          <div className="absolute right-0 top-12 mt-1 w-56 rounded-xl glass border border-border p-2 space-y-1 shadow-2xl max-h-60 overflow-y-auto">
            <button
              onClick={() => handleBranchSelect("All Branches")}
              className="w-full text-left px-3 py-2 text-xs rounded-lg hover:bg-white/5 text-foreground cursor-pointer"
            >
              All Branches ({branches.length})
            </button>
            {branches.map(b => (
              <button
                key={b.id}
                onClick={() => handleBranchSelect(b.name)}
                className="w-full text-left px-3 py-2 text-xs rounded-lg hover:bg-white/5 text-muted-foreground hover:text-foreground flex items-center gap-2 cursor-pointer"
              >
                <MapPin className="w-3.5 h-3.5 text-primary" /> {b.name}
              </button>
            ))}
          </div>
        )}
      </div>

      <LiveClock />

      {/* Notifications Popover */}
      <div className="relative z-20">
        <button 
          onClick={() => setShowNotifications(!showNotifications)}
          className="relative grid h-9 w-9 place-items-center rounded-xl border border-border bg-white/[0.03] transition-colors hover:bg-white/[0.07] cursor-pointer"
        >
          <Bell className="h-4 w-4" />
          <span
            className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full animate-pulse"
            style={{ background: "var(--critical)" }}
          />
        </button>

        {showNotifications && (
          <div className="absolute right-0 top-12 mt-1 w-80 rounded-xl glass border border-border p-3 space-y-3 shadow-2xl text-left">
            <div className="flex justify-between items-center border-b border-border pb-2">
              <span className="text-xs font-semibold text-foreground uppercase tracking-wider">System Alerts</span>
              <button 
                onClick={() => {
                  setShowNotifications(false);
                  toast.success("All alerts marked as read.");
                }} 
                className="text-[10px] text-primary hover:underline cursor-pointer"
              >
                Clear all
              </button>
            </div>
            
            <div className="space-y-2.5 max-h-64 overflow-y-auto">
              <div 
                onClick={() => {
                  setShowNotifications(false);
                  navigate({ to: "/copilot" });
                }}
                className="p-2 bg-red-500/10 border border-red-500/20 rounded-lg text-xs space-y-1 hover:bg-red-500/15 transition-colors cursor-pointer"
              >
                <div className="flex justify-between font-bold text-foreground">
                  <span>⚠️ Stockout Warning</span>
                  <span className="text-[10px] text-muted-foreground">Just now</span>
                </div>
                <p className="text-muted-foreground text-[11px]">SKU-88213 fell below safety point at Hyderabad DC.</p>
              </div>

              <div 
                onClick={() => {
                  setShowNotifications(false);
                  navigate({ to: "/logistics" });
                }}
                className="p-2 bg-yellow-500/10 border border-yellow-500/20 rounded-lg text-xs space-y-1 hover:bg-yellow-500/15 transition-colors cursor-pointer"
              >
                <div className="flex justify-between font-bold text-foreground">
                  <span>🚚 Shipment Delayed</span>
                  <span className="text-[10px] text-muted-foreground">5m ago</span>
                </div>
                <p className="text-muted-foreground text-[11px]">TRK-205 reported elevated 74% delay risk on coastal lane.</p>
              </div>

              <div 
                onClick={() => {
                  setShowNotifications(false);
                  navigate({ to: "/forecasting" });
                }}
                className="p-2 bg-blue-500/10 border border-blue-500/20 rounded-lg text-xs space-y-1 hover:bg-blue-500/15 transition-colors cursor-pointer"
              >
                <div className="flex justify-between font-bold text-foreground">
                  <span>📈 Promo Season Forecast</span>
                  <span className="text-[10px] text-muted-foreground">1h ago</span>
                </div>
                <p className="text-muted-foreground text-[11px]">Promotional calendar indicates Q4 festive demand spike.</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Quick Action Popover */}
      <div className="relative z-20">
        <button
          onClick={() => setShowQuickActions(!showQuickActions)}
          className="hidden items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium text-primary-foreground shadow-[var(--shadow-glow)] transition-transform hover:-translate-y-0.5 sm:flex cursor-pointer"
          style={{ background: "var(--gradient-primary)" }}
        >
          <Plus className="h-3.5 w-3.5" /> Quick action
        </button>

        {showQuickActions && (
          <div className="absolute right-0 top-12 mt-1 w-56 rounded-xl glass border border-border p-2 space-y-1 shadow-2xl">
            <button
              onClick={handleMLTrainingAction}
              className="w-full text-left px-3 py-2 text-xs rounded-lg hover:bg-white/5 text-foreground flex items-center gap-2 cursor-pointer font-medium text-primary"
            >
              <RefreshCw className="w-4 h-4 text-primary animate-spin" /> Train ML Models
            </button>
            <hr className="border-border my-1" />
            <button
              onClick={() => handleQuickAction("/copilot", "Decision Copilot")}
              className="w-full text-left px-3 py-2 text-xs rounded-lg hover:bg-white/5 text-muted-foreground hover:text-foreground flex items-center gap-2 cursor-pointer"
            >
              <Bot className="w-4 h-4" /> Ask Copilot
            </button>
            <button
              onClick={() => handleQuickAction("/forecasting", "Demand Forecasting")}
              className="w-full text-left px-3 py-2 text-xs rounded-lg hover:bg-white/5 text-muted-foreground hover:text-foreground flex items-center gap-2 cursor-pointer"
            >
              <Activity className="w-4 h-4" /> Run Forecast
            </button>
            <button
              onClick={() => handleQuickAction("/logistics", "Route Planning")}
              className="w-full text-left px-3 py-2 text-xs rounded-lg hover:bg-white/5 text-muted-foreground hover:text-foreground flex items-center gap-2 cursor-pointer"
            >
              <Truck className="w-4 h-4" /> Optimize Logistics
            </button>
          </div>
        )}
      </div>

      {/* User Profile Popover */}
      <div className="relative z-20">
        <div 
          onClick={() => setShowProfile(!showProfile)}
          className="flex items-center gap-2 rounded-xl border border-border bg-white/[0.03] px-2 py-1.5 cursor-pointer hover:bg-white/5 transition-colors"
        >
          <div
            className="grid h-6 w-6 place-items-center rounded-lg text-[10px] font-semibold text-primary-foreground"
            style={{ background: "var(--gradient-secondary)" }}
          >
            AR
          </div>
          <span className="hidden text-xs font-medium md:block">A. Rao</span>
        </div>

        {showProfile && (
          <div className="absolute right-0 top-12 mt-1 w-56 rounded-xl glass border border-border p-3 space-y-2 shadow-2xl text-left">
            <div className="space-y-0.5">
              <p className="text-xs font-semibold text-foreground">Ananya Rao</p>
              <p className="text-[10px] text-muted-foreground">Supply Chain Director</p>
            </div>
            
            <hr className="border-border" />
            
            <div className="space-y-1 text-xs">
              <div className="flex items-center gap-2 text-muted-foreground py-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-success" />
                <span>System status: Healthy</span>
              </div>
              <button 
                onClick={() => {
                  setShowProfile(false);
                  navigate({ to: "/login" });
                  toast.info("Signed out of session.");
                }} 
                className="w-full text-left py-1 text-red-400 hover:text-red-300 flex items-center gap-2 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" /> Sign Out
              </button>
            </div>
          </div>
        )}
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
