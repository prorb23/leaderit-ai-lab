import { Check, Code2, Copy, EyeOff, Lock, Sliders } from 'lucide-react';
import { useState } from 'react';
import type { PipelineConfig, RetrievalStrategy } from '../engine/types';

interface PipelineConfigPanelProps {
  config: PipelineConfig;
  pythonSnippet: string;
  onChangeStrategy: (s: RetrievalStrategy) => void;
  onChangeChunkSize: (size: 256 | 512 | 1024) => void;
  onChangeTopK: (k: number) => void;
  onChangeTemp: (t: number) => void;
  onToggleRerank: () => void;
  onToggleStrictGrounding: () => void;
  onTogglePiiMask: () => void;
}

const STRATEGIES: { id: RetrievalStrategy; label: string; desc: string }[] = [
  { id: 'sql_rag_graph', label: 'SQL + RAG Knowledge Graph', desc: 'Joins FoxERP ledger tables + PDFs' },
  { id: 'hybrid_bm25_dense', label: 'Hybrid BM25 + Dense Vector', desc: 'Best for exact PO / clause IDs' },
  { id: 'dense_vector', label: 'Dense Vector Only (pgvector)', desc: 'Lowest latency semantic lookup' },
];

export function PipelineConfigPanel({
  config,
  pythonSnippet,
  onChangeStrategy,
  onChangeChunkSize,
  onChangeTopK,
  onChangeTemp,
  onToggleRerank,
  onToggleStrictGrounding,
  onTogglePiiMask,
}: PipelineConfigPanelProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(pythonSnippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-lg border border-[#EAEAEA] bg-[#FFFFFF] p-4 dark:border-[#262626] dark:bg-[#0A0A0A]">
        <div className="flex items-center gap-2 border-b border-[#EAEAEA] pb-3 dark:border-[#262626]">
          <Sliders className="h-4 w-4 text-[#0070F3]" />
          <h2 className="text-sm font-semibold text-[#171717] dark:text-[#EDEDED]">
            RAG &amp; Agent POC Experiment Tuner
          </h2>
        </div>

        <div className="mt-4 space-y-4">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#666666] dark:text-[#888888]">
              Retrieval Architecture
            </span>
            <div className="mt-2 grid grid-cols-1 gap-2">
              {STRATEGIES.map((st) => {
                const active = config.strategy === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => onChangeStrategy(st.id)}
                    className={`flex flex-col items-start rounded-md border px-3 py-2 text-left transition-colors ${
                      active
                        ? 'border-[#0070F3] bg-[#0070F3]/10'
                        : 'border-[#EAEAEA] hover:border-[#171717]/30 dark:border-[#262626] dark:hover:border-[#EDEDED]/30'
                    }`}
                  >
                    <span className="text-xs font-medium text-[#171717] dark:text-[#EDEDED]">
                      {st.label}
                    </span>
                    <span className="font-mono text-[11px] text-[#666666] dark:text-[#888888]">
                      {st.desc}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#666666] dark:text-[#888888]">
              Chunk Size (Tokens)
            </span>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {([256, 512, 1024] as const).map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => onChangeChunkSize(size)}
                  className={`rounded-md border py-1.5 font-mono text-xs transition-colors ${
                    config.chunkSizeTokens === size
                      ? 'border-[#0070F3] bg-[#0070F3] text-[#FFFFFF]'
                      : 'border-[#EAEAEA] text-[#666666] dark:border-[#262626] dark:text-[#888888]'
                  }`}
                >
                  {size} tok
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#666666] dark:text-[#888888]">
                Top-K Retrieved Chunks
              </span>
              <span className="font-mono text-xs font-medium tabular-nums text-[#171717] dark:text-[#EDEDED]">
                k = {config.topK}
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={4}
              step={1}
              value={config.topK}
              onChange={(e) => onChangeTopK(Number(e.target.value))}
              className="mt-2 h-1.5 w-full cursor-pointer accent-[#0070F3]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#666666] dark:text-[#888888]">
                LLM Temperature
              </span>
              <span className="font-mono text-xs font-medium tabular-nums text-[#171717] dark:text-[#EDEDED]">
                {config.temperature.toFixed(2)}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={0.7}
              step={0.05}
              value={config.temperature}
              onChange={(e) => onChangeTemp(Number(e.target.value))}
              className="mt-2 h-1.5 w-full cursor-pointer accent-[#0070F3]"
            />
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={onToggleRerank}
              className={`rounded-md border px-2.5 py-1 font-mono text-xs transition-colors ${
                config.rerankEnabled
                  ? 'border-[#0070F3]/40 bg-[#0070F3]/10 text-[#0070F3]'
                  : 'border-[#EAEAEA] text-[#666666] dark:border-[#262626] dark:text-[#888888]'
              }`}
            >
              Cross-Encoder Rerank: {config.rerankEnabled ? 'ON' : 'OFF'}
            </button>

            <button
              type="button"
              onClick={onToggleStrictGrounding}
              className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 font-mono text-xs transition-colors ${
                config.strictGrounding
                  ? 'border-[#0070F3]/40 bg-[#0070F3]/10 text-[#0070F3]'
                  : 'border-[#EAEAEA] text-[#666666] dark:border-[#262626] dark:text-[#888888]'
              }`}
            >
              <Lock className="h-3 w-3" />
              Strict Grounding: {config.strictGrounding ? 'ON' : 'OFF'}
            </button>

            <button
              type="button"
              onClick={onTogglePiiMask}
              className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 font-mono text-xs transition-colors ${
                config.piiMaskEnabled
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-500'
                  : 'border-rose-500/40 bg-rose-500/10 text-rose-500'
              }`}
            >
              <EyeOff className="h-3 w-3" />
              PII Mask: {config.piiMaskEnabled ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-[#EAEAEA] bg-[#FFFFFF] p-4 dark:border-[#262626] dark:bg-[#0A0A0A]">
        <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-2.5 dark:border-[#262626]">
          <div className="flex items-center gap-2">
            <Code2 className="h-4 w-4 text-[#0070F3]" />
            <span className="font-mono text-xs font-semibold text-[#171717] dark:text-[#EDEDED]">
              FastAPI + LangChain POC Scaffold
            </span>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 rounded border border-[#EAEAEA] bg-[#FAFAFA] px-2 py-0.5 font-mono text-[11px] text-[#171717] dark:border-[#262626] dark:bg-[#111111] dark:text-[#EDEDED]"
          >
            {copied ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
            {copied ? 'Copied' : 'Copy Python'}
          </button>
        </div>
        <pre className="mt-3 max-h-[240px] overflow-auto font-mono text-[11px] leading-relaxed text-[#666666] dark:text-[#888888]">
          {pythonSnippet}
        </pre>
      </div>
    </div>
  );
}
