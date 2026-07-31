import React, { useState } from "react";
import { Copy, Check, TrendingUp, AlertTriangle } from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface MarkdownProps {
  content: string;
}

export function Markdown({ content }: MarkdownProps) {
  // Regex to extract custom visual JSON chart blocks
  const chartRegex = /<CHART_JSON>([\s\S]*?)<\/CHART_JSON>/;
  const match = content.match(chartRegex);
  
  let chartData: any = null;
  let cleanContent = content;

  if (match) {
    try {
      chartData = JSON.parse(match[1].trim());
      // Remove chart block from main text stream to prevent double display
      cleanContent = content.replace(chartRegex, "");
    } catch (e) {
      console.error("Failed to parse chart JSON", e);
    }
  }

  // Parse custom Markdown syntax into React elements
  const renderParagraph = (text: string, index: number) => {
    // 1. Detect headers
    if (text.startsWith("### ")) {
      return (
        <h3 key={index} className="text-base font-bold text-foreground mt-4 mb-2 first:mt-0">
          {text.substring(4)}
        </h3>
      );
    }
    if (text.startsWith("#### ")) {
      return (
        <h4 key={index} className="text-sm font-semibold text-primary mt-3 mb-1">
          {text.substring(5)}
        </h4>
      );
    }

    // 2. Detect bullet points
    if (text.startsWith("- ") || text.startsWith("* ")) {
      return (
        <li key={index} className="ml-5 list-disc text-sm text-muted-foreground leading-relaxed my-1">
          {parseInlineFormatting(text.substring(2))}
        </li>
      );
    }

    // 3. Detect ordered lists
    if (/^\d+\.\s/.test(text)) {
      const matchNum = text.match(/^(\d+)\.\s(.*)/);
      if (matchNum) {
        return (
          <li key={index} className="ml-5 list-decimal text-sm text-muted-foreground leading-relaxed my-1">
            {parseInlineFormatting(matchNum[2])}
          </li>
        );
      }
    }

    // 4. Fallback paragraph
    return (
      <p key={index} className="text-sm text-muted-foreground leading-relaxed my-2 first:mt-0 last:mb-0">
        {parseInlineFormatting(text)}
      </p>
    );
  };

  // Helper to parse bold (**text**) and inline code (`code`)
  const parseInlineFormatting = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*|`.*?`)/g);
    return parts.map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return <strong key={i} className="font-bold text-foreground">{part.slice(2, -2)}</strong>;
      }
      if (part.startsWith("`") && part.endsWith("`")) {
        return (
          <code key={i} className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-primary font-mono text-xs">
            {part.slice(1, -1)}
          </code>
        );
      }
      return part;
    });
  };

  // Parse code blocks and tables from clean content
  const parseBlocks = () => {
    const blocks: React.ReactNode[] = [];
    const lines = cleanContent.split("\n");
    let inCodeBlock = false;
    let codeContent: string[] = [];
    let codeLang = "";
    
    let inTable = false;
    let tableHeaders: string[] = [];
    let tableRows: string[][] = [];

    for (let idx = 0; idx < lines.length; idx++) {
      const line = lines[idx];

      // Code Block Toggles
      if (line.trim().startsWith("```")) {
        if (inCodeBlock) {
          blocks.push(
            <CodeBlock key={`code-${idx}`} code={codeContent.join("\n")} language={codeLang} />
          );
          codeContent = [];
          inCodeBlock = false;
        } else {
          codeLang = line.replace("```", "").trim();
          inCodeBlock = true;
        }
        continue;
      }

      if (inCodeBlock) {
        codeContent.push(line);
        continue;
      }

      // Markdown Table Parser
      if (line.trim().startsWith("|")) {
        const columns = line.split("|").map(col => col.trim()).filter((_, i, arr) => i > 0 && i < arr.length - 1);
        
        // Skip separator lines like | --- | --- |
        if (line.includes("---")) {
          continue;
        }

        if (!inTable) {
          inTable = true;
          tableHeaders = columns;
          tableRows = [];
        } else {
          tableRows.push(columns);
        }
        continue;
      } else {
        if (inTable) {
          blocks.push(
            <MarkdownTable key={`table-${idx}`} headers={tableHeaders} rows={tableRows} />
          );
          inTable = false;
        }
      }

      if (line.trim() !== "") {
        blocks.push(renderParagraph(line, idx));
      }
    }

    // Unfinished table push
    if (inTable) {
      blocks.push(
        <MarkdownTable key="table-end" headers={tableHeaders} rows={tableRows} />
      );
    }

    return blocks;
  };

  return (
    <div className="space-y-3">
      {/* 1. Render Normal Markdown Content */}
      <div className="space-y-2">{parseBlocks()}</div>

      {/* 2. Dynamic visual chart rendering (e.g. XGBoost Predictions) */}
      {chartData && chartData.type === "forecast_chart" && (
        <div className="mt-5 p-4 rounded-xl border border-primary/20 bg-primary/5 space-y-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary" />
              <span className="text-sm font-semibold text-foreground">
                XGBoost Forecast Timeline: {chartData.product}
              </span>
            </div>
            <span className="text-xs font-mono bg-primary/20 text-primary px-2.5 py-1 rounded-md">
              Confidence: {(chartData.confidence * 100).toFixed(1)}%
            </span>
          </div>

          <div className="h-[200px] w-full mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData.data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="chartForecastGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="month" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--popover)",
                    border: "1px solid var(--border)",
                    borderRadius: "8px",
                  }}
                  itemStyle={{ color: "var(--foreground)" }}
                />
                <Area
                  type="monotone"
                  dataKey="predicted"
                  name="Forecasted Units"
                  stroke="var(--primary)"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#chartForecastGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}

// Sub-component: Fenced Code Block with Copy
function CodeBlock({ code, language }: { code: string; language?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="my-3 rounded-lg border border-border bg-background/50 overflow-hidden font-mono text-xs">
      <div className="flex justify-between items-center px-4 py-2 border-b border-border bg-surface/30">
        <span className="text-[10px] text-muted-foreground uppercase">{language || "code"}</span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1 text-[10px] text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-success" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto text-foreground leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  );
}

// Sub-component: Markdown Table
function MarkdownTable({ headers, rows }: { headers: string[]; rows: string[][] }) {
  return (
    <div className="my-4 border border-border rounded-xl overflow-hidden bg-background/20 max-w-full overflow-x-auto">
      <table className="w-full border-collapse text-left text-xs">
        <thead className="bg-surface/50 border-b border-border">
          <tr>
            {headers.map((h, i) => (
              <th key={i} className="px-4 py-2.5 font-semibold text-foreground uppercase tracking-wider">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((row, rIdx) => (
            <tr key={rIdx} className="hover:bg-white/[0.02] transition-colors">
              {row.map((cell, cIdx) => (
                <td key={cIdx} className="px-4 py-2 text-muted-foreground font-mono">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
