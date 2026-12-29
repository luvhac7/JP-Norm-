import { ChevronRight, Library as LibraryIcon, LogIn, Trash2 } from "lucide-react";
import { motion } from "motion/react";
import type { User } from "firebase/auth";
import type { LibraryItem } from "@/config/firebase";

interface LibraryViewProps {
  user: User | null;
  library: LibraryItem[];
  onLogin: () => void;
  onDelete: (id: string) => void;
  onLoadItem: (item: LibraryItem) => void;
}

export function LibraryView({
  user,
  library,
  onLogin,
  onDelete,
  onLoadItem,
}: LibraryViewProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold flex items-center gap-2">
          <LibraryIcon className="w-5 h-5 text-blue-600" />
          Personal Library
        </h2>
        {!user && (
          <button
            onClick={onLogin}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg font-bold text-xs"
          >
            <LogIn className="w-4 h-4" /> Sign in to access Library
          </button>
        )}
      </div>

      {!user ? (
        <div className="text-center py-20 bg-white rounded-xl border border-dashed border-gray-200">
          <p className="text-gray-400 font-medium">Please sign in to view your saved items.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {library.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-xl border border-dashed border-gray-200">
              <p className="text-gray-400 font-medium">
                Your library is empty. Save results from the Normalize tab!
              </p>
            </div>
          ) : (
            library.map((item) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:border-blue-200 transition-all group"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold uppercase text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                        {item.label}
                      </span>
                      {item.url && (
                        <span className="text-[9px] text-gray-400 truncate max-w-[200px]">
                          {item.url}
                        </span>
                      )}
                    </div>
                    <p className="text-lg font-bold text-gray-900">{item.normalizedText}</p>
                    <p className="text-xs text-gray-500 italic">{item.outputTranslation}</p>
                  </div>
                  <button
                    onClick={() => onDelete(item.id!)}
                    className="p-2 text-gray-300 hover:text-red-500 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="pt-4 border-t border-gray-50 flex items-center justify-between">
                  <p className="text-[10px] text-gray-400">
                    Original: {item.originalText.substring(0, 100)}...
                  </p>
                  <button
                    onClick={() => onLoadItem(item)}
                    className="text-xs font-bold text-blue-600 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all"
                  >
                    Load into Editor <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
              </motion.div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
