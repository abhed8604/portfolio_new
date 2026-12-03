export interface SocialLink {
  readonly id: 'github' | 'linkedin' | 'x';
  readonly label: string;
  readonly href: string;
}

export interface ProjectEntry {
  readonly title: string;
  readonly date: string;
  readonly metricBadge: string;
  readonly summary: string;
  readonly tags: readonly string[];
  readonly coverImage: string;
  readonly coverAlt: string;
  readonly liveUrl?: string;
  readonly repoUrl: string;
}

export interface ExperienceEntry {
  readonly company: string;
  readonly role: string;
  readonly dates: string;
  readonly location: string;
  readonly bullets: readonly string[];
}

export interface SkillGroup {
  readonly label: string;
  readonly items: readonly string[];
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
  readonly formspreeEndpoint: string;
  readonly socials: readonly SocialLink[];
  readonly stack: readonly string[];
}

export const PROFILE: ProfileData = {
  name: 'Abhed Srivastava',
  brandTag: 'Abhed Srivastava',
  role: "Data Analyst · BIT Mesra '27",
  status: 'OPEN TO DATA ANALYTICS & ML ROLES · NEW DELHI, INDIA',
  headline:
    'Turning operational data into fast warehouses, predictive models, and clear decisions.',
  bio: 'Data Analyst and Mechanical Engineering undergraduate at BIT Mesra (2027) skilled in SQL Server (T-SQL), Python ETL pipelines, statistical hypothesis testing, and Power BI. Delivered a 3-tier Medallion warehouse (40% faster queries), a 0.837 ROC-AUC churn model, and recurring KPI reporting.',
  email: 'abhed8604@gmail.com',
  resumeUrl: '/resume.pdf',
  formspreeEndpoint: '', // Keep mailto fallback until a Formspree endpoint is configured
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
  stack: [
    'Python',
    'SQL Server (T-SQL)',
    'Power BI',
    'Scikit-learn & XGBoost',
    'PuLP Optimization',
    'ETL & Star Schema',
  ],
} as const;

export const PROJECTS: readonly ProjectEntry[] = [
  {
    title: 'Enterprise Data Warehouse & Analytics Pipeline',
    date: 'Dec 2025',
    metricBadge: '40% faster queries',
    summary:
      'Architected a 3-tier Medallion (Bronze/Silver/Gold) warehouse integrating 18,484 customers and 60,398+ sales rows from ERP/CRM CSVs via T-SQL stored procedures and SCD Type 2 logic. Modeled a Kimball Star Schema (dim_customers, dim_products, fact_sales) with SQL integrity checks and Power BI dashboards tracking 15+ sales and customer KPIs.',
    tags: ['SQL Server', 'T-SQL', 'ETL', 'Kimball Star Schema', 'SCD Type 2', 'Power BI'],
    coverImage: '/assets/project-1.webp',
    coverAlt: 'Glowing cyan and amber bathymetric contour chart representing data warehouse flow',
    repoUrl: 'https://github.com/abhed8604', // TODO: swap with specific repo URL if desired
  },
  {
    title: 'Customer Churn Analytics: Statistical Drivers & Predictive Modeling',
    date: 'Feb 2026',
    metricBadge: '0.837 ROC-AUC',
    summary:
      'Validated contract type as the top churn driver across 7,032 records using Chi-Square (χ² = 1179.55, p < 0.001), Welch’s t-test, ANOVA, Tukey HSD, and 95% CIs (42.7% month-to-month vs. 2.8% two-year churn). Engineered a 0–5 Compounding Risk Index and compared Logistic Regression, Random Forest, and XGBoost; Random Forest reached 0.837 ROC-AUC, 74.9% recall, and 0.633 F1-score with SHAP explainability.',
    tags: ['Python', 'SciPy', 'Scikit-learn', 'XGBoost', 'SHAP', 'Streamlit'],
    coverImage: '/assets/project-2.webp',
    coverAlt: 'Luminous constellation of connected nodes representing predictive churn modeling',
    repoUrl: 'https://github.com/abhed8604',
  },
  {
    title: 'Inventory Optimization Under Demand Uncertainty',
    date: 'Jun 2026',
    metricBadge: '+9.9% weekly profit',
    summary:
      'Formulated a 25-segment piecewise-linear LP in PuLP to optimize weekly orders for 6 SKUs under $6,000 capital and 350 sq. ft. space limits with holding costs and a 0.5×-margin stockout penalty. Simulated 5,000 demand weeks via Monte Carlo, lifting weekly profit by 9.9% ($30K+ annualized), 5th-percentile profit by 7.3%, and service level by 15.9 pp (65.8%).',
    tags: ['Python', 'PuLP', 'Linear Programming', 'Monte Carlo', 'Pandas', 'NumPy', 'Matplotlib'],
    coverImage: '/assets/project-3.webp',
    coverAlt: 'Harmonic concentric waves representing Monte Carlo demand simulation and optimization',
    repoUrl: 'https://github.com/abhed8604',
  },
] as const;

export const EXPERIENCE: readonly ExperienceEntry[] = [
  {
    company: 'Madhav Constech Private Limited',
    role: 'Data Analyst Intern',
    dates: 'May 2026 — Jul 2026',
    location: 'Ranchi, India',
    bullets: [
      'Built Python and SQL ETL pipelines to ingest, validate, deduplicate, and standardize multi-source records.',
      'Developed reusable SQL transformation and aggregation views supporting recurring BI and KPI reporting.',
      'Replaced manual spreadsheet workflows with Python and SQL scripts, improving cross-team data consistency.',
    ],
  },
  {
    company: 'Birla Institute of Technology, Mesra',
    role: 'B.Tech, Mechanical Engineering · CGPA 8.0/10',
    dates: '2023 — 2027 (Expected)',
    location: 'Ranchi, India',
    bullets: [
      'Winner, B-Plan Competition (2024): pitched a laptop external GPU enclosure balancing weight, battery life, and cost; awarded INR 10,000.',
      'Core Team Member, Bitotsav 2025 (Feb 2025): led on-ground operations for 20+ events with 10+ volunteers and built a Python + Google Sheets script flagging scheduling conflicts in real time.',
      'Member, National Service Scheme (NSS), BIT Mesra (2023–2025): coordinated logistics, donor flow, and refreshments for a campus-wide blood donation drive.',
    ],
  },
] as const;

export const SKILLS_GROUPS: readonly SkillGroup[] = [
  {
    label: 'Languages',
    items: ['Python', 'SQL', 'C', 'C++', 'JavaScript', 'Bash'],
  },
  {
    label: 'Analytics & Optimization',
    items: ['Pandas', 'NumPy', 'SciPy', 'Matplotlib', 'Power BI', 'PuLP', 'Linear Programming', 'Monte Carlo'],
  },
  {
    label: 'Machine Learning & Stats',
    items: ['Scikit-learn', 'XGBoost', 'SHAP', 'Hypothesis Testing (Chi-Square, ANOVA, t-test)'],
  },
  {
    label: 'Databases & ETL',
    items: ['SQL Server (T-SQL)', 'MySQL', 'SQLite', 'ETL Pipelines', 'Kimball Star Schema', 'Data Warehousing'],
  },
  {
    label: 'Developer Tools',
    items: ['Git', 'GitHub', 'Linux', 'Streamlit'],
  },
] as const;
