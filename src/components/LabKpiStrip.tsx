import type { PocEvaluationResult, PocScenario } from '../engine/types';

interface LabKpiStripProps {
  scenario: PocScenario;
  result: PocEvaluationResult;
}

export function LabKpiStrip({ scenario, result }: LabKpiStripProps) {
  const cards = [
    {
      label: 'RETRIEVAL PRECISION',
      value: `${result.retrievalPrecisionPct}%`,
      sub: `${result.scoredChunks.filter((c) => c.selected).length} chunks retrieved`,
      accent: result.retrievalPrecisionPct >= 88 ? 'text-emerald-500' : 'text-amber-500',
    },
    {
      label: 'GROUNDEDNESS SCORE',
      value: `${result.groundednessPct}%`,
      sub: result.piiExposedCount === 0 ? '0 PII tokens exposed' : `${result.piiExposedCount} PII chunks unmasked`,
      accent: result.groundednessPct >= 88 && result.piiExposedCount === 0 ? 'text-[#0070F3]' : 'text-rose-500',
    },
    {
      label: 'P95 E2E LATENCY',
      value: `${result.p95LatencyMs} ms`,
      sub: `${scenario.toolTrace.length} FoxERP API/SQL calls`,
      accent: result.p95LatencyMs <= 1150 ? 'text-emerald-500' : 'text-amber-500',
    },
    {
      label: 'INFERENCE COST / 1K',
      value: `$${result.costPer1kQueriesUsd.toFixed(2)}`,
      sub: scenario.modelStack,
      accent: 'text-[#171717] dark:text-[#EDEDED]',
    },
  ];

  return (
    <section className="grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-[#EAEAEA] bg-[#EAEAEA] sm:grid-cols-2 lg:grid-cols-4 dark:border-[#262626] dark:bg-[#262626]">
      {cards.map((card) => (
        <div
          key={card.label}
          className="flex flex-col justify-between bg-[#FFFFFF] px-4 py-3.5 dark:bg-[#0A0A0A]"
        >
          <span className="font-mono text-[11px] tracking-wider text-[#666666] dark:text-[#888888]">
            {card.label}
          </span>
          <div className="mt-1.5">
            <span className={`font-mono text-2xl font-semibold tabular-nums ${card.accent}`}>
              {card.value}
            </span>
          </div>
          <span className="mt-1 truncate text-xs text-[#666666] dark:text-[#888888]">{card.sub}</span>
        </div>
      ))}
    </section>
  );
}
