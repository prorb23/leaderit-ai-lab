export type RetrievalStrategy = 'hybrid_bm25_dense' | 'dense_vector' | 'sql_rag_graph';

export interface KnowledgeChunk {
  id: string;
  sourceDoc: string;
  moduleTag: 'FoxERP Procurement' | 'FoxERP EPPM' | 'FoxERP HR & Payroll';
  snippet: string;
  redactedSnippet: string;
  containsPii: boolean;
  denseScore: number;
  bm25Score: number;
  sqlJoinable: boolean;
}

export interface AgentToolStep {
  stepNumber: number;
  toolName: string;
  endpointOrSql: string;
  latencyMs: number;
  outputSummary: string;
}

export interface PocScenario {
  id: string;
  title: string;
  erpModule: string;
  userPrompt: string;
  modelStack: string;
  defaultStrategy: RetrievalStrategy;
  chunks: KnowledgeChunk[];
  toolTrace: AgentToolStep[];
  synthesizedAnswer: string;
  redactedAnswer: string;
}

export interface PipelineConfig {
  strategy: RetrievalStrategy;
  chunkSizeTokens: 256 | 512 | 1024;
  topK: number;
  rerankEnabled: boolean;
  strictGrounding: boolean;
  piiMaskEnabled: boolean;
  temperature: number;
}

export interface ScoredChunk {
  chunk: KnowledgeChunk;
  finalScore: number;
  selected: boolean;
}

export interface PocEvaluationResult {
  retrievalPrecisionPct: number;
  groundednessPct: number;
  p95LatencyMs: number;
  costPer1kQueriesUsd: number;
  piiExposedCount: number;
  readinessGate: 'READY_FOR_STAKEHOLDER_DEMO' | 'TUNING_RECOMMENDED' | 'BLOCKED_GROUNDING_OR_PII';
  scoredChunks: ScoredChunk[];
  renderedAnswer: string;
  pythonPocSnippet: string;
}
