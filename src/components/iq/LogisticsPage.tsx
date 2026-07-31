import { AnimatePresence, motion } from "framer-motion";
import type L from "leaflet";
import {
  AlertTriangle,
  ArrowRight,
  Boxes,
  CheckCircle2,
  Clock,
  Fuel,
  Gauge,
  Info,
  Layers,
  MapPin,
  Navigation,
  PackageCheck,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Timer,
  TrendingUp,
  Truck,
  X,
  Zap,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { FadeIn, GlassPanel, Pill, SectionHeading, StatusDot } from "@/components/iq/primitives";
import { cn } from "@/lib/utils";

// -----------------------------------------------------------------------------
// Data Structures for Enterprise India Logistics Control Tower
// -----------------------------------------------------------------------------

export type Warehouse = {
  id: string;
  name: string;
  city: string;
  lat: number;
  lng: number;
  capacity: number; // in units
  currentInventory: number;
  utilization: number; // %
  inventoryValue: number; // in Crores (₹ Cr)
  healthScore: number; // %
  incomingCount: number;
  outgoingCount: number;
  status: "optimal" | "watch" | "critical";
  lowStockItems: { sku: string; name: string; category: string; coverDays: number }[];
  aiRecommendation: string;
  forecastData: { day: string; projected: number; actual: number }[];
};

export type TransferRoute = {
  id: string;
  originId: string;
  destId: string;
  originCity: string;
  destCity: string;
  color: string; // hex or var
  statusName: "On Time" | "Minor Delay" | "High Delay" | "Scheduled";
  statusTone: "success" | "warning" | "critical" | "info";
};

export type LiveTruck = {
  id: string; // e.g. TRK-204
  truckNumber: string;
  driver: string;
  origin: string;
  destination: string;
  originLat: number;
  originLng: number;
  destLat: number;
  destLng: number;
  speed: number; // km/h
  eta: string;
  distanceRemainingKm: number;
  inventoryValueLakhs: number; // in ₹ Lakhs
  fuelLevel: number; // %
  vehicleHealth: number; // %
  status: "On Time" | "Minor Delay" | "High Delay" | "Scheduled";
  delayRisk: number; // %
  progress: number; // 0 to 100%
  routeId: string;
};

// -----------------------------------------------------------------------------
// Seeded Warehouse Data (Only 6 India Hubs)
// -----------------------------------------------------------------------------

const WAREHOUSES: Warehouse[] = [
  {
    id: "CHN",
    name: "Chennai Port DC",
    city: "Chennai",
    lat: 13.0827,
    lng: 80.2707,
    capacity: 55000,
    currentInventory: 47850,
    utilization: 87,
    inventoryValue: 19.4,
    healthScore: 86,
    incomingCount: 2,
    outgoingCount: 3,
    status: "watch",
    lowStockItems: [
      { sku: "SKU-40548", name: "Wireless Earbuds X2", category: "Electronics", coverDays: 5 },
      { sku: "SKU-41920", name: "Cold-Chain Sensor Pack", category: "Industrial", coverDays: 7 },
    ],
    aiRecommendation:
      "Chennai warehouse utilization has reached 87%. Trigger immediate stock transfer to Bengaluru to prevent dock congestion.",
    forecastData: [
      { day: "Mon", projected: 45000, actual: 44200 },
      { day: "Tue", projected: 46200, actual: 45800 },
      { day: "Wed", projected: 47100, actual: 47850 },
      { day: "Thu", projected: 48500, actual: 48000 },
      { day: "Fri", projected: 49000, actual: 48900 },
    ],
  },
  {
    id: "BLR",
    name: "Bengaluru DC",
    city: "Bangalore",
    lat: 12.9716,
    lng: 77.5946,
    capacity: 60000,
    currentInventory: 49200,
    utilization: 82,
    inventoryValue: 24.8,
    healthScore: 94,
    incomingCount: 3,
    outgoingCount: 2,
    status: "optimal",
    lowStockItems: [
      { sku: "SKU-40117", name: "Smart Thermostat v4", category: "Electronics", coverDays: 8 },
    ],
    aiRecommendation:
      "Transfer surplus inventory from Bangalore to Hyderabad to support predicted festive demand uplift (+18%).",
    forecastData: [
      { day: "Mon", projected: 47000, actual: 46800 },
      { day: "Tue", projected: 48100, actual: 48300 },
      { day: "Wed", projected: 49000, actual: 49200 },
      { day: "Thu", projected: 50200, actual: 49900 },
      { day: "Fri", projected: 51500, actual: 51200 },
    ],
  },
  {
    id: "HYD",
    name: "Hyderabad Cross-dock",
    city: "Hyderabad",
    lat: 17.385,
    lng: 78.4867,
    capacity: 40000,
    currentInventory: 38000,
    utilization: 95,
    inventoryValue: 14.2,
    healthScore: 73,
    incomingCount: 3,
    outgoingCount: 1,
    status: "critical",
    lowStockItems: [
      { sku: "SKU-88213", name: "Hydraulic Valve HX", category: "Industrial", coverDays: 3 },
      { sku: "SKU-40891", name: "Organic Detergent 5L", category: "FMCG", coverDays: 4 },
    ],
    aiRecommendation:
      "Critical capacity at Hyderabad (95%). Dispatch 4,000 units to Chennai Port DC immediately.",
    forecastData: [
      { day: "Mon", projected: 35000, actual: 35500 },
      { day: "Tue", projected: 36800, actual: 37100 },
      { day: "Wed", projected: 37900, actual: 38000 },
      { day: "Thu", projected: 39000, actual: 38800 },
      { day: "Fri", projected: 39500, actual: 39200 },
    ],
  },
  {
    id: "PNQ",
    name: "Pune Fulfilment",
    city: "Pune",
    lat: 18.5204,
    lng: 73.8567,
    capacity: 35000,
    currentInventory: 28000,
    utilization: 80,
    inventoryValue: 11.6,
    healthScore: 84,
    incomingCount: 1,
    outgoingCount: 2,
    status: "optimal",
    lowStockItems: [
      { sku: "SKU-42055", name: "Industrial Bearing 42mm", category: "Industrial", coverDays: 9 },
    ],
    aiRecommendation:
      "Optimal operation. Maintain current transfer velocity on Mumbai → Pune expressway corridor.",
    forecastData: [
      { day: "Mon", projected: 26500, actual: 26800 },
      { day: "Tue", projected: 27200, actual: 27400 },
      { day: "Wed", projected: 28000, actual: 28000 },
      { day: "Thu", projected: 28600, actual: 28400 },
      { day: "Fri", projected: 29100, actual: 29000 },
    ],
  },
  {
    id: "MUM",
    name: "Mumbai Hub",
    city: "Mumbai",
    lat: 19.076,
    lng: 72.8777,
    capacity: 75000,
    currentInventory: 68250,
    utilization: 91,
    inventoryValue: 31.2,
    healthScore: 88,
    incomingCount: 2,
    outgoingCount: 3,
    status: "watch",
    lowStockItems: [
      { sku: "SKU-40117", name: "Smart Thermostat v4", category: "Electronics", coverDays: 6 },
    ],
    aiRecommendation:
      "Mumbai warehouse requires replenishment tomorrow. Speed up Delhi → Mumbai transit TRK-204.",
    forecastData: [
      { day: "Mon", projected: 65000, actual: 65400 },
      { day: "Tue", projected: 66800, actual: 67100 },
      { day: "Wed", projected: 68000, actual: 68250 },
      { day: "Thu", projected: 69500, actual: 69200 },
      { day: "Fri", projected: 71000, actual: 70800 },
    ],
  },
  {
    id: "DEL",
    name: "Delhi NCR Mega",
    city: "Delhi",
    lat: 28.6139,
    lng: 77.209,
    capacity: 85000,
    currentInventory: 64600,
    utilization: 76,
    inventoryValue: 36.5,
    healthScore: 91,
    incomingCount: 1,
    outgoingCount: 3,
    status: "optimal",
    lowStockItems: [
      { sku: "SKU-41810", name: "Portable SSD 2TB", category: "Electronics", coverDays: 11 },
    ],
    aiRecommendation:
      "Pre-position 8,000 units in Delhi NCR and lock freight capacity for regional expansion.",
    forecastData: [
      { day: "Mon", projected: 62000, actual: 62400 },
      { day: "Tue", projected: 63500, actual: 63800 },
      { day: "Wed", projected: 64500, actual: 64600 },
      { day: "Thu", projected: 65800, actual: 65500 },
      { day: "Fri", projected: 67000, actual: 66800 },
    ],
  },
];

// -----------------------------------------------------------------------------
// Seeded Truck Transfers (Road Inventory Logistics)
// -----------------------------------------------------------------------------

const INITIAL_TRUCKS: LiveTruck[] = [
  {
    id: "TRK-204",
    truckNumber: "TRK-204",
    driver: "Ramesh Kumar",
    origin: "Delhi",
    destination: "Mumbai",
    originLat: 28.6139,
    originLng: 77.209,
    destLat: 19.076,
    destLng: 72.8777,
    speed: 62,
    eta: "6h 38m",
    distanceRemainingKm: 380,
    inventoryValueLakhs: 48.5,
    fuelLevel: 64,
    vehicleHealth: 82,
    status: "High Delay",
    delayRisk: 68,
    progress: 72,
    routeId: "DEL-MUM",
  },
  {
    id: "TRK-447",
    truckNumber: "TRK-447",
    driver: "Vikram Singh",
    origin: "Chennai",
    destination: "Bangalore",
    originLat: 13.0827,
    originLng: 80.2707,
    destLat: 12.9716,
    destLng: 77.5946,
    speed: 48,
    eta: "3h 15m",
    distanceRemainingKm: 140,
    inventoryValueLakhs: 32.0,
    fuelLevel: 71,
    vehicleHealth: 88,
    status: "Minor Delay",
    delayRisk: 38,
    progress: 60,
    routeId: "CHN-BLR",
  },
  {
    id: "TRK-118",
    truckNumber: "TRK-118",
    driver: "Amit Patel",
    origin: "Bangalore",
    destination: "Hyderabad",
    originLat: 12.9716,
    originLng: 77.5946,
    destLat: 17.385,
    destLng: 78.4867,
    speed: 74,
    eta: "4h 20m",
    distanceRemainingKm: 290,
    inventoryValueLakhs: 64.2,
    fuelLevel: 85,
    vehicleHealth: 96,
    status: "On Time",
    delayRisk: 8,
    progress: 49,
    routeId: "BLR-HYD",
  },
  {
    id: "TRK-309",
    truckNumber: "TRK-309",
    driver: "Sanjay Dutta",
    origin: "Mumbai",
    destination: "Pune",
    originLat: 19.076,
    originLng: 72.8777,
    destLat: 18.5204,
    destLng: 73.8567,
    speed: 78,
    eta: "1h 05m",
    distanceRemainingKm: 45,
    inventoryValueLakhs: 28.7,
    fuelLevel: 92,
    vehicleHealth: 94,
    status: "On Time",
    delayRisk: 4,
    progress: 70,
    routeId: "MUM-PNQ",
  },
  {
    id: "TRK-512",
    truckNumber: "TRK-512",
    driver: "Rajesh Nair",
    origin: "Hyderabad",
    destination: "Chennai",
    originLat: 17.385,
    originLng: 78.4867,
    destLat: 13.0827,
    destLng: 80.2707,
    speed: 0,
    eta: "9h 40m",
    distanceRemainingKm: 630,
    inventoryValueLakhs: 41.8,
    fuelLevel: 98,
    vehicleHealth: 90,
    status: "Scheduled",
    delayRisk: 15,
    progress: 5,
    routeId: "HYD-CHN",
  },
];

// AI Intelligence Dynamic Insights List
const AI_INSIGHTS = [
  {
    id: "ai-1",
    icon: ArrowRight,
    text: "Transfer inventory from Bangalore to Hyderabad.",
    priority: "High",
  },
  {
    id: "ai-2",
    icon: ShieldAlert,
    text: "Shipment TRK-204 is expected to arrive 18 minutes late on Delhi → Mumbai lane.",
    priority: "Critical",
  },
  {
    id: "ai-3",
    icon: AlertTriangle,
    text: "Chennai warehouse utilization has reached 87%.",
    priority: "Watch",
  },
  {
    id: "ai-4",
    icon: Sparkles,
    text: "Mumbai warehouse requires replenishment tomorrow.",
    priority: "High",
  },
];

const statusColorMap: Record<string, string> = {
  "On Time": "#10b981", // Green
  "Minor Delay": "#f59e0b", // Orange
  "High Delay": "#ef4444", // Red
  Scheduled: "#3b82f6", // Blue
};

// Helper status tone maps
const getStatusTone = (
  status: LiveTruck["status"],
): "success" | "warning" | "critical" | "info" => {
  if (status === "On Time") return "success";
  if (status === "Minor Delay") return "warning";
  if (status === "High Delay") return "critical";
  return "info";
};

// -----------------------------------------------------------------------------
// Component: LogisticsPage (India Logistics Control Tower)
// -----------------------------------------------------------------------------

export function LogisticsPage() {
  const [trucks, setTrucks] = useState<LiveTruck[]>(INITIAL_TRUCKS);
  const [selectedWarehouse, setSelectedWarehouse] = useState<Warehouse | null>(null);
  const [selectedTruck, setSelectedTruck] = useState<LiveTruck | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  // Live Logistics Simulation Timer: Update progress and metrics every 3 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setTrucks((prev) =>
        prev.map((t) => {
          if (t.status === "Scheduled") return t;
          const nextProgress = t.progress >= 98 ? 10 : t.progress + 1.2;
          const remainingDist = Math.max(
            10,
            Math.round(t.distanceRemainingKm * (1 - nextProgress / 100)),
          );
          const updatedSpeed =
            t.status === "High Delay"
              ? 58 + Math.round(Math.random() * 8)
              : 72 + Math.round(Math.random() * 12);
          return {
            ...t,
            progress: parseFloat(nextProgress.toFixed(1)),
            distanceRemainingKm: remainingDist,
            speed: updatedSpeed,
          };
        }),
      );
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // Initialize Leaflet OpenStreetMap centered on Chennai once
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    let map: L.Map;

    import("leaflet").then((LeafletModule) => {
      const L = LeafletModule.default || LeafletModule;

      // Leaflet map instance centered on Chennai [13.01, 80.18]
      map = L.map(mapContainerRef.current!, {
        center: [13.01, 80.18],
        zoom: 11,
        zoomControl: true,
        attributionControl: false,
      });

      // Standard Light OpenStreetMap Tiles (matching user screenshot)
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 18,
      }).addTo(map);

      mapInstanceRef.current = map;

      // Static Layer Group for Geofences & Warehouses
      const staticGroup = L.layerGroup().addTo(map);

      // Render Chennai Geofence & Alert Zones
      // 1. Chennai Center Green Zone
      L.circle([13.0827, 80.2707], {
        color: "#22c55e",
        fillColor: "#22c55e",
        fillOpacity: 0.25,
        radius: 6000,
        weight: 1.5,
      }).addTo(staticGroup);

      // 2. Avadi Green Zone
      L.circle([13.1167, 80.1000], {
        color: "#22c55e",
        fillColor: "#22c55e",
        fillOpacity: 0.25,
        radius: 5000,
        weight: 1.5,
      }).addTo(staticGroup);

      // 3. Avadi Yellow Alert Zone
      L.circle([13.1167, 80.1000], {
        color: "#f59e0b",
        fillColor: "#f59e0b",
        fillOpacity: 0.2,
        radius: 2000,
        weight: 1.5,
      }).addTo(staticGroup);

      // 4. Tambaram Green Zone
      L.circle([12.9237, 80.1400], {
        color: "#22c55e",
        fillColor: "#22c55e",
        fillOpacity: 0.25,
        radius: 5500,
        weight: 1.5,
      }).addTo(staticGroup);

      // 5. Tambaram/Sholinganallur Orange Zone
      L.circle([12.9010, 80.2270], {
        color: "#ea580c",
        fillColor: "#ea580c",
        fillOpacity: 0.25,
        radius: 6000,
        weight: 1.5,
      }).addTo(staticGroup);

      // 6. Warning Alert Marker at Avadi
      const alertHtml = `
        <div class="relative flex items-center justify-center animate-bounce" style="width: 36px; height: 36px;">
          <div class="absolute inset-0 rounded-full bg-amber-500/30 animate-pulse"></div>
          <div class="relative flex items-center justify-center w-8 h-8 rounded-full border-2 border-white bg-amber-500 text-amber-950 shadow-md">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="#fef08a" stroke="#f59e0b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
              <line x1="12" y1="9" x2="12" y2="13" stroke="#78350f" stroke-width="2.5" />
              <line x1="12" y1="17" x2="12.01" y2="17" stroke="#78350f" stroke-width="2.5" />
            </svg>
          </div>
        </div>
      `;

      const alertIcon = L.divIcon({
        html: alertHtml,
        className: "custom-alert-marker",
        iconSize: [36, 36],
        iconAnchor: [18, 18],
      });

      L.marker([13.1167, 80.1000], { icon: alertIcon }).addTo(staticGroup)
        .bindTooltip(
          `<div class="p-1 text-xs">
            <p class="font-bold text-white">Avadi Alert Zone</p>
            <p class="text-gray-300">Issue: High congestion delay risk warning</p>
          </div>`,
          { direction: "top", opacity: 0.95 }
        );

      // Render 6 Warehouses on Map
      WAREHOUSES.forEach((wh) => {
        const isCritical = wh.status === "critical";
        const isWatch = wh.status === "watch";
        const colorHex = isCritical ? "#ef4444" : isWatch ? "#f59e0b" : "#10b981";

        const iconHtml = `
          <div class="relative flex items-center justify-center cursor-pointer group" style="width:40px; height:40px;">
            <div class="absolute inset-0 rounded-full opacity-40 animate-ping" style="background:${colorHex};"></div>
            <div class="relative flex items-center justify-center w-8 h-8 rounded-full border-2 border-white/20 shadow-lg backdrop-blur-md" style="background:rgba(20, 24, 40, 0.85); color:${colorHex};">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M3 21h18"/>
                <path d="M3 7v14"/>
                <path d="M21 7v14"/>
                <path d="M6 21V11"/>
                <path d="M10 21V11"/>
                <path d="M14 21V11"/>
                <path d="M18 21V11"/>
                <path d="M12 3L2 7h20L12 3z"/>
              </svg>
            </div>
            <div class="absolute -bottom-5 whitespace-nowrap px-1.5 py-0.5 rounded bg-black/80 text-[10px] font-semibold text-white border border-white/10 shadow">
              ${wh.city} (${wh.utilization}%)
            </div>
          </div>
        `;

        const divIcon = L.divIcon({
          html: iconHtml,
          className: "custom-wh-marker",
          iconSize: [40, 40],
          iconAnchor: [20, 20],
        });

        const marker = L.marker([wh.lat, wh.lng], { icon: divIcon }).addTo(staticGroup);

        // Hover Tooltip
        marker.bindTooltip(
          `<div class="p-1 text-xs">
            <p class="font-bold text-white">${wh.name}</p>
            <p class="text-gray-300">Utilization: <span class="font-semibold text-emerald-400">${wh.utilization}%</span></p>
            <p class="text-gray-300">Health Score: <span class="font-semibold text-cyan-400">${wh.healthScore}%</span></p>
            <p class="text-gray-400 text-[10px]">Click to open warehouse drawer</p>
          </div>`,
          { direction: "top", opacity: 0.95 },
        );

        marker.on("click", () => {
          setSelectedWarehouse(wh);
        });
      });

      // Render Chennai Local Goods Flow Lanes
      const localFlows = [
        {
          from: "Avadi Alert Zone",
          to: "Chennai Port DC",
          coords: [[13.1167, 80.1000], [13.0827, 80.2707]] as [[number, number], [number, number]],
          value: "₹18.5 Lakhs",
          volume: "450 Units",
          status: "Delay Risk",
          color: "#f59e0b",
        },
        {
          from: "Chennai Port DC",
          to: "Tambaram Hub",
          coords: [[13.0827, 80.2707], [12.9237, 80.1400]] as [[number, number], [number, number]],
          value: "₹34.2 Lakhs",
          volume: "820 Units",
          status: "Optimal",
          color: "#10b981",
        },
        {
          from: "Sholinganallur DC",
          to: "Tambaram Hub",
          coords: [[12.9010, 80.2270], [12.9237, 80.1400]] as [[number, number], [number, number]],
          value: "₹15.8 Lakhs",
          volume: "380 Units",
          status: "Optimal",
          color: "#10b981",
        }
      ];

      localFlows.forEach((flow) => {
        // Draw Flow Polyline
        L.polyline(flow.coords, {
          color: flow.color,
          weight: 4,
          opacity: 0.8,
          dashArray: "8, 8",
        }).addTo(staticGroup)
        .bindTooltip(
          `<div class="p-1 text-xs">
            <p class="font-bold text-white">${flow.from} ➔ ${flow.to}</p>
            <p class="text-gray-300">Cargo Value: <span class="font-semibold text-emerald-400">${flow.value}</span></p>
            <p class="text-gray-300">Volume: <span class="font-semibold text-cyan-400">${flow.volume}</span></p>
            <p class="text-gray-300">Status: <span class="font-semibold" style="color:${flow.color};">${flow.status}</span></p>
          </div>`,
          { direction: "top", opacity: 0.95 }
        );

        // Calculate Midpoint
        const midLat = (flow.coords[0][0] + flow.coords[1][0]) / 2;
        const midLng = (flow.coords[0][1] + flow.coords[1][1]) / 2;

        // Midpoint Cargo Label Badge
        const labelHtml = `
          <div class="px-2 py-0.5 rounded-full border border-white/20 text-[9px] font-bold text-white shadow-md backdrop-blur-md whitespace-nowrap hover:scale-105 transition-transform" style="background: rgba(15, 23, 42, 0.85); border-color: ${flow.color}40;">
            ${flow.value}
          </div>
        `;

        const labelIcon = L.divIcon({
          html: labelHtml,
          className: "custom-flow-label",
          iconSize: [60, 20],
          iconAnchor: [30, 10],
        });

        L.marker([midLat, midLng], { icon: labelIcon }).addTo(staticGroup);
      });

      // Render National Goods Flow Lanes
      INITIAL_TRUCKS.forEach((t) => {
        const colorHex = statusColorMap[t.status];
        const startPoint: [number, number] = [t.originLat, t.originLng];
        const endPoint: [number, number] = [t.destLat, t.destLng];

        // Draw Polyline route
        L.polyline([startPoint, endPoint], {
          color: colorHex,
          weight: 3.5,
          opacity: 0.7,
          dashArray: "6, 8",
        }).addTo(staticGroup)
        .bindTooltip(
          `<div class="p-1 text-xs">
            <p class="font-bold text-white">${t.origin} ➔ ${t.destination}</p>
            <p class="text-gray-300">Cargo Value: <span class="font-semibold text-emerald-400">₹${t.inventoryValueLakhs} Lakhs</span></p>
            <p class="text-gray-300">Status: <span class="font-semibold" style="color:${colorHex};">${t.status}</span></p>
          </div>`,
          { direction: "top", opacity: 0.95 }
        );

        // Calculate Midpoint
        const midLat = (t.originLat + t.destLat) / 2;
        const midLng = (t.originLng + t.destLng) / 2;

        // Midpoint Cargo Label Badge
        const labelHtml = `
          <div class="px-2 py-0.5 rounded-full border border-white/20 text-[9px] font-bold text-white shadow-md backdrop-blur-md whitespace-nowrap hover:scale-105 transition-transform" style="background: rgba(15, 23, 42, 0.85); border-color: ${colorHex}40;">
            ₹${t.inventoryValueLakhs}L
          </div>
        `;

        const labelIcon = L.divIcon({
          html: labelHtml,
          className: "custom-flow-label",
          iconSize: [50, 20],
          iconAnchor: [25, 10],
        });

        L.marker([midLat, midLng], { icon: labelIcon }).addTo(staticGroup);
      });
    });

    return () => {
      if (map) {
        map.remove();
      }
      mapInstanceRef.current = null;
    };
  }, []);

  // Operations KPI metrics calculated dynamically
  const activeShipmentsCount = trucks.length;
  const inventoryInTransitValue = trucks.reduce((sum, t) => sum + t.inventoryValueLakhs, 0) / 100; // in ₹ Cr
  const delayedShipmentsCount = trucks.filter(
    (t) => t.status === "High Delay" || t.status === "Minor Delay",
  ).length;
  const avgSpeed = Math.round(trucks.reduce((sum, t) => sum + t.speed, 0) / trucks.length);

  return (
    <div className="space-y-6 pb-8">
      {/* Control Tower Header */}
      <FadeIn>
        <SectionHeading
          eyebrow="India Logistics Control Tower"
          title="National Road Freight & Warehouse Intelligence"
          action={
            <div className="flex items-center gap-2">
              <Pill tone="info">
                <Truck className="h-3 w-3" /> Road Transport Stream
              </Pill>
              <Pill tone="success">
                <StatusDot tone="success" /> Live Telemetry
              </Pill>
            </div>
          }
        />
      </FadeIn>

      {/* Logistics Operations Metrics Panel */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Active Shipments",
            value: `${activeShipmentsCount} Transfers`,
            icon: Truck,
            tone: "primary" as const,
          },
          {
            label: "Inventory In Transit",
            value: `₹${inventoryInTransitValue.toFixed(2)} Cr`,
            icon: Boxes,
            tone: "info" as const,
          },
          { label: "Fleet Utilization", value: "86.1%", icon: Gauge, tone: "success" as const },
          {
            label: "Delayed Shipments",
            value: `${delayedShipmentsCount} Vehicles`,
            icon: AlertTriangle,
            tone: "warning" as const,
          },
        ].map((k, i) => (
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

      {/* Main Control Tower Section: Leaflet India Map & Operations Side Panel */}
      <div className="grid gap-6 xl:grid-cols-[1.7fr_1fr]">
        {/* Leaflet OpenStreetMap India Control Canvas */}
        <FadeIn delay={0.08}>
          <GlassPanel glow className="p-5">
            <SectionHeading
              eyebrow="Geospatial Control Tower"
              title="India Warehouse & Live Road Transit Map"
              action={
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> On Time
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Minor Delay
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="h-2.5 w-2.5 rounded-full bg-red-500" /> High Delay
                  </span>
                </div>
              }
            />

            {/* Map Canvas Container */}
            <div className="relative h-[480px] w-full overflow-hidden rounded-xl border border-border bg-slate-950">
              <div ref={mapContainerRef} className="h-full w-full" />

              {/* Map Footer Bar */}
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between rounded-xl glass px-4 py-2 text-[11px]">
                <div className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-primary" />
                  <span>
                    6 Primary Warehouses: Delhi, Mumbai, Pune, Hyderabad, Bangalore, Chennai
                  </span>
                </div>
                <span className="numeric text-muted-foreground">OpenStreetMap Leaflet Powered</span>
              </div>
            </div>
          </GlassPanel>
        </FadeIn>

        {/* Right Panel: Logistics Operations & Live Shipment Stream */}
        <FadeIn delay={0.12}>
          <div className="space-y-5">
            {/* Logistics Operations Panel */}
            <GlassPanel className="p-5">
              <SectionHeading eyebrow="Operations" title="Fleet Telemetry Summary" />
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-border bg-white/[0.02] p-3">
                  <p className="text-[10px] text-muted-foreground">Average Speed</p>
                  <p className="numeric mt-1 text-lg font-semibold">{avgSpeed} km/h</p>
                </div>
                <div className="rounded-xl border border-border bg-white/[0.02] p-3">
                  <p className="text-[10px] text-muted-foreground">Average ETA</p>
                  <p className="numeric mt-1 text-lg font-semibold">4.8 hours</p>
                </div>
                <div className="rounded-xl border border-border bg-white/[0.02] p-3">
                  <p className="text-[10px] text-muted-foreground">Fuel Efficiency</p>
                  <p className="numeric mt-1 text-lg font-semibold">4.2 km/L</p>
                </div>
                <div className="rounded-xl border border-border bg-white/[0.02] p-3">
                  <p className="text-[10px] text-muted-foreground">Active Corridors</p>
                  <p className="numeric mt-1 text-lg font-semibold">5 Corridors</p>
                </div>
              </div>
            </GlassPanel>

            {/* Live Shipment Cards Stream */}
            <GlassPanel className="p-5">
              <div className="flex items-center justify-between mb-3">
                <p className="numeric text-[10px] uppercase tracking-widest text-muted-foreground">
                  Live Active Road Transfers
                </p>
                <Pill tone="info">
                  <RefreshCw className="h-3 w-3 animate-spin" /> Live Syncing
                </Pill>
              </div>

              <div className="space-y-3 max-h-[310px] overflow-y-auto pr-1">
                {trucks.map((t) => {
                  const tone = getStatusTone(t.status);
                  return (
                    <motion.div
                      key={t.id}
                      onClick={() => setSelectedTruck(t)}
                      whileHover={{ x: 3 }}
                      className={cn(
                        "cursor-pointer rounded-xl border p-3 transition-all",
                        selectedTruck?.id === t.id
                          ? "border-primary bg-primary/10"
                          : "border-border bg-white/[0.02] hover:bg-white/[0.05]",
                      )}
                    >
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <StatusDot tone={tone} />
                          <span className="numeric font-bold">{t.truckNumber}</span>
                          <span className="text-[11px] text-muted-foreground">({t.driver})</span>
                        </div>
                        <Pill tone={tone}>{t.status}</Pill>
                      </div>

                      <p className="mt-1.5 text-xs text-muted-foreground">
                        {t.origin} → {t.destination} · ETA {t.eta} · {t.speed} km/h
                      </p>

                      {/* Progress Bar */}
                      <div className="mt-2.5 flex items-center gap-2">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${t.progress}%` }}
                            transition={{ duration: 0.8 }}
                            className="h-full rounded-full"
                            style={{
                              background:
                                t.status === "High Delay"
                                  ? "var(--critical)"
                                  : t.status === "Minor Delay"
                                    ? "var(--warning)"
                                    : "var(--success)",
                            }}
                          />
                        </div>
                        <span className="numeric text-[10px] text-muted-foreground">
                          {t.progress}%
                        </span>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </GlassPanel>
          </div>
        </FadeIn>
      </div>

      {/* AI Logistics Intelligence Panel */}
      <FadeIn delay={0.16}>
        <GlassPanel className="p-5" glow>
          <SectionHeading
            eyebrow="Decision Support"
            title="AI Logistics Intelligence Insights"
            action={
              <Pill tone="primary">
                <Sparkles className="h-3 w-3" /> Auto-Generated
              </Pill>
            }
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {AI_INSIGHTS.map((insight) => (
              <div
                key={insight.id}
                className="rounded-2xl border border-border bg-white/[0.03] p-4 transition-colors hover:bg-white/[0.06]"
              >
                <div className="flex items-center justify-between mb-2">
                  <Pill
                    tone={
                      insight.priority === "Critical"
                        ? "critical"
                        : insight.priority === "High"
                          ? "warning"
                          : "info"
                    }
                  >
                    {insight.priority} Priority
                  </Pill>
                  <insight.icon className="h-4 w-4 text-primary" />
                </div>
                <p className="text-sm font-medium leading-snug">{insight.text}</p>
              </div>
            ))}
          </div>
        </GlassPanel>
      </FadeIn>

      {/* ------------------------------------------------------------------- */}
      {/* Right-Side Slide Drawer: Warehouse Details */}
      {/* ------------------------------------------------------------------- */}
      <AnimatePresence>
        {selectedWarehouse && (
          <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="relative h-full w-full max-w-md border-l border-border bg-[oklch(0.16_0.025_265)] p-6 shadow-2xl overflow-y-auto"
            >
              {/* Close Button */}
              <button
                onClick={() => setSelectedWarehouse(null)}
                className="absolute right-4 top-4 rounded-full p-2 text-muted-foreground hover:bg-white/10 hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="space-y-6">
                {/* Header */}
                <div>
                  <Pill tone={selectedWarehouse.status === "critical" ? "critical" : "primary"}>
                    {selectedWarehouse.city} Hub
                  </Pill>
                  <h2 className="mt-2 text-2xl font-bold tracking-tight">
                    {selectedWarehouse.name}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Co-ordinates: {selectedWarehouse.lat}° N, {selectedWarehouse.lng}° E
                  </p>
                </div>

                {/* Utilization Ring / Capacity Card */}
                <div className="rounded-2xl border border-border bg-white/[0.03] p-4 text-center">
                  <p className="text-xs text-muted-foreground">Warehouse Utilization</p>
                  <div className="relative my-3 inline-flex items-center justify-center">
                    <svg className="h-28 w-28 -rotate-90">
                      <circle
                        cx="56"
                        cy="56"
                        r="48"
                        stroke="oklch(0.98 0.005 250 / 0.1)"
                        strokeWidth="8"
                        fill="transparent"
                      />
                      <circle
                        cx="56"
                        cy="56"
                        r="48"
                        stroke={
                          selectedWarehouse.utilization > 90 ? "var(--critical)" : "var(--primary)"
                        }
                        strokeWidth="8"
                        strokeDasharray={301}
                        strokeDashoffset={301 - (301 * selectedWarehouse.utilization) / 100}
                        strokeLinecap="round"
                        fill="transparent"
                      />
                    </svg>
                    <span className="numeric absolute text-2xl font-bold">
                      {selectedWarehouse.utilization}%
                    </span>
                  </div>
                  <p className="numeric text-xs text-muted-foreground">
                    {selectedWarehouse.currentInventory.toLocaleString("en-IN")} /{" "}
                    {selectedWarehouse.capacity.toLocaleString("en-IN")} units
                  </p>
                </div>

                {/* Key Metrics Grid */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-border bg-white/[0.02] p-3">
                    <p className="text-[10px] text-muted-foreground">Inventory Value</p>
                    <p className="numeric mt-1 text-lg font-semibold">
                      ₹{selectedWarehouse.inventoryValue} Cr
                    </p>
                  </div>
                  <div className="rounded-xl border border-border bg-white/[0.02] p-3">
                    <p className="text-[10px] text-muted-foreground">Health Score</p>
                    <p className="numeric mt-1 text-lg font-semibold text-emerald-400">
                      {selectedWarehouse.healthScore}%
                    </p>
                  </div>
                  <div className="rounded-xl border border-border bg-white/[0.02] p-3">
                    <p className="text-[10px] text-muted-foreground">Incoming Shipments</p>
                    <p className="numeric mt-1 text-lg font-semibold">
                      {selectedWarehouse.incomingCount} Transfers
                    </p>
                  </div>
                  <div className="rounded-xl border border-border bg-white/[0.02] p-3">
                    <p className="text-[10px] text-muted-foreground">Outgoing Shipments</p>
                    <p className="numeric mt-1 text-lg font-semibold">
                      {selectedWarehouse.outgoingCount} Transfers
                    </p>
                  </div>
                </div>

                {/* Low Stock Items Alert */}
                <div className="space-y-2">
                  <p className="numeric text-[10px] uppercase tracking-widest text-muted-foreground">
                    Low Stock SKUs
                  </p>
                  {selectedWarehouse.lowStockItems.map((item) => (
                    <div
                      key={item.sku}
                      className="flex items-center justify-between rounded-xl border border-warning/30 bg-warning/10 p-3 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-foreground">{item.name}</p>
                        <p className="numeric text-[10px] text-muted-foreground">
                          {item.sku} · {item.category}
                        </p>
                      </div>
                      <Pill tone="warning">{item.coverDays} days cover</Pill>
                    </div>
                  ))}
                </div>

                {/* AI Recommendation */}
                <div className="rounded-xl border border-primary/30 bg-primary/10 p-4 text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-primary mb-1">
                    <Zap className="h-4 w-4" /> AI Replenishment Recommendation
                  </div>
                  <p className="text-muted-foreground">{selectedWarehouse.aiRecommendation}</p>
                </div>

                {/* Mini Forecast Chart */}
                <div>
                  <p className="numeric text-[10px] uppercase tracking-widest text-muted-foreground mb-2">
                    5-Day Inventory Position Trend
                  </p>
                  <div className="h-[140px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={selectedWarehouse.forecastData}>
                        <defs>
                          <linearGradient id="whGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.4" />
                            <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
                          </linearGradient>
                        </defs>
                        <XAxis
                          dataKey="day"
                          stroke="var(--muted-foreground)"
                          fontSize={10}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis hide />
                        <Tooltip
                          contentStyle={{
                            background: "oklch(0.18 0.02 265)",
                            borderRadius: 8,
                            fontSize: 12,
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="actual"
                          stroke="var(--primary)"
                          fill="url(#whGrad)"
                          strokeWidth={2}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ------------------------------------------------------------------- */}
      {/* Glass Modal Popup: Truck Shipment Details */}
      {/* ------------------------------------------------------------------- */}
      <AnimatePresence>
        {selectedTruck && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-lg rounded-3xl border border-border bg-[oklch(0.18_0.025_265)] p-6 shadow-2xl"
            >
              <button
                onClick={() => setSelectedTruck(null)}
                className="absolute right-4 top-4 rounded-full p-2 text-muted-foreground hover:bg-white/10 hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-primary/30 bg-primary/10 text-primary">
                    <Truck className="h-6 w-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="numeric text-xl font-bold">{selectedTruck.truckNumber}</h3>
                      <Pill tone={getStatusTone(selectedTruck.status)}>{selectedTruck.status}</Pill>
                    </div>
                    <p className="text-xs text-muted-foreground">Driver: {selectedTruck.driver}</p>
                  </div>
                </div>

                <div className="rounded-2xl border border-border bg-white/[0.03] p-4 text-xs space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Route Corridor:</span>
                    <span className="font-semibold text-foreground">
                      {selectedTruck.origin} → {selectedTruck.destination}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Estimated Delivery (ETA):</span>
                    <span className="numeric font-semibold text-foreground">
                      {selectedTruck.eta}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Remaining Distance:</span>
                    <span className="numeric font-semibold text-foreground">
                      {selectedTruck.distanceRemainingKm} km
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Shipment Value:</span>
                    <span className="numeric font-semibold text-emerald-400">
                      ₹{selectedTruck.inventoryValueLakhs} Lakhs
                    </span>
                  </div>
                </div>

                {/* Metrics Grid */}
                <div className="grid grid-cols-3 gap-2.5 text-center">
                  <div className="rounded-xl border border-border bg-white/[0.02] p-2.5">
                    <p className="text-[10px] text-muted-foreground">Current Speed</p>
                    <p className="numeric mt-1 text-sm font-semibold">{selectedTruck.speed} km/h</p>
                  </div>
                  <div className="rounded-xl border border-border bg-white/[0.02] p-2.5">
                    <p className="text-[10px] text-muted-foreground">Fuel Level</p>
                    <p className="numeric mt-1 text-sm font-semibold">{selectedTruck.fuelLevel}%</p>
                  </div>
                  <div className="rounded-xl border border-border bg-white/[0.02] p-2.5">
                    <p className="text-[10px] text-muted-foreground">Vehicle Health</p>
                    <p className="numeric mt-1 text-sm font-semibold">
                      {selectedTruck.vehicleHealth}%
                    </p>
                  </div>
                </div>

                {/* Delay Risk Indicator */}
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-muted-foreground">Delay Risk Score</span>
                    <span className="numeric font-bold">{selectedTruck.delayRisk}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${selectedTruck.delayRisk}%`,
                        background:
                          selectedTruck.delayRisk > 50
                            ? "var(--critical)"
                            : selectedTruck.delayRisk > 20
                              ? "var(--warning)"
                              : "var(--success)",
                      }}
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
