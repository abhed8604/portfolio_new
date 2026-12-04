import { CHAPTERS } from '../config/chapters';
import {
  ACHIEVEMENT_TILES,
  EDUCATION,
  EVIDENCE_COLUMNS,
  extractRepoDisplayLabel,
  HERO_PROOF_STRIP,
  PROFILE,
  PROJECTS,
  SECONDARY_STACK_LINE,
  TOOLKIT_MATRIX,
  WORK_EXPERIENCE,
} from '../data/portfolio';
import type { NavSectionId } from '../scroll/chapters';
import { createProjectChartSvg } from './charts';
import {
  addCartographerTicks,
  arrowRightIcon,
  chevronRightIcon,
  codeIcon,
  downloadIcon,
  externalLinkIcon,
} from './icons';

function createSectionHeader(eyebrow: string, title: string): HTMLElement {
  const wrap = document.createElement('div');
  wrap.className = 'mb-4';

  const cap = document.createElement('p');
  cap.className =
    'accent-warm-text hero-copy-shadow font-mono text-xs font-medium tracking-[0.14em] uppercase';
  cap.textContent = eyebrow;

  const h2 = document.createElement('h2');
  h2.className =
    'font-display type-h2 hero-copy-shadow ink-primary mt-1.5 font-semibold tracking-tight [text-wrap:balance]';
  h2.textContent = title;

  wrap.append(cap, h2);
  return wrap;
}

export function createHeroSection(onViewProjects?: () => void): HTMLElement {
  const heroSection = document.createElement('section');
  heroSection.id = CHAPTERS[0].sectionId;
  heroSection.dataset.chapter = '0';
  heroSection.className =
    'flex min-h-[calc(100dvh-76px)] max-w-[520px] flex-col justify-start pt-20 pb-12 sm:justify-center sm:pt-24 sm:pb-16';

  const eyebrow = document.createElement('p');
  eyebrow.className =
    'accent-warm-text hero-copy-shadow font-mono text-xs font-medium tracking-[0.14em] uppercase';
  eyebrow.textContent = CHAPTERS[0].eyebrow;

  // Dot strictly anchored inline with text so it never wraps onto its own line
  const statusPill = document.createElement('div');
  statusPill.className =
    'surface-pill ink-primary mt-3 inline-flex w-fit max-w-full items-center gap-2.5 rounded-md px-3 py-1.5 font-mono text-xs leading-snug tracking-wide';
  const statusDot = document.createElement('span');
  statusDot.setAttribute('aria-hidden', 'true');
  statusDot.className = 'accent-dot h-2 w-2 shrink-0 rounded-full';
  const statusText = document.createElement('span');
  statusText.className = 'min-w-0';
  statusText.textContent = PROFILE.status;
  statusPill.append(statusDot, statusText);

  const h1 = document.createElement('h1');
  h1.className =
    'font-display type-h1 hero-copy-shadow ink-primary mt-4 font-semibold tracking-tight [text-wrap:balance]';
  h1.textContent = PROFILE.headline;

  const bioP = document.createElement('p');
  bioP.className =
    'hero-copy-shadow ink-primary mt-4 max-w-[46ch] text-base leading-relaxed opacity-95 [text-wrap:pretty]';
  bioP.textContent = PROFILE.bio;

  const ctaRow = document.createElement('div');
  ctaRow.className = 'mt-6 flex flex-wrap items-center gap-3';

  const primaryCta = document.createElement('a');
  primaryCta.href = '#projects';
  primaryCta.className =
    'accent-cta active:scale-[0.98] inline-flex min-h-11 items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold shadow-lg';
  primaryCta.append(document.createTextNode('View Projects'), arrowRightIcon('h-4 w-4'));
  if (onViewProjects) {
    primaryCta.addEventListener('click', (e) => {
      e.preventDefault();
      onViewProjects();
    });
  }

  const secondaryCta = document.createElement('a');
  secondaryCta.href = PROFILE.resumeUrl;
  secondaryCta.download = '';
  secondaryCta.className =
    'surface-card ink-primary active:scale-[0.98] inline-flex min-h-11 items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium transition-colors hover:border-[#E2B96F]/55';
  secondaryCta.append(
    downloadIcon('accent-warm-text h-4 w-4 shrink-0'),
    document.createTextNode('Download Resume'),
  );

  ctaRow.append(primaryCta, secondaryCta);

  // Crisp 3-Number Mono Proof Strip above the fold
  const proofStrip = document.createElement('p');
  proofStrip.className =
    'hero-copy-shadow ink-secondary mt-5 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-xs tracking-wide';
  HERO_PROOF_STRIP.forEach((metric, idx) => {
    if (idx > 0) {
      const sep = document.createElement('span');
      sep.setAttribute('aria-hidden', 'true');
      sep.className = 'accent-warm-text';
      sep.textContent = '·';
      proofStrip.append(sep);
    }
    const item = document.createElement('span');
    item.className = idx === 0 ? 'ink-primary font-medium' : '';
    item.textContent = metric;
    proofStrip.append(item);
  });

  heroSection.append(eyebrow, statusPill, h1, bioP, ctaRow, proofStrip);
  return heroSection;
}

export function createProjectsSection(
  onOpenLog?: (slug: string) => void,
): HTMLElement {
  const projectsSection = document.createElement('section');
  projectsSection.id = CHAPTERS[1].sectionId;
  projectsSection.dataset.chapter = '1';
  projectsSection.className = 'pt-6 pb-8 md:pt-6 md:pb-8';
  projectsSection.append(
    createSectionHeader(CHAPTERS[1].eyebrow, 'Selected Projects'),
  );

  // =========================================================================
  // DESKTOP (>= 768px): Interactive Navigator's Chart Table (~1 Viewport Tall)
  // =========================================================================
  const desktopCard = document.createElement('div');
  desktopCard.className =
    'surface-card relative hidden overflow-hidden rounded-xl px-5 py-4 md:block';
  addCartographerTicks(desktopCard);

  const tablist = document.createElement('div');
  tablist.setAttribute('role', 'tablist');
  tablist.setAttribute('aria-label', 'Project logs');
  tablist.className =
    'divide-y divide-[rgba(244,240,230,0.10)] border-b border-[rgba(244,240,230,0.14)] pb-0.5';

  const tabButtons: HTMLButtonElement[] = [];
  const stagePanels: HTMLElement[] = [];

  const stageHost = document.createElement('div');
  stageHost.className = 'pt-2.5';

  const selectProjectTab = (nextIdx: number, moveFocus = false): void => {
    PROJECTS.forEach((_, idx) => {
      const active = idx === nextIdx;
      const btn = tabButtons[idx];
      const panel = stagePanels[idx];
      btn.setAttribute('aria-selected', String(active));
      btn.tabIndex = active ? 0 : -1;
      if (active) {
        btn.className =
          'flex w-full cursor-pointer items-center justify-between gap-3 border-l-2 border-[var(--accent)] bg-white/[0.06] px-3 py-1.5 text-left transition-colors';
      } else {
        btn.className =
          'flex w-full cursor-pointer items-center justify-between gap-3 border-l-2 border-transparent px-3 py-1.5 text-left opacity-75 transition-colors hover:bg-white/[0.03] hover:opacity-100';
      }
      panel.hidden = !active;
      if (active && moveFocus) {
        btn.focus();
      }
    });
  };

  PROJECTS.forEach((project, idx) => {
    // Index row button
    const tabBtn = document.createElement('button');
    tabBtn.type = 'button';
    tabBtn.id = `chart-tab-${project.slug}`;
    tabBtn.setAttribute('role', 'tab');
    tabBtn.setAttribute('aria-selected', idx === 0 ? 'true' : 'false');
    tabBtn.tabIndex = idx === 0 ? 0 : -1;

    const leftMeta = document.createElement('span');
    leftMeta.className = 'flex min-w-0 items-center gap-2.5';
    const idxNum = document.createElement('span');
    idxNum.className = 'accent-warm-text shrink-0 font-mono text-xs';
    idxNum.textContent = project.indexCode;
    const rowTitle = document.createElement('span');
    rowTitle.className = 'ink-primary truncate text-sm font-semibold';
    rowTitle.textContent = project.shortTitle;
    leftMeta.append(idxNum, rowTitle);

    const rightMeta = document.createElement('span');
    rightMeta.className = 'flex shrink-0 items-center gap-2 font-mono text-xs';
    const metricEl = document.createElement('span');
    metricEl.className = 'accent-text font-medium';
    metricEl.textContent = project.metricBadge;
    rightMeta.append(metricEl, chevronRightIcon('h-3.5 w-3.5 ink-secondary'));

    tabBtn.append(leftMeta, rightMeta);
    tabBtn.addEventListener('click', () => selectProjectTab(idx));
    tabBtn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        selectProjectTab((idx + 1) % PROJECTS.length, true);
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        selectProjectTab((idx - 1 + PROJECTS.length) % PROJECTS.length, true);
      }
    });
    tablist.append(tabBtn);
    tabButtons.push(tabBtn);

    // Focused active stage panel (zero nested boxes)
    const panel = document.createElement('div');
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tabBtn.id);
    panel.hidden = idx !== 0;

    // 1. Borderless SVG visual seamlessly integrated on stage
    const figure = document.createElement('figure');
    const chartWrap = document.createElement('div');
    chartWrap.className = 'overflow-hidden rounded-lg bg-[#070B12]';
    chartWrap.append(createProjectChartSvg(project.chartKind, project.chartAlt));
    const figCap = document.createElement('figcaption');
    figCap.className = 'ink-secondary mt-2 font-mono text-xs';
    figCap.textContent = project.chartCaption;
    figure.append(chartWrap, figCap);

    // 2. 3 Bold Display KPI Numerals directly beneath chart
    const kpiStrip = document.createElement('div');
    kpiStrip.className =
      'mt-2.5 grid grid-cols-3 divide-x divide-[rgba(244,240,230,0.12)] border-y border-dotted border-[rgba(226,185,111,0.24)] py-2';
    for (const kpi of project.kpis) {
      const cell = document.createElement('div');
      cell.className = 'px-3 first:pl-0 last:pr-0';
      const val = document.createElement('p');
      val.className =
        'font-display accent-text text-2xl leading-none font-semibold';
      val.textContent = kpi.numeral;
      const lbl = document.createElement('p');
      lbl.className = 'ink-secondary mt-1 font-mono text-xs';
      lbl.textContent = kpi.label;
      cell.append(val, lbl);
      kpiStrip.append(cell);
    }

    // 3. Title + concise 2-line architecture summary + single clean mono stack line
    const titleEl = document.createElement('h3');
    titleEl.className =
      'font-display type-card-title ink-primary mt-3 font-semibold tracking-tight';
    titleEl.textContent = project.title;

    const summaryEl = document.createElement('p');
    summaryEl.className =
      'ink-secondary mt-1 text-sm leading-relaxed [text-wrap:pretty]';
    summaryEl.textContent = project.summary;

    const stackEl = document.createElement('p');
    stackEl.className = 'accent-warm-text mt-2 font-mono text-xs tracking-wide';
    stackEl.textContent = project.stackLine;

    // 4. Clean Action Footer
    const actionFooter = document.createElement('div');
    actionFooter.className =
      'mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[rgba(244,240,230,0.12)] pt-2.5';

    const readLogLink = document.createElement('a');
    readLogLink.href = `#/log/${project.slug}`;
    readLogLink.className =
      'accent-text active:scale-[0.98] inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold transition-transform hover:underline';
    readLogLink.append(
      document.createTextNode("Read Ship's Log"),
      arrowRightIcon('h-4 w-4'),
    );
    if (onOpenLog) {
      readLogLink.addEventListener('click', (e) => {
        e.preventDefault();
        onOpenLog(project.slug);
      });
    }

    const repoLinksWrap = document.createElement('div');
    repoLinksWrap.className = 'flex items-center gap-4';
    if (project.liveUrl) {
      const liveA = document.createElement('a');
      liveA.href = project.liveUrl;
      liveA.target = '_blank';
      liveA.rel = 'noopener noreferrer';
      liveA.className =
        'accent-text inline-flex min-h-10 items-center gap-1 text-xs font-medium hover:underline';
      liveA.append(document.createTextNode('Live Demo'), externalLinkIcon('h-3.5 w-3.5'));
      repoLinksWrap.append(liveA);
    }

    const repoA = document.createElement('a');
    repoA.href = project.repoUrl;
    repoA.target = '_blank';
    repoA.rel = 'noopener noreferrer';
    repoA.className =
      'ink-secondary inline-flex min-h-10 items-center gap-1.5 font-mono text-xs transition-colors hover:text-[#F4F0E6]';
    repoA.append(
      codeIcon('h-3.5 w-3.5'),
      document.createTextNode(`${extractRepoDisplayLabel(project.repoUrl)} ↗`),
    );

    repoLinksWrap.append(repoA);
    actionFooter.append(readLogLink, repoLinksWrap);

    panel.append(figure, kpiStrip, titleEl, summaryEl, stackEl, actionFooter);
    stageHost.append(panel);
    stagePanels.push(panel);
  });

  selectProjectTab(0);
  desktopCard.append(tablist, stageHost);
  projectsSection.append(desktopCard);

  // =========================================================================
  // MOBILE (< 768px): Horizontal Scroll-Snap Carousel (~86vw slide + peek)
  // =========================================================================
  const carouselRegion = document.createElement('div');
  carouselRegion.setAttribute('role', 'region');
  carouselRegion.setAttribute('aria-roledescription', 'carousel');
  carouselRegion.setAttribute('aria-label', 'Selected projects');
  carouselRegion.className = 'md:hidden';

  const track = document.createElement('div');
  track.className = 'project-carousel-track -mx-4 flex gap-3 px-4 pb-2';
  track.tabIndex = 0;
  track.setAttribute('role', 'group');
  track.setAttribute('aria-label', 'Project slides');

  const slideEls: HTMLElement[] = [];

  PROJECTS.forEach((project, idx) => {
    const slide = document.createElement('article');
    slide.setAttribute('role', 'group');
    slide.setAttribute('aria-roledescription', 'slide');
    slide.setAttribute('aria-label', `${idx + 1} of ${PROJECTS.length}`);
    slide.className =
      'surface-card flex w-[86vw] max-w-[352px] shrink-0 snap-center flex-col rounded-xl p-3.5';

    const compactChartWrap = document.createElement('div');
    compactChartWrap.className = 'overflow-hidden rounded-lg bg-[#070B12]';
    compactChartWrap.append(
      createProjectChartSvg(project.chartKind, project.chartAlt, { compact: true }),
    );

    // Crisp 12px+ HTML KPI strip directly beneath compact chart
    const mobileKpis = document.createElement('div');
    mobileKpis.className =
      'mt-2 grid grid-cols-3 gap-2 border-b border-dotted border-[rgba(226,185,111,0.22)] pb-2';
    for (const kpi of project.kpis) {
      const kCell = document.createElement('div');
      const kNum = document.createElement('p');
      kNum.className = 'font-display accent-text text-lg leading-none font-semibold';
      kNum.textContent = kpi.numeral;
      const kLbl = document.createElement('p');
      kLbl.className = 'ink-secondary mt-0.5 font-mono text-xs leading-tight';
      kLbl.textContent = kpi.label;
      kCell.append(kNum, kLbl);
      mobileKpis.append(kCell);
    }

    const sTitle = document.createElement('h3');
    sTitle.className = 'font-display type-card-title ink-primary mt-2.5 font-semibold';
    sTitle.textContent = project.title;

    const sSummary = document.createElement('p');
    sSummary.className =
      'ink-secondary mt-1 text-sm leading-snug [text-wrap:pretty]';
    sSummary.textContent = project.summary;

    const sStack = document.createElement('p');
    sStack.className = 'accent-warm-text mt-2 truncate font-mono text-xs';
    sStack.textContent = project.stackLine;

    const sFooter = document.createElement('div');
    sFooter.className =
      'mt-2.5 flex flex-nowrap items-center justify-between gap-2 border-t border-[rgba(244,240,230,0.12)] pt-2';

    const sLogLink = document.createElement('a');
    sLogLink.href = `#/log/${project.slug}`;
    sLogLink.className =
      'accent-text inline-flex min-h-9 shrink-0 items-center gap-1 text-sm font-semibold whitespace-nowrap';
    sLogLink.append(
      document.createTextNode("Read Ship's Log"),
      arrowRightIcon('h-4 w-4 shrink-0'),
    );
    if (onOpenLog) {
      sLogLink.addEventListener('click', (e) => {
        e.preventDefault();
        onOpenLog(project.slug);
      });
    }

    const sRepo = document.createElement('a');
    sRepo.href = project.repoUrl;
    sRepo.target = '_blank';
    sRepo.rel = 'noopener noreferrer';
    sRepo.className =
      'ink-secondary min-w-0 flex-1 truncate text-right font-mono text-xs leading-9';
    sRepo.textContent = `${extractRepoDisplayLabel(project.repoUrl)} ↗`;

    sFooter.append(sLogLink, sRepo);
    slide.append(compactChartWrap, mobileKpis, sTitle, sSummary, sStack, sFooter);
    track.append(slide);
    slideEls.push(slide);
  });

  // Carousel controls row: Prev / Next mini buttons + accessible pagination markers + polite status
  const controlsRow = document.createElement('div');
  controlsRow.className = 'mt-3 flex items-center justify-between gap-3';

  const navBtns = document.createElement('div');
  navBtns.className = 'flex items-center gap-2';

  const prevBtn = document.createElement('button');
  prevBtn.type = 'button';
  prevBtn.className =
    'surface-pill ink-primary inline-flex min-h-9 cursor-pointer items-center rounded-lg px-3 font-mono text-xs transition-colors hover:border-[#E2B96F]/50';
  prevBtn.textContent = '← Prev';

  const nextBtn = document.createElement('button');
  nextBtn.type = 'button';
  nextBtn.className =
    'surface-pill ink-primary inline-flex min-h-9 cursor-pointer items-center rounded-lg px-3 font-mono text-xs transition-colors hover:border-[#E2B96F]/50';
  nextBtn.textContent = 'Next →';

  navBtns.append(prevBtn, nextBtn);

  const markerNav = document.createElement('nav');
  markerNav.setAttribute('aria-label', 'Choose a project slide');
  markerNav.className = 'flex items-center gap-1.5';
  const markerBtns: HTMLButtonElement[] = [];

  const statusLive = document.createElement('p');
  statusLive.className = 'visually-hidden';
  statusLive.setAttribute('role', 'status');
  statusLive.setAttribute('aria-live', 'polite');

  let activeSlide = 0;
  let scrollRafId: number | null = null;
  let scrollSettleTimer: number | null = null;
  let pendingSlideTarget: number | null = null;

  const paintMarkers = (activeIdx: number): void => {
    markerBtns.forEach((b, i) => {
      const isCurrent = i === activeIdx;
      b.setAttribute('aria-current', isCurrent ? 'true' : 'false');
      b.className = isCurrent
        ? 'accent-dot h-2.5 w-6 cursor-pointer rounded-full border border-[#F4F0E6]/60 p-1.5 transition-all'
        : 'h-2.5 w-2.5 cursor-pointer rounded-full border border-[rgba(244,240,230,0.35)] bg-white/15 p-1.5 transition-all';
    });
  };

  const scrollToSlide = (targetIdx: number): void => {
    const safeIdx = ((targetIdx % PROJECTS.length) + PROJECTS.length) % PROJECTS.length;
    pendingSlideTarget = safeIdx;
    activeSlide = safeIdx;
    paintMarkers(safeIdx);
    const slide = slideEls[safeIdx];
    const targetLeft =
      slide.offsetLeft - (track.clientWidth - slide.clientWidth) / 2;
    track.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth',
    });
  };

  PROJECTS.forEach((p, idx) => {
    const dotBtn = document.createElement('button');
    dotBtn.type = 'button';
    dotBtn.setAttribute('aria-label', `Go to slide ${idx + 1}: ${p.shortTitle}`);
    // Pad hit area cleanly while visual dot sits crisp
    dotBtn.style.backgroundClip = 'content-box';
    dotBtn.addEventListener('click', () => scrollToSlide(idx));
    markerNav.append(dotBtn);
    markerBtns.push(dotBtn);
  });

  const measureNearestSlide = (): number => {
    const trackCenter = track.scrollLeft + track.clientWidth / 2;
    let bestIdx = 0;
    let bestDist = Infinity;
    slideEls.forEach((s, idx) => {
      const sCenter = s.offsetLeft + s.clientWidth / 2;
      const d = Math.abs(sCenter - trackCenter);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = idx;
      }
    });
    return bestIdx;
  };

  const onCarouselSettled = (): void => {
    pendingSlideTarget = null;
    const nearest = measureNearestSlide();
    if (nearest !== activeSlide) {
      activeSlide = nearest;
      paintMarkers(activeSlide);
    }
    statusLive.textContent = `Slide ${activeSlide + 1} of ${PROJECTS.length}: ${PROJECTS[activeSlide].shortTitle}`;
  };

  track.addEventListener(
    'scroll',
    () => {
      if (pendingSlideTarget === null && scrollRafId === null) {
        scrollRafId = requestAnimationFrame(() => {
          scrollRafId = null;
          const nearest = measureNearestSlide();
          if (nearest !== activeSlide) {
            activeSlide = nearest;
            paintMarkers(activeSlide);
          }
        });
      }
      if (!('onscrollend' in track)) {
        if (scrollSettleTimer !== null) {
          window.clearTimeout(scrollSettleTimer);
        }
        scrollSettleTimer = window.setTimeout(onCarouselSettled, 120);
      }
    },
    { passive: true },
  );

  if ('onscrollend' in track) {
    track.addEventListener('scrollend', onCarouselSettled, { passive: true });
  }

  prevBtn.addEventListener('click', () => {
    const base = pendingSlideTarget ?? activeSlide;
    scrollToSlide(base - 1);
  });
  nextBtn.addEventListener('click', () => {
    const base = pendingSlideTarget ?? activeSlide;
    scrollToSlide(base + 1);
  });

  paintMarkers(0);
  controlsRow.append(navBtns, markerNav);
  carouselRegion.append(track, controlsRow, statusLive);
  projectsSection.append(carouselRegion);

  return projectsSection;
}

export function createExperienceSection(): HTMLElement {
  const expSection = document.createElement('section');
  expSection.id = CHAPTERS[2].sectionId;
  expSection.dataset.chapter = '2';
  expSection.className = 'pt-20 pb-14 md:pt-24 md:pb-20';

  expSection.append(
    createSectionHeader(CHAPTERS[2].eyebrow, 'Experience & Education'),
  );

  // Subtle dashed vertical nautical route line connecting Industry & Education
  const routeTrack = document.createElement('div');
  routeTrack.className =
    'relative space-y-6 border-l-2 border-dashed border-[rgba(226,185,111,0.34)] pl-5 sm:pl-6';

  for (const job of WORK_EXPERIENCE) {
    const itemWrap = document.createElement('div');
    itemWrap.className = 'relative';

    const nodeMarker = document.createElement('span');
    nodeMarker.setAttribute('aria-hidden', 'true');
    nodeMarker.className =
      'accent-dot absolute top-6 -left-[27px] h-2.5 w-2.5 rotate-45 border border-[#090D15] sm:-left-[31px]';

    const card = document.createElement('article');
    card.className = 'surface-card rounded-xl p-4 sm:p-6';

    const eyebrow = document.createElement('p');
    eyebrow.className =
      'accent-warm-text font-mono text-xs tracking-[0.12em] uppercase';
    eyebrow.textContent = `${job.dates} · ${job.location}`;

    const title = document.createElement('h3');
    title.className = 'font-display type-card-title ink-primary mt-1.5 font-semibold';
    title.textContent = `${job.role} · ${job.company}`;

    const bullets = document.createElement('ul');
    bullets.className = 'ink-secondary mt-3.5 space-y-2 text-sm leading-relaxed';
    for (const line of job.bullets) {
      const b = document.createElement('li');
      b.className = 'flex gap-2.5';
      const dash = document.createElement('span');
      dash.setAttribute('aria-hidden', 'true');
      dash.className = 'accent-text font-mono';
      dash.textContent = '—';
      const txt = document.createElement('span');
      txt.textContent = line;
      b.append(dash, txt);
      bullets.append(b);
    }

    card.append(eyebrow, title, bullets);
    itemWrap.append(nodeMarker, card);
    routeTrack.append(itemWrap);
  }

  // Education & Campus Leadership Node
  const eduWrap = document.createElement('div');
  eduWrap.className = 'relative';

  const eduMarker = document.createElement('span');
  eduMarker.setAttribute('aria-hidden', 'true');
  eduMarker.className =
    'accent-dot absolute top-6 -left-[27px] h-2.5 w-2.5 rotate-45 border border-[#090D15] sm:-left-[31px]';

  const eduCard = document.createElement('article');
  eduCard.className = 'surface-card rounded-xl p-4 sm:p-6';

  const eduTopRow = document.createElement('div');
  eduTopRow.className = 'flex flex-wrap items-center justify-between gap-2';

  const eduDates = document.createElement('span');
  eduDates.className =
    'accent-warm-text font-mono text-xs tracking-[0.12em] uppercase';
  eduDates.textContent = EDUCATION.dates;

  const cgpaBadge = document.createElement('span');
  cgpaBadge.className =
    'accent-text accent-border inline-flex items-center rounded-md border bg-white/5 px-2.5 py-0.5 font-mono text-xs font-semibold tabular-nums';
  cgpaBadge.textContent = EDUCATION.cgpa;

  eduTopRow.append(eduDates, cgpaBadge);

  const eduDegree = document.createElement('h3');
  eduDegree.className = 'font-display type-card-title ink-primary mt-2 font-semibold';
  eduDegree.textContent = EDUCATION.degree;

  const eduSchool = document.createElement('p');
  eduSchool.className = 'ink-secondary mt-1 text-sm';
  eduSchool.textContent = `${EDUCATION.institution} · ${EDUCATION.location}`;

  // 3 Compact Achievement Mini-Tiles
  const tilesGrid = document.createElement('div');
  tilesGrid.className = 'mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3';
  for (const tile of ACHIEVEMENT_TILES) {
    const box = document.createElement('div');
    box.className =
      'rounded-lg border border-[rgba(244,240,230,0.12)] bg-[rgba(7,11,18,0.65)] p-3';
    const tTitle = document.createElement('p');
    tTitle.className = 'ink-primary font-sans text-xs font-semibold';
    tTitle.textContent = tile.title;
    const tMetric = document.createElement('p');
    tMetric.className = 'accent-warm-text mt-1 font-mono text-xs leading-snug';
    tMetric.textContent = tile.metric;
    box.append(tTitle, tMetric);
    tilesGrid.append(box);
  }

  eduCard.append(eduTopRow, eduDegree, eduSchool, tilesGrid);
  eduWrap.append(eduMarker, eduCard);
  routeTrack.append(eduWrap);

  expSection.append(routeTrack);
  return expSection;
}

export function createToolkitSection(
  onOpenLog?: (slug: string) => void,
  onNavigateNav?: (navId: NavSectionId) => void,
): HTMLElement {
  const toolkitSection = document.createElement('section');
  toolkitSection.id = CHAPTERS[3].sectionId;
  toolkitSection.dataset.chapter = '3';
  toolkitSection.className = 'pt-20 pb-14 md:pt-24 md:pb-20';

  toolkitSection.append(
    createSectionHeader(CHAPTERS[3].eyebrow, 'Depth Soundings & Toolkit'),
  );

  const matrixCard = document.createElement('div');
  matrixCard.className = 'surface-card relative rounded-xl p-4 sm:p-6';
  addCartographerTicks(matrixCard);

  // Matrix Header Row: Tool / Method | Log 01 | Log 02 | Log 03 | Intern
  const headerGrid = document.createElement('div');
  headerGrid.className =
    'grid grid-cols-[1fr_repeat(4,42px)] items-center gap-1 border-b border-[rgba(244,240,230,0.14)] pb-2.5 font-mono text-xs sm:grid-cols-[1fr_repeat(4,58px)]';

  const cornerLabel = document.createElement('span');
  cornerLabel.className = 'accent-warm-text uppercase tracking-wider';
  cornerLabel.textContent = 'Core Tool / Method';
  headerGrid.append(cornerLabel);

  const colHeaderButtons: HTMLButtonElement[] = [];
  for (const col of EVIDENCE_COLUMNS) {
    const colBtn = document.createElement('button');
    colBtn.type = 'button';
    colBtn.className =
      'ink-secondary cursor-pointer rounded py-1 text-center font-mono text-xs transition-colors hover:text-[var(--accent)]';
    colBtn.textContent = col.label;
    colBtn.setAttribute(
      'aria-label',
      col.slug ? `Open ${col.label} case study` : 'Jump to Internship experience',
    );
    colBtn.addEventListener('click', () => {
      if (col.slug && onOpenLog) {
        onOpenLog(col.slug);
      } else if (onNavigateNav) {
        onNavigateNav('experience');
      }
    });
    headerGrid.append(colBtn);
    colHeaderButtons.push(colBtn);
  }

  // Interactive Sounding Rows
  const rowsList = document.createElement('div');
  rowsList.className = 'divide-y divide-[rgba(244,240,230,0.08)]';

  const detailStrip = document.createElement('p');
  detailStrip.className =
    'ink-secondary mt-3 min-h-[2.25rem] font-mono text-xs leading-relaxed';
  detailStrip.setAttribute('aria-live', 'polite');

  const rowButtons: HTMLButtonElement[] = [];

  const highlightRow = (rowIdx: number): void => {
    const activeRow = TOOLKIT_MATRIX[rowIdx];
    detailStrip.textContent = `${activeRow.tool} — ${activeRow.proofNote} (Open Log ↗)`;

    rowButtons.forEach((btn, i) => {
      if (i === rowIdx) {
        btn.className =
          'grid w-full cursor-pointer grid-cols-[1fr_repeat(4,42px)] items-center gap-1 rounded-md bg-white/[0.06] px-1.5 py-2.5 text-left transition-colors sm:grid-cols-[1fr_repeat(4,58px)]';
      } else {
        btn.className =
          'grid w-full cursor-pointer grid-cols-[1fr_repeat(4,42px)] items-center gap-1 rounded-md px-1.5 py-2.5 text-left transition-colors hover:bg-white/[0.04] sm:grid-cols-[1fr_repeat(4,58px)]';
      }
    });

    colHeaderButtons.forEach((colBtn, cIdx) => {
      const colId = EVIDENCE_COLUMNS[cIdx].id;
      const mapped = activeRow.evidence.includes(colId);
      colBtn.className = mapped
        ? 'accent-text cursor-pointer rounded py-1 text-center font-mono text-xs font-semibold transition-colors'
        : 'ink-secondary cursor-pointer rounded py-1 text-center font-mono text-xs opacity-60 transition-colors hover:opacity-100';
    });
  };

  TOOLKIT_MATRIX.forEach((entry, rowIdx) => {
    const rowBtn = document.createElement('button');
    rowBtn.type = 'button';
    rowBtn.className =
      'grid w-full cursor-pointer grid-cols-[1fr_repeat(4,42px)] items-center gap-1 rounded-md px-1.5 py-2.5 text-left transition-colors hover:bg-white/[0.04] sm:grid-cols-[1fr_repeat(4,58px)]';

    const toolLabel = document.createElement('span');
    toolLabel.className = 'ink-primary truncate pr-2 text-sm font-medium';
    toolLabel.textContent = entry.tool;
    rowBtn.append(toolLabel);

    const srEvidence = document.createElement('span');
    srEvidence.className = 'visually-hidden';
    srEvidence.textContent = ` (${entry.evidence.join(', ')})`;
    rowBtn.append(srEvidence);

    for (const col of EVIDENCE_COLUMNS) {
      const cell = document.createElement('span');
      cell.setAttribute('aria-hidden', 'true');
      cell.className = 'flex items-center justify-center';
      if (entry.evidence.includes(col.id)) {
        const diamond = document.createElement('span');
        diamond.className =
          'accent-dot h-2 w-2 rotate-45 shadow-[0_0_6px_var(--accent)]';
        cell.append(diamond);
      } else {
        const dash = document.createElement('span');
        dash.className = 'h-1 w-1 rounded-full bg-white/15';
        cell.append(dash);
      }
      rowBtn.append(cell);
    }

    rowBtn.addEventListener('mouseenter', () => highlightRow(rowIdx));
    rowBtn.addEventListener('focus', () => highlightRow(rowIdx));
    rowBtn.addEventListener('click', () => {
      highlightRow(rowIdx);
      onOpenLog?.(entry.primarySlug);
    });

    rowsList.append(rowBtn);
    rowButtons.push(rowBtn);
  });

  // Secondary mono stack line beneath thin hairline
  const secondaryLine = document.createElement('p');
  secondaryLine.className =
    'ink-secondary mt-3.5 border-t border-[rgba(244,240,230,0.12)] pt-3 font-mono text-xs leading-relaxed';
  secondaryLine.textContent = SECONDARY_STACK_LINE;

  highlightRow(0);
  matrixCard.append(headerGrid, rowsList, detailStrip, secondaryLine);
  toolkitSection.append(matrixCard);

  return toolkitSection;
}
