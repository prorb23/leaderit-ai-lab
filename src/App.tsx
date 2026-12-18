import { useEffect, useMemo, useState } from 'react';
import { LabHeader } from './components/LabHeader';
import { LabKpiStrip } from './components/LabKpiStrip';
import { PipelineConfigPanel } from './components/PipelineConfigPanel';
import { RagTracePanel } from './components/RagTracePanel';
import { POC_SCENARIOS } from './data/pocScenarios';
import { evaluatePocPipeline } from './engine/aiLabEngine';
import type { PipelineConfig, RetrievalStrategy } from './engine/types';

export function App() {
  const [isDark, setIsDark] = useState(true);
  const [selectedId, setSelectedId] = useState(POC_SCENARIOS[0].id);

  const [configByScenario, setConfigByScenario] = useState<Record<string, PipelineConfig>>(() => {
    const init: Record<string, PipelineConfig> = {};
    for (const s of POC_SCENARIOS) {
      init[s.id] = {
        strategy: s.defaultStrategy,
        chunkSizeTokens: 512,
        topK: 3,
        rerankEnabled: true,
        strictGrounding: true,
        piiMaskEnabled: true,
        temperature: 0.1,
      };
    }
    return init;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) root.classList.add('dark');
    else root.classList.remove('dark');
  }, [isDark]);

  const selectedScenario = useMemo(
    () => POC_SCENARIOS.find((s) => s.id === selectedId) ?? POC_SCENARIOS[0],
    [selectedId]
  );

  const currentConfig = configByScenario[selectedScenario.id];
  const result = useMemo(
    () => evaluatePocPipeline(selectedScenario, currentConfig),
    [selectedScenario, currentConfig]
  );

  const updateConfig = (updater: (prev: PipelineConfig) => PipelineConfig) => {
    setConfigByScenario((prev) => ({
      ...prev,
      [selectedScenario.id]: updater(prev[selectedScenario.id]),
    }));
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#171717] transition-colors dark:bg-[#000000] dark:text-[#EDEDED]">
      <LabHeader
        scenarios={POC_SCENARIOS}
        selectedId={selectedScenario.id}
        onSelectScenario={setSelectedId}
        readinessGate={result.readinessGate}
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
      />

      <main className="mx-auto flex max-w-[1440px] flex-col gap-5 px-4 py-6 sm:px-6">
        <LabKpiStrip scenario={selectedScenario} result={result} />

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <PipelineConfigPanel
              config={currentConfig}
              pythonSnippet={result.pythonPocSnippet}
              onChangeStrategy={(strategy: RetrievalStrategy) =>
                updateConfig((p) => ({ ...p, strategy }))
              }
              onChangeChunkSize={(chunkSizeTokens) =>
                updateConfig((p) => ({ ...p, chunkSizeTokens }))
              }
              onChangeTopK={(topK) => updateConfig((p) => ({ ...p, topK }))}
              onChangeTemp={(temperature) => updateConfig((p) => ({ ...p, temperature }))}
              onToggleRerank={() =>
                updateConfig((p) => ({ ...p, rerankEnabled: !p.rerankEnabled }))
              }
              onToggleStrictGrounding={() =>
                updateConfig((p) => ({ ...p, strictGrounding: !p.strictGrounding }))
              }
              onTogglePiiMask={() =>
                updateConfig((p) => ({ ...p, piiMaskEnabled: !p.piiMaskEnabled }))
              }
            />
          </div>

          <div className="lg:col-span-7">
            <RagTracePanel
              scenario={selectedScenario}
              result={result}
              piiMaskEnabled={currentConfig.piiMaskEnabled}
            />
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
