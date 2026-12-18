import type { PocScenario } from '../engine/types';

export const POC_SCENARIOS: PocScenario[] = [
  {
    id: 'foxerp-procurement-copilot',
    title: 'FoxERP Procurement & Vendor SLA Copilot',
    erpModule: 'Purchasing & Inventory',
    userPrompt:
      'Compare Q4 PO variance for Malabar Steel Works and verify if penalty clauses apply under Vendor SLA v3.2.',
    modelStack: 'Llama-3.1-70B + BGE-M3 + FastAPI',
    defaultStrategy: 'sql_rag_graph',
    chunks: [
      {
        id: 'chk-1',
        sourceDoc: 'Vendor_SLA_Master_v3.2.pdf (p.14)',
        moduleTag: 'FoxERP Procurement',
        snippet:
          'Clause 8.4: Deliveries delayed >72h trigger a 1.5% weekly penalty. Account Contact: Rajesh Nair (+91-98953-53667, rajesh@malabarsteel.example).',
        redactedSnippet:
          'Clause 8.4: Deliveries delayed >72h trigger a 1.5% weekly penalty. Account Contact: [PERSON_1] ([REDACTED_PHONE], [REDACTED_EMAIL]).',
        containsPii: true,
        denseScore: 0.89,
        bm25Score: 0.92,
        sqlJoinable: true,
      },
      {
        id: 'chk-2',
        sourceDoc: 'FoxERP_PO_Ledger_2026_Q4.sql',
        moduleTag: 'FoxERP Procurement',
        snippet:
          'PO #FOX-88412 (Malabar Steel Works): Scheduled 2026-11-10, GRN posted 2026-11-15 (+120h delay), invoice variance +Rs. 1,42,000.',
        redactedSnippet:
          'PO #FOX-88412 (Malabar Steel Works): Scheduled 2026-11-10, GRN posted 2026-11-15 (+120h delay), invoice variance +Rs. 1,42,000.',
        containsPii: false,
        denseScore: 0.84,
        bm25Score: 0.94,
        sqlJoinable: true,
      },
      {
        id: 'chk-3',
        sourceDoc: 'Procurement_Approval_Matrix.md',
        moduleTag: 'FoxERP Procurement',
        snippet:
          'Variances exceeding Rs. 1,00,000 require Finance Controller sign-off in FoxERP Workflow Engine before payment release.',
        redactedSnippet:
          'Variances exceeding Rs. 1,00,000 require Finance Controller sign-off in FoxERP Workflow Engine before payment release.',
        containsPii: false,
        denseScore: 0.79,
        bm25Score: 0.74,
        sqlJoinable: false,
      },
      {
        id: 'chk-4',
        sourceDoc: 'Warehouse_Safety_Guidelines.pdf',
        moduleTag: 'FoxERP Procurement',
        snippet: 'Forklift aisle clearance must remain 2.4m across Technopark Logistics Bay 2.',
        redactedSnippet: 'Forklift aisle clearance must remain 2.4m across Technopark Logistics Bay 2.',
        containsPii: false,
        denseScore: 0.41,
        bm25Score: 0.25,
        sqlJoinable: false,
      },
    ],
    toolTrace: [
      {
        stepNumber: 1,
        toolName: 'foxerp_sql_query',
        endpointOrSql: "SELECT po_id, delay_hours, variance_inr FROM po_grn_audit WHERE vendor='Malabar Steel'",
        latencyMs: 95,
        outputSummary: 'Returned PO #FOX-88412 (+120h delay, +Rs. 1,42,000 variance)',
      },
      {
        stepNumber: 2,
        toolName: 'rest_workflow_check',
        endpointOrSql: 'GET /api/v2/foxerp/approvals/pending?po=FOX-88412',
        latencyMs: 110,
        outputSummary: 'Status: BLOCKED_FINANCE_CONTROLLER_SIGN_OFF',
      },
    ],
    synthesizedAnswer:
      'PO #FOX-88412 (Malabar Steel Works) recorded a +120h GRN delay and +Rs. 1,42,000 variance. Under SLA Clause 8.4, a 1.5% penalty applies, and payment is held pending Finance Controller approval. Vendor contact: Rajesh Nair (+91-98953-53667).',
    redactedAnswer:
      'PO #FOX-88412 (Malabar Steel Works) recorded a +120h GRN delay and +Rs. 1,42,000 variance. Under SLA Clause 8.4, a 1.5% penalty applies, and payment is held pending Finance Controller approval. Vendor contact: [PERSON_1] ([REDACTED_PHONE]).',
  },
  {
    id: 'eppm-portfolio-risk-agent',
    title: 'FoxERP EPPM Portfolio Risk & Gantt Forecaster',
    erpModule: 'Enterprise Project Management',
    userPrompt:
      'Which Q4 Riyadh Smart-Grid milestones are at critical-path slippage risk and need resource rebalancing?',
    modelStack: 'GPT-4o-mini + Qdrant + LangGraph',
    defaultStrategy: 'hybrid_bm25_dense',
    chunks: [
      {
        id: 'ep-1',
        sourceDoc: 'EPPM_Gantt_Dependencies_Q4.json',
        moduleTag: 'FoxERP EPPM',
        snippet:
          'Milestone M4 (SCADA Telemetry Gateway) is 6 days behind baseline due to 2 pending QA sign-offs; blocks M5 Go-Live.',
        redactedSnippet:
          'Milestone M4 (SCADA Telemetry Gateway) is 6 days behind baseline due to 2 pending QA sign-offs; blocks M5 Go-Live.',
        containsPii: false,
        denseScore: 0.91,
        bm25Score: 0.89,
        sqlJoinable: true,
      },
      {
        id: 'ep-2',
        sourceDoc: 'Technopark_Workload_Allocation.csv',
        moduleTag: 'FoxERP EPPM',
        snippet:
          'Backend squad utilization at 118%; Lead Engineer Ananya Krishnan (ananya@leaderit.example) flagged overtime cap.',
        redactedSnippet:
          'Backend squad utilization at 118%; Lead Engineer [PERSON_2] ([REDACTED_EMAIL]) flagged overtime cap.',
        containsPii: true,
        denseScore: 0.83,
        bm25Score: 0.81,
        sqlJoinable: true,
      },
      {
        id: 'ep-3',
        sourceDoc: 'PMO_Escalation_Playbook.md',
        moduleTag: 'FoxERP EPPM',
        snippet:
          'Slippage >5 days on critical path triggers automated sprint rebalancing from Bench Pool B.',
        redactedSnippet:
          'Slippage >5 days on critical path triggers automated sprint rebalancing from Bench Pool B.',
        containsPii: false,
        denseScore: 0.8,
        bm25Score: 0.77,
        sqlJoinable: false,
      },
    ],
    toolTrace: [
      {
        stepNumber: 1,
        toolName: 'eppm_critical_path_scan',
        endpointOrSql: 'POST /api/v2/eppm/projects/riyadh-grid/critical-path',
        latencyMs: 130,
        outputSummary: 'Flagged M4 -> M5 dependency chain (+6d slippage)',
      },
    ],
    synthesizedAnswer:
      'Milestone M4 (SCADA Telemetry Gateway) is 6 days behind schedule and blocks M5 Go-Live. Backend utilization is 118% under Ananya Krishnan (ananya@leaderit.example); recommend shifting 2 engineers from Bench Pool B.',
    redactedAnswer:
      'Milestone M4 (SCADA Telemetry Gateway) is 6 days behind schedule and blocks M5 Go-Live. Backend utilization is 118% under [PERSON_2] ([REDACTED_EMAIL]); recommend shifting 2 engineers from Bench Pool B.',
  },
  {
    id: 'hr-payroll-policy-rag',
    title: 'FoxERP HR & Payroll Self-Service Assistant',
    erpModule: 'Human Resources & Payroll',
    userPrompt:
      'Summarize Technopark hybrid leave encashment rules and verify password-protected payslip API access.',
    modelStack: 'Qwen-2.5-32B + pgvector + FastAPI',
    defaultStrategy: 'dense_vector',
    chunks: [
      {
        id: 'hr-1',
        sourceDoc: 'LeaderIT_HR_Handbook_2026.pdf',
        moduleTag: 'FoxERP HR & Payroll',
        snippet:
          'Earned Leave (EL) beyond 30 days is encashed annually in March payroll; casual leave does not carry forward.',
        redactedSnippet:
          'Earned Leave (EL) beyond 30 days is encashed annually in March payroll; casual leave does not carry forward.',
        containsPii: false,
        denseScore: 0.92,
        bm25Score: 0.86,
        sqlJoinable: false,
      },
      {
        id: 'hr-2',
        sourceDoc: 'FoxERP_Payslip_Security_Spec.md',
        moduleTag: 'FoxERP HR & Payroll',
        snippet:
          'Payslip PDFs require 2FA OTP + PAN-DOB passphrase; sample test record EMP-1042 PAN ABCDE1234F.',
        redactedSnippet:
          'Payslip PDFs require 2FA OTP + PAN-DOB passphrase; sample test record EMP-1042 PAN [REDACTED_PAN].',
        containsPii: true,
        denseScore: 0.87,
        bm25Score: 0.84,
        sqlJoinable: true,
      },
    ],
    toolTrace: [
      {
        stepNumber: 1,
        toolName: 'hrms_policy_lookup',
        endpointOrSql: 'GET /api/v2/hrms/leave-policy?location=Technopark',
        latencyMs: 75,
        outputSummary: 'Verified EL encashment cap = 30 days, March cycle',
      },
    ],
    synthesizedAnswer:
      'Earned Leave above 30 days is encashed in March payroll. Payslips are encrypted with PAN-DOB + 2FA OTP (test record EMP-1042 PAN ABCDE1234F).',
    redactedAnswer:
      'Earned Leave above 30 days is encashed in March payroll. Payslips are encrypted with PAN-DOB + 2FA OTP (test record EMP-1042 PAN [REDACTED_PAN]).',
  },
];
