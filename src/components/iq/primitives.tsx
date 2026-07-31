import { motion } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export function GlassPanel({
  children,
  className,
  glow = false,
  ...rest
}: {
  children: ReactNode;
  className?: string;
  glow?: boolean;
} & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "glass group/panel relative overflow-hidden rounded-2xl transition-all duration-500",
        glow && "hover:shadow-[var(--shadow-glow)]",
        className,
      )}
      {...rest}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px opacity-70"
        style={{
          background:
            "linear-gradient(90deg, transparent, oklch(0.98 0.005 250 / 0.45), transparent)",
        }}
      />
      {children}
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  action,
}: {
  eyebrow?: string;
  title: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <div>
        {eyebrow && (
          <p className="numeric text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
            {eyebrow}
          </p>
        )}
        <h2 className="mt-1 text-lg font-semibold tracking-tight text-foreground">{title}</h2>
      </div>
      {action}
    </div>
  );
}

export function useCountUp(target: number, decimals = 1, duration = 1400) {
  const [value, setValue] = useState(0);
  const ref = useRef<number>(0);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const from = ref.current;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = from + (target - from) * eased;
      setValue(next);
      ref.current = next;
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);

  return value.toFixed(decimals);
}

export function CountUp({ value, decimals = 1 }: { value: number; decimals?: number }) {
  const display = useCountUp(value, decimals);
  return <span className="numeric">{display}</span>;
}

export function Sparkline({ points, tone = "primary" }: { points: number[]; tone?: string }) {
  const max = Math.max(...points);
  const min = Math.min(...points);
  const path = points
    .map((p, i) => {
      const x = (i / (points.length - 1)) * 100;
      const y = 30 - ((p - min) / Math.max(1, max - min)) * 26 - 2;
      return `${i === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)}`;
    })
    .join(" ");
  const id = `spark-${tone}-${points.join("").slice(0, 8)}`;

  return (
    <svg viewBox="0 0 100 32" preserveAspectRatio="none" className="h-8 w-full">
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={`var(--${tone})`} stopOpacity="0.45" />
          <stop offset="100%" stopColor={`var(--${tone})`} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${path} L100 32 L0 32 Z`} fill={`url(#${id})`} />
      <path
        d={path}
        fill="none"
        stroke={`var(--${tone})`}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function StatusDot({ tone }: { tone: "success" | "warning" | "critical" | "info" }) {
  return (
    <span className="relative flex h-2 w-2">
      <span
        className="absolute inline-flex h-full w-full rounded-full opacity-60"
        style={{ background: `var(--${tone})`, animation: "iq-pulse-ring 2.4s ease-out infinite" }}
      />
      <span
        className="relative inline-flex h-2 w-2 rounded-full"
        style={{ background: `var(--${tone})` }}
      />
    </span>
  );
}

export function Pill({
  children,
  tone = "muted",
  className,
}: {
  children: ReactNode;
  tone?: "muted" | "success" | "warning" | "critical" | "info" | "primary";
  className?: string;
}) {
  const toneStyle =
    tone === "muted"
      ? { color: "var(--muted-foreground)", background: "oklch(0.98 0.005 250 / 0.06)" }
      : {
          color: `var(--${tone})`,
          background: `color-mix(in oklab, var(--${tone}) 14%, transparent)`,
          borderColor: `color-mix(in oklab, var(--${tone}) 32%, transparent)`,
        };
  return (
    <span
      className={cn(
        "numeric inline-flex items-center gap-1 rounded-full border border-border px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider",
        className,
      )}
      style={toneStyle}
    >
      {children}
    </span>
  );
}

export function FadeIn({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
