import { Cpu } from "lucide-react";
import { PipelineStep } from "@/components/common/PipelineStep";

export function AboutView() {
  return (
    <div className="space-y-12 py-8">
      <div className="max-w-4xl mx-auto text-center space-y-4 mb-12">
        <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.2em] border border-blue-100">
          <Cpu className="w-3 h-3" />
          Technical Specification
        </div>
        <h2 className="text-4xl font-black text-gray-900 uppercase tracking-tighter sm:text-5xl">
          JP-Norm++ <span className="text-blue-600">Pipeline</span>
        </h2>
        <p className="text-gray-500 font-medium max-w-2xl mx-auto text-sm leading-relaxed">
          A high-precision hybrid NLP architecture for Japanese text normalization.
          Combining rule-based heuristics with transformer-based sequence-to-sequence modeling.
        </p>
      </div>

      <div className="space-y-0 flex flex-col items-center">
        <PipelineStep
          title="Input Layer"
          items={["Japanese Text Stream", "URL Extraction", "Batch CSV/JSON Upload"]}
        />
        <PipelineStep
          stage="Stage 1"
          title="Noise Detection"
          items={[
            "Rule-based classifier (casual vs. formal)",
            "Confidence threshold routing",
            "Skip normalization if already formal",
          ]}
        />
        <PipelineStep
          stage="Stage 2"
          title="Input Preprocessing"
          items={[
            "Full-width ↔ half-width conversion",
            "Special character sanitization",
            "Unicode normalization (NFC)",
          ]}
        />
        <PipelineStep
          stage="Stage 3"
          title="Morphological Analysis"
          items={[
            "Tokenization (MeCab/fugashi integration)",
            "POS tagging (IPA dictionary)",
            "Dependency parsing",
            "Feature extraction (verb type, formality markers)",
          ]}
        />
        <PipelineStep
          stage="Stage 4"
          title="Transformer Normalization"
          items={[
            "Gemini 3 Flash seq2seq conversion",
            "Prompt engineering with POS context",
            "Temperature-controlled generation (0.3 for formal)",
            "mT5-inspired fine-tuning architecture",
          ]}
        />
        <PipelineStep
          stage="Stage 5"
          title="Explainable AI (XAI)"
          items={[
            "Token alignment (input vs. output)",
            "POS-based reasoning generation",
            "Action classification (Keep/Change/Remove)",
            "Linguistic justification strings",
          ]}
        />
        <PipelineStep
          stage="Stage 6"
          title="Multi-Metric Evaluation"
          items={[
            "BLEU-4 calculation (character-level)",
            "ROUGE-L (longest common subsequence)",
            "Levenshtein edit distance",
            "Quality radar visualization",
          ]}
          isLast
        />
      </div>

      <div className="max-w-2xl mx-auto mt-16 p-6 bg-gray-50 border border-gray-200 rounded-2xl border-dashed">
        <h4 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-4 text-center">
          System Requirements
        </h4>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <p className="text-[10px] font-bold text-gray-400 uppercase">Core Engine</p>
            <p className="text-xs font-bold text-gray-700">BERT / Hybrid Transformer</p>
          </div>
          <div className="space-y-1 text-right">
            <p className="text-[10px] font-bold text-gray-400 uppercase">Latency Target</p>
            <p className="text-xs font-bold text-gray-700">&lt; 200ms (P95)</p>
          </div>
        </div>
      </div>
    </div>
  );
}
