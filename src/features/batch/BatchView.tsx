import { Layers, RefreshCw, Zap } from "lucide-react";

interface BatchViewProps {
  inputText: string;
  setInputText: (value: string) => void;
  isLoading: boolean;
  onBatchProcess: () => void;
}

export function BatchView({
  inputText,
  setInputText,
  isLoading,
  onBatchProcess,
}: BatchViewProps) {
  return (
    <div className="space-y-6">
      <section className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-gray-400" />
            <span className="text-[11px] font-mono uppercase font-bold text-gray-400 tracking-widest">
              Batch Processor
            </span>
          </div>
        </div>
        <div className="p-6">
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Enter multiple sentences (one per line)..."
            className="w-full h-64 p-4 text-lg font-medium bg-transparent border-none focus:ring-0 resize-none placeholder:text-gray-300"
          />
          <div className="mt-4 flex justify-end">
            <button
              onClick={onBatchProcess}
              disabled={isLoading || !inputText.trim()}
              className="flex items-center gap-2 bg-blue-600 text-white px-8 py-3 rounded-lg font-bold text-sm shadow-lg shadow-blue-600/20 hover:bg-blue-700 active:scale-95 disabled:opacity-50 transition-all"
            >
              {isLoading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Zap className="w-4 h-4" />
              )}
              {isLoading ? "Processing Batch..." : "Run Batch Pipeline"}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
