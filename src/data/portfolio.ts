export type SocialId = 'github' | 'linkedin' | 'x';
export type ChartKind = 'medallion' | 'churn' | 'inventory';

export interface SocialLink {
  readonly id: SocialId;
  readonly label: string;
  readonly href: string;
}

export interface ProjectSpec {
  readonly label: string;
  readonly value: string;
}

export interface CaseStudyKpi {
  readonly numeral: string;
  readonly label: string;
}

export interface CaseStudyComparisonRow {
  readonly metric: string;
  readonly baseline: string;
  readonly result: string;
  readonly delta: string;
}

export interface ProjectCaseStudy {
  readonly readingTime: string;
  readonly roleScope: string;
  readonly kpis: readonly [CaseStudyKpi, CaseStudyKpi, CaseStudyKpi];
  readonly datasetMeta: string;
  readonly timeframeMeta: string;
  readonly stackMeta: string;
  readonly keyResultMeta: string;
  readonly problemParagraphs: readonly string[];
  readonly dataSchemaBullets: readonly string[];
  readonly methodSummary: string;
  readonly keyTradeoff: string;
  readonly codeTitle: string;
  readonly codeLanguage: string;
  readonly codeSnippet: string;
  readonly validationRows: readonly CaseStudyComparisonRow[];
  readonly validationNote: string;
  readonly limitsBullets: readonly string[];
  readonly reproduceSteps: readonly string[];
}

export interface ProjectEntry {
  readonly slug: string;
  readonly indexCode: string;
  readonly logCode: string;
  readonly shortTitle: string;
  readonly title: string;
  readonly date: string;
  readonly metricBadge: string;
  readonly summary: string;
  readonly stackLine: string;
  readonly kpis: readonly [CaseStudyKpi, CaseStudyKpi, CaseStudyKpi];
  readonly architectureSpecs: readonly ProjectSpec[];
  readonly tags: readonly string[];
  readonly chartKind: ChartKind;
  readonly chartAlt: string;
  readonly chartCaption: string;
  readonly mobileMetricsStrip: readonly string[];
  readonly liveUrl?: string;
  readonly repoUrl: string;
  readonly caseStudy: ProjectCaseStudy;
}

export interface ExperienceEntry {
  readonly company: string;
  readonly role: string;
  readonly dates: string;
  readonly location: string;
  readonly bullets: readonly string[];
}

export interface EducationEntry {
  readonly institution: string;
  readonly location: string;
  readonly degree: string;
  readonly cgpa: string;
  readonly dates: string;
}

export interface AchievementTile {
  readonly title: string;
  readonly metric: string;
  readonly detail: string;
}

export type EvidenceColumnId = 'log01' | 'log02' | 'log03' | 'intern';

export interface ToolkitMatrixRow {
  readonly tool: string;
  readonly category: string;
  readonly evidence: readonly EvidenceColumnId[];
  readonly primarySlug: string;
  readonly proofNote: string;
}

export interface ProfileData {
  readonly name: string;
  readonly brandTag: string;
  readonly role: string;
  readonly status: string;
  readonly headline: string;
  readonly bio: string;
  readonly email: string;
  readonly resumeUrl: string;
  readonly socials: readonly SocialLink[];
}

/**
 * Extracts a concise repo label (`github/<repo-name>`) directly from a GitHub URL,
 * falling back cleanly for profile-level links until dedicated repos are published.
 */
export function extractRepoDisplayLabel(repoUrl: string): string {
  try {
    const parsed = new URL(repoUrl);
    const parts = parsed.pathname.split('/').filter(Boolean);
    if (parts.length >= 2) {
      return `github/${parts[1]}`;
    }
    return 'GitHub';
  } catch {
    return 'GitHub';
  }
}

export const PROFILE: ProfileData = {
  name: 'Abhed Srivastava',
  brandTag: 'Abhed Srivastava',
  role: "Data Analyst · BIT Mesra '27",
  status: 'OPEN TO DATA & ML ROLES · NEW DELHI',
  headline: 'Turning operational data into fast warehouses and predictive models.',
  bio: "Data Analyst & ML Engineer (ex-Madhav Constech intern, BIT Mesra '27) building T-SQL Medallion warehouses, calibrated scikit-learn/XGBoost pipelines, and PuLP optimization models.",
  email: 'abhed8604@gmail.com',
  resumeUrl: '/resume.pdf',
  socials: [
    {
      id: 'github',
      label: 'GitHub',
      href: 'https://github.com/abhed8604',
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      href: 'https://www.linkedin.com/in/abhedsrivastava/',
    },
  ],
} as const;

export const HERO_PROOF_STRIP: readonly string[] = [
  '40% lower latency',
  '0.837 ROC-AUC',
  '+9.9% simulated profit',
] as const;

export const PROJECTS: readonly ProjectEntry[] = [
  {
    slug: 'medallion-warehouse',
    indexCode: '01',
    logCode: 'LOG 01 · MEDALLION WAREHOUSE',
    shortTitle: 'Medallion Warehouse',
    title: 'Enterprise Data Warehouse & Analytics Pipeline',
    date: 'Dec 2025',
    metricBadge: '40% lower latency',
    summary:
      'Automated Bronze-to-Gold SQL Server ETL with T-SQL stored procedures and SCD Type 2 history, cutting BI query latency 40% across 15+ recurring KPIs.',
    stackLine: 'SQL Server (T-SQL) · Kimball Star Schema · SCD Type 2 · Power BI',
    kpis: [
      { numeral: '40%', label: 'Lower Latency' },
      { numeral: '78.8K+', label: 'Unified Rows' },
      { numeral: '15+', label: 'Power BI KPIs' },
    ],
    architectureSpecs: [
      { label: 'Volume', value: '18,484 customers · 60,398+ sales rows' },
      { label: 'Model', value: 'dim_customers · dim_products · fact_sales' },
      { label: 'Delivery', value: 'Power BI · 15+ recurring KPIs' },
    ],
    tags: ['SQL Server (T-SQL)', 'Kimball Star Schema', 'SCD Type 2', 'Power BI'],
    chartKind: 'medallion',
    chartAlt:
      'Three-tier Medallion ETL diagram linking Bronze ERP and CRM CSV ingestion, Silver T-SQL cleansing with SCD Type 2, and Gold Star Schema tables delivering 40% lower query latency.',
    chartCaption: 'Pipeline Schematic · 3-Tier Star Schema',
    mobileMetricsStrip: ['40% lower latency', '78.8K+ rows', '15+ KPIs'],
    repoUrl: 'https://github.com/abhed8604/sql-data-warehouse-project',
    caseStudy: {
      readingTime: '4 min log',
      roleScope: 'Data Engineering & BI',
      kpis: [
        { numeral: '40%', label: 'Lower Latency' },
        { numeral: '78.8K+', label: 'Unified Rows' },
        { numeral: '15+', label: 'Power BI KPIs' },
      ],
      datasetMeta: 'ERP + CRM CSV Extracts (18,484 customers · 60,398+ sales rows)',
      timeframeMeta: 'Dec 2025',
      stackMeta: 'SQL Server · T-SQL · Kimball Star Schema · Power BI',
      keyResultMeta: '40% lower latency via Gold Star Schema views',
      problemParagraphs: [
        'Raw operational extracts arrived as disconnected ERP and CRM CSV dumps with inconsistent product codes, duplicate customer records, and no slow-changing attribute history. Running ad-hoc aggregations directly against flat staging tables caused heavy table scans and drifting KPI definitions.',
        'The warehouse needed deterministic idempotent loads, automated relational integrity checks, and a conformed Kimball Star Schema capable of answering multi-year revenue, cohort retention, and category mix queries without manual spreadsheet cleanup.',
      ],
      dataSchemaBullets: [
        'Bronze Layer: Exact-fidelity BULK INSERT staging tables preserving raw ERP sales orders and CRM customer master snapshots.',
        'Silver Layer: Stored procedures standardizing SKU codes, validating referential keys, deduplicating customer accounts, and tracking attribute history with SCD Type 2 effective dates.',
        'Gold Layer: Conformed Star Schema views separating fact_sales (60,398+ transaction rows) from dim_customers (18,484 rows) and dim_products.',
      ],
      methodSummary:
        'Each pipeline run executes modular T-SQL stored procedures wrapped in transaction blocks. Quality gates verify zero orphan foreign keys before refreshing the Gold reporting layer consumed by Power BI.',
      keyTradeoff:
        'Chose idempotent T-SQL MERGE + SCD Type 2 history over full nightly table rebuilds—preserving historical pricing and segment joins without doubling batch refresh runtime.',
      codeTitle: 'Silver Layer · T-SQL SCD Type 2 Customer Upsert Pattern',
      codeLanguage: 'sql',
      codeSnippet: `MERGE gold.dim_customers AS target
USING silver.crm_cust_cleaned AS src
   ON target.customer_key = src.customer_id
  AND target.is_current = 1
WHEN MATCHED AND (
     target.marital_status <> src.marital_status
  OR target.country        <> src.country
) THEN UPDATE SET
  target.effective_end = SYSUTCDATETIME(),
  target.is_current    = 0
WHEN NOT MATCHED BY TARGET THEN
  INSERT (customer_key, country, marital_status, effective_start, is_current)
  VALUES (src.customer_id, src.country, src.marital_status, SYSUTCDATETIME(), 1);`,
      validationRows: [
        {
          metric: 'Analytical query runtime',
          baseline: 'Ad-hoc joins across flat staging CSVs',
          result: 'Pre-modeled Gold Star Schema views',
          delta: '40% lower latency',
        },
        {
          metric: 'Historical customer integrity',
          baseline: 'Type-1 overwrites lost prior segments',
          result: 'SCD Type 2 effective_start/end history',
          delta: 'Zero historical attribution drift',
        },
        {
          metric: 'Executive reporting scope',
          baseline: 'Manual ad-hoc CSV filtering',
          result: 'Automated Power BI scorecard views',
          delta: '15+ standardized KPIs',
        },
      ],
      validationNote:
        'Automated SQL assertion scripts run after each Bronze-to-Silver and Silver-to-Gold load to check null keys, negative pricing anomalies, and row-count reconciliation.',
      limitsBullets: [
        'Designed around scheduled batch CSV snapshots rather than sub-minute streaming CDC.',
        'Future iteration would wrap dbt models + CI schema tests for lineage graphs and automated regression alerts.',
      ],
      reproduceSteps: [
        'Provision SQL Server instance and run initialization DDL scripts for bronze, silver, and gold schemas.',
        'Load sample ERP and CRM CSV extracts into bronze staging via stored procedure exec.',
        'Execute silver transform + quality validation scripts, then connect Power BI Desktop to the Gold views.',
      ],
    },
  },
  {
    slug: 'churn-analytics',
    indexCode: '02',
    logCode: 'LOG 02 · CHURN INFERENCE',
    shortTitle: 'Customer Churn Analytics',
    title: 'Customer Churn Analytics: Statistical Drivers & Predictive Modeling',
    date: 'Feb 2026',
    metricBadge: '0.837 ROC-AUC',
    summary:
      'Validated contract cadence as the primary attrition driver (χ² = 1179.55, p < 0.001 across 7,032 records) and built a 0–5 risk index with SHAP-explained Random Forest scoring.',
    stackLine: 'Python · SciPy · Scikit-learn · XGBoost · SHAP · Streamlit',
    kpis: [
      { numeral: '0.837', label: 'ROC-AUC' },
      { numeral: '74.9%', label: 'Churn Recall' },
      { numeral: '7,032', label: 'Customer Records' },
    ],
    architectureSpecs: [
      { label: 'Sample', value: '7,032 records · Chi-Square, Welch t, ANOVA' },
      { label: 'Model', value: 'Random Forest · 0.837 ROC-AUC · 0.633 F1' },
      { label: 'Capture', value: '74.9% recall · 0–5 Risk Index + SHAP' },
    ],
    tags: ['Python', 'SciPy', 'Scikit-learn', 'XGBoost', 'SHAP'],
    chartKind: 'churn',
    chartAlt:
      'Dual-panel statistical chart contrasting 42.7% month-to-month churn against 2.8% two-year churn alongside a labeled ROC curve (TPR vs FPR) annotated with 0.837 ROC-AUC, 74.9% recall, and 0.633 F1-score.',
    chartCaption: 'Illustrative ROC · Measured 0.837 AUC',
    mobileMetricsStrip: ['0.837 ROC-AUC', '74.9% recall', 'χ² = 1179.55'],
    // TODO: swap with dedicated standalone repository URL once published
    repoUrl: 'https://github.com/abhed8604?tab=repositories',
    caseStudy: {
      readingTime: '5 min log',
      roleScope: 'Statistical Modeling & ML',
      kpis: [
        { numeral: '0.837', label: 'ROC-AUC' },
        { numeral: '74.9%', label: 'Churn Recall' },
        { numeral: '7,032', label: 'Audited Accounts' },
      ],
      datasetMeta: '7,032 Telecom Subscription Records (26.5% overall churn)',
      timeframeMeta: 'Feb 2026',
      stackMeta: 'Python · SciPy · Scikit-learn · XGBoost · SHAP · Streamlit',
      keyResultMeta: '0.837 ROC-AUC, 74.9% recall, 0.633 F1-score',
      problemParagraphs: [
        'Retention campaigns frequently waste discounts on low-risk customers because stakeholders lack statistically tested segment priorities or account-level explanations for predicted risk.',
        'The goal was two-fold: rigorously isolate behavioral and pricing drivers with formal hypothesis tests, then train a calibrated classifier balancing high recall on at-risk accounts with explainable SHAP reason codes.',
      ],
      dataSchemaBullets: [
        '7,032 complete customer records profiled across tenure cohorts, contract cadence, payment methods, add-on support, and monthly spend.',
        'Hypothesis Suite: Chi-Square test confirmed strong contract dependence (χ² = 1179.55, p < 0.001: 42.7% month-to-month vs. 2.8% two-year); Welch t-test and one-way ANOVA + Tukey HSD validated monthly charge separation (95% CIs).',
        'Domain Feature: Engineered an additive 0–5 Compounding Risk Index capturing stacked vulnerabilities (short contract + low tenure + unbundled support + paperless billing).',
      ],
      methodSummary:
        'Benchmarked Logistic Regression, Random Forest, and XGBoost inside Stratified K-Fold cross-validation with class-weight tuning and SHAP TreeExplainer summaries surfaced via Streamlit.',
      keyTradeoff:
        'Selected threshold-tuned Random Forest + SHAP over a black-box neural network—reaching 74.9% churn recall while surfacing clear, account-level reason codes stakeholders can act on.',
      codeTitle: 'SciPy Hypothesis Validation & Compounding Risk Scoring',
      codeLanguage: 'python',
      codeSnippet: `from scipy.stats import chi2_contingency
import shap

contingency = pd.crosstab(df["Contract"], df["Churn"])
chi2, p_val, dof, _ = chi2_contingency(contingency)  # chi2 = 1179.55, p < 0.001

df["risk_index"] = (
    (df["Contract"] == "Month-to-month").astype(int)
    + (df["tenure"] <= 12).astype(int)
    + (df["TechSupport"] == "No").astype(int)
    + (df["OnlineSecurity"] == "No").astype(int)
    + (df["PaymentMethod"] == "Electronic check").astype(int)
)
explainer = shap.TreeExplainer(rf_pipeline.named_steps["clf"])`,
      validationRows: [
        {
          metric: 'Month-to-month vs. 2-year churn',
          baseline: '2.8% (Two-year contracts)',
          result: '42.7% (Month-to-month)',
          delta: 'χ² = 1179.55, p < 0.001',
        },
        {
          metric: 'Ranking & discrimination',
          baseline: '0.500 random baseline',
          result: 'Random Forest Classifier',
          delta: '0.837 ROC-AUC',
        },
        {
          metric: 'Retention operating point',
          baseline: 'Unprioritized outreach',
          result: 'Tuned risk threshold',
          delta: '74.9% recall · 0.633 F1',
        },
      ],
      validationNote:
        'All hypothesis p-values and 95% confidence intervals were audited prior to modeling; SHAP beeswarm attributions verified monotonicity with contract length and tenure.',
      limitsBullets: [
        'Static snapshot features omit longitudinal billing spikes or support ticket velocity over time.',
        'Precision-recall trade-off should be calibrated against exact campaign CPA and customer lifetime value before production rollout.',
      ],
      reproduceSteps: [
        'Install requirements (pandas, scipy, scikit-learn, xgboost, shap, streamlit).',
        'Run statistical analysis & training notebook to regenerate metrics and artifacts.',
        'Launch interactive scoring interface via `streamlit run app.py`.',
      ],
    },
  },
  {
    slug: 'inventory-optimization',
    indexCode: '03',
    logCode: 'LOG 03 · STOCHASTIC OPTIMIZATION',
    shortTitle: 'Inventory Optimization LP',
    title: 'Inventory Optimization Under Demand Uncertainty',
    date: 'Jun 2026',
    metricBadge: '+9.9% weekly profit',
    summary:
      'Formulated a 25-segment piecewise-linear PuLP LP for 6 SKUs under $6,000 capital and 350 sq. ft. storage limits, lifting profit across 5,000 simulated weeks.',
    stackLine: 'Python · PuLP Linear Programming · Monte Carlo · NumPy · Pandas',
    kpis: [
      { numeral: '+9.9%', label: 'Weekly Profit' },
      { numeral: '65.8%', label: 'Service Level' },
      { numeral: '+7.3%', label: 'P5 Tail Profit' },
    ],
    architectureSpecs: [
      { label: 'Solver', value: '25-segment PuLP LP · 6 SKUs' },
      { label: 'Constraints', value: '$6,000 capital · 350 sq. ft. storage' },
      { label: 'Simulation', value: '5,000 weeks · +7.3% P5 · 65.8% service (+15.9 pp)' },
    ],
    tags: ['Python', 'PuLP', 'Linear Programming', 'Monte Carlo'],
    chartKind: 'inventory',
    chartAlt:
      'Weekly profit density plot contrasting baseline ordering against the 25-segment PuLP LP policy across 5,000 Monte Carlo weeks, reporting +9.9% weekly profit ($30K+/yr), +7.3% 5th-percentile gain, and 65.8% service level.',
    chartCaption: 'Illustrative density · 5,000 Monte Carlo weeks',
    mobileMetricsStrip: ['+9.9% profit', '65.8% service', '+7.3% P5'],
    // TODO: swap with dedicated standalone repository URL once published
    repoUrl: 'https://github.com/abhed8604?tab=repositories',
    caseStudy: {
      readingTime: '6 min log · Flagship',
      roleScope: 'Operations Research & LP',
      kpis: [
        { numeral: '+9.9%', label: 'Weekly Profit' },
        { numeral: '65.8%', label: 'Service Level' },
        { numeral: '+7.3%', label: 'P5 Tail Profit' },
      ],
      datasetMeta: '6 Core SKUs · 5,000 Monte Carlo Demand Weeks',
      timeframeMeta: 'Jun 2026',
      stackMeta: 'Python · PuLP (CBC LP Solver) · NumPy · Pandas · Matplotlib',
      keyResultMeta: '+9.9% weekly profit ($30K+ annualized) under $6K / 350 sq. ft.',
      problemParagraphs: [
        'Heuristic replenishment policies typically order fixed coverage windows per SKU without accounting for diminishing marginal sales under stochastic demand or asymmetric penalties between holding costs and stockouts.',
        'With strict weekly working capital capped at $6,000 and usable floor space fixed at 350 sq. ft., over-ordering slow-moving SKUs starves high-margin items of budget and shelf allocation—requiring a joint constrained optimization formulation rather than independent SKU rules.',
      ],
      dataSchemaBullets: [
        'Decision Scope: 6 active SKUs defined by unit cost c_i, selling price p_i, unit margin m_i, warehouse footprint v_i (sq. ft.), holding rate h_i, and asymmetric 0.5x-margin stockout goodwill penalty.',
        'Resource Bounds: Total order capital Sum(c_i * Q_i) <= $6,000 and total occupied storage Sum(v_i * Q_i) <= 350 sq. ft.',
        'Annualized Derivation: Baseline mean weekly profit scaled across 52 operating weeks establishes the annualized baseline; shifting mean weekly profit by +9.9% corresponds to $30K+ in projected annualized incremental profit under steady SKU economics.',
      ],
      methodSummary:
        'Expected sales E[min(Q_i, D_i)] is strictly concave in order quantity Q_i. Partitioning each SKU demand CDF into 25 fine quantile segments linearizes expected sales into an exact Linear Program in PuLP without binary integer overhead.',
      keyTradeoff:
        'Formulated a 25-segment piecewise-linear LP in PuLP/CBC instead of nonlinear heuristics—guaranteeing global optimality under hard $6K capital and 350 sq. ft. storage caps in sub-second solve time.',
      codeTitle: 'PuLP · 25-Segment Piecewise-Linear Constrained LP',
      codeLanguage: 'python',
      codeSnippet: `import pulp

model = pulp.LpProblem("Multi_SKU_Newsvendor_LP", pulp.LpMaximize)
segs = range(25)

# Incremental sales tranche variables y[i, k] in [0, seg_width[i]]
y = {
    (i, k): pulp.LpVariable(f"y_{i}_{k}", lowBound=0, upBound=seg_w[i])
    for i in skus for k in segs
}
Q = {i: pulp.lpSum(y[(i, k)] for k in segs) for i in skus}

# Maximize margin * E[sales] - purchase/holding/0.5x stockout penalties
# Note: concavity guarantees segment fill order k=0..24 automatically at optimum
model += pulp.lpSum(
    (margin[i] + 0.5 * margin[i]) * prob_exceed[i][k] * y[(i, k)]
    - (unit_cost[i] + hold_cost[i]) * y[(i, k)]
    for i in skus for k in segs
)
model += pulp.lpSum(unit_cost[i] * Q[i] for i in skus) <= 6000.0
model += pulp.lpSum(sqft_per_unit[i] * Q[i] for i in skus) <= 350.0
model.solve(pulp.PULP_CBC_CMD(msg=False))`,
      validationRows: [
        {
          metric: 'Mean weekly profit',
          baseline: 'Baseline heuristic ordering rule',
          result: '25-Segment PuLP LP policy',
          delta: '+9.9% ($30K+ annualized)',
        },
        {
          metric: '5th-percentile tail profit (P5)',
          baseline: 'Baseline worst-week volatility',
          result: 'Diversified high-margin allocation',
          delta: '+7.3% downside uplift',
        },
        {
          metric: 'Composite service level',
          baseline: '49.9% demand fill rate',
          result: '65.8% demand fill rate',
          delta: '+15.9 pp improvement',
        },
      ],
      validationNote:
        'Evaluated across 5,000 independent Monte Carlo demand weeks using out-of-sample draws against the fixed $6,000 capital and 350 sq. ft. constraints, guaranteeing strict feasibility on every single iteration.',
      limitsBullets: [
        'Single-period newsvendor assumption treats leftover weekly inventory via terminal holding penalty rather than multi-week carryover state transitions.',
        'Assumes independent demand distributions across the 6 SKUs; correlated basket demand would benefit from empirical copula simulation.',
        'Next step: Incorporate vendor lead-time variability and dynamic safety-stock updates across rolling 4-week horizons.',
      ],
      reproduceSteps: [
        'Clone repository and create a Python environment with `pulp`, `numpy`, `pandas`, and `matplotlib`.',
        'Run the optimization script to solve the 25-segment LP and print dual shadow prices on capital ($6,000) and space (350 sq. ft.).',
        'Execute the 5,000-week Monte Carlo validator to benchmark weekly profit distribution and P5 service metrics against baseline rules.',
      ],
    },
  },
] as const;

export const WORK_EXPERIENCE: readonly ExperienceEntry[] = [
  {
    company: 'Madhav Constech Private Limited',
    role: 'Data Analyst Intern',
    dates: 'May 2026 — Jul 2026',
    location: 'Patna, India',
    bullets: [
      'Engineered Python and SQL ETL pipelines ingesting, validating, and deduplicating multi-source operational data feeds.',
      'Authored reusable SQL transformation and aggregation views powering recurring BI dashboards and weekly leadership KPI reviews.',
      'Automated manual spreadsheet reconciliation into scheduled Python and SQL workflows, eliminating recurring hand-entry discrepancies.',
    ],
  },
] as const;

export const EDUCATION: EducationEntry = {
  institution: 'BIT Mesra',
  location: 'Ranchi, India',
  degree: 'B.Tech, Mechanical Engineering',
  cgpa: 'CGPA 8.0 / 10',
  dates: '2023 — 2027 (Expected)',
} as const;

export const ACHIEVEMENT_TILES: readonly AchievementTile[] = [
  {
    title: 'B-Plan Winner',
    metric: '1st Place · ₹10K · Modular eGPU',
    detail: 'Pitched portable external GPU chassis balancing thermals, battery, and BOM cost.',
  },
  {
    title: 'Bitotsav 2025',
    metric: '20+ Events · Python Scheduler',
    detail: 'Led fest venue ops and flagged live Google Sheets scheduling conflicts in Python.',
  },
  {
    title: 'NSS BIT Mesra',
    metric: 'Logistics · Campus Blood Drives',
    detail: 'Coordinated donor routing, field logistics, and supplies across 2023–2025 drives.',
  },
] as const;

export const EVIDENCE_COLUMNS: readonly {
  id: EvidenceColumnId;
  label: string;
  shortLabel: string;
  tinyLabel: string;
  slug?: string;
}[] = [
  { id: 'log01', label: '01 DW', shortLabel: '01 DW', tinyLabel: '01', slug: 'medallion-warehouse' },
  { id: 'log02', label: '02 Churn', shortLabel: '02 Churn', tinyLabel: '02', slug: 'churn-analytics' },
  { id: 'log03', label: '03 LP', shortLabel: '03 LP', tinyLabel: '03', slug: 'inventory-optimization' },
  { id: 'intern', label: 'Intern', shortLabel: 'Intern', tinyLabel: 'Int' },
] as const;

export const TOOLKIT_MATRIX: readonly ToolkitMatrixRow[] = [
  {
    tool: 'SQL Server (T-SQL)',
    category: 'Warehousing',
    evidence: ['log01', 'intern'],
    primarySlug: 'medallion-warehouse',
    proofNote: 'Medallion stored procedures + Madhav Constech aggregation views.',
  },
  {
    tool: 'Python (Pandas / NumPy)',
    category: 'Core Analytics',
    evidence: ['log02', 'log03', 'intern'],
    primarySlug: 'churn-analytics',
    proofNote: 'Feature pipelines, Monte Carlo draws, and automated ETL cleaning.',
  },
  {
    tool: 'Star Schema & SCD2',
    category: 'Data Modeling',
    evidence: ['log01', 'intern'],
    primarySlug: 'medallion-warehouse',
    proofNote: 'fact_sales + 18,484-row dim_customers SCD Type 2 history.',
  },
  {
    tool: 'Power BI',
    category: 'BI Reporting',
    evidence: ['log01', 'intern'],
    primarySlug: 'medallion-warehouse',
    proofNote: '15+ recurring executive & sales KPIs backed by Gold views.',
  },
  {
    tool: 'Scikit-learn & XGBoost',
    category: 'Predictive ML',
    evidence: ['log02'],
    primarySlug: 'churn-analytics',
    proofNote: 'Stratified CV benchmark delivering 0.837 ROC-AUC & 74.9% recall.',
  },
  {
    tool: 'SHAP & SciPy Stats',
    category: 'Statistical Inference',
    evidence: ['log02'],
    primarySlug: 'churn-analytics',
    proofNote: 'Chi-Square (χ² = 1179.55), Welch t, ANOVA & SHAP attributions.',
  },
  {
    tool: 'PuLP Linear Prog.',
    category: 'Optimization',
    evidence: ['log03'],
    primarySlug: 'inventory-optimization',
    proofNote: '25-segment piecewise-linear model over $6K & 350 sq. ft. caps.',
  },
  {
    tool: 'Monte Carlo Sim.',
    category: 'Risk Validation',
    evidence: ['log03'],
    primarySlug: 'inventory-optimization',
    proofNote: '5,000-week out-of-sample simulation confirming +7.3% P5 uplift.',
  },
] as const;

export const SECONDARY_STACK_LINE =
  'Also: MySQL · SQLite · Streamlit · Matplotlib · C / C++ · JavaScript · Bash · Git · Linux';
