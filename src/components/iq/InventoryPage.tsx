import { ArrowUpDown, Download, Filter, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { FadeIn, GlassPanel, Pill, SectionHeading, Sparkline } from "@/components/iq/primitives";
import { inventory, type InventoryRow } from "@/lib/dataset";
import { cn } from "@/lib/utils";

type SortKey = "sku" | "onHand" | "cover" | "velocity";

const STATUSES = ["All", "Optimal", "Low", "Overstock", "Dead"] as const;

const statusTone = (s: InventoryRow["status"]) =>
  s === "Low" ? "critical" : s === "Overstock" ? "warning" : s === "Dead" ? "muted" : "success";

export function InventoryPage() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<(typeof STATUSES)[number]>("All");
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: "cover", dir: 1 });

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return inventory
      .filter((r) => (status === "All" ? true : r.status === status))
      .filter((r) =>
        q ? [r.sku, r.name, r.category, r.branch].some((v) => v.toLowerCase().includes(q)) : true,
      )
      .sort((a, b) => {
        const av = a[sort.key];
        const bv = b[sort.key];
        if (typeof av === "string" && typeof bv === "string")
          return av.localeCompare(bv) * sort.dir;
        return ((av as number) - (bv as number)) * sort.dir;
      });
  }, [query, status, sort]);

  const toggleSort = (key: SortKey) =>
    setSort((s) => ({ key, dir: s.key === key && s.dir === 1 ? -1 : 1 }));

  const summary = useMemo(
    () => ({
      units: rows.reduce((a, r) => a + r.onHand, 0),
      low: rows.filter((r) => r.status === "Low").length,
      over: rows.filter((r) => r.status === "Overstock").length,
      cover: Math.round(rows.reduce((a, r) => a + r.cover, 0) / Math.max(rows.length, 1)),
    }),
    [rows],
  );

  return (
    <div className="space-y-6 pb-8">
      <FadeIn>
        <SectionHeading
          eyebrow="Inventory intelligence"
          title="SKU-level position across the network"
          action={
            <button className="flex items-center gap-1.5 rounded-xl border border-border bg-white/[0.03] px-3 py-2 text-xs transition-colors hover:bg-white/[0.07]">
              <Download className="h-3.5 w-3.5" /> Export
            </button>
          }
        />
      </FadeIn>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Units on hand", value: summary.units.toLocaleString("en-IN") },
          { label: "Avg cover (days)", value: `${summary.cover}` },
          { label: "Low stock SKUs", value: `${summary.low}` },
          { label: "Overstocked SKUs", value: `${summary.over}` },
        ].map((k, i) => (
          <FadeIn key={k.label} delay={i * 0.05}>
            <GlassPanel glow className="p-5">
              <p className="text-xs text-muted-foreground">{k.label}</p>
              <p className="numeric mt-2 text-3xl font-semibold tracking-tight">{k.value}</p>
            </GlassPanel>
          </FadeIn>
        ))}
      </div>

      <FadeIn delay={0.1}>
        <GlassPanel className="p-5">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <div className="flex min-w-[15rem] flex-1 items-center gap-2 rounded-xl border border-border bg-white/[0.03] px-3 py-2">
              <Search className="h-4 w-4 text-muted-foreground" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter by SKU, product, category or branch…"
                className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              />
            </div>
            <div className="flex items-center gap-1 rounded-xl border border-border bg-white/[0.03] p-1">
              <Filter className="mx-1.5 h-3.5 w-3.5 text-muted-foreground" />
              {STATUSES.map((s) => (
                <button
                  key={s}
                  onClick={() => setStatus(s)}
                  className={cn(
                    "rounded-lg px-2.5 py-1 text-[11px] transition-colors",
                    status === s
                      ? "text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                  style={status === s ? { background: "var(--gradient-primary)" } : undefined}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="max-h-[560px] overflow-auto rounded-xl border border-border">
            <table className="w-full min-w-[760px] border-collapse text-sm">
              <thead className="sticky top-0 z-10 bg-[oklch(0.16_0.02_265_/_0.92)] backdrop-blur">
                <tr className="text-left text-[10px] uppercase tracking-widest text-muted-foreground">
                  {(
                    [
                      ["sku", "SKU"],
                      [null, "Product"],
                      [null, "Branch"],
                      ["onHand", "On hand"],
                      ["cover", "Cover"],
                      ["velocity", "Velocity"],
                      [null, "12w trend"],
                      [null, "Status"],
                    ] as Array<[SortKey | null, string]>
                  ).map(([key, label]) => (
                    <th key={label} className="whitespace-nowrap px-4 py-3 font-medium">
                      {key ? (
                        <button
                          onClick={() => toggleSort(key)}
                          className="flex items-center gap-1 hover:text-foreground"
                        >
                          {label} <ArrowUpDown className="h-3 w-3" />
                        </button>
                      ) : (
                        label
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr
                    key={r.sku}
                    className="border-t border-border transition-colors hover:bg-white/[0.04]"
                  >
                    <td className="numeric whitespace-nowrap px-4 py-3 text-xs text-muted-foreground">
                      {r.sku}
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-xs font-medium">{r.name}</p>
                      <p className="text-[10px] text-muted-foreground">{r.category}</p>
                    </td>
                    <td className="numeric px-4 py-3 text-xs">{r.branch}</td>
                    <td className="numeric px-4 py-3 text-xs">
                      {r.onHand.toLocaleString("en-IN")}
                    </td>
                    <td className="numeric px-4 py-3 text-xs">{r.cover}d</td>
                    <td className="numeric px-4 py-3 text-xs">{r.velocity}/d</td>
                    <td className="w-28 px-4 py-3">
                      <Sparkline
                        points={r.trend}
                        tone={r.status === "Low" ? "critical" : "primary"}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <Pill tone={statusTone(r.status) as "success"}>{r.status}</Pill>
                    </td>
                  </tr>
                ))}
                {rows.length === 0 && (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-4 py-10 text-center text-xs text-muted-foreground"
                    >
                      No SKUs match the current filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </GlassPanel>
      </FadeIn>
    </div>
  );
}
