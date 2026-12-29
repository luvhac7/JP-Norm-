import {
  Activity,
  BarChart3,
  CheckCircle2,
  Info,
  Layers,
  RefreshCw,
  Save,
  Terminal,
  Trash2,
  TrendingUp,
  Zap,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import {
  ResponsiveContainer,
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  LineChart,
  Line,
} from "recharts";
import type { User } from "firebase/auth";
import { MetricCard } from "@/components/common/MetricCard";
import { EXAMPLES } from "@/constants/examples";
import type { NLPResponse } from "@/services/nlpService";
import type { PosChartPoint, RadarChartPoint, TrendChartPoint } from "@/types";

interface NormalizeViewProps {
  inputText: string;
  setInputText: (value: string) => void;
  setUrlInput: (value: string) => void;
  result: NLPResponse | null;
  isLoading: boolean;
  user: User | null;
  historyLength: number;
  historyTrendData: TrendChartPoint[];
  radarData: RadarChartPoint[];
  posData: PosChartPoint[];
  onNoise: () => void;
  onProcess: () => void;
  onSaveToLibrary: (label?: string) => void;
}

export function NormalizeView({
  inputText,
  setInputText,
  setUrlInput,
  result,
  isLoading,
  user,
  historyLength,
  historyTrendData,
  radarData,
  posData,
  onNoise,
  onProcess,
  onSaveToLibrary,
}: NormalizeViewProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Left Column: Input & Controls */}
      <div className="lg:col-span-7 space-y-6">
        <section className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-gray-400" />
              <span className="text-[11px] font-mono uppercase font-bold text-gray-400 tracking-widest">
                Input Stream
              </span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={onNoise}
                className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-all"
                title="Inject Noise"
              >
                <Zap className="w-4 h-4" />
              </button>
              <button
                onClick={() => setInputText("")}
                className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-all"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="p-6">
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Enter noisy Japanese text for normalization pipeline..."
              className="w-full h-64 p-4 text-lg font-medium bg-transparent border-none focus:ring-0 resize-none placeholder:text-gray-300"
            />

            <div className="mt-4 flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <span className="text-[9px] font-mono font-bold text-gray-400 uppercase tracking-widest">
                  Quick Load:
                </span>
                <div className="flex gap-2">
                  {EXAMPLES.casual.map((ex) => (
                    <button
                      key={ex}
                      onClick={() => setInputText(ex)}
                      className="text-[10px] font-bold uppercase tracking-tighter bg-gray-100 text-gray-500 px-2 py-1 rounded hover:bg-blue-50 hover:text-blue-600 transition-all border border-transparent hover:border-blue-100"
                    >
                      {ex}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[9px] font-mono font-bold text-gray-400 uppercase tracking-widest">
                  Social:
                </span>
                <div className="flex gap-2">
                  {EXAMPLES.social.map((ex) => (
                    <button
                      key={ex.label}
                      onClick={() => {
                        setInputText(ex.text);
                        setUrlInput(ex.url);
                      }}
                      className="text-[10px] font-bold uppercase tracking-tighter bg-blue-50 text-blue-600 px-2 py-1 rounded hover:bg-blue-600 hover:text-white transition-all border border-blue-100"
                    >
                      {ex.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={onProcess}
                disabled={isLoading || !inputText.trim()}
                className="flex items-center gap-2 bg-blue-600 text-white px-8 py-3 rounded-lg font-bold text-sm shadow-lg shadow-blue-600/20 hover:bg-blue-700 active:scale-95 disabled:opacity-50 transition-all"
              >
                {isLoading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Activity className="w-4 h-4" />
                )}
                {isLoading ? "Processing..." : "Execute Pipeline"}
              </button>
            </div>
          </div>
        </section>

        {/* Translation Layer */}
        <AnimatePresence>
          {result && (
            <motion.section
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-2 gap-4"
            >
              <div className="bg-white p-4 rounded-xl border border-gray-200">
                <p className="text-[10px] font-mono uppercase text-gray-400 mb-2">
                  Input Translation (EN)
                </p>
                <p className="text-sm text-gray-600 italic leading-relaxed">
                  "{result.inputTranslation}"
                </p>
              </div>
              <div className="bg-white p-4 rounded-xl border border-gray-200">
                <p className="text-[10px] font-mono uppercase text-gray-400 mb-2">
                  Output Translation (EN)
                </p>
                <p className="text-sm text-gray-600 italic leading-relaxed">
                  "{result.outputTranslation}"
                </p>
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* Style Transfer */}
        <AnimatePresence>
          {result?.styleTransfer && (
            <motion.section
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-xl border border-gray-200 p-6"
            >
              <div className="flex items-center gap-2 mb-6">
                <Layers className="w-4 h-4 text-blue-600" />
                <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400">
                  Style Transfer Matrix
                </h3>
              </div>
              <div className="grid grid-cols-3 gap-6">
                {Object.entries(
                  result.styleTransfer as Record<string, { text: string; translation: string }>
                ).map(([style, data]) => (
                  <div key={style} className="space-y-2">
                    <span className="text-[10px] font-bold uppercase text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                      {style}
                    </span>
                    <p className="text-sm font-medium text-gray-800">{data.text}</p>
                    <p className="text-[11px] text-gray-400 italic leading-tight">
                      {data.translation}
                    </p>
                  </div>
                ))}
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* Visual Analytics */}
        <AnimatePresence>
          {result && (
            <motion.section
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-xl border border-gray-200 p-6"
            >
              <div className="flex items-center gap-2 mb-6">
                <TrendingUp className="w-4 h-4 text-blue-600" />
                <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400">
                  Visual Analytics
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-8">
                {historyLength > 1 && (
                  <div className="h-48 w-full border-b border-gray-100 pb-8">
                    <p className="text-[10px] font-bold uppercase text-gray-400 mb-4 text-center">
                      Performance Trend (BLEU vs Length)
                    </p>
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={historyTrendData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                        <XAxis dataKey="length" hide />
                        <YAxis hide domain={[0, 100]} />
                        <Tooltip
                          contentStyle={{ fontSize: "10px", borderRadius: "8px" }}
                          labelFormatter={(value) => `Length: ${value}`}
                        />
                        <Line type="monotone" dataKey="bleu" stroke="#3b82f6" strokeWidth={2} dot={false} />
                        <Line type="monotone" dataKey="rouge" stroke="#ec4899" strokeWidth={2} dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-8">
                  <div className="h-64 w-full">
                    <p className="text-[10px] font-bold uppercase text-gray-400 mb-4 text-center">
                      Quality Radar (Normalized %)
                    </p>
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                        <PolarGrid stroke="#e5e7eb" />
                        <PolarAngleAxis
                          dataKey="subject"
                          tick={{ fontSize: 10, fontWeight: 600, fill: "#9ca3af" }}
                        />
                        <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                        <Radar
                          name="Pipeline Metrics"
                          dataKey="A"
                          stroke="#2563eb"
                          fill="#3b82f6"
                          fillOpacity={0.2}
                        />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="h-64 w-full">
                    <p className="text-[10px] font-bold uppercase text-gray-400 mb-4 text-center">
                      Linguistic Action Matrix (POS vs Action)
                    </p>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={posData} layout="vertical" margin={{ left: 20, right: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f3f4f6" />
                        <XAxis type="number" hide />
                        <YAxis
                          dataKey="name"
                          type="category"
                          tick={{ fontSize: 10, fontWeight: 600, fill: "#6b7280" }}
                          width={80}
                        />
                        <Tooltip
                          cursor={{ fill: "#f9fafb" }}
                          content={({ active, payload, label }) => {
                            if (active && payload && payload.length) {
                              const data = payload[0].payload;
                              return (
                                <div className="bg-white p-3 border border-gray-100 shadow-xl rounded-lg text-[11px]">
                                  <p className="font-bold text-gray-900 mb-2 uppercase tracking-wider border-b pb-1">
                                    {label}
                                  </p>
                                  <div className="space-y-1 mb-2">
                                    <p className="flex justify-between gap-4">
                                      <span className="text-green-600 font-bold">Keep:</span>
                                      <span className="font-mono">{data.keep}</span>
                                    </p>
                                    <p className="flex justify-between gap-4">
                                      <span className="text-blue-600 font-bold">Change:</span>
                                      <span className="font-mono">{data.change}</span>
                                    </p>
                                    <p className="flex justify-between gap-4">
                                      <span className="text-red-600 font-bold">Remove:</span>
                                      <span className="font-mono">{data.remove}</span>
                                    </p>
                                  </div>
                                  <div className="pt-2 border-t border-gray-50">
                                    <p className="text-[9px] text-gray-400 uppercase font-bold mb-1">
                                      Sample Tokens:
                                    </p>
                                    <p className="text-gray-600 font-medium">{data.tokens.join(", ")}</p>
                                  </div>
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                        <Legend
                          verticalAlign="top"
                          align="right"
                          iconType="circle"
                          wrapperStyle={{
                            fontSize: "10px",
                            fontWeight: 700,
                            textTransform: "uppercase",
                            paddingBottom: "10px",
                          }}
                        />
                        <Bar dataKey="keep" stackId="a" fill="#22c55e" radius={[0, 0, 0, 0]} barSize={20} name="Keep" />
                        <Bar dataKey="change" stackId="a" fill="#3b82f6" radius={[0, 0, 0, 0]} barSize={20} name="Change" />
                        <Bar dataKey="remove" stackId="a" fill="#ef4444" radius={[0, 4, 4, 0]} barSize={20} name="Remove" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </div>

      {/* Right Column: Results & Metrics */}
      <div className="lg:col-span-5 space-y-6">
        <AnimatePresence mode="wait">
          {result ? (
            <motion.div
              key="result"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              {/* Main Output */}
              <section className="bg-white rounded-xl border border-blue-200 shadow-lg shadow-blue-500/5 overflow-hidden">
                <div className="p-4 bg-blue-50 border-b border-blue-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-blue-600" />
                    <span className="text-[11px] font-mono uppercase font-bold text-blue-600 tracking-widest">
                      Normalized Output
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {user && (
                      <button
                        onClick={() => {
                          const label =
                            prompt("Enter a label for this library item:", "FE Heroes JP") ||
                            "Saved Result";
                          onSaveToLibrary(label);
                        }}
                        className="flex items-center gap-1 text-[10px] font-bold text-blue-600 bg-white border border-blue-200 px-2 py-1 rounded hover:bg-blue-600 hover:text-white transition-all"
                      >
                        <Save className="w-3 h-3" /> Save to Library
                      </button>
                    )}
                    <span className="text-[10px] font-mono font-bold text-blue-400">
                      Pipeline Success
                    </span>
                  </div>
                </div>
                <div className="p-6">
                  <p className="text-2xl font-bold text-gray-900 leading-tight">
                    {result.normalized}
                  </p>
                  <p className="mt-2 text-sm text-gray-500 italic border-t border-gray-50 pt-2">
                    {result.outputTranslation}
                  </p>
                </div>
              </section>

              {/* Metrics Grid */}
              <section className="grid grid-cols-2 gap-3">
                <MetricCard
                  label="BLEU Score"
                  value={result.metrics.bleu.toFixed(3)}
                  sub="Precision vs Reference"
                />
                <MetricCard
                  label="ROUGE-L"
                  value={result.metrics.rouge.toFixed(3)}
                  sub="Recall Consistency"
                />
                <MetricCard
                  label="Edit Dist"
                  value={result.metrics.editDistance}
                  sub="Levenshtein Steps"
                />
                <MetricCard
                  label="Confidence"
                  value={`${(result.metrics.confidence * 100).toFixed(0)}%`}
                  sub="Model Certainty"
                />
              </section>

              {/* Explainable AI Panel */}
              <section className="bg-white rounded-xl border border-gray-200 p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Info className="w-4 h-4 text-blue-600" />
                  <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400">
                    Explainable AI (XAI)
                  </h3>
                </div>

                <div className="space-y-4">
                  <div className="p-3 bg-gray-50 rounded-lg border border-gray-100">
                    <p className="text-xs text-gray-500 leading-relaxed italic">
                      "{result.explanation.reasoning}"
                    </p>
                  </div>

                  <div className="space-y-2">
                    {result.explanation.posAnalysis.map((item, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between text-[11px] border-b border-gray-50 pb-2 last:border-0"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-gray-800">{item.token}</span>
                          <span className="text-gray-400">({item.pos})</span>
                        </div>
                        <span className="text-blue-600 font-bold uppercase tracking-tighter">
                          {item.action}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </motion.div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center p-12 text-center space-y-4 bg-white rounded-xl border border-gray-200 border-dashed">
              <div className="bg-gray-50 p-4 rounded-full">
                <BarChart3 className="w-8 h-8 text-gray-200" />
              </div>
              <div>
                <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">
                  Awaiting Execution
                </p>
                <p className="text-xs text-gray-300 mt-1">
                  Metrics and XAI analysis will appear here.
                </p>
              </div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
