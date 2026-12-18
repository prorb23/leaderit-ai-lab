import { Bot, Database, Wrench } from 'lucide-react';
import type { PocEvaluationResult, PocScenario } from '../engine/types';

interface RagTracePanelProps {
  scenario: PocScenario;
  result: PocEvaluationResult;
  piiMaskEnabled: boolean;
}

export function RagTracePanel({ scenario, result, piiMaskEnabled }: RagTracePanelProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-lg border border-[#EAEAEA] bg-[#FFFFFF] p-4 dark:border-[#262626] dark:bg-[#0A0A0A]">
        <div className="flex items-center gap-2 border-b border-[#EAEAEA] pb-3 dark:border-[#262626]">
          <Bot className="h-4 w-4 text-[#0070F3]" />
          <h2 className="text-sm font-semibold text-[#171717] dark:text-[#EDEDED]">
            Stakeholder Query &amp; Grounded Copilot Output
          </h2>
        </div>

        <div className="mt-3 rounded-md border border-[#EAEAEA] bg-[#FAFAFA] p-3 dark:border-[#262626] dark:bg-[#050505]">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#666666] dark:text-[#888888]">
            PROMPT ({scenario.title})
          </span>
          <p className="mt-1 text-sm font-medium text-[#171717] dark:text-[#EDEDED]">
            {scenario.userPrompt}
          </p>
        </div>

        <div className="mt-3 rounded-md border border-[#0070F3]/30 bg-[#0070F3]/5 p-3">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#0070F3]">
            SYNTHESIZED RESPONSE
          </span>
          <p className="mt-1 text-sm leading-relaxed text-[#171717] dark:text-[#EDEDED]">
            {result.renderedAnswer}
          </p>
        </div>
      </div>

      <div className="rounded-lg border border-[#EAEAEA] bg-[#FFFFFF] dark:border-[#262626] dark:bg-[#0A0A0A]">
        <div className="flex items-center justify-between border-b border-[#EAEAEA] px-4 py-3 dark:border-[#262626]">
          <div className="flex items-center gap-2">
            <Wrench className="h-4 w-4 text-[#0070F3]" />
            <h2 className="text-sm font-semibold text-[#171717] dark:text-[#EDEDED]">
              FoxERP Agent API / SQL Tool Execution
            </h2>
          </div>
          <span className="font-mono text-xs text-[#666666] dark:text-[#888888]">
            {scenario.toolTrace.length} CALLS
          </span>
        </div>

        <div className="divide-y divide-[#EAEAEA] dark:divide-[#262626]">
          {scenario.toolTrace.map((step) => (
            <div key={step.stepNumber} className="p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-medium text-[#0070F3]">
                  #{step.stepNumber} {step.toolName}
                </span>
                <span className="font-mono text-xs tabular-nums text-[#666666] dark:text-[#888888]">
                  {step.latencyMs} ms
                </span>
              </div>
              <p className="mt-1 font-mono text-[11px] text-[#666666] dark:text-[#888888]">
                {step.endpointOrSql}
              </p>
              <p className="mt-1 text-xs text-[#171717] dark:text-[#EDEDED]">
                → {step.outputSummary}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-lg border border-[#EAEAEA] bg-[#FFFFFF] dark:border-[#262626] dark:bg-[#0A0A0A]">
        <div className="flex items-center justify-between border-b border-[#EAEAEA] px-4 py-3 dark:border-[#262626]">
          <div className="flex items-center gap-2">
            <Database className="h-4 w-4 text-[#0070F3]" />
            <h2 className="text-sm font-semibold text-[#171717] dark:text-[#EDEDED]">
              Vector &amp; BM25 Retrieved Context Chunks
            </h2>
          </div>
          <span className="font-mono text-xs text-[#666666] dark:text-[#888888]">
            RANKED BY RELEVANCE
          </span>
        </div>

        <div className="divide-y divide-[#EAEAEA] dark:divide-[#262626]">
          {result.scoredChunks.map(({ chunk, finalScore, selected }) => (
            <div
              key={chunk.id}
              className={`p-3.5 transition-opacity ${selected ? 'opacity-100' : 'opacity-45'}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-medium text-[#171717] dark:text-[#EDEDED]">
                    {chunk.sourceDoc}
                  </span>
                  {selected ? (
                    <span className="rounded bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[10px] text-emerald-500">
                      TOP-K SELECTED
                    </span>
                  ) : (
                    <span className="rounded bg-[#EAEAEA] px-1.5 py-0.5 font-mono text-[10px] text-[#666666] dark:bg-[#222222] dark:text-[#888888]">
                      DROPPED
                    </span>
                  )}
                </div>
                <span className="font-mono text-xs font-medium tabular-nums text-[#0070F3]">
                  Score {finalScore.toFixed(2)}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#666666] dark:text-[#888888]">
                {piiMaskEnabled ? chunk.redactedSnippet : chunk.snippet}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
