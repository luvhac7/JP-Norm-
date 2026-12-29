import { BarChart3, CheckCircle2, ChevronRight, History } from "lucide-react";
import { motion } from "motion/react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import type { NLPResponse } from "@/services/nlpService";
import type { TrendChartPoint } from "@/types";

interface HistoryViewProps {
  history: NLPResponse[];
  historyTrendData: TrendChartPoint[];
  onClearHistory: () => void;
  onSelectResult: (item: NLPResponse) => void;
}

export function HistoryView({
  history,
  historyTrendData,
  onClearHistory,
  onSelectResult,
}: HistoryViewProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold flex items-center gap-2">
          <History className="w-5 h-5 text-blue-600" />
          Pipeline History & Analytics
        </h2>
        <div className="flex gap-2">
          <button
            onClick={onClearHistory}
            className="text-xs font-bold text-red-500 hover:bg-red-50 px-3 py-1.5 rounded-md transition-all"
          >
            Clear History
          </button>
        </div>
      </div>

      <section className="bg-white p-10 rounded-xl border-2 border-black shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]">
        <div className="flex items-center justify-between mb-10 border-b-2 border-black pb-6">
          <div>
            <h3 className="text-xl font-black text-black uppercase tracking-tighter">
              Performance vs. Complexity Matrix
            </h3>
            <p className="text-xs font-bold text-gray-500 mt-1">
              Correlation: BLEU Score (%) / Sentence Length (Chars)
            </p>
          </div>
          <div className="flex gap-6">
            <div className="flex items-center gap-2">
              <div className="w-4 h-1 bg-blue-600" />
              <span className="text-[10px] font-black text-black uppercase">BLEU Score</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-1 bg-pink-500" />
              <span className="text-[10px] font-black text-black uppercase">ROUGE-L Score</span>
            </div>
          </div>
        </div>

        <div className="h-96 w-full">
          {historyTrendData.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center border-4 border-double border-gray-200 rounded-lg bg-gray-50">
              <BarChart3 className="w-12 h-12 text-gray-200 mb-4" />
              <p className="text-xs font-black text-gray-400 uppercase tracking-[0.2em]">
                Awaiting Data Points
              </p>
              <p className="text-[10px] text-gray-300 mt-2">
                Normalize text or load from library to populate matrix
              </p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={historyTrendData} margin={{ top: 20, right: 40, bottom: 40, left: 20 }}>
                <CartesianGrid strokeDasharray="4 4" stroke="#000" strokeOpacity={0.2} />
                <XAxis
                  dataKey="length"
                  stroke="#000"
                  strokeWidth={3}
                  label={{
                    value: "Sentence Length (Characters)",
                    position: "bottom",
                    offset: 20,
                    fontSize: 14,
                    fontWeight: 900,
                    fill: "#000",
                    fontFamily: "monospace",
                  }}
                  tick={{ fontSize: 12, fontWeight: 800, fill: "#000", fontFamily: "monospace" }}
                  padding={{ left: 20, right: 20 }}
                />
                <YAxis
                  stroke="#000"
                  strokeWidth={3}
                  label={{
                    value: "Performance Score (%)",
                    angle: -90,
                    position: "left",
                    offset: 0,
                    fontSize: 14,
                    fontWeight: 900,
                    fill: "#000",
                    fontFamily: "monospace",
                  }}
                  tick={{ fontSize: 12, fontWeight: 800, fill: "#000", fontFamily: "monospace" }}
                  domain={[0, 100]}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#fff",
                    border: "4px solid #000",
                    borderRadius: "0px",
                    boxShadow: "8px 8px 0px #000",
                  }}
                  itemStyle={{ fontSize: "12px", fontWeight: 900, textTransform: "uppercase" }}
                  labelStyle={{
                    fontWeight: 900,
                    borderBottom: "2px solid #000",
                    marginBottom: "8px",
                    paddingBottom: "4px",
                  }}
                  formatter={(value: number) => [`${value.toFixed(1)}%`]}
                  labelFormatter={(label) => `Length: ${label} chars`}
                />
                <Line
                  type="monotone"
                  dataKey="bleu"
                  stroke="#2563eb"
                  strokeWidth={5}
                  dot={{ r: 4, fill: "#2563eb", stroke: "#000", strokeWidth: 2 }}
                  activeDot={{ r: 8, strokeWidth: 0 }}
                  name="BLEU Score"
                  animationDuration={1000}
                />
                <Line
                  type="monotone"
                  dataKey="rouge"
                  stroke="#db2777"
                  strokeWidth={5}
                  dot={{ r: 4, fill: "#db2777", stroke: "#000", strokeWidth: 2 }}
                  activeDot={{ r: 8, strokeWidth: 0 }}
                  name="ROUGE-L Score"
                  animationDuration={1000}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </section>

      <div className="grid gap-4">
        {history.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-xl border border-dashed border-gray-200">
            <p className="text-gray-400 font-medium">No processing history found.</p>
          </div>
        ) : (
          history.map((item, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:border-blue-200 transition-all group"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase text-gray-400">Normalized</span>
                    <CheckCircle2 className="w-3 h-3 text-green-500" />
                  </div>
                  <p className="text-lg font-bold text-gray-900">{item.normalized}</p>
                  <p className="text-xs text-gray-500 italic">{item.outputTranslation}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-mono font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                    BLEU: {item.metrics.bleu.toFixed(3)}
                  </p>
                </div>
              </div>
              <div className="pt-4 border-t border-gray-50 flex items-center justify-between">
                <div className="flex gap-4">
                  <div className="text-[10px]">
                    <span className="text-gray-400 uppercase block mb-0.5">Edit Dist</span>
                    <span className="font-mono font-bold">{item.metrics.editDistance}</span>
                  </div>
                  <div className="text-[10px]">
                    <span className="text-gray-400 uppercase block mb-0.5">Confidence</span>
                    <span className="font-mono font-bold">
                      {(item.metrics.confidence * 100).toFixed(0)}%
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => onSelectResult(item)}
                  className="text-xs font-bold text-blue-600 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all"
                >
                  View Details <ChevronRight className="w-3 h-3" />
                </button>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
