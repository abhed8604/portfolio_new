import {
  PROFILE,
  PROJECTS,
  type ProjectEntry,
} from '../data/portfolio';
import { createProjectChartSvg } from './charts';
import {
  addCartographerTicks,
  arrowRightIcon,
  checkIcon,
  codeIcon,
  copyIcon,
  downloadIcon,
} from './icons';

export interface CaseStudyOptions {
  readonly project: ProjectEntry;
  readonly onBackToVoyage: () => void;
  readonly onSelectLog: (slug: string) => void;
}

export interface CaseStudyHandle {
  readonly element: HTMLElement;
  readonly dispose: () => void;
}

const SQL_KEYWORDS = new Set([
  'MERGE', 'INTO', 'USING', 'ON', 'AND', 'OR', 'WHEN', 'MATCHED', 'NOT',
  'THEN', 'UPDATE', 'SET', 'BY', 'TARGET', 'INSERT', 'VALUES', 'AS',
  'SELECT', 'FROM', 'WHERE', 'JOIN', 'LEFT', 'INNER', 'GROUP', 'ORDER',
]);

const PY_KEYWORDS = new Set([
  'from', 'import', 'as', 'for', 'in', 'if', 'else', 'elif', 'return',
  'def', 'class', 'with', 'True', 'False', 'None', 'and', 'or', 'not',
]);

/**
 * Lightweight zero-dependency tokenizer creating safe text/span DOM nodes
 * (never injects raw HTML) for SQL and Python snippets.
 */
function renderHighlightedCode(
  codeEl: HTMLElement,
  snippet: string,
  language: string,
): void {
  const isSql = language.toLowerCase() === 'sql';
  const keywords = isSql ? SQL_KEYWORDS : PY_KEYWORDS;
  const lines = snippet.split('\n');

  const tokenRe = isSql
    ? /(--.*$|'[^']*'|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/g
    : /(#.*$|f?"[^"]*"|'[^']*'|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/g;

  lines.forEach((line, lineIdx) => {
    let lastIndex = 0;
    tokenRe.lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = tokenRe.exec(line)) !== null) {
      if (match.index > lastIndex) {
        codeEl.append(document.createTextNode(line.slice(lastIndex, match.index)));
      }
      const tok = match[0];
      const nextChar = line[tokenRe.lastIndex] ?? '';
      let cls: string | null = null;

      if ((isSql && tok.startsWith('--')) || (!isSql && tok.startsWith('#'))) {
        cls = 'tok-com';
      } else if (tok.startsWith('"') || tok.startsWith("'") || tok.startsWith('f"')) {
        cls = 'tok-str';
      } else if (/^\d/.test(tok)) {
        cls = 'tok-num';
      } else if (keywords.has(isSql ? tok.toUpperCase() : tok)) {
        cls = 'tok-kw';
      } else if (nextChar === '(') {
        cls = 'tok-fn';
      }

      if (cls) {
        const span = document.createElement('span');
        span.className = cls;
        span.textContent = tok;
        codeEl.append(span);
      } else {
        codeEl.append(document.createTextNode(tok));
      }
      lastIndex = tokenRe.lastIndex;
    }

    if (lastIndex < line.length) {
      codeEl.append(document.createTextNode(line.slice(lastIndex)));
    }
    if (lineIdx < lines.length - 1) {
      codeEl.append(document.createTextNode('\n'));
    }
  });
}

export function createCaseStudyView(options: CaseStudyOptions): CaseStudyHandle {
  const { project, onBackToVoyage, onSelectLog } = options;
  const cs = project.caseStudy;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const wrapper = document.createElement('div');
  wrapper.id = 'case-study-view';
  wrapper.className = 'log-view-enter relative z-20 min-h-[100dvh]';

  // Sticky Top Chart Room Bar + 2px Reading Progress Hairline
  const topBar = document.createElement('header');
  topBar.className =
    'sticky top-0 z-30 border-b border-[rgba(244,240,230,0.14)] bg-[rgba(9,13,21,0.96)] px-4 py-2.5 backdrop-blur-md sm:px-6 lg:px-8';

  const barInner = document.createElement('div');
  barInner.className = 'mx-auto flex max-w-6xl items-center justify-between gap-2.5';

  const backBtn = document.createElement('a');
  backBtn.href = '#projects';
  backBtn.className =
    'accent-warm-text tactile-press inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg border border-[rgba(244,240,230,0.16)] bg-white/5 px-2.5 py-1.5 font-mono text-xs font-semibold whitespace-nowrap transition-colors hover:bg-white/10 sm:px-3';
  backBtn.textContent = '← Back to Voyage';
  backBtn.addEventListener('click', (e) => {
    e.preventDefault();
    onBackToVoyage();
  });

  // Trimmed breadcrumb so tablet/desktop never repeats or clips long title
  const barTitle = document.createElement('p');
  barTitle.className =
    'ink-secondary hidden truncate font-mono text-xs tracking-wider uppercase md:block';
  barTitle.textContent = project.logCode;

  const topBarRight = document.createElement('div');
  topBarRight.className = 'flex shrink-0 items-center gap-2';

  const topRepoBtn = document.createElement('a');
  topRepoBtn.href = project.repoUrl;
  topRepoBtn.target = '_blank';
  topRepoBtn.rel = 'noopener noreferrer';
  topRepoBtn.className =
    'ink-primary tactile-press inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[rgba(244,240,230,0.16)] bg-white/5 px-2.5 py-1.5 font-mono text-xs font-medium whitespace-nowrap transition-colors hover:border-[#E2B96F]/55 hover:text-[#E2B96F]';
  topRepoBtn.append(
    codeIcon('accent-warm-text h-3.5 w-3.5 shrink-0'),
    document.createTextNode('GitHub ↗'),
  );

  const resumeLink = document.createElement('a');
  resumeLink.href = PROFILE.resumeUrl;
  resumeLink.target = '_blank';
  resumeLink.rel = 'noopener noreferrer';
  resumeLink.className =
    'ink-primary tactile-press inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[rgba(244,240,230,0.16)] bg-white/5 px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors hover:border-[#E2B96F]/55 hover:text-[#E2B96F]';
  resumeLink.append(
    downloadIcon('accent-warm-text h-3.5 w-3.5 shrink-0'),
    document.createTextNode('Resume'),
  );

  topBarRight.append(topRepoBtn, resumeLink);
  barInner.append(backBtn, barTitle, topBarRight);
  topBar.append(barInner);

  const readProgressBar = document.createElement('div');
  readProgressBar.setAttribute('aria-hidden', 'true');
  readProgressBar.className =
    'pointer-events-none absolute right-0 bottom-0 left-0 h-[2px] origin-left scale-x-0 bg-[#E2B96F]';
  topBar.append(readProgressBar);
  wrapper.append(topBar);

  // Page Container (680px Reading Column + Sticky Right Log Pose Rail)
  const container = document.createElement('div');
  container.className =
    'mx-auto flex max-w-6xl flex-col gap-8 px-4 pt-6 pb-24 sm:px-6 sm:pt-8 lg:flex-row lg:items-start lg:justify-between lg:gap-10 lg:px-8';

  const article = document.createElement('main');
  article.id = 'case-study-main';
  article.className = 'w-full min-w-0 max-w-[680px] space-y-6 sm:space-y-8';

  // Hero Summary & Compact 3-Column KPI Strip (keeps Section 01 visible above fold on 390px)
  const heroCard = document.createElement('section');
  heroCard.className = 'surface-card relative rounded-xl p-5 sm:p-7';
  addCartographerTicks(heroCard);

  const eyebrow = document.createElement('p');
  eyebrow.className = 'accent-warm-text kpi-num font-mono text-xs tracking-[0.14em] uppercase';
  eyebrow.textContent = `${project.logCode} · ${project.date} · ${cs.readingTime}`;

  const h1 = document.createElement('h1');
  h1.className =
    'font-display type-h1 ink-primary mt-2 font-semibold tracking-tight [text-wrap:balance]';
  h1.textContent = project.title;

  const intro = document.createElement('p');
  intro.className = 'ink-secondary mt-3 text-sm leading-relaxed sm:text-base [text-wrap:pretty]';
  intro.textContent = project.summary;

  const kpiGrid = document.createElement('div');
  kpiGrid.className =
    'mt-4 grid grid-cols-3 gap-2 border-y border-dotted border-[rgba(226,185,111,0.28)] py-3.5 sm:mt-5 sm:gap-3 sm:py-4';
  for (const kpi of cs.kpis) {
    const kpiBox = document.createElement('div');
    kpiBox.className =
      'rounded-lg border border-[rgba(244,240,230,0.12)] bg-[rgba(7,11,18,0.82)] p-2.5 sm:p-3.5';
    const num = document.createElement('p');
    num.className =
      'font-display kpi-num accent-warm-text text-xl leading-none font-semibold sm:text-3xl';
    num.textContent = kpi.numeral;
    const lbl = document.createElement('p');
    lbl.className = 'ink-secondary mt-1 font-mono text-[11px] leading-tight sm:text-xs';
    lbl.textContent = kpi.label;
    kpiBox.append(num, lbl);
    kpiGrid.append(kpiBox);
  }

  const tagsRow = document.createElement('ul');
  tagsRow.className = 'mt-4 flex flex-wrap gap-1.5';
  for (const t of project.tags) {
    const li = document.createElement('li');
    li.className =
      'ink-secondary rounded-md border border-[rgba(226,185,111,0.20)] bg-white/5 px-2.5 py-0.5 font-mono text-xs';
    li.textContent = t;
    tagsRow.append(li);
  }

  heroCard.append(eyebrow, h1, intro, kpiGrid, tagsRow);
  article.append(heroCard);

  // Mobile/Tablet (<1024px) 3x2 jump pill grid (zero horizontal overflow)
  const mobileJumpBar = document.createElement('nav');
  mobileJumpBar.setAttribute('aria-label', 'Jump to section');
  mobileJumpBar.className =
    'grid grid-cols-3 gap-1.5 lg:hidden';
  article.append(mobileJumpBar);

  const sectionAnchors: {
    id: string;
    shortTag: string;
    shortLabel: string;
    label: string;
    el: HTMLElement;
  }[] = [];

  const SHORT_LOG_LABELS: Record<string, string> = {
    '01': '01 Problem',
    '02': '02 Data',
    '03': '03 Method',
    '04': '04 Results',
    '05': '05 Limits',
    '06': '06 Code',
  };

  const createLogSection = (
    id: string,
    numTag: string,
    title: string,
  ): HTMLElement => {
    const sec = document.createElement('section');
    sec.id = id;
    sec.className = 'surface-card min-w-0 rounded-xl p-5 sm:p-7 scroll-mt-20';

    const cap = document.createElement('p');
    cap.className = 'accent-warm-text font-mono text-xs tracking-[0.14em] uppercase';
    cap.textContent = numTag;

    const h2 = document.createElement('h2');
    h2.className = 'font-display type-h2 ink-primary mt-1 font-semibold tracking-tight';
    h2.textContent = title;

    sec.append(cap, h2);
    sectionAnchors.push({
      id,
      shortTag: numTag,
      shortLabel: SHORT_LOG_LABELS[numTag] ?? `${numTag} ${title}`,
      label: `${numTag} ${title}`,
      el: sec,
    });
    return sec;
  };

  // 01 · Problem & Constraints
  const s1 = createLogSection('log-problem', '01', 'Problem & Constraints');
  for (const pText of cs.problemParagraphs) {
    const p = document.createElement('p');
    p.className = 'ink-secondary mt-3 text-sm leading-relaxed sm:text-base [text-wrap:pretty]';
    p.textContent = pText;
    s1.append(p);
  }
  article.append(s1);

  // 02 · Data & Schema
  const s2 = createLogSection('log-data', '02', 'Data & Schema');
  const dataList = document.createElement('ul');
  dataList.className = 'ink-secondary mt-3.5 space-y-2.5 text-sm leading-relaxed sm:text-base';
  for (const item of cs.dataSchemaBullets) {
    const li = document.createElement('li');
    li.className = 'flex gap-2.5';
    const dash = document.createElement('span');
    dash.setAttribute('aria-hidden', 'true');
    dash.className = 'accent-warm-text font-mono';
    dash.textContent = '—';
    const txt = document.createElement('span');
    txt.textContent = item;
    li.append(dash, txt);
    dataList.append(li);
  }
  s2.append(dataList);
  article.append(s2);

  // 03 · Method & Implementation (KEY TRADEOFF + SVG Plate + Syntax-Tinted Code)
  const s3 = createLogSection('log-method', '03', 'Method & Implementation');
  const methodP = document.createElement('p');
  methodP.className = 'ink-secondary mt-3 text-sm leading-relaxed sm:text-base [text-wrap:pretty]';
  methodP.textContent = cs.methodSummary;

  const tradeoffBox = document.createElement('aside');
  tradeoffBox.className =
    'mt-4 rounded-r-lg border-l-2 border-[#E2B96F] bg-white/[0.03] px-4 py-3';
  const tradeoffTag = document.createElement('p');
  tradeoffTag.className = 'accent-warm-text font-mono text-[11px] font-semibold tracking-[0.12em] uppercase';
  tradeoffTag.textContent = 'KEY TRADEOFF';
  const tradeoffText = document.createElement('p');
  tradeoffText.className = 'ink-primary mt-1 text-sm leading-relaxed';
  tradeoffText.textContent = cs.keyTradeoff;
  tradeoffBox.append(tradeoffTag, tradeoffText);

  const chartBox = document.createElement('div');
  chartBox.className =
    'mt-5 overflow-hidden rounded-lg border border-[rgba(226,185,111,0.26)] bg-[#070B12]';
  chartBox.append(createProjectChartSvg(project.chartKind, project.chartAlt));

  const codeWrap = document.createElement('div');
  codeWrap.className =
    'mt-5 min-w-0 overflow-hidden rounded-lg border border-[rgba(244,240,230,0.16)] bg-[#070B12]';
  const codeHeader = document.createElement('div');
  codeHeader.className =
    'flex items-center justify-between gap-2 border-b border-[rgba(244,240,230,0.12)] px-4 py-2 font-mono text-xs';
  const codeTitleEl = document.createElement('span');
  codeTitleEl.className = 'accent-warm-text min-w-0 truncate';
  codeTitleEl.textContent = cs.codeTitle;

  const codeActions = document.createElement('div');
  codeActions.className = 'flex shrink-0 items-center gap-2.5';
  const codeLang = document.createElement('span');
  codeLang.className = 'ink-secondary uppercase';
  codeLang.textContent = cs.codeLanguage;

  const copyCodeBtn = document.createElement('button');
  copyCodeBtn.type = 'button';
  copyCodeBtn.className =
    'ink-primary tactile-press inline-flex cursor-pointer items-center gap-1 rounded border border-white/15 bg-white/5 px-2 py-0.5 text-[11px] hover:border-[#E2B96F]/55';
  copyCodeBtn.append(copyIcon('h-3 w-3'), document.createTextNode('Copy'));

  let codeCopyTimer: number | null = null;
  copyCodeBtn.addEventListener('click', () => {
    const showCopied = () => {
      if (codeCopyTimer !== null) window.clearTimeout(codeCopyTimer);
      copyCodeBtn.replaceChildren(checkIcon('accent-warm-text h-3 w-3'), document.createTextNode('Copied'));
      codeCopyTimer = window.setTimeout(() => {
        codeCopyTimer = null;
        copyCodeBtn.replaceChildren(copyIcon('h-3 w-3'), document.createTextNode('Copy'));
      }, 2000);
    };
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(cs.codeSnippet).then(showCopied).catch(showCopied);
    } else {
      showCopied();
    }
  });

  codeActions.append(codeLang, copyCodeBtn);
  codeHeader.append(codeTitleEl, codeActions);

  const pre = document.createElement('pre');
  pre.className =
    'overflow-x-auto whitespace-pre p-4 font-mono text-xs leading-relaxed text-[#E7E3D8]';
  const codeEl = document.createElement('code');
  codeEl.className = 'block w-max min-w-full whitespace-pre';
  renderHighlightedCode(codeEl, cs.codeSnippet, cs.codeLanguage);
  pre.append(codeEl);
  codeWrap.append(codeHeader, pre);

  s3.append(methodP, tradeoffBox, chartBox, codeWrap);
  article.append(s3);

  // 04 · Validation & Results (Stacked cards on <640px; 4-col table on >=640px)
  const s4 = createLogSection('log-results', '04', 'Validation & Results');

  const mobileCards = document.createElement('div');
  mobileCards.className = 'mt-4 space-y-2.5 sm:hidden';
  for (const row of cs.validationRows) {
    const card = document.createElement('div');
    card.className =
      'rounded-lg border border-[rgba(244,240,230,0.14)] bg-[rgba(7,11,18,0.82)] p-3.5';

    const topRow = document.createElement('div');
    topRow.className = 'flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5';
    const mTitle = document.createElement('p');
    mTitle.className = 'ink-primary font-sans text-xs font-semibold';
    mTitle.textContent = row.metric;
    const deltaBadge = document.createElement('span');
    deltaBadge.className =
      'accent-warm-text kpi-num w-fit max-w-full rounded border border-[rgba(226,185,111,0.34)] bg-[rgba(226,185,111,0.10)] px-2 py-0.5 font-mono text-[11px] font-semibold';
    deltaBadge.textContent = row.delta;
    topRow.append(mTitle, deltaBadge);

    const compareGrid = document.createElement('div');
    compareGrid.className = 'mt-2.5 grid grid-cols-2 gap-2 border-t border-white/10 pt-2 font-mono text-[11px]';

    const baseCol = document.createElement('div');
    const baseLbl = document.createElement('p');
    baseLbl.className = 'ink-secondary text-[10px] uppercase tracking-wider';
    baseLbl.textContent = 'Baseline';
    const baseVal = document.createElement('p');
    baseVal.className = 'ink-secondary mt-0.5 leading-snug';
    baseVal.textContent = row.baseline;
    baseCol.append(baseLbl, baseVal);

    const resCol = document.createElement('div');
    const resLbl = document.createElement('p');
    resLbl.className = 'accent-warm-text text-[10px] uppercase tracking-wider';
    resLbl.textContent = 'Delivered';
    const resVal = document.createElement('p');
    resVal.className = 'ink-primary mt-0.5 leading-snug';
    resVal.textContent = row.result;
    resCol.append(resLbl, resVal);

    compareGrid.append(baseCol, resCol);
    card.append(topRow, compareGrid);
    mobileCards.append(card);
  }

  const tableWrap = document.createElement('div');
  tableWrap.className =
    'mt-4 hidden overflow-hidden rounded-lg border border-[rgba(244,240,230,0.14)] bg-[rgba(7,11,18,0.82)] sm:block';
  const table = document.createElement('table');
  table.className = 'w-full table-fixed border-collapse text-left font-mono text-xs';

  const colgroup = document.createElement('colgroup');
  for (const wClass of ['w-[22%]', 'w-[26%]', 'w-[26%]', 'w-[26%]']) {
    const col = document.createElement('col');
    col.className = wClass;
    colgroup.append(col);
  }
  table.append(colgroup);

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
    tdMetric.className = 'ink-primary break-words px-3.5 py-3 align-top font-medium';
    tdMetric.textContent = row.metric;

    const tdBase = document.createElement('td');
    tdBase.className = 'ink-secondary break-words px-3.5 py-3 align-top';
    tdBase.textContent = row.baseline;

    const tdRes = document.createElement('td');
    tdRes.className = 'ink-primary break-words px-3.5 py-3 align-top';
    tdRes.textContent = row.result;

    const tdDelta = document.createElement('td');
    tdDelta.className = 'accent-warm-text kpi-num break-words px-3.5 py-3 align-top font-semibold';
    tdDelta.textContent = row.delta;

    tr.append(tdMetric, tdBase, tdRes, tdDelta);
    tbody.append(tr);
  }
  table.append(thead, tbody);
  tableWrap.append(table);

  const valNote = document.createElement('p');
  valNote.className = 'ink-secondary mt-3.5 text-sm leading-relaxed';
  valNote.textContent = cs.validationNote;

  s4.append(mobileCards, tableWrap, valNote);
  article.append(s4);

  // 05 · Assumptions, Limits & Next Steps
  const s5 = createLogSection('log-limits', '05', 'Assumptions, Limits & Next Steps');
  const limitsList = document.createElement('ul');
  limitsList.className = 'ink-secondary mt-3.5 space-y-2.5 text-sm leading-relaxed sm:text-base';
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
  repList.className = 'ink-secondary mt-3.5 space-y-2.5 text-sm leading-relaxed sm:text-base';
  cs.reproduceSteps.forEach((stepLine, idx) => {
    const li = document.createElement('li');
    li.className = 'flex gap-3';
    const num = document.createElement('span');
    num.className = 'accent-warm-text kpi-num shrink-0 font-mono text-xs leading-6 font-semibold';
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
    'accent-cta tactile-press inline-flex min-h-11 items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold';
  repoBtn.append(codeIcon('h-4 w-4'), document.createTextNode('View Source on GitHub ↗'));
  repCtaRow.append(repoBtn);

  s6.append(repList, repCtaRow);
  article.append(s6);

  // Balanced Symmetric Prev / Next Ship's Log Switcher
  const projectIdx = PROJECTS.findIndex((p) => p.slug === project.slug);
  const prevProject = PROJECTS[(projectIdx - 1 + PROJECTS.length) % PROJECTS.length];
  const nextProject = PROJECTS[(projectIdx + 1) % PROJECTS.length];

  const footerNav = document.createElement('nav');
  footerNav.setAttribute('aria-label', "Ship's Log navigation");
  footerNav.className = 'grid grid-cols-1 gap-3 sm:grid-cols-2';

  const makeLogSwitchCard = (
    targetProj: ProjectEntry,
    eyebrowText: string,
    alignRight: boolean,
  ): HTMLAnchorElement => {
    const a = document.createElement('a');
    a.href = `#/log/${targetProj.slug}`;
    a.className = `surface-card tactile-press flex flex-col justify-between rounded-xl p-4 transition-colors hover:border-[#E2B96F]/55 ${alignRight ? 'sm:text-right sm:items-end' : ''}`;
    const eye = document.createElement('span');
    eye.className = 'accent-warm-text font-mono text-[11px] font-semibold tracking-wider uppercase';
    eye.textContent = eyebrowText;
    const ttl = document.createElement('span');
    ttl.className = 'ink-primary mt-1 inline-flex items-center gap-1.5 text-sm font-semibold';
    ttl.textContent = targetProj.shortTitle;
    if (alignRight) {
      ttl.append(arrowRightIcon('accent-warm-text h-3.5 w-3.5 shrink-0'));
    }
    a.append(eye, ttl);
    a.addEventListener('click', (e) => {
      e.preventDefault();
      onSelectLog(targetProj.slug);
    });
    return a;
  };

  footerNav.append(
    makeLogSwitchCard(prevProject, '← PREVIOUS LOG', false),
    makeLogSwitchCard(nextProject, 'NEXT LOG →', true),
  );
  article.append(footerNav);

  // Populate <1024px jump bar + Desktop Sticky Sidebar (lean specs + live ScrollSpy TOC)
  const aside = document.createElement('aside');
  aside.setAttribute('aria-label', 'Log Pose specifications and contents');
  aside.className = 'hidden w-72 shrink-0 space-y-5 lg:sticky lg:top-20 lg:block';

  const specCard = document.createElement('div');
  specCard.className = 'surface-card rounded-xl p-5';
  const specTitle = document.createElement('p');
  specTitle.className = 'accent-warm-text font-mono text-xs tracking-[0.14em] uppercase';
  specTitle.textContent = 'LOG POSE SPECS';
  specCard.append(specTitle);

  const specDl = document.createElement('dl');
  specDl.className = 'mt-3.5 space-y-3 text-xs';
  const specRows: readonly [string, string][] = [
    ['Role / Scope', cs.roleScope],
    ['Dataset', cs.datasetMeta],
    ['Date', cs.timeframeMeta],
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
  const sourceRow = document.createElement('div');
  sourceRow.className = 'border-t border-dotted border-[rgba(226,185,111,0.22)] pt-2.5';
  const sourceDt = document.createElement('dt');
  sourceDt.className = 'accent-warm-text font-mono uppercase';
  sourceDt.textContent = 'Source Code';
  const sourceDd = document.createElement('dd');
  sourceDd.className = 'mt-1';
  const sideRepoLink = document.createElement('a');
  sideRepoLink.href = project.repoUrl;
  sideRepoLink.target = '_blank';
  sideRepoLink.rel = 'noopener noreferrer';
  sideRepoLink.className =
    'ink-primary inline-flex items-center gap-1.5 font-mono text-xs underline-offset-2 hover:text-[#E2B96F] hover:underline';
  sideRepoLink.append(codeIcon('accent-warm-text h-3.5 w-3.5'), document.createTextNode('GitHub Repository ↗'));
  sourceDd.append(sideRepoLink);
  sourceRow.append(sourceDt, sourceDd);
  specDl.append(sourceRow);
  specCard.append(specDl);

  const tocCard = document.createElement('nav');
  tocCard.setAttribute('aria-label', 'Log sections');
  tocCard.className = 'surface-card rounded-xl p-5';
  const tocTitle = document.createElement('p');
  tocTitle.className = 'accent-warm-text font-mono text-xs tracking-[0.14em] uppercase';
  tocTitle.textContent = 'CONTENTS';
  tocCard.append(tocTitle);

  const tocList = document.createElement('ul');
  tocList.className = 'mt-3 space-y-1';
  const tocButtons: HTMLButtonElement[] = [];
  const jumpButtons: HTMLButtonElement[] = [];

  const setActiveAnchor = (activeIdx: number): void => {
    tocButtons.forEach((btn, idx) => {
      const active = idx === activeIdx;
      btn.className = active
        ? 'log-toc-btn w-full cursor-pointer rounded-md border-l-2 border-[#E2B96F] bg-white/[0.06] px-2.5 py-1.5 text-left font-mono text-xs font-semibold text-[#F4F0E6] transition-colors'
        : 'log-toc-btn ink-secondary w-full cursor-pointer rounded-md border-l-2 border-transparent px-2.5 py-1.5 text-left font-mono text-xs transition-colors hover:bg-white/6 hover:text-[#F4F0E6]';
    });
    jumpButtons.forEach((btn, idx) => {
      const active = idx === activeIdx;
      btn.className = active
        ? 'cursor-pointer truncate rounded-lg border border-[#E2B96F]/70 bg-[#E2B96F]/10 px-2.5 py-2 text-center font-mono text-[11px] font-semibold text-[#E2B96F] transition-colors'
        : 'ink-secondary cursor-pointer truncate rounded-lg border border-white/12 bg-[rgba(9,13,21,0.88)] px-2.5 py-2 text-center font-mono text-[11px] transition-colors hover:border-[#E2B96F]/45 hover:text-[#F4F0E6]';
    });
  };

  sectionAnchors.forEach((anchor) => {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className =
      'log-toc-btn ink-secondary w-full cursor-pointer rounded-md border-l-2 border-transparent px-2.5 py-1.5 text-left font-mono text-xs transition-colors hover:bg-white/6 hover:text-[#F4F0E6]';
    btn.textContent = anchor.label;
    btn.addEventListener('click', () => {
      anchor.el.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    });
    li.append(btn);
    tocList.append(li);
    tocButtons.push(btn);

    const jumpBtn = document.createElement('button');
    jumpBtn.type = 'button';
    jumpBtn.className =
      'ink-secondary cursor-pointer truncate rounded-lg border border-white/12 bg-[rgba(9,13,21,0.88)] px-2.5 py-2 text-center font-mono text-[11px] transition-colors hover:border-[#E2B96F]/45 hover:text-[#F4F0E6]';
    jumpBtn.textContent = anchor.shortLabel;
    jumpBtn.addEventListener('click', () => {
      anchor.el.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    });
    mobileJumpBar.append(jumpBtn);
    jumpButtons.push(jumpBtn);
  });

  if (sectionAnchors.length > 0) {
    setActiveAnchor(0);
  }

  tocCard.append(tocList);
  aside.append(specCard, tocCard);
  container.append(article, aside);
  wrapper.append(container);

  // Reading progress hairline + active section ScrollSpy
  let scrollRafPending = false;
  const updateReadProgress = (): void => {
    scrollRafPending = false;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    readProgressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
  };
  const onScroll = (): void => {
    if (!scrollRafPending) {
      scrollRafPending = true;
      requestAnimationFrame(updateReadProgress);
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  updateReadProgress();

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          const idx = sectionAnchors.findIndex((a) => a.el === entry.target);
          if (idx >= 0) setActiveAnchor(idx);
        }
      }
    },
    { rootMargin: '-22% 0px -65% 0px', threshold: 0 },
  );
  for (const anchor of sectionAnchors) {
    observer.observe(anchor.el);
  }

  return {
    element: wrapper,
    dispose(): void {
      if (codeCopyTimer !== null) {
        window.clearTimeout(codeCopyTimer);
        codeCopyTimer = null;
      }
      window.removeEventListener('scroll', onScroll);
      observer.disconnect();
    },
  };
}
