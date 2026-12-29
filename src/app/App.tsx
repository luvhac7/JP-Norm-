/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from "react";
import { AlertCircle, Cpu, LogIn, LogOut, RefreshCw } from "lucide-react";
import { motion } from "motion/react";
import { onAuthStateChanged, type User } from "firebase/auth";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  where,
} from "firebase/firestore";
import {
  auth,
  db,
  handleFirestoreError,
  loginWithGoogle,
  logout,
  OperationType,
  type LibraryItem,
} from "@/config/firebase";
import { generateAdvancedNoise } from "@/lib/advancedNoiseGenerator";
import { cn } from "@/lib/utils";
import { batchProcessNLP, processNLP, type NLPResponse } from "@/services/nlpService";
import { AboutView } from "@/features/about/AboutView";
import { NormalizeView } from "@/features/normalize/NormalizeView";
import { BatchView } from "@/features/batch/BatchView";
import { UrlView } from "@/features/url-extractor/UrlView";
import { HistoryView } from "@/features/history/HistoryView";
import { LibraryView } from "@/features/library/LibraryView";
import type { PosChartPoint, RadarChartPoint, TabId, TrendChartPoint } from "@/types";

const TABS: TabId[] = ["about", "normalize", "batch", "url", "history", "library"];

export default function App() {
  const [inputText, setInputText] = useState("");
  const [result, setResult] = useState<NLPResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<NLPResponse[]>([]);
  const [activeTab, setActiveTab] = useState<TabId>("about");
  const [urlInput, setUrlInput] = useState("");

  const [user, setUser] = useState<User | null>(null);
  const [library, setLibrary] = useState<LibraryItem[]>([]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) {
      setLibrary([]);
      return;
    }

    const q = query(
      collection(db, "library"),
      where("uid", "==", user.uid),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const items = snapshot.docs.map((snapshotDoc) => ({
          id: snapshotDoc.id,
          ...snapshotDoc.data(),
        })) as LibraryItem[];
        setLibrary(items);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, "library");
      }
    );

    return () => unsubscribe();
  }, [user]);

  const posData = useMemo<PosChartPoint[]>(() => {
    if (!result) return [];
    const posMap: Record<string, PosChartPoint> = {};

    result.explanation.posAnalysis.forEach((item) => {
      if (!posMap[item.pos]) {
        posMap[item.pos] = { name: item.pos, keep: 0, change: 0, remove: 0, tokens: [] };
      }

      const action = item.action.toLowerCase();
      if (action.includes("keep")) posMap[item.pos].keep++;
      else if (action.includes("remove") || action.includes("delete")) posMap[item.pos].remove++;
      else posMap[item.pos].change++;

      if (posMap[item.pos].tokens.length < 5) {
        posMap[item.pos].tokens.push(item.token);
      }
    });

    return Object.values(posMap).sort(
      (a, b) => b.keep + b.change + b.remove - (a.keep + a.change + a.remove)
    );
  }, [result]);

  const radarData = useMemo<RadarChartPoint[]>(() => {
    if (!result) return [];
    return [
      { subject: "BLEU", A: result.metrics.bleu * 100, fullMark: 100 },
      { subject: "ROUGE", A: result.metrics.rouge * 100, fullMark: 100 },
      { subject: "Confidence", A: result.metrics.confidence * 100, fullMark: 100 },
      { subject: "Stability", A: Math.max(0, 100 - result.metrics.editDistance * 5), fullMark: 100 },
      { subject: "Formalism", A: 90, fullMark: 100 },
    ];
  }, [result]);

  const historyTrendData = useMemo<TrendChartPoint[]>(() => {
    const sessionData: TrendChartPoint[] = history.map((item) => ({
      length: item.normalized.length,
      bleu: item.metrics.bleu * 100,
      rouge: item.metrics.rouge * 100,
      source: "session",
    }));

    const libraryData: TrendChartPoint[] = library
      .filter((item) => item.metrics && item.normalizedText)
      .map((item) => ({
        length: item.normalizedText!.length,
        bleu: item.metrics!.bleu * 100,
        rouge: item.metrics!.rouge * 100,
        source: "library",
      }));

    return [...sessionData, ...libraryData].sort((a, b) => a.length - b.length);
  }, [history, library]);

  const handleProcess = async () => {
    if (!inputText.trim()) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await processNLP(inputText);
      setResult(data);
      setHistory((prev) => [data, ...prev].slice(0, 20));
    } catch (err: any) {
      setError(err.message || "NLP Pipeline Failure. Check API configuration.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleBatchProcess = async () => {
    const lines = inputText.split("\n").filter((l) => l.trim());
    if (lines.length === 0) return;
    setIsLoading(true);
    setError(null);
    try {
      const results = await batchProcessNLP(lines);
      setHistory((prev) => [...results, ...prev].slice(0, 20));
      setActiveTab("history");
    } catch (err: any) {
      setError(err.message || "Batch Processing Failure.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleNoise = () => {
    const noisy = generateAdvancedNoise(inputText || "今日は本当に天気がいいですね。");
    setInputText(noisy);
  };

  const handleUrlProcess = async () => {
    if (!urlInput.trim()) return;
    setIsLoading(true);
    setError(null);
    try {
      const extractResponse = await fetch("/api/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: urlInput }),
      });

      if (!extractResponse.ok) {
        const errData = await extractResponse.json();
        throw new Error(errData.error || "Failed to extract text from URL");
      }

      const { extracted_text } = await extractResponse.json();
      if (!extracted_text || extracted_text.length < 2) {
        throw new Error("Could not extract meaningful text from URL");
      }

      const data = await processNLP(extracted_text);
      setResult(data);
      setHistory((prev) => [data, ...prev].slice(0, 20));
      setActiveTab("normalize");
    } catch (err: any) {
      setError(err.message || "URL Processing Failure.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveToLibrary = async (label = "Saved Result") => {
    if (!user || !result) {
      setError("You must be logged in to save to library.");
      return;
    }

    setIsLoading(true);
    try {
      await addDoc(collection(db, "library"), {
        uid: user.uid,
        label,
        originalText: inputText,
        normalizedText: result.normalized,
        inputTranslation: result.inputTranslation,
        outputTranslation: result.outputTranslation,
        url: urlInput || "",
        createdAt: serverTimestamp(),
        metrics: result.metrics,
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, "library");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteFromLibrary = async (id: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, "library", id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `library/${id}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#1A1A1A] font-sans selection:bg-blue-100">
      {/* Top Navigation Rail */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-[1400px] mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="bg-blue-600 p-2 rounded-md shadow-lg shadow-blue-500/20">
              <Cpu className="text-white w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight">JP-Norm++</h1>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest">
                  System Online v2.0.4
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-lg">
            {TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={cn(
                  "px-4 py-1.5 text-xs font-bold uppercase tracking-wider rounded-md transition-all",
                  activeTab === tab
                    ? "bg-white text-blue-600 shadow-sm"
                    : "text-gray-500 hover:text-gray-800"
                )}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4">
            {user ? (
              <div className="flex items-center gap-3">
                <div className="text-right hidden sm:block">
                  <p className="text-[10px] font-bold text-gray-900 leading-tight">
                    {user.displayName}
                  </p>
                  <p className="text-[9px] text-gray-400">{user.email}</p>
                </div>
                <img
                  src={user.photoURL || ""}
                  alt="User"
                  className="w-8 h-8 rounded-full border border-gray-200"
                  referrerPolicy="no-referrer"
                />
                <button
                  onClick={logout}
                  className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={loginWithGoogle}
                className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg font-bold text-xs shadow-lg shadow-blue-600/20 hover:bg-blue-700 transition-all"
              >
                <LogIn className="w-4 h-4" /> Sign In
              </button>
            )}
          </div>
        </div>
      </nav>

      <main className="max-w-[1400px] mx-auto px-6 py-8 pb-24">
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3 text-red-600 text-sm font-medium shadow-sm"
          >
            <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <p className="font-bold uppercase text-[10px] tracking-widest mb-1">System Error</p>
              <p className="leading-relaxed">{error}</p>
            </div>
            <button
              onClick={() => setError(null)}
              className="p-1 hover:bg-red-100 rounded-md transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </motion.div>
        )}

        {activeTab === "about" && <AboutView />}
        {activeTab === "normalize" && (
          <NormalizeView
            inputText={inputText}
            setInputText={setInputText}
            setUrlInput={setUrlInput}
            result={result}
            isLoading={isLoading}
            user={user}
            historyLength={history.length}
            historyTrendData={historyTrendData}
            radarData={radarData}
            posData={posData}
            onNoise={handleNoise}
            onProcess={handleProcess}
            onSaveToLibrary={handleSaveToLibrary}
          />
        )}
        {activeTab === "batch" && (
          <BatchView
            inputText={inputText}
            setInputText={setInputText}
            isLoading={isLoading}
            onBatchProcess={handleBatchProcess}
          />
        )}
        {activeTab === "url" && (
          <UrlView
            urlInput={urlInput}
            setUrlInput={setUrlInput}
            isLoading={isLoading}
            onUrlProcess={handleUrlProcess}
          />
        )}
        {activeTab === "history" && (
          <HistoryView
            history={history}
            historyTrendData={historyTrendData}
            onClearHistory={() => setHistory([])}
            onSelectResult={(item) => {
              setResult(item);
              setActiveTab("normalize");
            }}
          />
        )}
        {activeTab === "library" && (
          <LibraryView
            user={user}
            library={library}
            onLogin={loginWithGoogle}
            onDelete={handleDeleteFromLibrary}
            onLoadItem={(item) => {
              setInputText(item.originalText);
              setUrlInput(item.url || "");
              setActiveTab("normalize");
            }}
          />
        )}
      </main>

      {/* Footer Status Bar */}
      <footer className="bg-white border-t border-gray-200 py-3 px-6 fixed bottom-0 w-full z-50">
        <div className="max-w-[1400px] mx-auto flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono text-gray-400 uppercase">Latency:</span>
              <span className="text-[10px] font-mono font-bold text-blue-600">124ms</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono text-gray-400 uppercase">Model:</span>
              <span className="text-[10px] font-mono font-bold text-blue-600">BERT</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono text-gray-400 uppercase">Status:</span>
            <span className="text-[10px] font-mono font-bold text-green-500">Ready</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
