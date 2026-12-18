import type { PipelineConfig, PocEvaluationResult, PocScenario, ScoredChunk } from './types';

const STRATEGY_PARAMS: Record<
  PipelineConfig['strategy'],
  { latencyBaseMs: number; precisionBoost: number; costFactor: number; label: string }
> = {
  hybrid_bm25_dense: {
    latencyBaseMs: 310,
    precisionBoost: 0.08,
    costFactor: 1.15,
    label: 'Hybrid BM25 + Dense Vector',
  },
  dense_vector: {
    latencyBaseMs: 220,
    precisionBoost: 0.0,
    costFactor: 1.0,
    label: 'Dense Vector (pgvector)',
  },
  sql_rag_graph: {
    latencyBaseMs: 440,
    precisionBoost: 0.12,
    costFactor: 1.35,
    label: 'SQL + RAG Knowledge Graph',
  },
};

/**
 * Evaluates a Leader IT / FoxERP GenAI POC configuration across retrieval precision,
 * cross-encoder reranking, DPDP/PII masking, latency, and FastAPI/LangChain readiness.
 */
export function evaluatePocPipeline(
  scenario: PocScenario,
  config: PipelineConfig
): PocEvaluationResult {
  const meta = STRATEGY_PARAMS[config.strategy];

  const ranked = scenario.chunks
    .map((chunk) => {
      let rawScore = chunk.denseScore;
      if (config.strategy === 'hybrid_bm25_dense') {
        rawScore = chunk.denseScore * 0.65 + chunk.bm25Score * 0.35;
      } else if (config.strategy === 'sql_rag_graph') {
        rawScore =
          chunk.denseScore * 0.5 + chunk.bm25Score * 0.3 + (chunk.sqlJoinable ? 0.2 : 0.05);
      }

      const rerankBonus = config.rerankEnabled ? 0.06 : 0;
      const chunkPenalty = config.chunkSizeTokens === 1024 ? -0.04 : 0;
      const finalScore = Math.min(
        0.99,
        Math.max(0.1, Math.round((rawScore + rerankBonus + chunkPenalty) * 100) / 100)
      );

      return { chunk, finalScore };
    })
    .sort((a, b) => b.finalScore - a.finalScore);

  const scoredChunks: ScoredChunk[] = ranked.map((item, idx) => ({
    ...item,
    selected: idx < config.topK,
  }));

  const selectedChunks = scoredChunks.filter((c) => c.selected);
  const avgSelectedScore =
    selectedChunks.length > 0
      ? selectedChunks.reduce((acc, c) => acc + c.finalScore, 0) / selectedChunks.length
      : 0;

  const retrievalPrecisionPct = Math.min(
    99,
    Math.round((avgSelectedScore + meta.precisionBoost) * 100)
  );

  const tempPenalty = config.temperature > 0.35 ? Math.round((config.temperature - 0.35) * 40) : 0;
  const rerankGain = config.rerankEnabled ? 5 : 0;
  const groundednessPct = Math.max(
    55,
    Math.min(99, retrievalPrecisionPct + rerankGain - tempPenalty)
  );

  const toolLatencySum = scenario.toolTrace.reduce((acc, t) => acc + t.latencyMs, 0);
  const rerankLatency = config.rerankEnabled ? 115 : 0;
  const topKOverhead = config.topK * 18;
  const p95LatencyMs = meta.latencyBaseMs + rerankLatency + topKOverhead + toolLatencySum;

  const costPer1kQueriesUsd =
    Math.round(
      (1.8 * meta.costFactor + config.topK * 0.14 + (config.rerankEnabled ? 0.45 : 0)) * 100
    ) / 100;

  const piiExposedCount = config.piiMaskEnabled
    ? 0
    : selectedChunks.filter((c) => c.chunk.containsPii).length;

  let readinessGate: PocEvaluationResult['readinessGate'] = 'READY_FOR_STAKEHOLDER_DEMO';
  if (piiExposedCount > 0 || (config.strictGrounding && groundednessPct < 82)) {
    readinessGate = 'BLOCKED_GROUNDING_OR_PII';
  } else if (groundednessPct < 88 || p95LatencyMs > 1150) {
    readinessGate = 'TUNING_RECOMMENDED';
  }

  const renderedAnswer = config.piiMaskEnabled ? scenario.redactedAnswer : scenario.synthesizedAnswer;

  const pythonPocSnippet = `from langchain_community.vectorstores import PGVector
from fastapi import FastAPI

app = FastAPI(title="LeaderIT AI Lab — ${scenario.id}")

PIPELINE_CONFIG = {
    "strategy": "${config.strategy}",
    "chunk_size": ${config.chunkSizeTokens},
    "top_k": ${config.topK},
    "rerank": ${config.rerankEnabled ? 'True' : 'False'},
    "strict_grounding": ${config.strictGrounding ? 'True' : 'False'},
    "pii_mask": ${config.piiMaskEnabled ? 'True' : 'False'},
    "temperature": ${config.temperature.toFixed(2)},
}

@app.post("/v1/foxerp/copilot")
def run_poc_query(query: str):
    # 1. Retrieve top-${config.topK} chunks (${meta.label})
    # 2. Execute FoxERP REST/SQL tool-calls & return grounded response
    return {"status": "${readinessGate}", "precision_pct": ${retrievalPrecisionPct}}`;

  return {
    retrievalPrecisionPct,
    groundednessPct,
    p95LatencyMs,
    costPer1kQueriesUsd,
    piiExposedCount,
    readinessGate,
    scoredChunks,
    renderedAnswer,
    pythonPocSnippet,
  };
}
