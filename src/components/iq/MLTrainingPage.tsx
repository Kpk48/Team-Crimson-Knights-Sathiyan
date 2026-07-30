import { useState } from "react";
import { motion } from "framer-motion";
import { 
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, 
  BarChart, Bar
} from "recharts";
import { 
  BrainCircuit, Activity, Cpu, Database, Zap, RefreshCw, Play, CheckCircle2 
} from "lucide-react";
import { GlassPanel, SectionHeading, Pill, FadeIn, StatusDot, CountUp } from "./primitives";

const MODEL_PERFORMANCE_DATA = [
  { epoch: "1", actual: 85, predicted: 82, loss: 0.15 },
  { epoch: "2", actual: 88, predicted: 86, loss: 0.12 },
  { epoch: "3", actual: 92, predicted: 89, loss: 0.09 },
  { epoch: "4", actual: 90, predicted: 91, loss: 0.07 },
  { epoch: "5", actual: 94, predicted: 93, loss: 0.05 },
  { epoch: "6", actual: 96, predicted: 95, loss: 0.04 },
  { epoch: "7", actual: 95, predicted: 96, loss: 0.03 },
];

const FEATURE_IMPORTANCE = [
  { feature: "Historical Sales", value: 92 },
  { feature: "Seasonality", value: 85 },
  { feature: "Price Changes", value: 78 },
  { feature: "Weather Data", value: 65 },
  { feature: "Competitor Price", value: 54 },
  { feature: "Marketing Spend", value: 41 },
];

const MODELS = [
  { id: "xgboost", name: "XGBoost", type: "Tree-based", acc: 94.2, time: "45s", recommended: true },
  { id: "lightgbm", name: "LightGBM", type: "Gradient Boosting", acc: 93.8, time: "22s", recommended: false },
  { id: "prophet", name: "Prophet", type: "Time Series", acc: 89.5, time: "12s", recommended: false },
  { id: "lstm", name: "LSTM Neural Net", type: "Deep Learning", acc: 95.1, time: "4m 10s", recommended: false },
];

export function MLTrainingPage() {
  const [activeModel, setActiveModel] = useState("xgboost");
  const [isTraining, setIsTraining] = useState(false);

  const handleTrain = () => {
    setIsTraining(true);
    setTimeout(() => setIsTraining(false), 3000);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-8">
      {/* Header */}
      <FadeIn>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-primary/20 rounded-lg text-primary">
                <BrainCircuit className="w-6 h-6" />
              </div>
              <h1 className="text-3xl font-bold tracking-tight text-foreground">Machine Learning</h1>
            </div>
            <p className="text-muted-foreground">Train and evaluate predictive models locally.</p>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={handleTrain}
              disabled={isTraining}
              className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-md font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {isTraining ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" /> Training...
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" /> Start Training
                </>
              )}
            </button>
          </div>
        </div>
      </FadeIn>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* Left Column: Models & Metrics */}
        <div className="xl:col-span-1 space-y-6">
          <FadeIn delay={0.1}>
            <SectionHeading eyebrow="ARCHITECTURE" title="Model Selection" />
            <div className="space-y-3">
              {MODELS.map((model) => (
                <button
                  key={model.id}
                  onClick={() => setActiveModel(model.id)}
                  className={`w-full text-left p-4 rounded-xl transition-all duration-300 border ${
                    activeModel === model.id 
                    ? "bg-primary/10 border-primary shadow-glow" 
                    : "bg-surface/50 border-border hover:bg-surface"
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-foreground">{model.name}</span>
                        {model.recommended && <Pill tone="success">Recommended</Pill>}
                      </div>
                      <span className="text-xs text-muted-foreground">{model.type}</span>
                    </div>
                    {activeModel === model.id && <CheckCircle2 className="w-5 h-5 text-primary" />}
                  </div>
                  <div className="flex items-center justify-between text-sm mt-3">
                    <span className="text-muted-foreground flex items-center gap-1">
                      <Zap className="w-3 h-3 text-warning" /> Est. {model.time}
                    </span>
                    <span className="font-mono text-primary">Acc: {model.acc}%</span>
                  </div>
                </button>
              ))}
            </div>
          </FadeIn>

          <FadeIn delay={0.2}>
            <GlassPanel className="p-5">
              <SectionHeading eyebrow="METRICS" title="Evaluation Scores" />
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-background/40 rounded-lg border border-border">
                  <div className="text-xs text-muted-foreground mb-1">RMSE</div>
                  <div className="text-xl font-mono text-foreground">
                    <CountUp value={12.45} decimals={2} />
                  </div>
                </div>
                <div className="p-3 bg-background/40 rounded-lg border border-border">
                  <div className="text-xs text-muted-foreground mb-1">MAE</div>
                  <div className="text-xl font-mono text-foreground">
                    <CountUp value={8.12} decimals={2} />
                  </div>
                </div>
                <div className="p-3 bg-background/40 rounded-lg border border-border">
                  <div className="text-xs text-muted-foreground mb-1">MAPE</div>
                  <div className="text-xl font-mono text-foreground">
                    <CountUp value={4.2} decimals={1} />%
                  </div>
                </div>
                <div className="p-3 bg-background/40 rounded-lg border border-border">
                  <div className="text-xs text-muted-foreground mb-1">R² Score</div>
                  <div className="text-xl font-mono text-success">
                    <CountUp value={0.94} decimals={2} />
                  </div>
                </div>
              </div>
            </GlassPanel>
          </FadeIn>
        </div>

        {/* Right Column: Visualizations */}
        <div className="xl:col-span-2 space-y-6">
          <FadeIn delay={0.3}>
            <GlassPanel className="p-5" glow>
              <div className="flex justify-between items-center mb-6">
                <SectionHeading eyebrow="PERFORMANCE" title="Actual vs Predicted" />
                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-primary" /> Actual
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-cyan" /> Predicted
                  </div>
                </div>
              </div>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={MODEL_PERFORMANCE_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="colorPredicted" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--cyan)" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="var(--cyan)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                    <XAxis dataKey="epoch" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'var(--popover)', border: '1px solid var(--border)', borderRadius: '8px' }}
                      itemStyle={{ color: 'var(--foreground)' }}
                    />
                    <Area type="monotone" dataKey="actual" stroke="var(--primary)" strokeWidth={2} fillOpacity={1} fill="url(#colorActual)" />
                    <Area type="monotone" dataKey="predicted" stroke="var(--cyan)" strokeWidth={2} fillOpacity={1} fill="url(#colorPredicted)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </GlassPanel>
          </FadeIn>

          <FadeIn delay={0.4}>
            <GlassPanel className="p-5">
              <SectionHeading eyebrow="ANALYSIS" title="Feature Importance" />
              <div className="h-[250px] w-full mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={FEATURE_IMPORTANCE} layout="vertical" margin={{ top: 0, right: 0, left: 40, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={true} vertical={false} />
                    <XAxis type="number" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis dataKey="feature" type="category" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip 
                      cursor={{ fill: 'var(--surface)' }}
                      contentStyle={{ backgroundColor: 'var(--popover)', border: '1px solid var(--border)', borderRadius: '8px' }}
                    />
                    <Bar dataKey="value" fill="var(--primary)" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </GlassPanel>
          </FadeIn>
        </div>
      </div>
    </div>
  );
}
