import { Cpu, Moon, ShieldCheck, Sun } from 'lucide-react';
import type { PocEvaluationResult, PocScenario } from '../engine/types';

interface LabHeaderProps {
  scenarios: PocScenario[];
  selectedId: string;
  onSelectScenario: (id: string) => void;
  readinessGate: PocEvaluationResult['readinessGate'];
  isDark: boolean;
  onToggleTheme: () => void;
}

export function LabHeader({
  scenarios,
  selectedId,
  onSelectScenario,
  readinessGate,
  isDark,
  onToggleTheme,
}: LabHeaderProps) {
  const badgeStyles =
    readinessGate === 'READY_FOR_STAKEHOLDER_DEMO'
      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-500'
      : readinessGate === 'TUNING_RECOMMENDED'
      ? 'border-amber-500/30 bg-amber-500/10 text-amber-500'
      : 'border-rose-500/30 bg-rose-500/10 text-rose-500';

  const badgeLabel =
    readinessGate === 'READY_FOR_STAKEHOLDER_DEMO'
      ? 'DEMO READY'
      : readinessGate === 'TUNING_RECOMMENDED'
      ? 'TUNING RECOMMENDED'
      : 'BLOCKED: PII / GROUNDING';

  return (
    <header className="sticky top-0 z-30 border-b border-[#EAEAEA] bg-[#FFFFFF]/90 backdrop-blur-md dark:border-[#262626] dark:bg-[#000000]/90">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-md border border-[#EAEAEA] bg-[#FAFAFA] dark:border-[#262626] dark:bg-[#0A0A0A]">
            <Cpu className="h-4 w-4 text-[#0070F3]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold tracking-tight text-[#171717] dark:text-[#EDEDED]">
                LeaderAI Lab
              </span>
              <span className="rounded border border-[#EAEAEA] bg-[#FAFAFA] px-1.5 py-0.5 font-mono text-[10px] text-[#666666] dark:border-[#262626] dark:bg-[#111111] dark:text-[#888888]">
                FOXERP RAG &amp; AGENTS
              </span>
            </div>
            <p className="text-xs text-[#666666] dark:text-[#888888]">
              Enterprise GenAI POC Workbench • Data &amp; AI Lab (Technopark)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center rounded-md border border-[#EAEAEA] bg-[#FAFAFA] p-0.5 dark:border-[#262626] dark:bg-[#0A0A0A]">
            {scenarios.map((s) => {
              const active = s.id === selectedId;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => onSelectScenario(s.id)}
                  className={`rounded px-2.5 py-1 font-mono text-xs transition-colors ${
                    active
                      ? 'bg-[#171717] text-[#FFFFFF] dark:bg-[#EDEDED] dark:text-[#000000]'
                      : 'text-[#666666] hover:text-[#171717] dark:text-[#888888] dark:hover:text-[#EDEDED]'
                  }`}
                >
                  {s.erpModule}
                </button>
              );
            })}
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px] font-medium ${badgeStyles}`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            {badgeLabel}
          </span>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle dark or light theme"
            className="flex h-8 w-8 items-center justify-center rounded-md border border-[#EAEAEA] bg-[#FFFFFF] text-[#666666] transition-colors hover:border-[#171717] hover:text-[#171717] dark:border-[#262626] dark:bg-[#0A0A0A] dark:text-[#888888] dark:hover:border-[#EDEDED] dark:hover:text-[#EDEDED]"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
