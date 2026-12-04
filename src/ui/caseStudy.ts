import {
  extractRepoDisplayLabel,
  PROFILE,
  PROJECTS,
  type ProjectEntry,
} from '../data/portfolio';
import { createProjectChartSvg } from './charts';
import { addCartographerTicks, arrowRightIcon, codeIcon, downloadIcon } from './icons';

export interface CaseStudyOptions {
  readonly project: ProjectEntry;
  readonly onBackToVoyage: () => void;
  readonly onSelectLog: (slug: string) => void;
}

export function createCaseStudyView(options: CaseStudyOptions): HTMLElement {
  const { project, onBackToVoyage, onSelectLog } = options;
  const cs = project.caseStudy;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const wrapper = document.createElement('div');
  wrapper.id = 'case-study-view';
  wrapper.className = 'relative z-20 min-h-[100dvh]';

  // Sticky Top Chart Room Bar
  const topBar = document.createElement('header');
  topBar.className =
    'sticky top-0 z-30 border-b border-[rgba(244,240,230,0.14)] bg-[rgba(9,13,21,0.96)] px-4 py-3 sm:px-6 lg:px-8';

  const barInner = document.createElement('div');
  barInner.className = 'mx-auto flex max-w-6xl items-center justify-between gap-3';

  const backBtn = document.createElement('a');
  backBtn.href = '#projects';
  backBtn.className =
    'accent-text active:scale-[0.98] inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg border border-[rgba(244,240,230,0.16)] bg-white/5 px-3 py-1.5 font-mono text-xs font-semibold whitespace-nowrap transition-colors hover:bg-white/10';
  backBtn.textContent = '← Back to Voyage';
  backBtn.addEventListener('click', (e) => {
    e.preventDefault();
    onBackToVoyage();
  });

  const barTitle = document.createElement('p');
  barTitle.className =
    'ink-secondary hidden truncate font-mono text-xs tracking-wider uppercase md:block';
  barTitle.textContent = `${project.logCode} · ${project.title}`;

  const resumeLink = document.createElement('a');
  resumeLink.href = PROFILE.resumeUrl;
  resumeLink.target = '_blank';
  resumeLink.rel = 'noopener noreferrer';
  resumeLink.className =
    'ink-primary active:scale-[0.98] inline-flex min-h-10 shrink-0 items-center gap-1.5 text-xs font-medium whitespace-nowrap transition-colors hover:text-[var(--accent)]';
  resumeLink.append(
    downloadIcon('accent-warm-text h-3.5 w-3.5 shrink-0'),
    document.createTextNode('Resume'),
  );

  barInner.append(backBtn, barTitle, resumeLink);
  topBar.append(barInner);
  wrapper.append(topBar);

  // Page Container (680px Reading Column + Sticky Right Log Pose Rail)
  const container = document.createElement('div');
  container.className =
    'mx-auto flex max-w-6xl flex-col gap-10 px-4 pt-10 pb-24 sm:px-6 lg:flex-row lg:items-start lg:justify-between lg:px-8';

  const article = document.createElement('main');
  article.id = 'case-study-main';
  article.className = 'w-full max-w-[680px] space-y-8';

  // Hero Summary & 3 Large Display Numerals
  const heroCard = document.createElement('section');
  heroCard.className = 'surface-card relative rounded-xl p-6 sm:p-8';
  addCartographerTicks(heroCard);

  const eyebrow = document.createElement('p');
  eyebrow.className = 'accent-warm-text font-mono text-xs tracking-[0.14em] uppercase';
  eyebrow.textContent = `${project.logCode} · ${project.date} · ${cs.readingTime}`;

  const h1 = document.createElement('h1');
  h1.className =
    'font-display type-h1 ink-primary mt-2.5 font-semibold tracking-tight [text-wrap:balance]';
  h1.textContent = project.title;

  const intro = document.createElement('p');
  intro.className = 'ink-secondary mt-4 text-base leading-relaxed [text-wrap:pretty]';
  intro.textContent = project.summary;

  const kpiGrid = document.createElement('div');
  kpiGrid.className =
    'mt-6 grid grid-cols-1 gap-3 border-y border-dotted border-[rgba(226,185,111,0.28)] py-5 sm:grid-cols-3';
  for (const kpi of cs.kpis) {
    const kpiBox = document.createElement('div');
    kpiBox.className = 'rounded-lg border border-[rgba(244,240,230,0.12)] bg-[rgba(7,11,18,0.82)] p-3.5';
    const num = document.createElement('p');
    num.className = 'font-display accent-text text-3xl leading-none font-semibold';
    num.textContent = kpi.numeral;
    const lbl = document.createElement('p');
    lbl.className = 'ink-secondary mt-1.5 font-mono text-xs';
    lbl.textContent = kpi.label;
    kpiBox.append(num, lbl);
    kpiGrid.append(kpiBox);
  }

  const tagsRow = document.createElement('ul');
  tagsRow.className = 'mt-5 flex flex-wrap gap-1.5';
  for (const t of project.tags) {
    const li = document.createElement('li');
    li.className =
      'ink-secondary rounded-md border border-[rgba(226,185,111,0.20)] bg-white/5 px-2.5 py-1 font-mono text-xs';
    li.textContent = t;
    tagsRow.append(li);
  }

  heroCard.append(eyebrow, h1, intro, kpiGrid, tagsRow);
  article.append(heroCard);

  const sectionAnchors: { id: string; label: string; el: HTMLElement }[] = [];

  const createLogSection = (
    id: string,
    numTag: string,
    title: string,
  ): HTMLElement => {
    const sec = document.createElement('section');
    sec.id = id;
    sec.className = 'surface-card rounded-xl p-6 sm:p-7 scroll-mt-24';

    const cap = document.createElement('p');
    cap.className = 'accent-warm-text font-mono text-xs tracking-[0.14em] uppercase';
    cap.textContent = numTag;

    const h2 = document.createElement('h2');
    h2.className = 'font-display type-h2 ink-primary mt-1.5 font-semibold tracking-tight';
    h2.textContent = title;

    sec.append(cap, h2);
    sectionAnchors.push({ id, label: `${numTag} ${title}`, el: sec });
    return sec;
  };

  // 01 · Problem & Constraints
  const s1 = createLogSection('log-problem', '01', 'Problem & Constraints');
  for (const pText of cs.problemParagraphs) {
    const p = document.createElement('p');
    p.className = 'ink-secondary mt-3.5 text-sm leading-relaxed sm:text-base [text-wrap:pretty]';
    p.textContent = pText;
    s1.append(p);
  }
  article.append(s1);

  // 02 · Data & Schema
  const s2 = createLogSection('log-data', '02', 'Data & Schema');
  const dataList = document.createElement('ul');
  dataList.className = 'ink-secondary mt-4 space-y-2.5 text-sm leading-relaxed sm:text-base';
  for (const item of cs.dataSchemaBullets) {
    const li = document.createElement('li');
    li.className = 'flex gap-2.5';
    const dash = document.createElement('span');
    dash.setAttribute('aria-hidden', 'true');
    dash.className = 'accent-text font-mono';
    dash.textContent = '—';
    const txt = document.createElement('span');
    txt.textContent = item;
    li.append(dash, txt);
    dataList.append(li);
  }
  s2.append(dataList);
  article.append(s2);

  // 03 · Method & Implementation (Wide SVG Diagram + Monospace Code Block)
  const s3 = createLogSection('log-method', '03', 'Method & Implementation');
  const methodP = document.createElement('p');
  methodP.className = 'ink-secondary mt-3.5 text-sm leading-relaxed sm:text-base [text-wrap:pretty]';
  methodP.textContent = cs.methodSummary;

  const figure = document.createElement('figure');
  figure.className = 'mt-5';
  const chartBox = document.createElement('div');
  chartBox.className =
    'overflow-hidden rounded-lg border border-[rgba(226,185,111,0.26)] bg-[#070B12]';
  chartBox.append(createProjectChartSvg(project.chartKind, project.chartAlt));
  const figCap = document.createElement('figcaption');
  figCap.className = 'ink-secondary mt-2 font-mono text-xs';
  figCap.textContent = project.chartCaption;
  figure.append(chartBox, figCap);

  const codeWrap = document.createElement('div');
  codeWrap.className =
    'mt-6 overflow-hidden rounded-lg border border-[rgba(244,240,230,0.16)] bg-[#070B12]';
  const codeHeader = document.createElement('div');
  codeHeader.className =
    'flex items-center justify-between border-b border-[rgba(244,240,230,0.12)] px-4 py-2 font-mono text-xs';
  const codeTitleEl = document.createElement('span');
  codeTitleEl.className = 'accent-warm-text';
  codeTitleEl.textContent = cs.codeTitle;
  const codeLang = document.createElement('span');
  codeLang.className = 'accent-text uppercase';
  codeLang.textContent = cs.codeLanguage;
  codeHeader.append(codeTitleEl, codeLang);

  const pre = document.createElement('pre');
  pre.className = 'overflow-x-auto p-4 font-mono text-xs leading-relaxed text-[#E7E3D8]';
  const codeEl = document.createElement('code');
  codeEl.textContent = cs.codeSnippet;
  pre.append(codeEl);
  codeWrap.append(codeHeader, pre);

  s3.append(methodP, figure, codeWrap);
  article.append(s3);

  // 04 · Validation & Results
  const s4 = createLogSection('log-results', '04', 'Validation & Results');
  const tableWrap = document.createElement('div');
  tableWrap.className =
    'mt-4 overflow-x-auto rounded-lg border border-[rgba(244,240,230,0.14)] bg-[rgba(7,11,18,0.82)]';
  const table = document.createElement('table');
  table.className = 'w-full min-w-[480px] border-collapse text-left font-mono text-xs';

  const thead = document.createElement('thead');
  const headRow = document.createElement('tr');
  headRow.className = 'border-b border-[rgba(244,240,230,0.14)] text-[#E2B96F]';
  for (const colTitle of ['Metric', 'Baseline', 'Delivered', 'Delta']) {
    const th = document.createElement('th');
    th.scope = 'col';
    th.className = 'px-3.5 py-2.5 font-semibold tracking-wider uppercase';
    th.textContent = colTitle;
    headRow.append(th);
  }
  thead.append(headRow);

  const tbody = document.createElement('tbody');
  for (const row of cs.validationRows) {
    const tr = document.createElement('tr');
    tr.className = 'border-b border-[rgba(244,240,230,0.08)] last:border-b-0';

    const tdMetric = document.createElement('td');
    tdMetric.className = 'ink-primary px-3.5 py-3 font-medium';
    tdMetric.textContent = row.metric;

    const tdBase = document.createElement('td');
    tdBase.className = 'ink-secondary px-3.5 py-3';
    tdBase.textContent = row.baseline;

    const tdRes = document.createElement('td');
    tdRes.className = 'ink-primary px-3.5 py-3';
    tdRes.textContent = row.result;

    const tdDelta = document.createElement('td');
    tdDelta.className = 'accent-text px-3.5 py-3 font-semibold';
    tdDelta.textContent = row.delta;

    tr.append(tdMetric, tdBase, tdRes, tdDelta);
    tbody.append(tr);
  }
  table.append(thead, tbody);
  tableWrap.append(table);

  const valNote = document.createElement('p');
  valNote.className = 'ink-secondary mt-4 text-sm leading-relaxed';
  valNote.textContent = cs.validationNote;

  s4.append(tableWrap, valNote);
  article.append(s4);

  // 05 · Assumptions, Limits & Next Steps
  const s5 = createLogSection('log-limits', '05', 'Assumptions, Limits & Next Steps');
  const limitsList = document.createElement('ul');
  limitsList.className = 'ink-secondary mt-4 space-y-2.5 text-sm leading-relaxed sm:text-base';
  for (const limitLine of cs.limitsBullets) {
    const li = document.createElement('li');
    li.className = 'flex gap-2.5';
    const dash = document.createElement('span');
    dash.setAttribute('aria-hidden', 'true');
    dash.className = 'accent-warm-text font-mono';
    dash.textContent = '—';
    const txt = document.createElement('span');
    txt.textContent = limitLine;
    li.append(dash, txt);
    limitsList.append(li);
  }
  s5.append(limitsList);
  article.append(s5);

  // 06 · Reproduce
  const s6 = createLogSection('log-reproduce', '06', 'Reproduce');
  const repList = document.createElement('ol');
  repList.className = 'ink-secondary mt-4 space-y-2.5 text-sm leading-relaxed sm:text-base';
  cs.reproduceSteps.forEach((stepLine, idx) => {
    const li = document.createElement('li');
    li.className = 'flex gap-3';
    const num = document.createElement('span');
    num.className = 'accent-text shrink-0 font-mono text-xs leading-6 font-semibold';
    num.textContent = `0${idx + 1}.`;
    const txt = document.createElement('span');
    txt.textContent = stepLine;
    li.append(num, txt);
    repList.append(li);
  });

  const repCtaRow = document.createElement('div');
  repCtaRow.className = 'mt-5 flex flex-wrap items-center gap-3';
  const repoBtn = document.createElement('a');
  repoBtn.href = project.repoUrl;
  repoBtn.target = '_blank';
  repoBtn.rel = 'noopener noreferrer';
  repoBtn.className =
    'accent-cta active:scale-[0.98] inline-flex min-h-11 items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold';
  repoBtn.append(
    codeIcon('h-4 w-4'),
    document.createTextNode(`${extractRepoDisplayLabel(project.repoUrl)} ↗`),
  );
  repCtaRow.append(repoBtn);

  s6.append(repList, repCtaRow);
  article.append(s6);

  // Bottom Prev / Next Ship's Log Navigation + Return to Voyage
  const projectIdx = PROJECTS.findIndex((p) => p.slug === project.slug);
  const prevProject = PROJECTS[(projectIdx - 1 + PROJECTS.length) % PROJECTS.length];
  const nextProject = PROJECTS[(projectIdx + 1) % PROJECTS.length];

  const footerNav = document.createElement('nav');
  footerNav.setAttribute('aria-label', "Ship's Log navigation");
  footerNav.className = 'surface-card flex flex-col gap-3 rounded-xl p-5 sm:flex-row sm:items-center sm:justify-between';

  const prevLink = document.createElement('a');
  prevLink.href = `#/log/${prevProject.slug}`;
  prevLink.className =
    'ink-secondary inline-flex min-h-10 items-center gap-2 font-mono text-xs transition-colors hover:text-[#F4F0E6]';
  prevLink.textContent = `← Prev: ${prevProject.title}`;
  prevLink.addEventListener('click', (e) => {
    e.preventDefault();
    onSelectLog(prevProject.slug);
  });

  const nextLink = document.createElement('a');
  nextLink.href = `#/log/${nextProject.slug}`;
  nextLink.className =
    'accent-text inline-flex min-h-10 items-center gap-1.5 font-mono text-xs font-semibold hover:underline';
  nextLink.append(
    document.createTextNode(`Next: ${nextProject.title}`),
    arrowRightIcon('h-3.5 w-3.5'),
  );
  nextLink.addEventListener('click', (e) => {
    e.preventDefault();
    onSelectLog(nextProject.slug);
  });

  footerNav.append(prevLink, nextLink);
  article.append(footerNav);

  // Sticky Right-Side "Log Pose" Spec & Contents Rail (Desktop >= 1024px)
  const aside = document.createElement('aside');
  aside.setAttribute('aria-label', 'Log Pose specifications and contents');
  aside.className = 'hidden w-72 shrink-0 space-y-5 lg:sticky lg:top-24 lg:block';

  const specCard = document.createElement('div');
  specCard.className = 'surface-card rounded-xl p-5';
  const specTitle = document.createElement('p');
  specTitle.className = 'accent-warm-text font-mono text-xs tracking-[0.14em] uppercase';
  specTitle.textContent = 'LOG POSE SPECS';
  specCard.append(specTitle);

  const specDl = document.createElement('dl');
  specDl.className = 'mt-3.5 space-y-3 text-xs';
  const specRows: readonly [string, string][] = [
    ['Dataset', cs.datasetMeta],
    ['Timeframe', cs.timeframeMeta],
    ['Stack', cs.stackMeta],
    ['Key Result', cs.keyResultMeta],
  ];
  for (const [k, v] of specRows) {
    const row = document.createElement('div');
    row.className = 'border-t border-dotted border-[rgba(226,185,111,0.22)] pt-2.5';
    const dt = document.createElement('dt');
    dt.className = 'accent-warm-text font-mono uppercase';
    dt.textContent = k;
    const dd = document.createElement('dd');
    dd.className = 'ink-primary mt-0.5 leading-snug';
    dd.textContent = v;
    row.append(dt, dd);
    specDl.append(row);
  }
  specCard.append(specDl);

  const tocCard = document.createElement('nav');
  tocCard.setAttribute('aria-label', 'Log sections');
  tocCard.className = 'surface-card rounded-xl p-5';
  const tocTitle = document.createElement('p');
  tocTitle.className = 'accent-warm-text font-mono text-xs tracking-[0.14em] uppercase';
  tocTitle.textContent = 'CONTENTS';
  tocCard.append(tocTitle);

  const tocList = document.createElement('ul');
  tocList.className = 'mt-3 space-y-1.5';
  for (const anchor of sectionAnchors) {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className =
      'ink-secondary w-full cursor-pointer rounded-md px-2 py-1.5 text-left font-mono text-xs transition-colors hover:bg-white/6 hover:text-[#F4F0E6]';
    btn.textContent = anchor.label;
    btn.addEventListener('click', () => {
      anchor.el.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    });
    li.append(btn);
    tocList.append(li);
  }
  tocCard.append(tocList);

  aside.append(specCard, tocCard);
  container.append(article, aside);
  wrapper.append(container);

  return wrapper;
}
