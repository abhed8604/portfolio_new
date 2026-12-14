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
  socialIcon,
} from './icons';

function createSectionHeader(eyebrow: string, title: string): HTMLElement {
  const wrap = document.createElement('div');
  wrap.className = 'section-hdr mb-4';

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
    'short-laptop-hero flex min-h-[calc(100dvh-76px)] max-w-[540px] flex-col justify-start pt-20 pb-24 sm:justify-center sm:pt-24 sm:pb-24 lg:pt-24 lg:pb-28';

  const eyebrow = document.createElement('p');
  eyebrow.className =
    'accent-warm-text hero-copy-shadow font-mono text-xs font-medium tracking-[0.14em] uppercase';
  eyebrow.textContent = CHAPTERS[0].eyebrow;

  const statusPill = document.createElement('div');
  statusPill.className =
    'surface-pill ink-primary mt-3 inline-flex w-fit max-w-full items-center gap-2 rounded-md px-3 py-1.5 font-mono text-xs leading-snug tracking-wide whitespace-nowrap';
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
    'hero-copy-shadow ink-primary mt-3.5 max-w-[46ch] text-base leading-relaxed opacity-95 [text-wrap:pretty]';
  bioP.textContent = PROFILE.bio;

  // Balanced 2-col row on mobile (<640px), natural inline flex on sm+
  const ctaRow = document.createElement('div');
  ctaRow.className = 'mt-6 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-center';

  const primaryCta = document.createElement('a');
  primaryCta.href = '#projects';
  primaryCta.className =
    'accent-cta tactile-press inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold whitespace-nowrap sm:px-5';
  primaryCta.append(document.createTextNode('View Projects'), arrowRightIcon('h-4 w-4 shrink-0'));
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
    'surface-card ink-primary tactile-press inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-colors hover:border-[#E2B96F]/55 sm:px-5';
  secondaryCta.append(
    downloadIcon('accent-warm-text h-4 w-4 shrink-0'),
    document.createTextNode('Resume'),
  );

  ctaRow.append(primaryCta, secondaryCta);

  // High-contrast 3-Number Mono Proof Strip + mobile-only quiet social icon links
  const proofRow = document.createElement('div');
  proofRow.className = 'mt-5 flex flex-wrap items-center justify-between gap-3';

  const proofStrip = document.createElement('p');
  proofStrip.className =
    'hero-copy-shadow kpi-num flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-xs tracking-wide text-[#E2DCD0]';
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

  const mobileSocials = document.createElement('div');
  mobileSocials.className = 'flex items-center gap-1.5 sm:hidden';
  for (const s of PROFILE.socials) {
    const a = document.createElement('a');
    a.href = s.href;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.setAttribute('aria-label', `${s.label} profile`);
    a.className =
      'surface-pill ink-secondary tactile-press inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors hover:text-[#F4F0E6]';
    a.append(socialIcon(s.id, 'h-3.5 w-3.5'));
    mobileSocials.append(a);
  }

  proofRow.append(proofStrip, mobileSocials);
  heroSection.append(eyebrow, statusPill, h1, bioP, ctaRow, proofRow);
  return heroSection;
}

export function createProjectsSection(
  onOpenLog?: (slug: string) => void,
): HTMLElement {
  const projectsSection = document.createElement('section');
  projectsSection.id = CHAPTERS[1].sectionId;
  projectsSection.dataset.chapter = '1';
  projectsSection.style.setProperty('--reveal-index', '0');
  projectsSection.className =
    'short-laptop-section reveal-section min-h-[100dvh] pt-24 pb-32 md:pb-28 lg:pt-28 lg:pb-28';
  projectsSection.append(
    createSectionHeader(CHAPTERS[1].eyebrow, 'Selected Projects'),
  );

  // =========================================================================
  // DESKTOP & TABLET (>= 768px): Interactive Navigator's Chart Table
  // =========================================================================
  const desktopCard = document.createElement('div');
  desktopCard.className =
    'surface-card short-laptop-card relative hidden overflow-hidden rounded-xl px-5 py-4 md:block';
  addCartographerTicks(desktopCard);

  const tablistWrap = document.createElement('div');
  tablistWrap.className = 'relative border-b border-[rgba(244,240,230,0.14)] pb-0.5';

  const slidingIndicator = document.createElement('span');
  slidingIndicator.setAttribute('aria-hidden', 'true');
  slidingIndicator.className =
    'project-tab-indicator accent-dot pointer-events-none absolute top-0 left-0 z-10 w-[2px] rounded-full';

  const tablist = document.createElement('div');
  tablist.setAttribute('role', 'tablist');
  tablist.setAttribute('aria-label', 'Project logs');
  tablist.className = 'divide-y divide-[rgba(244,240,230,0.10)]';

  const tabButtons: HTMLButtonElement[] = [];
  const stagePanels: HTMLElement[] = [];
  let currentTabIdx = 0;

  const stageHost = document.createElement('div');
  stageHost.className = 'short-laptop-stage pt-3';

  const syncIndicatorToTab = (idx: number): void => {
    const btn = tabButtons[idx];
    if (!btn) return;
    const top = btn.offsetTop;
    const h = btn.offsetHeight;
    if (h > 0) {
      slidingIndicator.style.height = `${h}px`;
      slidingIndicator.style.transform = `translateY(${top}px)`;
    }
  };

  const selectProjectTab = (nextIdx: number, moveFocus = false, animateStage = true): void => {
    currentTabIdx = nextIdx;
    PROJECTS.forEach((_, idx) => {
      const active = idx === nextIdx;
      const btn = tabButtons[idx];
      const panel = stagePanels[idx];
      btn.setAttribute('aria-selected', String(active));
      btn.tabIndex = active ? 0 : -1;
      if (active) {
        btn.className =
          'tactile-press flex w-full cursor-pointer items-center justify-between gap-3 bg-white/[0.06] px-3 py-1.5 text-left transition-colors';
      } else {
        btn.className =
          'tactile-press flex w-full cursor-pointer items-center justify-between gap-3 px-3 py-1.5 text-left opacity-75 transition-colors hover:bg-white/[0.03] hover:opacity-100';
      }
      panel.hidden = !active;
      if (active && animateStage) {
        panel.classList.remove('project-stage-enter');
        void panel.offsetWidth;
        panel.classList.add('project-stage-enter');
      }
      if (active && moveFocus) {
        btn.focus();
      }
    });
    requestAnimationFrame(() => syncIndicatorToTab(nextIdx));
  };

  PROJECTS.forEach((project, idx) => {
    const tabBtn = document.createElement('button');
    tabBtn.type = 'button';
    tabBtn.id = `chart-tab-${project.slug}`;
    tabBtn.setAttribute('role', 'tab');
    tabBtn.setAttribute('aria-selected', idx === 0 ? 'true' : 'false');
    tabBtn.tabIndex = idx === 0 ? 0 : -1;

    const leftMeta = document.createElement('span');
    leftMeta.className = 'flex min-w-0 items-center gap-2.5';
    const idxNum = document.createElement('span');
    idxNum.className = 'accent-warm-text kpi-num shrink-0 font-mono text-xs';
    idxNum.textContent = project.indexCode;
    const rowTitle = document.createElement('span');
    rowTitle.className = 'ink-primary truncate text-sm font-semibold';
    rowTitle.textContent = project.shortTitle;
    leftMeta.append(idxNum, rowTitle);

    const rightMeta = document.createElement('span');
    rightMeta.className = 'kpi-num flex shrink-0 items-center gap-2 font-mono text-xs';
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

    const panel = document.createElement('div');
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tabBtn.id);
    panel.hidden = idx !== 0;

    // 1. Unified SVG Instrument Plate (legend & scope inside SVG; zero redundant figcaption)
    const chartWrap = document.createElement('div');
    chartWrap.className =
      'short-laptop-chart overflow-hidden rounded-lg border border-[rgba(244,240,230,0.10)] bg-[#070B12]';
    chartWrap.append(createProjectChartSvg(project.chartKind, project.chartAlt));

    // 2. 3 Bold Display KPI Numerals directly beneath chart
    const kpiStrip = document.createElement('div');
    kpiStrip.className =
      'short-laptop-kpis mt-3 grid grid-cols-3 divide-x divide-[rgba(244,240,230,0.12)] border-y border-dotted border-[rgba(226,185,111,0.24)] py-2';
    for (const kpi of project.kpis) {
      const cell = document.createElement('div');
      cell.className = 'px-3 first:pl-0 last:pr-0';
      const val = document.createElement('p');
      val.className =
        'font-display kpi-num accent-text text-2xl leading-none font-semibold';
      val.textContent = kpi.numeral;
      const lbl = document.createElement('p');
      lbl.className = 'ink-secondary mt-1 font-mono text-xs';
      lbl.textContent = kpi.label;
      cell.append(val, lbl);
      kpiStrip.append(cell);
    }

    // 3. Outfit Card Title + concise summary + mono stack line
    const titleEl = document.createElement('h3');
    titleEl.className = 'type-card-title short-laptop-title ink-primary mt-3';
    titleEl.textContent = project.title;

    const summaryEl = document.createElement('p');
    summaryEl.className =
      'short-laptop-summary ink-secondary mt-1.5 text-sm leading-relaxed [text-wrap:pretty]';
    summaryEl.textContent = project.summary;

    const stackEl = document.createElement('p');
    stackEl.className = 'short-laptop-stack accent-warm-text mt-2 font-mono text-xs tracking-wide';
    stackEl.textContent = project.stackLine;

    // 4. Clean Action Footer
    const actionFooter = document.createElement('div');
    actionFooter.className =
      'short-laptop-footer mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[rgba(244,240,230,0.12)] pt-2.5';

    const readLogLink = document.createElement('a');
    readLogLink.href = `#/log/${project.slug}`;
    readLogLink.className =
      'accent-warm-text tactile-press inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold hover:underline';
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

    panel.append(chartWrap, kpiStrip, titleEl, summaryEl, stackEl, actionFooter);
    stageHost.append(panel);
    stagePanels.push(panel);
  });

  tablistWrap.append(slidingIndicator, tablist);
  selectProjectTab(0, false, false);
  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => syncIndicatorToTab(currentTabIdx));
    ro.observe(tablist);
  }
  desktopCard.append(tablistWrap, stageHost);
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
    compactChartWrap.className =
      'overflow-hidden rounded-lg border border-[rgba(244,240,230,0.10)] bg-[#070B12]';
    compactChartWrap.append(
      createProjectChartSvg(project.chartKind, project.chartAlt, { compact: true }),
    );

    const mobileKpis = document.createElement('div');
    mobileKpis.className =
      'mt-2.5 grid grid-cols-3 gap-2 border-b border-dotted border-[rgba(226,185,111,0.22)] pb-2';
    for (const kpi of project.kpis) {
      const kCell = document.createElement('div');
      const kNum = document.createElement('p');
      kNum.className = 'font-display kpi-num accent-text text-lg leading-none font-semibold';
      kNum.textContent = kpi.numeral;
      const kLbl = document.createElement('p');
      kLbl.className = 'ink-secondary mt-0.5 font-mono text-xs leading-tight';
      kLbl.textContent = kpi.label;
      kCell.append(kNum, kLbl);
      mobileKpis.append(kCell);
    }

    const sTitle = document.createElement('h3');
    sTitle.className = 'type-card-title ink-primary mt-2.5';
    sTitle.textContent = project.title;

    const sSummary = document.createElement('p');
    sSummary.className =
      'ink-secondary mt-1.5 text-sm leading-snug [text-wrap:pretty]';
    sSummary.textContent = project.summary;

    const sStack = document.createElement('p');
    sStack.className = 'accent-warm-text mt-2 font-mono text-xs leading-relaxed';
    sStack.textContent = project.stackLine;

    const sFooter = document.createElement('div');
    sFooter.className =
      'mt-auto flex flex-nowrap items-center justify-between gap-2 border-t border-[rgba(244,240,230,0.12)] pt-2.5';

    const sLogLink = document.createElement('a');
    sLogLink.href = `#/log/${project.slug}`;
    sLogLink.className =
      'accent-warm-text tactile-press inline-flex min-h-9 shrink-0 items-center gap-1 text-sm font-semibold whitespace-nowrap';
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
      'ink-secondary tactile-press inline-flex min-h-9 shrink-0 items-center gap-1 font-mono text-xs whitespace-nowrap hover:text-[#F4F0E6]';
    sRepo.append(codeIcon('h-3.5 w-3.5'), document.createTextNode('GitHub ↗'));

    sFooter.append(sLogLink, sRepo);
    slide.append(compactChartWrap, mobileKpis, sTitle, sSummary, sStack, sFooter);
    track.append(slide);
    slideEls.push(slide);
  });

  // Carousel controls row: Prev / Next pills + dark glass counter & dot pill
  const controlsRow = document.createElement('div');
  controlsRow.className = 'mt-3 flex items-center justify-between gap-3';

  const navBtns = document.createElement('div');
  navBtns.className = 'flex items-center gap-2';

  const prevBtn = document.createElement('button');
  prevBtn.type = 'button';
  prevBtn.className =
    'surface-pill ink-primary tactile-press inline-flex min-h-9 cursor-pointer items-center rounded-lg px-3 font-mono text-xs transition-colors hover:border-[#E2B96F]/50';
  prevBtn.textContent = '← Prev';

  const nextBtn = document.createElement('button');
  nextBtn.type = 'button';
  nextBtn.className =
    'surface-pill ink-primary tactile-press inline-flex min-h-9 cursor-pointer items-center rounded-lg px-3 font-mono text-xs transition-colors hover:border-[#E2B96F]/50';
  nextBtn.textContent = 'Next →';

  navBtns.append(prevBtn, nextBtn);

  const markerPill = document.createElement('div');
  markerPill.className =
    'surface-pill inline-flex items-center gap-2.5 rounded-full px-3 py-1.5';

  const markerNav = document.createElement('nav');
  markerNav.setAttribute('aria-label', 'Choose a project slide');
  markerNav.className = 'flex items-center gap-1.5';
  const markerBtns: HTMLButtonElement[] = [];

  const slideCounter = document.createElement('span');
  slideCounter.className = 'kpi-num ink-secondary font-mono text-xs';
  slideCounter.textContent = `1 / ${PROJECTS.length}`;

  markerPill.append(markerNav, slideCounter);

  const statusLive = document.createElement('p');
  statusLive.className = 'visually-hidden';
  statusLive.setAttribute('role', 'status');
  statusLive.setAttribute('aria-live', 'polite');

  let activeSlide = 0;
  let scrollRafId: number | null = null;
  let scrollSettleTimer: number | null = null;
  let pendingSlideTarget: number | null = null;

  const paintMarkers = (activeIdx: number): void => {
    slideCounter.textContent = `${activeIdx + 1} / ${PROJECTS.length}`;
    markerBtns.forEach((b, i) => {
      const isCurrent = i === activeIdx;
      b.setAttribute('aria-current', isCurrent ? 'true' : 'false');
      b.className = isCurrent
        ? 'accent-dot h-2 w-5 cursor-pointer rounded-full transition-all'
        : 'h-2 w-2 cursor-pointer rounded-full bg-white/30 transition-all hover:bg-white/55';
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
  controlsRow.append(navBtns, markerPill);
  carouselRegion.append(track, controlsRow, statusLive);
  projectsSection.append(carouselRegion);

  return projectsSection;
}

export function createExperienceSection(): HTMLElement {
  const expSection = document.createElement('section');
  expSection.id = CHAPTERS[2].sectionId;
  expSection.dataset.chapter = '2';
  expSection.style.setProperty('--reveal-index', '1');
  expSection.className =
    'short-laptop-section reveal-section min-h-[100dvh] pt-24 pb-32 md:pb-28 lg:pt-28 lg:pb-28';

  expSection.append(
    createSectionHeader(CHAPTERS[2].eyebrow, 'Experience & Education'),
  );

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
    card.className = 'surface-card short-laptop-card rounded-xl p-4 sm:p-6';

    const eyebrow = document.createElement('p');
    eyebrow.className =
      'accent-warm-text kpi-num font-mono text-xs tracking-[0.12em] uppercase';
    eyebrow.textContent = `${job.dates} · ${job.location}`;

    const title = document.createElement('h3');
    title.className = 'type-card-title ink-primary mt-1.5';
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
  eduCard.className = 'surface-card short-laptop-card rounded-xl p-4 sm:p-6';

  const eduTopRow = document.createElement('div');
  eduTopRow.className = 'flex flex-wrap items-center justify-between gap-2';

  const eduDates = document.createElement('span');
  eduDates.className =
    'accent-warm-text kpi-num font-mono text-xs tracking-[0.12em] uppercase';
  eduDates.textContent = EDUCATION.dates;

  const cgpaBadge = document.createElement('span');
  cgpaBadge.className =
    'accent-text accent-border kpi-num inline-flex items-center rounded-md border bg-white/5 px-2.5 py-0.5 font-mono text-xs font-semibold';
  cgpaBadge.textContent = EDUCATION.cgpa;

  eduTopRow.append(eduDates, cgpaBadge);

  const eduDegree = document.createElement('h3');
  eduDegree.className = 'type-card-title ink-primary mt-2';
  eduDegree.textContent = EDUCATION.degree;

  const eduSchool = document.createElement('p');
  eduSchool.className = 'ink-secondary mt-1 text-sm';
  eduSchool.textContent = `${EDUCATION.institution} · ${EDUCATION.location}`;

  // Uniform 2-line Achievement Mini-Tiles
  const tilesGrid = document.createElement('div');
  tilesGrid.className = 'mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3';
  for (const tile of ACHIEVEMENT_TILES) {
    const box = document.createElement('div');
    box.className =
      'flex flex-col justify-between rounded-lg border border-[rgba(244,240,230,0.12)] bg-[rgba(7,11,18,0.65)] p-3';
    const tTitle = document.createElement('p');
    tTitle.className = 'ink-primary font-sans text-xs font-semibold';
    tTitle.textContent = tile.title;
    const tMetric = document.createElement('p');
    tMetric.className = 'accent-warm-text kpi-num mt-1 font-mono text-xs leading-snug';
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
  toolkitSection.style.setProperty('--reveal-index', '2');
  toolkitSection.className =
    'short-laptop-section reveal-section min-h-[100dvh] pt-24 pb-32 md:pb-28 lg:pt-28 lg:pb-28';

  toolkitSection.append(
    createSectionHeader(CHAPTERS[3].eyebrow, 'Depth Soundings & Toolkit'),
  );

  const matrixCard = document.createElement('div');
  matrixCard.className = 'surface-card short-laptop-card relative rounded-xl p-4 sm:p-6';
  addCartographerTicks(matrixCard);

  // Mobile-safe 34px proof columns so all 8 skill names render in full without ellipsis
  const headerGrid = document.createElement('div');
  headerGrid.className =
    'grid grid-cols-[1fr_repeat(4,34px)] items-center gap-1 border-b border-[rgba(244,240,230,0.14)] pb-2.5 font-mono text-xs sm:grid-cols-[1fr_repeat(4,58px)]';

  const cornerLabel = document.createElement('span');
  cornerLabel.className = 'accent-warm-text uppercase tracking-wider';
  cornerLabel.textContent = 'Core Tool / Method';
  headerGrid.append(cornerLabel);

  const colHeaderButtons: HTMLButtonElement[] = [];
  for (const col of EVIDENCE_COLUMNS) {
    const colBtn = document.createElement('button');
    colBtn.type = 'button';
    colBtn.className =
      'ink-secondary tactile-press cursor-pointer rounded py-1 text-center font-mono text-xs transition-colors hover:text-[var(--accent)]';
    colBtn.setAttribute(
      'aria-label',
      col.slug ? `Open ${col.label} case study` : 'Jump to Internship experience',
    );
    const tinySpan = document.createElement('span');
    tinySpan.className = 'sm:hidden';
    tinySpan.textContent = col.tinyLabel;
    const fullSpan = document.createElement('span');
    fullSpan.className = 'hidden sm:inline';
    fullSpan.textContent = col.shortLabel;
    colBtn.append(tinySpan, fullSpan);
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

  const rowsList = document.createElement('div');
  rowsList.className = 'divide-y divide-[rgba(244,240,230,0.08)]';

  // Interactive Proof Footer Strip
  const proofFooter = document.createElement('div');
  proofFooter.className =
    'mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[rgba(244,240,230,0.12)] bg-white/[0.03] px-3 py-2.5';

  const detailStrip = document.createElement('p');
  detailStrip.className =
    'ink-secondary min-w-0 flex-1 font-mono text-xs leading-relaxed transition-opacity duration-150';
  detailStrip.setAttribute('aria-live', 'polite');

  const openLogPill = document.createElement('a');
  openLogPill.className =
    'accent-warm-text tactile-press inline-flex shrink-0 items-center gap-1 rounded-md border border-[rgba(226,185,111,0.34)] bg-white/[0.04] px-2.5 py-1 font-mono text-xs font-semibold whitespace-nowrap transition-colors hover:bg-white/[0.09]';
  openLogPill.addEventListener('click', (e) => {
    const slug = openLogPill.dataset.slug;
    if (slug && onOpenLog) {
      e.preventDefault();
      onOpenLog(slug);
    }
  });

  proofFooter.append(detailStrip, openLogPill);

  const rowButtons: HTMLButtonElement[] = [];
  const rowSquares: HTMLSpanElement[][] = [];

  const highlightRow = (rowIdx: number): void => {
    const activeRow = TOOLKIT_MATRIX[rowIdx];
    const logIdx = PROJECTS.findIndex((p) => p.slug === activeRow.primarySlug);
    const logNum = logIdx >= 0 ? `0${logIdx + 1}` : '01';

    detailStrip.style.opacity = '0.45';
    requestAnimationFrame(() => {
      detailStrip.textContent = `${activeRow.tool} — ${activeRow.proofNote}`;
      detailStrip.style.opacity = '1';
    });

    openLogPill.href = `#/log/${activeRow.primarySlug}`;
    openLogPill.dataset.slug = activeRow.primarySlug;
    openLogPill.textContent = `Open Log ${logNum} ↗`;

    rowButtons.forEach((btn, i) => {
      const active = i === rowIdx;
      btn.className = active
        ? 'tactile-press grid w-full cursor-pointer grid-cols-[1fr_repeat(4,34px)] items-center gap-1 rounded-md bg-white/[0.06] px-1.5 py-2.5 text-left transition-colors duration-150 sm:grid-cols-[1fr_repeat(4,58px)]'
        : 'tactile-press grid w-full cursor-pointer grid-cols-[1fr_repeat(4,34px)] items-center gap-1 rounded-md px-1.5 py-2.5 text-left transition-colors duration-150 hover:bg-white/[0.04] sm:grid-cols-[1fr_repeat(4,58px)]';

      for (const sq of rowSquares[i] ?? []) {
        sq.style.transform = active ? 'rotate(45deg) scale(1.22)' : 'rotate(45deg) scale(1)';
      }
    });

    colHeaderButtons.forEach((colBtn, cIdx) => {
      const colId = EVIDENCE_COLUMNS[cIdx].id;
      const mapped = activeRow.evidence.includes(colId);
      colBtn.className = mapped
        ? 'accent-text tactile-press cursor-pointer rounded py-1 text-center font-mono text-xs font-semibold transition-colors'
        : 'ink-secondary tactile-press cursor-pointer rounded py-1 text-center font-mono text-xs opacity-60 transition-colors hover:opacity-100';
    });
  };

  TOOLKIT_MATRIX.forEach((entry, rowIdx) => {
    const rowBtn = document.createElement('button');
    rowBtn.type = 'button';
    rowBtn.className =
      'tactile-press grid w-full cursor-pointer grid-cols-[1fr_repeat(4,34px)] items-center gap-1 rounded-md px-1.5 py-2.5 text-left transition-colors duration-150 hover:bg-white/[0.04] sm:grid-cols-[1fr_repeat(4,58px)]';

    const toolLabel = document.createElement('span');
    toolLabel.className = 'ink-primary pr-2 text-[13px] font-medium leading-snug sm:text-sm';
    toolLabel.textContent = entry.tool;
    rowBtn.append(toolLabel);

    const srEvidence = document.createElement('span');
    srEvidence.className = 'visually-hidden';
    srEvidence.textContent = ` (${entry.evidence.join(', ')})`;
    rowBtn.append(srEvidence);

    const squaresForRow: HTMLSpanElement[] = [];
    for (const col of EVIDENCE_COLUMNS) {
      const cell = document.createElement('span');
      cell.setAttribute('aria-hidden', 'true');
      cell.className = 'flex items-center justify-center';
      if (entry.evidence.includes(col.id)) {
        const sq = document.createElement('span');
        sq.className =
          'accent-dot h-2 w-2 border border-[var(--accent)] transition-transform duration-150';
        sq.style.transform = 'rotate(45deg)';
        cell.append(sq);
        squaresForRow.push(sq);
      } else {
        const emptySq = document.createElement('span');
        emptySq.className = 'h-1.5 w-1.5 rotate-45 border border-[rgba(244,240,230,0.18)]';
        cell.append(emptySq);
      }
      rowBtn.append(cell);
    }
    rowSquares.push(squaresForRow);

    rowBtn.addEventListener('mouseenter', () => highlightRow(rowIdx));
    rowBtn.addEventListener('focus', () => highlightRow(rowIdx));
    rowBtn.addEventListener('click', () => {
      highlightRow(rowIdx);
      onOpenLog?.(entry.primarySlug);
    });

    rowsList.append(rowBtn);
    rowButtons.push(rowBtn);
  });

  const secondaryLine = document.createElement('p');
  secondaryLine.className =
    'ink-secondary mt-3.5 border-t border-[rgba(244,240,230,0.10)] pt-3 font-mono text-xs leading-relaxed';
  secondaryLine.textContent = SECONDARY_STACK_LINE;

  highlightRow(0);
  matrixCard.append(headerGrid, rowsList, proofFooter, secondaryLine);
  toolkitSection.append(matrixCard);

  return toolkitSection;
}
