import { describe, expect, it } from 'vitest';
import { POC_SCENARIOS } from '../../data/pocScenarios';
import { evaluatePocPipeline } from '../aiLabEngine';

describe('evaluatePocPipeline', () => {
  it('blocks stakeholder demo when PII masking is disabled on a scenario containing PII', () => {
    const scenario = POC_SCENARIOS[0];
    const result = evaluatePocPipeline(scenario, {
      strategy: 'sql_rag_graph',
      chunkSizeTokens: 512,
      topK: 3,
      rerankEnabled: true,
      strictGrounding: true,
      piiMaskEnabled: false,
      temperature: 0.1,
    });

    expect(result.piiExposedCount).toBeGreaterThan(0);
    expect(result.readinessGate).toBe('BLOCKED_GROUNDING_OR_PII');
    expect(result.renderedAnswer).toContain('+91-98953-53667');
  });

  it('passes stakeholder demo gate with PII masking, reranker, and low temperature', () => {
    const scenario = POC_SCENARIOS[0];
    const result = evaluatePocPipeline(scenario, {
      strategy: 'sql_rag_graph',
      chunkSizeTokens: 512,
      topK: 3,
      rerankEnabled: true,
      strictGrounding: true,
      piiMaskEnabled: true,
      temperature: 0.1,
    });

    expect(result.piiExposedCount).toBe(0);
    expect(result.groundednessPct).toBeGreaterThanOrEqual(88);
    expect(result.readinessGate).toBe('READY_FOR_STAKEHOLDER_DEMO');
    expect(result.renderedAnswer).toContain('[REDACTED_PHONE]');
  });
});
