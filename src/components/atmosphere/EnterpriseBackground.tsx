import { branches, routes } from "@/lib/dataset";

/**
 * Layered, animated enterprise atmosphere:
 * mesh gradient -> aurora blobs -> digital grid -> hex tech pattern ->
 * India logistics map + glowing routes -> neural nodes -> particles ->
 * light sweep -> noise.
 * Pure CSS/SVG so it stays cheap and never blocks content.
 */
export function EnterpriseBackground() {
  const nodes = branches.map((b) => ({ id: b.id, x: b.x, y: b.y }));
  const nodeById = Object.fromEntries(nodes.map((n) => [n.id, n]));

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-background"
    >
      {/* mesh gradient */}
      <div className="absolute inset-0" style={{ background: "var(--gradient-mesh)" }} />

      {/* aurora blobs */}
      <div
        className="absolute -left-40 top-[-10%] h-[38rem] w-[38rem] rounded-full opacity-40 blur-[120px]"
        style={{
          background: "var(--gradient-primary)",
          animation: "iq-drift 26s ease-in-out infinite",
        }}
      />
      <div
        className="absolute right-[-12rem] top-[18%] h-[32rem] w-[32rem] rounded-full opacity-30 blur-[130px]"
        style={{
          background: "var(--gradient-secondary)",
          animation: "iq-drift 34s ease-in-out infinite reverse",
        }}
      />
      <div
        className="absolute bottom-[-14rem] left-1/3 h-[34rem] w-[34rem] rounded-full opacity-25 blur-[140px]"
        style={{
          background: "var(--gradient-success)",
          animation: "iq-drift 42s ease-in-out infinite",
        }}
      />

      {/* digital grid + hex pattern */}
      <svg className="absolute inset-0 h-full w-full opacity-[0.16]">
        <defs>
          <pattern id="iq-grid" width="56" height="56" patternUnits="userSpaceOnUse">
            <path
              d="M56 0H0V56"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.6"
              className="text-muted-foreground"
            />
          </pattern>
          <pattern
            id="iq-hex"
            width="60"
            height="52"
            patternUnits="userSpaceOnUse"
            patternTransform="scale(1.6)"
          >
            <path
              d="M15 0 L45 0 L60 26 L45 52 L15 52 L0 26 Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.5"
              className="text-primary"
            />
          </pattern>
          <radialGradient id="iq-fade" cx="50%" cy="40%" r="70%">
            <stop offset="0%" stopColor="white" stopOpacity="1" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </radialGradient>
          <mask id="iq-mask">
            <rect width="100%" height="100%" fill="url(#iq-fade)" />
          </mask>
        </defs>
        <rect width="100%" height="100%" fill="url(#iq-grid)" mask="url(#iq-mask)" />
        <rect width="100%" height="100%" fill="url(#iq-hex)" opacity="0.5" mask="url(#iq-mask)" />
      </svg>

      {/* barcode / circuit line graphics */}
      <div className="absolute bottom-0 left-0 right-0 flex h-24 items-end gap-[3px] px-10 opacity-[0.07]">
        {Array.from({ length: 90 }).map((_, i) => (
          <span
            key={i}
            className="flex-1 rounded-t-sm bg-foreground"
            style={{ height: `${20 + ((i * 37) % 70)}%` }}
          />
        ))}
      </div>

      {/* India logistics map silhouette + animated routes */}
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full opacity-[0.55]"
      >
        <g transform="translate(22 8) scale(0.56)">
          <path
            d="M40 6 L52 3 L60 9 L69 8 L74 14 L70 21 L76 27 L86 30 L83 39 L74 42 L69 51 L62 55 L58 66 L52 76 L47 92 L41 96 L36 84 L30 72 L24 62 L18 54 L14 43 L18 33 L14 24 L21 17 L28 19 L33 11 Z"
            fill="currentColor"
            className="text-primary"
            opacity="0.06"
          />
          <path
            d="M40 6 L52 3 L60 9 L69 8 L74 14 L70 21 L76 27 L86 30 L83 39 L74 42 L69 51 L62 55 L58 66 L52 76 L47 92 L41 96 L36 84 L30 72 L24 62 L18 54 L14 43 L18 33 L14 24 L21 17 L28 19 L33 11 Z"
            fill="none"
            stroke="currentColor"
            className="text-primary"
            strokeWidth="0.4"
            opacity="0.35"
          />

          {routes.map(([a, b], i) => {
            const from = nodeById[a];
            const to = nodeById[b];
            if (!from || !to) return null;
            const mx = (from.x + to.x) / 2 + (to.y - from.y) * 0.18;
            const my = (from.y + to.y) / 2 - (to.x - from.x) * 0.18;
            return (
              <g key={`${a}-${b}`}>
                <path
                  d={`M${from.x} ${from.y} Q${mx} ${my} ${to.x} ${to.y}`}
                  fill="none"
                  stroke="currentColor"
                  className="text-cyan"
                  strokeWidth="0.35"
                  opacity="0.35"
                />
                <path
                  d={`M${from.x} ${from.y} Q${mx} ${my} ${to.x} ${to.y}`}
                  fill="none"
                  stroke="currentColor"
                  className="text-primary"
                  strokeWidth="0.7"
                  strokeLinecap="round"
                  strokeDasharray="4 46"
                  style={{ animation: `iq-dash ${9 + i * 1.4}s linear infinite` }}
                />
              </g>
            );
          })}

          {nodes.map((n, i) => (
            <g key={n.id}>
              <circle
                cx={n.x}
                cy={n.y}
                r="1.6"
                fill="none"
                stroke="currentColor"
                className="text-cyan"
                strokeWidth="0.35"
                style={{
                  transformOrigin: `${n.x}px ${n.y}px`,
                  animation: `iq-pulse-ring ${3.2 + i * 0.35}s ease-out infinite`,
                }}
              />
              <circle cx={n.x} cy={n.y} r="0.85" fill="currentColor" className="text-primary" />
            </g>
          ))}
        </g>
      </svg>

      {/* neural / AI node web */}
      <svg className="absolute inset-0 h-full w-full opacity-[0.12]">
        {Array.from({ length: 26 }).map((_, i) => {
          const x = ((i * 137) % 100) + 0.5;
          const y = ((i * 61) % 100) + 0.5;
          const x2 = ((i * 89) % 100) + 0.5;
          const y2 = ((i * 43) % 100) + 0.5;
          return (
            <line
              key={i}
              x1={`${x}%`}
              y1={`${y}%`}
              x2={`${x2}%`}
              y2={`${y2}%`}
              stroke="currentColor"
              className="text-info"
              strokeWidth="0.5"
            />
          );
        })}
      </svg>

      {/* floating data particles */}
      {Array.from({ length: 26 }).map((_, i) => (
        <span
          key={i}
          className="absolute rounded-full bg-foreground/60"
          style={{
            left: `${(i * 97) % 100}%`,
            top: `${(i * 53) % 100}%`,
            width: i % 5 === 0 ? 3 : 2,
            height: i % 5 === 0 ? 3 : 2,
            opacity: 0.18 + (i % 4) * 0.06,
            animation: `iq-float ${9 + (i % 7) * 2.5}s ease-in-out ${i * 0.4}s infinite`,
          }}
        />
      ))}

      {/* moving light streak */}
      <div
        className="absolute inset-y-[-30%] left-0 w-[26rem] opacity-25 blur-3xl"
        style={{
          background:
            "linear-gradient(90deg, transparent, oklch(0.72 0.13 210 / 0.5), transparent)",
          animation: "iq-sweep 18s ease-in-out infinite",
        }}
      />

      {/* noise + vignette */}
      <div
        className="absolute inset-0 opacity-[0.05] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3'/%3E%3C/filter%3E%3Crect width='140' height='140' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 90% at 50% 0%, transparent 40%, oklch(0.16 0.021 265 / 0.85) 100%)",
        }}
      />
    </div>
  );
}
