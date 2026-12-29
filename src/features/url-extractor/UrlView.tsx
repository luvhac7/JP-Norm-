import { ArrowRight, Info, Languages, MessageSquareText, RefreshCw, Sparkles, Zap } from "lucide-react";
import { EXAMPLES } from "@/constants/examples";

interface UrlViewProps {
  urlInput: string;
  setUrlInput: (value: string) => void;
  isLoading: boolean;
  onUrlProcess: () => void;
}

export function UrlView({
  urlInput,
  setUrlInput,
  isLoading,
  onUrlProcess,
}: UrlViewProps) {
  return (
    <div className="space-y-6">
      <section className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
          <div className="flex items-center gap-2">
            <Languages className="w-4 h-4 text-gray-400" />
            <span className="text-[11px] font-mono uppercase font-bold text-gray-400 tracking-widest">
              Social Media Extractor
            </span>
          </div>
        </div>
        <div className="p-8 space-y-8">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase text-gray-400 tracking-wider">
                Post URL (Twitter/X or Reddit)
              </label>
              <span className="text-[10px] font-mono text-blue-500 bg-blue-50 px-2 py-0.5 rounded">
                Auto-Detect Platform
              </span>
            </div>
            <div className="flex gap-3">
              <div className="relative flex-1 group">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Info className="h-4 w-4 text-gray-300 group-focus-within:text-blue-500 transition-colors" />
                </div>
                <input
                  type="text"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://twitter.com/user/status/..."
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-10 pr-4 py-3.5 text-sm focus:ring-2 focus:ring-blue-500 focus:bg-white border-transparent outline-none transition-all shadow-inner"
                />
              </div>
              <button
                onClick={onUrlProcess}
                disabled={isLoading || !urlInput.trim()}
                className="bg-blue-600 text-white px-8 py-3.5 rounded-xl font-bold text-sm shadow-lg shadow-blue-600/20 hover:bg-blue-700 active:scale-95 disabled:opacity-50 transition-all flex items-center gap-2"
              >
                {isLoading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                Fetch & Normalize
              </button>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[9px] font-mono font-bold text-gray-400 uppercase tracking-widest">
                Try Example:
              </span>
              <div className="flex gap-2">
                {EXAMPLES.social.map((ex) => (
                  <button
                    key={ex.label}
                    onClick={() => setUrlInput(ex.url)}
                    className="text-[10px] font-bold uppercase tracking-tighter bg-gray-100 text-gray-500 px-2 py-1 rounded hover:bg-blue-50 hover:text-blue-600 transition-all border border-transparent hover:border-blue-100"
                  >
                    {ex.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 flex items-center gap-4">
              <div className="bg-white p-2 rounded-lg shadow-sm">
                <Zap className="w-5 h-5 text-blue-500" />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase text-gray-400">Twitter/X</p>
                <p className="text-xs text-gray-600">Extract tweets & threads</p>
              </div>
            </div>
            <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 flex items-center gap-4">
              <div className="bg-white p-2 rounded-lg shadow-sm">
                <MessageSquareText className="w-5 h-5 text-orange-500" />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase text-gray-400">Reddit</p>
                <p className="text-xs text-gray-600">Titles & self-text posts</p>
              </div>
            </div>
            <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 flex items-center gap-4">
              <div className="bg-white p-2 rounded-lg shadow-sm">
                <ArrowRight className="w-5 h-5 text-green-500" />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase text-gray-400">Generic</p>
                <p className="text-xs text-gray-600">Web articles & blogs</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
