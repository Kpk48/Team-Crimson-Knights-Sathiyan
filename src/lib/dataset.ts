// Seeded enterprise dataset for InventoryIQ AI.
// Deterministic so every screen shows meaningful, consistent numbers.

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

export type Branch = {
  id: string;
  name: string;
  city: string;
  state: string;
  x: number; // % position on the India map silhouette
  y: number;
  health: number;
  utilization: number;
  revenue: number;
  skus: number;
  status: "optimal" | "watch" | "critical";
};

export const branches: Branch[] = [
  {
    id: "BLR",
    name: "Bengaluru DC",
    city: "Bengaluru",
    state: "Karnataka",
    x: 41,
    y: 78,
    health: 94,
    utilization: 82,
    revenue: 48.2,
    skus: 4820,
    status: "optimal",
  },
  {
    id: "MUM",
    name: "Mumbai Hub",
    city: "Mumbai",
    state: "Maharashtra",
    x: 27,
    y: 63,
    health: 88,
    utilization: 91,
    revenue: 62.7,
    skus: 6140,
    status: "watch",
  },
  {
    id: "DEL",
    name: "Delhi NCR Mega",
    city: "Gurugram",
    state: "Haryana",
    x: 38,
    y: 28,
    health: 91,
    utilization: 76,
    revenue: 71.4,
    skus: 7310,
    status: "optimal",
  },
  {
    id: "HYD",
    name: "Hyderabad Cross-dock",
    city: "Hyderabad",
    state: "Telangana",
    x: 44,
    y: 68,
    health: 73,
    utilization: 95,
    revenue: 33.9,
    skus: 3620,
    status: "critical",
  },
  {
    id: "CHN",
    name: "Chennai Port DC",
    city: "Chennai",
    state: "Tamil Nadu",
    x: 48,
    y: 84,
    health: 86,
    utilization: 68,
    revenue: 39.5,
    skus: 4180,
    status: "optimal",
  },
  {
    id: "KOL",
    name: "Kolkata East",
    city: "Kolkata",
    state: "West Bengal",
    x: 66,
    y: 51,
    health: 79,
    utilization: 88,
    revenue: 28.6,
    skus: 3040,
    status: "watch",
  },
  {
    id: "AHM",
    name: "Ahmedabad West",
    city: "Ahmedabad",
    state: "Gujarat",
    x: 26,
    y: 50,
    health: 90,
    utilization: 71,
    revenue: 31.2,
    skus: 3390,
    status: "optimal",
  },
  {
    id: "PNQ",
    name: "Pune Fulfilment",
    city: "Pune",
    state: "Maharashtra",
    x: 31,
    y: 66,
    health: 84,
    utilization: 80,
    revenue: 26.8,
    skus: 2870,
    status: "optimal",
  },
];

export const routes: Array<[string, string]> = [
  ["DEL", "MUM"],
  ["MUM", "BLR"],
  ["BLR", "CHN"],
  ["HYD", "BLR"],
  ["DEL", "KOL"],
  ["AHM", "MUM"],
  ["KOL", "HYD"],
  ["PNQ", "HYD"],
];

const MONTHS = ["Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan"];

export const revenueForecast = MONTHS.map((month, i) => {
  const r = rng(i + 7);
  const base = 210 + i * 12 + Math.sin(i / 1.7) * 26;
  const actual = i <= 8 ? Math.round(base + r() * 18) : null;
  const predicted = Math.round(base + 6 + Math.sin(i / 2.4) * 10);
  return {
    month,
    actual,
    predicted,
    upper: Math.round(predicted * 1.09),
    lower: Math.round(predicted * 0.91),
  };
});

export const demandSeries = Array.from({ length: 30 }, (_, i) => {
  const r = rng(i + 91);
  return {
    day: `D${i + 1}`,
    demand: Math.round(1200 + Math.sin(i / 3.1) * 260 + r() * 180),
    fulfilled: Math.round(1120 + Math.sin(i / 3.4) * 240 + r() * 150),
  };
});

export const inventoryHealth = [
  { name: "Optimal", value: 5420, color: "var(--success)" },
  { name: "Low stock", value: 1180, color: "var(--warning)" },
  { name: "Overstock", value: 860, color: "var(--info)" },
  { name: "Dead stock", value: 310, color: "var(--critical)" },
];

export const supplyChainRadar = [
  { axis: "Fill rate", score: 94, target: 90 },
  { axis: "On-time", score: 88, target: 92 },
  { axis: "Turnover", score: 81, target: 85 },
  { axis: "Accuracy", score: 96, target: 90 },
  { axis: "Cost eff.", score: 76, target: 82 },
  { axis: "Resilience", score: 85, target: 80 },
];

export const categoryMix = [
  { category: "Electronics", q1: 128, q2: 146, q3: 162 },
  { category: "Apparel", q1: 92, q2: 88, q3: 104 },
  { category: "FMCG", q1: 164, q2: 178, q3: 191 },
  { category: "Home", q1: 71, q2: 84, q3: 79 },
  { category: "Industrial", q1: 58, q2: 66, q3: 74 },
];

export type Recommendation = {
  id: string;
  title: string;
  type: "Reorder" | "Transfer" | "Overstock" | "Dead stock" | "Demand spike" | "Logistics";
  priority: "Critical" | "High" | "Medium";
  confidence: number;
  savings: number;
  roi: number;
  risk: "Low" | "Moderate" | "Elevated";
  action: string;
  rationale: string;
  branch: string;
};

export const recommendations: Recommendation[] = [
  {
    id: "REC-4192",
    title: "Reorder SKU-88213 before stockout in 6 days",
    type: "Reorder",
    priority: "Critical",
    confidence: 96,
    savings: 1840000,
    roi: 4.2,
    risk: "Low",
    action: "Raise PO for 12,400 units with Vendor VN-221",
    rationale:
      "Velocity up 31% WoW at Hyderabad while cover dropped to 6.1 days. Lead time 9 days makes a stockout near-certain without action.",
    branch: "HYD",
  },
  {
    id: "REC-4188",
    title: "Transfer 3,100 units of SKU-40117 Mumbai → Bengaluru",
    type: "Transfer",
    priority: "High",
    confidence: 91,
    savings: 720000,
    roi: 2.8,
    risk: "Low",
    action: "Schedule inter-branch transfer on the Aug 04 milk run",
    rationale:
      "Mumbai holds 61 days of cover against a 22-day target; Bengaluru forecast shows a festive uplift of 18%.",
    branch: "MUM",
  },
  {
    id: "REC-4181",
    title: "Demand spike detected in Electronics — Delhi NCR",
    type: "Demand spike",
    priority: "High",
    confidence: 89,
    savings: 2410000,
    roi: 5.1,
    risk: "Moderate",
    action: "Pre-position 8,000 units and lock freight capacity",
    rationale:
      "Prophet + LightGBM ensemble flags a 3-sigma uplift correlated with a regional promotion calendar entry.",
    branch: "DEL",
  },
  {
    id: "REC-4176",
    title: "Liquidate dead stock across 42 SKUs at Kolkata East",
    type: "Dead stock",
    priority: "Medium",
    confidence: 84,
    savings: 560000,
    roi: 1.9,
    risk: "Elevated",
    action: "Route to clearance channel with 22% markdown ceiling",
    rationale:
      "Zero movement for 118 days, carrying cost ₹4.6L/quarter. Markdown elasticity model recovers 71% of book value.",
    branch: "KOL",
  },
  {
    id: "REC-4170",
    title: "Re-route Chennai lane to avoid predicted 9h delay",
    type: "Logistics",
    priority: "High",
    confidence: 93,
    savings: 310000,
    roi: 3.4,
    risk: "Low",
    action: "Switch TRK-4471 to NH-48 corridor via Krishnagiri",
    rationale:
      "Weather + congestion model predicts a 9.2h delay on the coastal lane with 93% confidence.",
    branch: "CHN",
  },
  {
    id: "REC-4165",
    title: "Reduce overstock exposure in Home category",
    type: "Overstock",
    priority: "Medium",
    confidence: 87,
    savings: 940000,
    roi: 2.2,
    risk: "Low",
    action: "Cut next replenishment cycle by 34% across 19 SKUs",
    rationale:
      "Forecast revision lowers Q3 demand by 12%; current cover exceeds policy by 27 days.",
    branch: "AHM",
  },
];

export type Model = {
  name: string;
  rmse: number;
  mae: number;
  mape: number;
  r2: number;
  accuracy: number;
  trainingSeconds: number;
  best?: boolean;
};

export const models: Model[] = [
  {
    name: "XGBoost",
    rmse: 118.4,
    mae: 84.1,
    mape: 5.8,
    r2: 0.962,
    accuracy: 94.2,
    trainingSeconds: 42,
  },
  {
    name: "LightGBM",
    rmse: 112.7,
    mae: 80.6,
    mape: 5.4,
    r2: 0.968,
    accuracy: 94.9,
    trainingSeconds: 31,
    best: true,
  },
  {
    name: "CatBoost",
    rmse: 121.9,
    mae: 86.3,
    mape: 6.1,
    r2: 0.958,
    accuracy: 93.6,
    trainingSeconds: 58,
  },
  {
    name: "Random Forest",
    rmse: 139.2,
    mae: 99.4,
    mape: 7.2,
    r2: 0.941,
    accuracy: 91.8,
    trainingSeconds: 24,
  },
  {
    name: "Prophet",
    rmse: 146.8,
    mae: 106.2,
    mape: 7.9,
    r2: 0.928,
    accuracy: 90.4,
    trainingSeconds: 12,
  },
  {
    name: "LSTM",
    rmse: 127.3,
    mae: 91.7,
    mape: 6.4,
    r2: 0.951,
    accuracy: 92.9,
    trainingSeconds: 187,
  },
];

export const featureImportance = [
  { feature: "Trailing 14d velocity", weight: 0.24 },
  { feature: "Seasonality index", weight: 0.19 },
  { feature: "Promotion calendar", weight: 0.15 },
  { feature: "Lead time variance", weight: 0.12 },
  { feature: "Branch cover days", weight: 0.11 },
  { feature: "Regional weather", weight: 0.08 },
  { feature: "Competitor pricing", weight: 0.06 },
  { feature: "Freight capacity", weight: 0.05 },
];

export type Shipment = {
  id: string;
  from: string;
  to: string;
  progress: number;
  eta: string;
  delayRisk: number;
  vehicle: string;
  health: number;
  status: "In transit" | "Loading" | "At risk" | "Delivered";
};

export const shipments: Shipment[] = [
  {
    id: "SHP-77410",
    from: "Delhi NCR",
    to: "Mumbai Hub",
    progress: 68,
    eta: "6h 20m",
    delayRisk: 12,
    vehicle: "TRK-1182",
    health: 96,
    status: "In transit",
  },
  {
    id: "SHP-77398",
    from: "Chennai Port",
    to: "Bengaluru DC",
    progress: 41,
    eta: "3h 05m",
    delayRisk: 58,
    vehicle: "TRK-4471",
    health: 74,
    status: "At risk",
  },
  {
    id: "SHP-77382",
    from: "Ahmedabad",
    to: "Pune Fulfilment",
    progress: 88,
    eta: "1h 12m",
    delayRisk: 6,
    vehicle: "TRK-2290",
    health: 92,
    status: "In transit",
  },
  {
    id: "SHP-77361",
    from: "Kolkata East",
    to: "Hyderabad",
    progress: 12,
    eta: "18h 40m",
    delayRisk: 31,
    vehicle: "TRK-8804",
    health: 81,
    status: "Loading",
  },
  {
    id: "SHP-77344",
    from: "Mumbai Hub",
    to: "Bengaluru DC",
    progress: 100,
    eta: "Arrived",
    delayRisk: 0,
    vehicle: "TRK-3317",
    health: 98,
    status: "Delivered",
  },
];

export type InventoryRow = {
  sku: string;
  name: string;
  category: string;
  branch: string;
  onHand: number;
  cover: number;
  reorderPoint: number;
  velocity: number;
  status: "Optimal" | "Low" | "Overstock" | "Dead";
  trend: number[];
};

const CATS = ["Electronics", "FMCG", "Apparel", "Home", "Industrial"];
const NAMES = [
  "Smart Thermostat v4",
  "Cold-Chain Sensor Pack",
  "Ergonomic Chair Pro",
  "Industrial Bearing 42mm",
  "Wireless Earbuds X2",
  "Organic Detergent 5L",
  "Cotton Crew Tee",
  "LED Panel 40W",
  "Hydraulic Valve HX",
  "Portable SSD 2TB",
  "Ceramic Cookware Set",
  "Safety Helmet Grade-A",
];

export const inventory: InventoryRow[] = Array.from({ length: 36 }, (_, i) => {
  const r = rng(i + 501);
  const onHand = Math.round(400 + r() * 9200);
  const cover = Math.round(4 + r() * 70);
  const status: InventoryRow["status"] =
    cover < 10 ? "Low" : cover > 55 ? "Overstock" : cover > 45 && r() > 0.7 ? "Dead" : "Optimal";
  return {
    sku: `SKU-${40000 + i * 137}`,
    name: NAMES[i % NAMES.length],
    category: CATS[i % CATS.length],
    branch: branches[i % branches.length].id,
    onHand,
    cover,
    reorderPoint: Math.round(onHand * 0.22),
    velocity: Math.round(30 + r() * 420),
    status,
    trend: Array.from({ length: 12 }, (_, j) =>
      Math.round(40 + Math.sin((i + j) / 2) * 22 + rng(i * 13 + j)() * 25),
    ),
  };
});

export const executiveKpis = [
  {
    key: "revenue",
    label: "Forecasted Revenue",
    value: 342.6,
    suffix: "Cr",
    prefix: "₹",
    delta: 12.4,
    tone: "primary" as const,
    spark: [42, 48, 45, 53, 58, 55, 64, 69, 72, 78],
  },
  {
    key: "accuracy",
    label: "Forecast Accuracy",
    value: 94.9,
    suffix: "%",
    prefix: "",
    delta: 2.1,
    tone: "success" as const,
    spark: [88, 89, 90, 91, 90, 92, 93, 94, 94, 95],
  },
  {
    key: "health",
    label: "Inventory Health",
    value: 87.3,
    suffix: "%",
    prefix: "",
    delta: -1.6,
    tone: "warning" as const,
    spark: [91, 90, 92, 89, 88, 90, 88, 87, 88, 87],
  },
  {
    key: "util",
    label: "Warehouse Utilization",
    value: 81.4,
    suffix: "%",
    prefix: "",
    delta: 4.8,
    tone: "cyan" as const,
    spark: [70, 72, 74, 73, 76, 78, 77, 80, 80, 81],
  },
];
