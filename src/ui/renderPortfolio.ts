import { EXPERIENCE, PROFILE, PROJECTS, SKILLS_GROUPS, type SocialLink } from '../data/portfolio';
import { CLIMATES } from '../graphics/climates';
import type { ClimateIndex } from '../graphics/engine';

export interface PortfolioUiHandle {
  readonly sections: readonly HTMLElement[];
  readonly progressBarEl: HTMLElement;
  readonly needleEl: SVGSVGElement;
  readonly setActiveChapter: (chapter: ClimateIndex) => void;
  readonly setMotionState: (enabled: boolean) => void;
  readonly dispose: () => void;
}

export interface RenderPortfolioOptions {
  readonly root: HTMLElement;
  readonly initialMotion: boolean;
  readonly onChapterSelect: (chapter: ClimateIndex) => void;
  readonly onToggleMotion: () => void;
}

const SVG_NS = 'http://www.w3.org/2000/svg';

function createSvg(
  viewBox: string,
  className: string,
  paths: readonly {
    readonly tag: 'path' | 'circle' | 'polygon' | 'line' | 'rect';
    readonly attrs: Record<string, string>;
  }[],
): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', viewBox);
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.5');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', className);

  for (const item of paths) {
    const el = document.createElementNS(SVG_NS, item.tag);
    for (const [k, v] of Object.entries(item.attrs)) {
      el.setAttribute(k, v);
    }
    svg.append(el);
  }
  return svg;
}

function nauticalStarIcon(className: string): SVGSVGElement {
  return createSvg('0 0 24 24', className, [
    { tag: 'circle', attrs: { cx: '12', cy: '12', r: '9.5', 'stroke-opacity': '0.55' } },
    {
      tag: 'polygon',
      attrs: {
        points: '12 3.5 14 10 20.5 12 14 14 12 20.5 10 14 3.5 12 10 10 12 3.5',
        fill: 'currentColor',
        'fill-opacity': '0.24',
      },
    },
    { tag: 'circle', attrs: { cx: '12', cy: '12', r: '1.4', fill: 'currentColor' } },
  ]);
}

function breezeIcon(className: string): SVGSVGElement {
  return createSvg('0 0 24 24', className, [
    { tag: 'path', attrs: { d: 'M3 8h11a2.5 2.5 0 1 0-2.5-2.5' } },
    { tag: 'path', attrs: { d: 'M3 13h15a2.5 2.5 0 1 1-2.5 2.5' } },
    { tag: 'path', attrs: { d: 'M3 18h8' } },
  ]);
}

function stillIcon(className: string): SVGSVGElement {
  return createSvg('0 0 24 24', className, [
    { tag: 'path', attrs: { d: 'M4 12h16' } },
    { tag: 'path', attrs: { d: 'M7 16h10' } },
    { tag: 'circle', attrs: { cx: '12', cy: '7', r: '2' } },
  ]);
}

function horizonEyeIcon(className: string): SVGSVGElement {
  return createSvg('0 0 24 24', className, [
    { tag: 'path', attrs: { d: 'M2.5 12s3.8-6 9.5-6 9.5 6 9.5 6-3.8 6-9.5 6-9.5-6-9.5-6z' } },
    { tag: 'circle', attrs: { cx: '12', cy: '12', r: '2.5' } },
  ]);
}

function externalLinkIcon(className: string): SVGSVGElement {
  return createSvg('0 0 24 24', className, [
    { tag: 'path', attrs: { d: 'M14 4h6v6' } },
    { tag: 'path', attrs: { d: 'M10 14L20 4' } },
    { tag: 'path', attrs: { d: 'M20 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h5' } },
  ]);
}

function downloadIcon(className: string): SVGSVGElement {
  return createSvg('0 0 24 24', className, [
    { tag: 'path', attrs: { d: 'M12 4v11' } },
    { tag: 'path', attrs: { d: 'M7 11l5 5 5-5' } },
    { tag: 'path', attrs: { d: 'M4 19h16' } },
  ]);
}

function codeIcon(className: string): SVGSVGElement {
  return createSvg('0 0 24 24', className, [
    { tag: 'path', attrs: { d: 'M8 7l-5 5 5 5' } },
    { tag: 'path', attrs: { d: 'M16 7l5 5-5 5' } },
    { tag: 'path', attrs: { d: 'M14 4l-4 16' } },
  ]);
}

function copyIcon(className: string): SVGSVGElement {
  return createSvg('0 0 24 24', className, [
    { tag: 'rect', attrs: { x: '9', y: '9', width: '11', height: '11', rx: '2' } },
    { tag: 'path', attrs: { d: 'M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1' } },
  ]);
}

function alertIcon(className: string): SVGSVGElement {
  return createSvg('0 0 24 24', className, [
    { tag: 'circle', attrs: { cx: '12', cy: '12', r: '9' } },
    { tag: 'line', attrs: { x1: '12', y1: '8', x2: '12', y2: '12' } },
    { tag: 'line', attrs: { x1: '12', y1: '16', x2: '12.01', y2: '16' } },
  ]);
}

function socialIcon(id: SocialLink['id'], className: string): SVGSVGElement {
  if (id === 'github') {
    return createSvg('0 0 24 24', className, [
      {
        tag: 'path',
        attrs: {
          d: 'M9 19c-4.5 1.4-4.5-2.3-6-3m12 6v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.5-.6 1.2-.5 2V22',
        },
      },
    ]);
  }
  if (id === 'linkedin') {
    return createSvg('0 0 24 24', className, [
      { tag: 'rect', attrs: { x: '3', y: '3', width: '18', height: '18', rx: '3' } },
      { tag: 'line', attrs: { x1: '8', y1: '11', x2: '8', y2: '16' } },
      { tag: 'line', attrs: { x1: '8', y1: '8', x2: '8.01', y2: '8' } },
      { tag: 'path', attrs: { d: 'M12 16v-5m0 2a2.5 2.5 0 0 1 5 0v3' } },
    ]);
  }
  return createSvg('0 0 24 24', className, [
    { tag: 'path', attrs: { d: 'M4 4l16 16' } },
    { tag: 'path', attrs: { d: 'M20 4L4 20' } },
  ]);
}

function createArrowRightSvg(className: string): SVGSVGElement {
  return createSvg('0 0 24 24', className, [
    { tag: 'path', attrs: { d: 'M5 12h14' } },
    { tag: 'path', attrs: { d: 'M13 6l6 6-6 6' } },
  ]);
}

function createChapterHeading(caption: string, heading: string): HTMLElement {
  const wrap = document.createElement('div');
  wrap.className = 'mb-8';

  const cap = document.createElement('p');
  cap.className = 'accent-warm-text font-mono text-xs font-medium tracking-[0.14em] uppercase';
  cap.textContent = caption;

  const h2 = document.createElement('h2');
  h2.className =
    'font-display ink-primary mt-1.5 text-4xl leading-[1.08] font-semibold tracking-tight md:text-[2.75rem] [text-wrap:balance]';
  h2.textContent = heading;

  wrap.append(cap, h2);
  return wrap;
}

function addCartographerTicks(card: HTMLElement): void {
  const positions = [
    'top-2.5 left-2.5 border-t border-l',
    'top-2.5 right-2.5 border-t border-r',
    'bottom-2.5 left-2.5 border-b border-l',
    'bottom-2.5 right-2.5 border-b border-r',
  ];
  for (const pos of positions) {
    const tick = document.createElement('span');
    tick.setAttribute('aria-hidden', 'true');
    tick.className = `brass-tick pointer-events-none absolute h-2 w-2 opacity-65 ${pos}`;
    card.append(tick);
  }
}

export function renderPortfolio(options: RenderPortfolioOptions): PortfolioUiHandle {
  const { root, initialMotion, onChapterSelect, onToggleMotion } = options;
  root.innerHTML = '';

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  document.documentElement.classList.remove('horizon-view');

  // Mobile/Tablet top scroll progress bar (< 1024px)
  const progressBarEl = document.createElement('div');
  progressBarEl.setAttribute('aria-hidden', 'true');
  progressBarEl.className =
    'accent-progress pointer-events-none fixed top-0 right-0 left-0 z-30 h-[2px] origin-left scale-x-0 lg:hidden';
  root.append(progressBarEl);

  // Airy, transparent floating Top Navigation Header (soft vertical ink fade only)
  const header = document.createElement('header');
  header.className = 'atlas-header fixed top-0 right-0 left-0 z-20 px-4 pt-3.5 pb-6 sm:px-6 lg:px-8';

  const headerInner = document.createElement('div');
  headerInner.className = 'mx-auto flex max-w-7xl items-center justify-between gap-4';

  const brandLink = document.createElement('a');
  brandLink.href = '#hero';
  brandLink.className =
    'ink-primary group inline-flex min-h-8 shrink-0 items-center gap-2 border-b border-transparent pb-0.5 font-sans text-sm font-medium tracking-wide whitespace-nowrap transition-colors hover:border-[#E8C88A] sm:text-base';
  brandLink.append(nauticalStarIcon('accent-warm-text h-4 w-4 shrink-0'));
  const brandSpan = document.createElement('span');
  brandSpan.textContent = PROFILE.brandTag;
  brandLink.append(brandSpan);

  const navWrap = document.createElement('div');
  navWrap.className = 'flex shrink-0 items-center gap-3 sm:gap-5';

  const topNav = document.createElement('nav');
  topNav.setAttribute('aria-label', 'Primary');
  topNav.className = 'hidden items-center gap-5 text-sm sm:flex';

  const navItems: readonly { label: string; href: string }[] = [
    { label: 'Projects', href: '#projects' },
    { label: 'Experience', href: '#experience' },
    { label: 'Contact', href: '#contact' },
  ];
  for (const item of navItems) {
    const a = document.createElement('a');
    a.href = item.href;
    a.className =
      'ink-secondary min-h-8 inline-flex items-center border-b border-transparent pb-0.5 font-medium transition-colors hover:border-[#E8C88A] hover:text-[#F5F0E4]';
    a.textContent = item.label;
    topNav.append(a);
  }

  const resumeLink = document.createElement('a');
  resumeLink.href = PROFILE.resumeUrl;
  resumeLink.target = '_blank';
  resumeLink.rel = 'noopener noreferrer';
  resumeLink.className =
    'ink-primary active:scale-[0.98] inline-flex min-h-8 shrink-0 items-center gap-1.5 rounded-full border border-[rgba(232,200,138,0.38)] bg-[rgba(11,16,24,0.55)] px-3.5 py-1 text-xs font-medium whitespace-nowrap transition-colors hover:border-[rgba(232,200,138,0.68)] hover:bg-[rgba(232,200,138,0.12)]';
  resumeLink.textContent = 'Resume';

  navWrap.append(topNav, resumeLink);
  headerInner.append(brandLink, navWrap);
  header.append(headerInner);
  root.append(header);

  // Main Scrollable Editorial Track
  const main = document.createElement('main');
  main.id = 'main-content';
  main.className =
    'portfolio-track relative z-10 mx-auto w-full max-w-[640px] px-5 pb-28 lg:mx-0 lg:ml-[6vw] lg:max-w-[590px] lg:px-0';

  // --- SECTION 0: HERO ---
  const heroSection = document.createElement('section');
  heroSection.id = 'hero';
  heroSection.dataset.chapter = '0';
  heroSection.className = 'flex min-h-[100dvh] flex-col justify-center pt-16 pb-16 sm:pt-20 sm:pb-20';

  const statusPill = document.createElement('div');
  statusPill.className =
    'surface-pill ink-primary mb-6 inline-flex w-fit items-center gap-2 rounded-full px-3.5 py-1.5 font-mono text-[11px] tracking-wider';
  const statusDot = document.createElement('span');
  statusDot.setAttribute('aria-hidden', 'true');
  statusDot.className = 'accent-dot h-2 w-2 rounded-full';
  const statusText = document.createElement('span');
  statusText.textContent = PROFILE.status;
  statusPill.append(statusDot, statusText);

  const roleLine = document.createElement('p');
  roleLine.className = 'accent-warm-text font-mono text-xs font-medium tracking-[0.14em] uppercase';
  roleLine.textContent = `${PROFILE.name} — ${PROFILE.role}`;

  const h1 = document.createElement('h1');
  h1.className =
    'font-display hero-copy-shadow ink-primary mt-2.5 text-[2.65rem] leading-[1.04] font-semibold tracking-tight md:text-[3.5rem] [text-wrap:balance]';
  h1.textContent = PROFILE.headline;

  const bioP = document.createElement('p');
  bioP.className =
    'hero-copy-shadow ink-primary mt-5 max-w-[43ch] text-base leading-relaxed opacity-92 md:text-[1.0625rem] [text-wrap:pretty]';
  bioP.textContent = PROFILE.bio;

  const ctaRow = document.createElement('div');
  ctaRow.className = 'mt-7 flex flex-wrap items-center gap-3';

  const primaryCta = document.createElement('a');
  primaryCta.href = '#projects';
  primaryCta.className =
    'accent-cta active:scale-[0.98] inline-flex min-h-11 items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold shadow-lg';
  primaryCta.append(document.createTextNode('View Projects'), createArrowRightSvg('h-4 w-4'));

  const secondaryCta = document.createElement('a');
  secondaryCta.href = PROFILE.resumeUrl;
  secondaryCta.download = '';
  secondaryCta.className =
    'surface-card ink-primary active:scale-[0.98] inline-flex min-h-11 items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium hover:brightness-110';
  secondaryCta.append(downloadIcon('accent-warm-text h-4 w-4'), document.createTextNode('Download Resume'));

  ctaRow.append(primaryCta, secondaryCta);

  const stackList = document.createElement('ul');
  stackList.setAttribute('aria-label', 'Core technologies');
  stackList.className = 'mt-8 flex flex-wrap gap-2';
  for (const tech of PROFILE.stack) {
    const li = document.createElement('li');
    li.className =
      'surface-pill ink-secondary rounded-lg px-2.5 py-1 font-mono text-xs';
    li.textContent = tech;
    stackList.append(li);
  }

  heroSection.append(statusPill, roleLine, h1, bioP, ctaRow, stackList);

  // --- SECTION 1: PROJECTS ---
  const projectsSection = document.createElement('section');
  projectsSection.id = 'projects';
  projectsSection.dataset.chapter = '1';
  projectsSection.className = 'py-20 lg:py-28';
  projectsSection.append(
    createChapterHeading('II · Wano Harbor — Featured Charts', 'Selected Projects'),
  );

  const projectsGrid = document.createElement('div');
  projectsGrid.className = 'grid gap-7';

  for (const project of PROJECTS) {
    const card = document.createElement('article');
    card.className = 'surface-card relative overflow-hidden rounded-2xl p-5 sm:p-6';
    addCartographerTicks(card);

    const coverWrap = document.createElement('div');
    coverWrap.className = 'mb-5 overflow-hidden rounded-xl border border-[rgba(232,200,138,0.24)] bg-[#070B12]';
    const img = document.createElement('img');
    img.src = project.coverImage;
    img.alt = project.coverAlt;
    img.width = 960;
    img.height = 600;
    img.loading = 'lazy';
    img.decoding = 'async';
    img.className = 'aspect-[16/10] w-full object-cover';
    coverWrap.append(img);

    const titleRow = document.createElement('div');
    titleRow.className = 'dotted-brass-divider flex items-start justify-between gap-3 pb-3';

    const titleMeta = document.createElement('div');
    titleMeta.className = 'min-w-0';
    const h3 = document.createElement('h3');
    h3.className = 'font-display ink-primary text-2xl leading-snug font-semibold tracking-tight';
    h3.textContent = project.title;
    const dateLine = document.createElement('p');
    dateLine.className = 'ink-secondary mt-1 font-mono text-[11px] opacity-80';
    dateLine.textContent = project.date;
    titleMeta.append(h3, dateLine);

    const badge = document.createElement('span');
    badge.className =
      'accent-text accent-border mt-0.5 shrink-0 rounded-full border bg-white/5 px-2.5 py-0.5 font-mono text-[11px] whitespace-nowrap';
    badge.textContent = project.metricBadge;
    titleRow.append(titleMeta, badge);

    const summary = document.createElement('p');
    summary.className = 'ink-secondary mt-3 text-sm leading-relaxed [text-wrap:pretty]';
    summary.textContent = project.summary;

    const tags = document.createElement('ul');
    tags.className = 'mt-4 flex flex-wrap gap-1.5';
    for (const tag of project.tags) {
      const li = document.createElement('li');
      li.className =
        'ink-secondary rounded-md border border-[rgba(232,200,138,0.16)] bg-white/5 px-2 py-0.5 font-mono text-[11px]';
      li.textContent = tag;
      tags.append(li);
    }

    const linkRow = document.createElement('div');
    linkRow.className = 'mt-5 flex flex-wrap items-center gap-4 border-t border-dotted border-[rgba(232,200,138,0.24)] pt-4';

    if (project.liveUrl) {
      const liveLink = document.createElement('a');
      liveLink.href = project.liveUrl;
      liveLink.target = '_blank';
      liveLink.rel = 'noopener noreferrer';
      liveLink.className =
        'accent-text active:scale-[0.98] inline-flex min-h-8 items-center gap-1.5 text-sm font-medium transition-transform hover:underline';
      liveLink.append(
        document.createTextNode('Live Demo'),
        externalLinkIcon('h-3.5 w-3.5'),
      );
      linkRow.append(liveLink);
    }

    const repoLink = document.createElement('a');
    repoLink.href = project.repoUrl;
    repoLink.target = '_blank';
    repoLink.rel = 'noopener noreferrer';
    repoLink.className =
      'ink-primary active:scale-[0.98] inline-flex min-h-8 items-center gap-1.5 text-sm font-medium transition-transform hover:underline';
    repoLink.append(codeIcon('h-3.5 w-3.5'), document.createTextNode('GitHub'));

    linkRow.append(repoLink);
    card.append(coverWrap, titleRow, summary, tags, linkRow);
    projectsGrid.append(card);
  }
  projectsSection.append(projectsGrid);

  // --- SECTION 2: EXPERIENCE ---
  const expSection = document.createElement('section');
  expSection.id = 'experience';
  expSection.dataset.chapter = '2';
  expSection.className = 'py-20 lg:py-28';
  expSection.append(
    createChapterHeading('III · Water 7 — Shipyard Log', 'Experience'),
  );

  const timeline = document.createElement('ol');
  timeline.className = 'timeline-rail ml-2 space-y-6 pl-6';

  for (const job of EXPERIENCE) {
    const li = document.createElement('li');
    li.className = 'relative';

    const node = document.createElement('span');
    node.setAttribute('aria-hidden', 'true');
    node.className =
      'accent-dot absolute top-6 -left-[29px] h-2.5 w-2.5 rounded-full ring-4 ring-[#0A0F18]';

    const card = document.createElement('article');
    card.className = 'surface-card rounded-2xl p-5 sm:p-6';

    const top = document.createElement('div');
    top.className = 'flex flex-wrap items-baseline justify-between gap-2';
    const title = document.createElement('h3');
    title.className = 'ink-primary text-lg font-semibold';
    title.textContent = `${job.role} · ${job.company}`;
    const dates = document.createElement('span');
    dates.className = 'accent-warm-text font-mono text-xs';
    dates.textContent = job.dates;
    top.append(title, dates);

    const loc = document.createElement('p');
    loc.className = 'ink-secondary mt-1 font-mono text-xs opacity-80';
    loc.textContent = job.location;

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

    card.append(top, loc, bullets);
    li.append(node, card);
    timeline.append(li);
  }
  expSection.append(timeline);

  // Compact Technical Toolkit inside #experience
  const toolkitCard = document.createElement('article');
  toolkitCard.className = 'surface-card mt-8 rounded-2xl p-5 sm:p-6';

  const toolkitHeading = document.createElement('h3');
  toolkitHeading.className =
    'font-display ink-primary dotted-brass-divider pb-3 text-2xl font-semibold tracking-tight';
  toolkitHeading.textContent = 'Technical Toolkit';

  const toolkitList = document.createElement('div');
  toolkitList.className = 'mt-4 space-y-3.5';

  for (const group of SKILLS_GROUPS) {
    const row = document.createElement('div');

    const groupLabel = document.createElement('p');
    groupLabel.className =
      'accent-warm-text mb-1.5 font-mono text-[11px] tracking-wider uppercase';
    groupLabel.textContent = group.label;

    const itemList = document.createElement('ul');
    itemList.className = 'flex flex-wrap gap-1.5';
    for (const item of group.items) {
      const chip = document.createElement('li');
      chip.className =
        'ink-secondary rounded-md border border-[rgba(232,200,138,0.16)] bg-white/5 px-2 py-0.5 font-mono text-[11px]';
      chip.textContent = item;
      itemList.append(chip);
    }

    row.append(groupLabel, itemList);
    toolkitList.append(row);
  }

  toolkitCard.append(toolkitHeading, toolkitList);
  expSection.append(toolkitCard);

  // --- SECTION 3: CONTACT ---
  const contactSection = document.createElement('section');
  contactSection.id = 'contact';
  contactSection.dataset.chapter = '3';
  contactSection.className = 'flex min-h-[88dvh] flex-col justify-center py-20 lg:py-28';
  contactSection.append(
    createChapterHeading('IV · Calm Belt — Open Channel', 'Get in Touch'),
  );

  const contactCard = document.createElement('div');
  contactCard.className = 'surface-card rounded-2xl p-5 sm:p-6';

  const directRow = document.createElement('div');
  directRow.className =
    'dotted-brass-divider flex flex-wrap items-center justify-between gap-3 pb-5';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.setAttribute('aria-label', `Copy email address ${PROFILE.email}`);
  copyBtn.className =
    'accent-border ink-primary active:scale-[0.98] inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border bg-white/5 px-3.5 py-2 font-mono text-xs transition-transform hover:bg-white/10';
  copyBtn.append(copyIcon('accent-warm-text h-4 w-4'), document.createTextNode(PROFILE.email));

  const copyStatus = document.createElement('p');
  copyStatus.setAttribute('aria-live', 'polite');
  copyStatus.className = 'accent-text min-h-5 font-mono text-xs';

  copyBtn.addEventListener('click', () => {
    const announceCopied = () => {
      copyStatus.textContent = `Copied ${PROFILE.email}`;
      window.setTimeout(() => {
        if (copyStatus.textContent === `Copied ${PROFILE.email}`) {
          copyStatus.textContent = '';
        }
      }, 3000);
    };

    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(PROFILE.email).then(announceCopied).catch(announceCopied);
    } else {
      announceCopied();
    }
  });

  const socialRow = document.createElement('div');
  socialRow.className = 'flex items-center gap-2';
  for (const s of PROFILE.socials) {
    const a = document.createElement('a');
    a.href = s.href;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.className =
      'ink-secondary active:scale-[0.98] inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[rgba(232,200,138,0.20)] bg-white/5 px-2.5 py-1.5 text-xs font-medium transition-colors hover:border-[rgba(232,200,138,0.45)] hover:text-[#F5F0E4]';
    a.append(socialIcon(s.id, 'h-3.5 w-3.5'), document.createTextNode(s.label));
    socialRow.append(a);
  }

  directRow.append(copyBtn, socialRow);

  const form = document.createElement('form');
  form.noValidate = true;
  form.className = 'mt-5 space-y-4';

  const makeField = (opts: {
    id: string;
    name: string;
    label: string;
    type?: 'text' | 'email';
    autocomplete: string;
    errorText: string;
    isTextarea?: boolean;
    minLength?: number;
  }) => {
    const wrap = document.createElement('div');
    wrap.className = 'flex flex-col gap-1.5';

    const label = document.createElement('label');
    label.htmlFor = opts.id;
    label.className = 'ink-primary text-xs font-medium tracking-wide';
    label.textContent = opts.label;

    const control = opts.isTextarea
      ? document.createElement('textarea')
      : document.createElement('input');
    control.id = opts.id;
    control.name = opts.name;
    control.required = true;
    control.setAttribute('autocomplete', opts.autocomplete);
    control.setAttribute('aria-invalid', 'false');
    control.dataset.error = `${opts.id}-error`;

    if (control instanceof HTMLInputElement) {
      control.type = opts.type ?? 'text';
      if (opts.type === 'email') {
        control.setAttribute('autocorrect', 'off');
        control.setAttribute('autocapitalize', 'none');
        control.spellcheck = false;
      }
      if (opts.minLength) control.minLength = opts.minLength;
      control.className = 'field-control min-h-11 rounded-xl px-3.5 py-2.5 text-sm';
    } else {
      control.rows = 4;
      if (opts.minLength) control.minLength = opts.minLength;
      control.className = 'field-control min-h-28 resize-y rounded-xl px-3.5 py-2.5 text-sm';
    }

    const err = document.createElement('p');
    err.id = `${opts.id}-error`;
    err.className = 'field-error items-center gap-1.5 text-xs';
    const errText = document.createElement('span');
    errText.textContent = opts.errorText;
    err.append(alertIcon('h-3.5 w-3.5 shrink-0'), errText);

    wrap.append(label, control, err);
    return { wrap, control, err };
  };

  const nameField = makeField({
    id: 'contact-name',
    name: 'name',
    label: 'Name',
    autocomplete: 'name',
    minLength: 2,
    errorText: 'Please enter your name (at least 2 characters).',
  });

  const emailField = makeField({
    id: 'contact-email',
    name: 'email',
    label: 'Email',
    type: 'email',
    autocomplete: 'email',
    errorText: 'Enter a valid email address (for example, name@domain.com).',
  });

  const msgField = makeField({
    id: 'contact-message',
    name: 'message',
    label: 'Message',
    autocomplete: 'off',
    minLength: 10,
    isTextarea: true,
    errorText: 'Please write a short message (at least 10 characters).',
  });

  const fields = [nameField.control, emailField.control, msgField.control];
  const interacted = new WeakSet<HTMLElement>();

  const validateControl = (el: HTMLInputElement | HTMLTextAreaElement): boolean => {
    const trimmedValid =
      el.type === 'email'
        ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim())
        : el.value.trim().length >= (el.minLength > 0 ? el.minLength : 1);
    const valid = el.validity.valid && trimmedValid;
    el.classList.toggle('field-invalid', !valid);
    el.setAttribute('aria-invalid', valid ? 'false' : 'true');
    const errorId = el.dataset.error;
    if (errorId) {
      if (valid) {
        el.removeAttribute('aria-describedby');
      } else {
        el.setAttribute('aria-describedby', errorId);
      }
    }
    return valid;
  };

  for (const field of fields) {
    field.addEventListener('blur', () => {
      if (field.value.length > 0 || interacted.has(field)) {
        interacted.add(field);
        validateControl(field);
      }
    });
    field.addEventListener('input', () => {
      interacted.add(field);
      if (field.getAttribute('aria-invalid') === 'true') {
        validateControl(field);
      }
    });
  }

  const submitRow = document.createElement('div');
  submitRow.className = 'flex flex-wrap items-center justify-between gap-3 pt-1';

  const submitBtn = document.createElement('button');
  submitBtn.type = 'submit';
  submitBtn.className =
    'accent-cta active:scale-[0.98] inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold';
  submitBtn.textContent = PROFILE.formspreeEndpoint
    ? 'Send Message'
    : 'Compose in Email Client';

  const formStatus = document.createElement('p');
  formStatus.setAttribute('aria-live', 'polite');
  formStatus.className = 'ink-secondary text-xs';

  submitRow.append(submitBtn, formStatus);
  form.append(nameField.wrap, emailField.wrap, msgField.wrap, submitRow);

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    let firstInvalid: HTMLInputElement | HTMLTextAreaElement | null = null;
    for (const field of fields) {
      interacted.add(field);
      const ok = validateControl(field);
      if (!ok && !firstInvalid) {
        firstInvalid = field;
      }
    }
    if (firstInvalid) {
      firstInvalid.focus();
      formStatus.textContent = 'Please fix the highlighted fields above.';
      return;
    }

    const senderName = nameField.control.value.trim();
    const senderEmail = emailField.control.value.trim();
    const body = msgField.control.value.trim();

    if (PROFILE.formspreeEndpoint) {
      submitBtn.disabled = true;
      formStatus.textContent = 'Sending message...';
      try {
        const res = await fetch(PROFILE.formspreeEndpoint, {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ name: senderName, email: senderEmail, message: body }),
        });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        form.reset();
        for (const field of fields) {
          field.classList.remove('field-invalid');
          field.setAttribute('aria-invalid', 'false');
          field.removeAttribute('aria-describedby');
        }
        formStatus.textContent = 'Message sent. Thanks for reaching out.';
      } catch {
        formStatus.textContent = 'Could not send right now. Try copying the email address above.';
      } finally {
        submitBtn.disabled = false;
      }
      return;
    }

    const subject = encodeURIComponent(`Portfolio Inquiry from ${senderName}`);
    const mailBody = encodeURIComponent(
      `From: ${senderName} <${senderEmail}>\n\n${body}`,
    );
    formStatus.textContent = `Opening email client addressed to ${PROFILE.email}...`;
    window.location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${mailBody}`;
  });

  contactCard.append(directRow, copyStatus, form);
  contactSection.append(contactCard);

  main.append(heroSection, projectsSection, expSection, contactSection);
  root.append(main);

  // Unified Floating Bottom Cartographer's Instrument Dock (right vista stays completely clear)
  const dock = document.createElement('aside');
  dock.setAttribute('aria-label', 'Nautical instrument dock');
  dock.className = 'pointer-events-none fixed right-3 bottom-3 left-3 z-20 sm:right-5 sm:bottom-5 sm:left-5';

  const dockInner = document.createElement('div');
  dockInner.className = 'mx-auto flex max-w-7xl items-center justify-between gap-2';

  // Bottom-Left Cluster: Miniature Log Pose + Active Sea Name + 4 Inline Waypoint Diamonds
  const leftCluster = document.createElement('div');
  leftCluster.className =
    'atlas-pill pointer-events-auto inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 sm:gap-2.5 sm:px-3.5 sm:py-1.5';

  const dialWrap = document.createElement('span');
  dialWrap.setAttribute('aria-hidden', 'true');
  dialWrap.className =
    'relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[rgba(232,200,138,0.36)] bg-[rgba(7,11,18,0.75)]';

  const bezelRing = createSvg(
    '0 0 24 24',
    'pointer-events-none absolute inset-0 h-full w-full text-[rgba(232,200,138,0.45)]',
    [
      { tag: 'circle', attrs: { cx: '12', cy: '12', r: '10', 'stroke-width': '0.9' } },
      { tag: 'line', attrs: { x1: '12', y1: '2', x2: '12', y2: '4' } },
      { tag: 'line', attrs: { x1: '12', y1: '20', x2: '12', y2: '22' } },
      { tag: 'line', attrs: { x1: '2', y1: '12', x2: '4', y2: '12' } },
      { tag: 'line', attrs: { x1: '20', y1: '12', x2: '22', y2: '12' } },
    ],
  );

  const needleEl = createSvg('0 0 24 24', 'accent-warm-text log-pose-needle relative h-4 w-4', [
    {
      tag: 'polygon',
      attrs: {
        points: '12 3.5 14 12 12 20.5 10 12 12 3.5',
        fill: 'currentColor',
        'fill-opacity': '0.32',
      },
    },
    { tag: 'circle', attrs: { cx: '12', cy: '12', r: '1.5', fill: 'currentColor' } },
  ]);
  dialWrap.append(bezelRing, needleEl);

  const seaTitleEl = document.createElement('span');
  seaTitleEl.className =
    'sea-subtitle font-display ink-primary hidden text-[16px] leading-none font-medium italic tracking-wide whitespace-nowrap sm:inline-block';
  seaTitleEl.textContent = CLIMATES[0].atlasTitle;

  const leftDivider = document.createElement('span');
  leftDivider.setAttribute('aria-hidden', 'true');
  leftDivider.className = 'hidden h-3.5 w-px bg-[rgba(232,200,138,0.28)] sm:block';

  const waypointNav = document.createElement('nav');
  waypointNav.setAttribute('aria-label', 'Sea chapters');
  waypointNav.className = 'flex items-center gap-0.5';

  const waypointButtons: HTMLButtonElement[] = [];
  const waypointDiamonds: HTMLSpanElement[] = [];

  CLIMATES.forEach((climate, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('aria-label', `Go to ${climate.atlasTitle}`);
    btn.className =
      'group relative flex h-6 w-5 cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 sm:w-6';
    btn.addEventListener('click', () => onChapterSelect(idx as ClimateIndex));

    const tooltip = document.createElement('span');
    tooltip.setAttribute('aria-hidden', 'true');
    tooltip.className =
      'pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 rounded-full border border-[rgba(232,200,138,0.28)] bg-[rgba(10,15,24,0.92)] px-2.5 py-0.5 font-mono text-[10px] tracking-wide whitespace-nowrap text-[#F5F0E4] opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100';
    tooltip.textContent = climate.shortLabel;

    const diamond = document.createElement('span');
    diamond.setAttribute('aria-hidden', 'true');
    diamond.className = 'h-2 w-2 rotate-45 border transition-all duration-300';

    btn.append(tooltip, diamond);
    waypointNav.append(btn);
    waypointButtons.push(btn);
    waypointDiamonds.push(diamond);
  });

  leftCluster.append(dialWrap, seaTitleEl, leftDivider, waypointNav);

  // Bottom-Right Cluster: Unified Scene Controls Pill (`Breeze / Still` | `Horizon / Journal`)
  const rightCluster = document.createElement('div');
  rightCluster.className =
    'atlas-pill pointer-events-auto flex shrink-0 items-center gap-1 rounded-full p-1';

  const motionBtn = document.createElement('button');
  motionBtn.type = 'button';
  motionBtn.setAttribute('aria-label', 'Ambient sea motion');
  motionBtn.setAttribute('aria-pressed', String(initialMotion));
  motionBtn.className =
    'ink-secondary active:scale-[0.98] inline-flex min-h-7 cursor-pointer items-center gap-1 rounded-full px-2 py-1 font-mono text-[11px] tracking-wide whitespace-nowrap transition-colors hover:bg-white/5 hover:text-[#F5F0E4] sm:gap-1.5 sm:px-2.5';

  const breezeIconEl = breezeIcon('accent-text h-3.5 w-3.5 shrink-0');
  const stillIconEl = stillIcon('h-3.5 w-3.5 shrink-0 text-[#C4BEB0]');
  const motionText = document.createElement('span');

  const syncMotionButton = (enabled: boolean): void => {
    motionBtn.setAttribute('aria-pressed', String(enabled));
    motionText.textContent = enabled ? 'Breeze' : 'Still';
    motionBtn.replaceChildren(enabled ? breezeIconEl : stillIconEl, motionText);
  };
  syncMotionButton(initialMotion);
  motionBtn.addEventListener('click', onToggleMotion);

  const rightDivider = document.createElement('span');
  rightDivider.setAttribute('aria-hidden', 'true');
  rightDivider.className = 'h-3.5 w-px bg-[rgba(232,200,138,0.24)]';

  const horizonBtn = document.createElement('button');
  horizonBtn.type = 'button';
  horizonBtn.setAttribute('aria-label', 'Toggle horizon view');
  horizonBtn.setAttribute('aria-pressed', 'false');
  horizonBtn.className =
    'ink-primary active:scale-[0.98] inline-flex min-h-7 cursor-pointer items-center gap-1 rounded-full px-2 py-1 font-mono text-[11px] tracking-wide whitespace-nowrap transition-colors hover:bg-white/5 sm:gap-1.5 sm:px-2.5';

  const horizonLabel = document.createElement('span');
  horizonLabel.textContent = 'Horizon';
  horizonBtn.append(horizonEyeIcon('accent-warm-text h-3.5 w-3.5 shrink-0'), horizonLabel);

  let horizonViewActive = false;
  const setHorizonView = (active: boolean): void => {
    horizonViewActive = active;
    document.documentElement.classList.toggle('horizon-view', active);
    main.inert = active;
    horizonBtn.setAttribute('aria-pressed', String(active));
    horizonLabel.textContent = active ? 'Journal' : 'Horizon';
  };

  horizonBtn.addEventListener('click', () => {
    setHorizonView(!horizonViewActive);
  });

  const handleKeyDown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape' && horizonViewActive) {
      setHorizonView(false);
      horizonBtn.focus();
    }
  };
  window.addEventListener('keydown', handleKeyDown);

  rightCluster.append(motionBtn, rightDivider, horizonBtn);
  dockInner.append(leftCluster, rightCluster);
  dock.append(dockInner);
  root.append(dock);

  let subtitleFadeTimer: number | null = null;
  let currentDisplayedChapter: ClimateIndex = 0;

  const setActiveChapter = (chapter: ClimateIndex): void => {
    waypointButtons.forEach((btn, idx) => {
      const isCurrent = idx === chapter;
      if (isCurrent) {
        btn.setAttribute('aria-current', 'location');
        waypointDiamonds[idx].className =
          'accent-dot h-2 w-2 rotate-45 scale-120 border border-[#F5F0E4]/80 shadow-[0_0_8px_var(--accent)] transition-all duration-300';
      } else {
        btn.removeAttribute('aria-current');
        waypointDiamonds[idx].className =
          'h-2 w-2 rotate-45 border border-[rgba(232,200,138,0.45)] bg-transparent transition-all duration-300 group-hover:border-[#F5F0E4]';
      }
    });

    if (chapter !== currentDisplayedChapter) {
      currentDisplayedChapter = chapter;
      const nextText = CLIMATES[chapter].atlasTitle;
      if (reducedMotionQuery.matches) {
        seaTitleEl.textContent = nextText;
        seaTitleEl.style.opacity = '1';
      } else {
        if (subtitleFadeTimer !== null) {
          window.clearTimeout(subtitleFadeTimer);
        }
        seaTitleEl.style.opacity = '0';
        subtitleFadeTimer = window.setTimeout(() => {
          subtitleFadeTimer = null;
          seaTitleEl.textContent = nextText;
          seaTitleEl.style.opacity = '1';
        }, 140);
      }
    }
  };
  setActiveChapter(0);

  return {
    sections: [heroSection, projectsSection, expSection, contactSection],
    progressBarEl,
    needleEl,
    setActiveChapter,
    setMotionState: syncMotionButton,
    dispose(): void {
      if (subtitleFadeTimer !== null) {
        window.clearTimeout(subtitleFadeTimer);
        subtitleFadeTimer = null;
      }
      window.removeEventListener('keydown', handleKeyDown);
      document.documentElement.classList.remove('horizon-view');
    },
  };
}
