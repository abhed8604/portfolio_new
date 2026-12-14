import { CHAPTERS } from '../config/chapters';
import { PROFILE } from '../data/portfolio';
import type { ClimateIndex } from '../graphics/engine';
import {
  arrowLeftIcon,
  chevronLeftIcon,
  chevronRightIcon,
  chevronUpIcon,
  createSvg,
  downloadIcon,
  horizonEyeIcon,
  pauseIcon,
  playIcon,
  socialIcon,
} from './icons';

export interface DockOptions {
  readonly mainEl: HTMLElement;
  readonly headerEl?: HTMLElement;
  readonly initialMotion: boolean;
  readonly onChapterSelect: (chapter: ClimateIndex) => void;
  readonly onToggleMotion: () => void;
  readonly onToggleSceneView?: (active: boolean) => void;
}

export interface DockHandle {
  readonly scrimEl: HTMLElement;
  readonly dockEl: HTMLElement;
  readonly needleEl: SVGSVGElement;
  readonly mobileNeedleEl: SVGSVGElement;
  readonly isHoverPreviewActive: () => boolean;
  readonly setActiveChapter: (chapter: ClimateIndex) => void;
  readonly setMotionState: (enabled: boolean) => void;
  readonly setVisible: (visible: boolean) => void;
  readonly exitSceneView: () => void;
  readonly dispose: () => void;
}

function createCompassDial(sizeClass: string): {
  wrap: HTMLSpanElement;
  needle: SVGSVGElement;
} {
  const wrap = document.createElement('span');
  wrap.setAttribute('aria-hidden', 'true');
  wrap.className =
    `relative flex shrink-0 items-center justify-center rounded-full border border-[rgba(226,185,111,0.42)] bg-[rgba(7,11,18,0.90)] ${sizeClass}`;

  const bezelRing = createSvg(
    '0 0 24 24',
    'pointer-events-none absolute inset-0 h-full w-full text-[rgba(226,185,111,0.48)]',
    [
      { tag: 'circle', attrs: { cx: '12', cy: '12', r: '10', 'stroke-width': '0.9' } },
      { tag: 'line', attrs: { x1: '12', y1: '2', x2: '12', y2: '4' } },
      { tag: 'line', attrs: { x1: '12', y1: '20', x2: '12', y2: '22' } },
      { tag: 'line', attrs: { x1: '2', y1: '12', x2: '4', y2: '12' } },
      { tag: 'line', attrs: { x1: '20', y1: '12', x2: '22', y2: '12' } },
    ],
  );

  const needle = createSvg(
    '0 0 24 24',
    'accent-warm-text log-pose-needle relative h-3.5 w-3.5',
    [
      {
        tag: 'polygon',
        attrs: {
          points: '12 3.5 14 12 12 20.5 10 12 12 3.5',
          fill: 'currentColor',
          'fill-opacity': '0.32',
        },
      },
      { tag: 'circle', attrs: { cx: '12', cy: '12', r: '1.5', fill: 'currentColor' } },
    ],
  );

  wrap.append(bezelRing, needle);
  return { wrap, needle };
}

export function createDock(options: DockOptions): DockHandle {
  const {
    mainEl,
    headerEl,
    initialMotion,
    onChapterSelect,
    onToggleMotion,
    onToggleSceneView,
  } = options;

  // Soft 112px bottom gradient fade mirroring top header scrim
  const scrimEl = document.createElement('div');
  scrimEl.setAttribute('aria-hidden', 'true');
  scrimEl.className =
    'dock-bottom-scrim pointer-events-none fixed right-0 bottom-0 left-0 z-20 h-28';

  const dockEl = document.createElement('aside');
  dockEl.setAttribute('aria-label', 'Log Pose voyage controls');
  dockEl.className =
    'dock-safe-area log-pose-container pointer-events-none fixed right-3 left-3 z-30 flex flex-col items-center gap-2 sm:right-6 sm:left-6';

  // Auto-fading Scene View hint pill (device-appropriate copy)
  const sceneHint = document.createElement('p');
  sceneHint.hidden = true;
  sceneHint.setAttribute('role', 'status');
  sceneHint.setAttribute('aria-live', 'polite');
  sceneHint.className =
    'scene-hint-pill pointer-events-none rounded-full border border-[rgba(244,240,230,0.14)] bg-[rgba(9,13,21,0.92)] px-3.5 py-1 font-mono text-xs text-[#E7E3D8] shadow-lg';

  // =========================================================================
  // DESKTOP & TABLET (>= 768px): Centered Dark-Ink Log Pose Capsule
  // =========================================================================
  const desktopCapsule = document.createElement('div');
  desktopCapsule.className =
    'desktop-dock-capsule log-pose-bar pointer-events-auto hidden h-12 max-w-[calc(100vw-24px)] items-center gap-1.5 rounded-full border border-[rgba(244,240,230,0.12)] bg-[rgba(9,13,21,0.94)] px-2.5 shadow-[0_14px_34px_-12px_rgba(0,0,0,0.72)] md:flex lg:gap-2 lg:px-3';

  const desktopDial = createCompassDial('dock-compass-dial h-6 w-6');
  const desktopSeaTitle = document.createElement('span');
  desktopSeaTitle.className =
    'desktop-sea-title font-display ink-primary hidden min-w-[126px] text-[17px] leading-none font-medium italic tracking-wide whitespace-nowrap lg:inline-block xl:min-w-[138px]';
  desktopSeaTitle.textContent = CHAPTERS[0].dockTitle;

  const divider1 = document.createElement('span');
  divider1.setAttribute('aria-hidden', 'true');
  divider1.className = 'desktop-dock-divider hidden h-4 w-px shrink-0 bg-[rgba(244,240,230,0.14)] lg:block';

  const chapterNav = document.createElement('nav');
  chapterNav.setAttribute('aria-label', 'Voyage chapters');
  chapterNav.className = 'flex items-center gap-0.5 lg:gap-1';

  const desktopTabButtons: HTMLButtonElement[] = [];
  const desktopTabDots: HTMLSpanElement[] = [];
  let hoverPreviewActive = false;

  CHAPTERS.forEach((chapter, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className =
      'tactile-press inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-2 text-xs font-medium whitespace-nowrap transition-colors hover:bg-white/6 lg:px-2.5';
    btn.addEventListener('click', () => {
      onChapterSelect(idx as ClimateIndex);
    });
    btn.addEventListener('mouseenter', () => {
      if (window.innerWidth >= 1024) {
        hoverPreviewActive = true;
        desktopDial.needle.style.transform = `rotate(${idx * 72}deg)`;
      }
    });
    btn.addEventListener('mouseleave', () => {
      hoverPreviewActive = false;
    });

    const dot = document.createElement('span');
    dot.setAttribute('aria-hidden', 'true');
    dot.className = 'h-1.5 w-1.5 rotate-45 transition-all duration-200';

    const label = document.createElement('span');
    label.textContent = chapter.navLabel;

    btn.append(dot, label);
    chapterNav.append(btn);
    desktopTabButtons.push(btn);
    desktopTabDots.push(dot);
  });

  const divider2 = document.createElement('span');
  divider2.setAttribute('aria-hidden', 'true');
  divider2.className = 'h-4 w-px shrink-0 bg-[rgba(244,240,230,0.14)]';

  const desktopActions = document.createElement('div');
  desktopActions.className = 'flex shrink-0 items-center gap-1';

  const desktopMotionBtn = document.createElement('button');
  desktopMotionBtn.type = 'button';
  desktopMotionBtn.className =
    'tactile-press inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#C4BEB2] transition-colors hover:bg-white/8 hover:text-[#F4F0E6]';
  desktopMotionBtn.addEventListener('click', onToggleMotion);

  const desktopSceneBtn = document.createElement('button');
  desktopSceneBtn.type = 'button';

  desktopActions.append(desktopMotionBtn, desktopSceneBtn);
  desktopCapsule.append(
    desktopDial.wrap,
    desktopSeaTitle,
    divider1,
    chapterNav,
    divider2,
    desktopActions,
  );

  // =========================================================================
  // MOBILE (< 768px): Floating Bubble + Touch Scene Controls + Upward Sheet
  // =========================================================================
  const mobileBubble = document.createElement('div');
  mobileBubble.className =
    'mobile-dock-bubble log-pose-bar pointer-events-auto flex h-14 w-full max-w-[calc(100vw-24px)] items-center justify-between gap-1.5 rounded-full border border-[rgba(244,240,230,0.14)] bg-[rgba(9,13,21,0.95)] px-2.5 shadow-[0_14px_34px_-12px_rgba(0,0,0,0.72)] sm:max-w-[420px] sm:px-3 md:hidden';

  const mobileSheetTrigger = document.createElement('button');
  mobileSheetTrigger.type = 'button';
  mobileSheetTrigger.id = 'mobile-voyage-trigger';
  mobileSheetTrigger.setAttribute('aria-expanded', 'false');
  mobileSheetTrigger.setAttribute('aria-controls', 'mobile-voyage-sheet');
  mobileSheetTrigger.setAttribute('aria-label', 'Open chapter navigation and links');
  mobileSheetTrigger.className =
    'tactile-press flex min-h-11 min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-full px-1 text-left transition-colors hover:bg-white/5';

  const mobileDial = createCompassDial('h-6 w-6');
  const mobileTitleCol = document.createElement('div');
  mobileTitleCol.className = 'min-w-0 flex-1';

  const mobileTitleRow = document.createElement('div');
  mobileTitleRow.className = 'flex items-center gap-1';

  const mobileSeaTitle = document.createElement('span');
  mobileSeaTitle.className =
    'font-display ink-primary truncate text-[16px] leading-none font-medium italic tracking-wide';
  mobileSeaTitle.textContent = CHAPTERS[0].dockTitle;

  const sheetChevron = chevronUpIcon('h-3.5 w-3.5 shrink-0 text-[#C4BEB2] transition-transform duration-200');
  mobileTitleRow.append(mobileSeaTitle, sheetChevron);

  const segmentRow = document.createElement('div');
  segmentRow.setAttribute('aria-hidden', 'true');
  segmentRow.className = 'mt-1.5 flex items-center gap-1 pr-2';
  const mobileSegments: HTMLSpanElement[] = [];
  for (let i = 0; i < CHAPTERS.length; i++) {
    const seg = document.createElement('span');
    seg.className = 'h-[3px] flex-1 rounded-full transition-all duration-200';
    segmentRow.append(seg);
    mobileSegments.push(seg);
  }

  mobileTitleCol.append(mobileTitleRow, segmentRow);
  mobileSheetTrigger.append(mobileDial.wrap, mobileTitleCol);

  // Touch prev/next buttons inside mobile bubble during Scene View
  const mobileTouchNav = document.createElement('div');
  mobileTouchNav.hidden = true;
  mobileTouchNav.className = 'flex shrink-0 items-center gap-0.5';

  const mobilePrevIslandBtn = document.createElement('button');
  mobilePrevIslandBtn.type = 'button';
  mobilePrevIslandBtn.setAttribute('aria-label', 'Previous island');
  mobilePrevIslandBtn.className =
    'tactile-press inline-flex h-10 w-8 cursor-pointer items-center justify-center rounded-full text-[#C4BEB2] hover:bg-white/10 hover:text-[#F4F0E6]';
  mobilePrevIslandBtn.append(chevronLeftIcon('h-4 w-4'));
  mobilePrevIslandBtn.addEventListener('click', () => {
    const prevIdx = ((currentChapter - 1 + CHAPTERS.length) % CHAPTERS.length) as ClimateIndex;
    onChapterSelect(prevIdx);
  });

  const mobileNextIslandBtn = document.createElement('button');
  mobileNextIslandBtn.type = 'button';
  mobileNextIslandBtn.setAttribute('aria-label', 'Next island');
  mobileNextIslandBtn.className =
    'tactile-press inline-flex h-10 w-8 cursor-pointer items-center justify-center rounded-full text-[#C4BEB2] hover:bg-white/10 hover:text-[#F4F0E6]';
  mobileNextIslandBtn.append(chevronRightIcon('h-4 w-4'));
  mobileNextIslandBtn.addEventListener('click', () => {
    const nextIdx = ((currentChapter + 1) % CHAPTERS.length) as ClimateIndex;
    onChapterSelect(nextIdx);
  });

  mobileTouchNav.append(mobilePrevIslandBtn, mobileNextIslandBtn);

  const mobileActions = document.createElement('div');
  mobileActions.className = 'flex shrink-0 items-center gap-0.5';

  const mobileMotionBtn = document.createElement('button');
  mobileMotionBtn.type = 'button';
  mobileMotionBtn.className =
    'tactile-press inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-[#C4BEB2] transition-colors hover:bg-white/8 hover:text-[#F4F0E6]';
  mobileMotionBtn.addEventListener('click', onToggleMotion);

  const mobileSceneBtn = document.createElement('button');
  mobileSceneBtn.type = 'button';

  mobileActions.append(mobileTouchNav, mobileMotionBtn, mobileSceneBtn);
  mobileBubble.append(mobileSheetTrigger, mobileActions);

  // Backdrop scrim behind Mobile Voyage Sheet
  const sheetBackdrop = document.createElement('div');
  sheetBackdrop.hidden = true;
  sheetBackdrop.setAttribute('aria-hidden', 'true');
  sheetBackdrop.className =
    'pointer-events-auto fixed inset-0 z-30 bg-[#090D15]/55 backdrop-blur-[2px] md:hidden';

  // Expandable Upward Dark-Ink Sheet (Mobile Only)
  const mobileSheet = document.createElement('div');
  mobileSheet.id = 'mobile-voyage-sheet';
  mobileSheet.setAttribute('role', 'dialog');
  mobileSheet.setAttribute('aria-modal', 'true');
  mobileSheet.setAttribute('aria-label', 'Voyage chapters and links');
  mobileSheet.hidden = true;
  mobileSheet.className =
    'pointer-events-auto fixed bottom-[calc(76px+env(safe-area-inset-bottom))] left-1/2 z-40 w-[calc(100%-24px)] max-w-[420px] -translate-x-1/2 rounded-2xl border border-[rgba(244,240,230,0.16)] bg-[#090D15] p-3 shadow-2xl md:hidden';

  const sheetList = document.createElement('ul');
  sheetList.className = 'space-y-1';

  const mobileSheetButtons: HTMLButtonElement[] = [];
  const mobileSheetDots: HTMLSpanElement[] = [];

  CHAPTERS.forEach((chapter, idx) => {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className =
      'tactile-press flex min-h-11 w-full cursor-pointer items-center justify-between rounded-xl px-3.5 py-2 text-left text-sm transition-colors hover:bg-white/6';
    btn.addEventListener('click', () => {
      setSheetOpen(false);
      onChapterSelect(idx as ClimateIndex);
    });

    const leftPart = document.createElement('span');
    leftPart.className = 'flex items-center gap-2.5 font-medium';
    const dot = document.createElement('span');
    dot.setAttribute('aria-hidden', 'true');
    dot.className = 'h-2 w-2 rotate-45 transition-all';
    const text = document.createElement('span');
    text.textContent = `${chapter.chapterLabel} · ${chapter.navLabel}`;
    leftPart.append(dot, text);

    const rightPart = document.createElement('span');
    rightPart.className = 'font-display ink-secondary text-base italic';
    rightPart.textContent = chapter.islandName;

    btn.append(leftPart, rightPart);
    li.append(btn);
    sheetList.append(li);
    mobileSheetButtons.push(btn);
    mobileSheetDots.push(dot);
  });

  const sheetFooterWrap = document.createElement('div');
  sheetFooterWrap.className = 'mt-2 space-y-1 border-t border-[rgba(244,240,230,0.12)] pt-2';

  const githubSocial = PROFILE.socials.find((s) => s.id === 'github');
  if (githubSocial) {
    const sheetGh = document.createElement('a');
    sheetGh.href = githubSocial.href;
    sheetGh.target = '_blank';
    sheetGh.rel = 'noopener noreferrer';
    sheetGh.className =
      'ink-primary flex min-h-11 items-center justify-between rounded-xl px-3.5 py-2 text-sm font-medium hover:bg-white/6';
    const ghLeft = document.createElement('span');
    ghLeft.className = 'inline-flex items-center gap-2';
    ghLeft.append(socialIcon('github', 'accent-warm-text h-4 w-4 shrink-0'), document.createTextNode('GitHub Repositories'));
    const ghExt = document.createElement('span');
    ghExt.className = 'ink-secondary font-mono text-xs';
    ghExt.textContent = '↗';
    sheetGh.append(ghLeft, ghExt);
    sheetGh.addEventListener('click', () => setSheetOpen(false));
    sheetFooterWrap.append(sheetGh);
  }

  const sheetResume = document.createElement('a');
  sheetResume.href = PROFILE.resumeUrl;
  sheetResume.target = '_blank';
  sheetResume.rel = 'noopener noreferrer';
  sheetResume.className =
    'accent-warm-text flex min-h-11 items-center justify-between rounded-xl px-3.5 py-2 text-sm font-semibold hover:bg-white/6';
  const resumeLeft = document.createElement('span');
  resumeLeft.className = 'inline-flex items-center gap-2';
  resumeLeft.append(downloadIcon('h-4 w-4 shrink-0'), document.createTextNode('Download Resume'));
  const resumeExt = document.createElement('span');
  resumeExt.className = 'ink-secondary font-mono text-xs';
  resumeExt.textContent = 'PDF ↗';
  sheetResume.append(resumeLeft, resumeExt);
  sheetResume.addEventListener('click', () => setSheetOpen(false));
  sheetFooterWrap.append(sheetResume);

  mobileSheet.append(sheetList, sheetFooterWrap);

  let sheetOpen = false;
  function setSheetOpen(open: boolean, restoreFocus = false): void {
    if (sheetOpen === open) return;
    sheetOpen = open;
    mobileSheet.hidden = !open;
    sheetBackdrop.hidden = !open;
    mobileSheetTrigger.setAttribute('aria-expanded', String(open));
    sheetChevron.style.transform = open ? 'rotate(180deg)' : 'rotate(0deg)';
    if (!sceneViewActive) {
      mainEl.inert = open;
      if (headerEl) headerEl.inert = open;
    }
    if (open) {
      mobileSheetButtons[currentChapter]?.focus();
    } else if (restoreFocus) {
      mobileSheetTrigger.focus();
    }
  }

  sheetBackdrop.addEventListener('click', () => setSheetOpen(false, true));
  mobileSheetTrigger.addEventListener('click', (event) => {
    event.stopPropagation();
    setSheetOpen(!sheetOpen);
  });

  // =========================================================================
  // Sync States (Motion + Scene View + Idle Fade + Chapter Highlight)
  // =========================================================================
  const syncMotionButtons = (enabled: boolean): void => {
    const label = enabled ? 'Pause ocean animation' : 'Resume ocean animation';
    for (const btn of [desktopMotionBtn, mobileMotionBtn]) {
      btn.setAttribute('aria-pressed', String(!enabled));
      btn.setAttribute('aria-label', label);
      btn.setAttribute('title', enabled ? 'Pause Sea' : 'Play Sea');
      btn.replaceChildren(enabled ? pauseIcon('h-4 w-4') : playIcon('h-4 w-4'));
    }
  };
  syncMotionButtons(initialMotion);

  let sceneViewActive = false;
  let currentChapter: ClimateIndex = 0;
  let sceneIdleTimer: number | null = null;
  let sceneHintTimer: number | null = null;

  const clearSceneTimers = (): void => {
    if (sceneIdleTimer !== null) {
      window.clearTimeout(sceneIdleTimer);
      sceneIdleTimer = null;
    }
    if (sceneHintTimer !== null) {
      window.clearTimeout(sceneHintTimer);
      sceneHintTimer = null;
    }
  };

  const bumpSceneActivity = (): void => {
    if (!sceneViewActive) return;
    document.documentElement.classList.remove('scene-chrome-idle');
    if (sceneIdleTimer !== null) {
      window.clearTimeout(sceneIdleTimer);
    }
    sceneIdleTimer = window.setTimeout(() => {
      if (sceneViewActive) {
        document.documentElement.classList.add('scene-chrome-idle');
      }
    }, 2000);
  };

  const syncSceneButtons = (active: boolean): void => {
    desktopSceneBtn.setAttribute('aria-pressed', String(active));
    mobileSceneBtn.setAttribute('aria-pressed', String(active));
    mobileTouchNav.hidden = !active;
    mobileMotionBtn.hidden = active;

    if (active) {
      desktopSceneBtn.setAttribute('aria-label', 'Exit Scene View');
      desktopSceneBtn.setAttribute('title', 'Exit Scene View (Esc)');
      desktopSceneBtn.className =
        'ink-primary tactile-press inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-white/10 px-2.5 font-mono text-xs font-medium whitespace-nowrap transition-colors hover:bg-white/18 lg:px-3';
      const desktopFull = document.createElement('span');
      desktopFull.className = 'hidden lg:inline';
      desktopFull.textContent = 'Exit Scene';
      const desktopCompact = document.createElement('span');
      desktopCompact.className = 'lg:hidden';
      desktopCompact.textContent = 'Back';
      desktopSceneBtn.replaceChildren(
        arrowLeftIcon('h-3.5 w-3.5 shrink-0'),
        desktopFull,
        desktopCompact,
      );

      mobileSceneBtn.setAttribute('aria-label', 'Back to Portfolio');
      mobileSceneBtn.setAttribute('title', 'Back');
      mobileSceneBtn.className =
        'ink-primary tactile-press inline-flex h-10 cursor-pointer items-center gap-1 rounded-full bg-white/10 px-2.5 font-mono text-xs font-medium whitespace-nowrap transition-colors hover:bg-white/18';
      mobileSceneBtn.replaceChildren(
        arrowLeftIcon('h-3.5 w-3.5 shrink-0'),
        document.createTextNode('Back'),
      );
    } else {
      desktopSceneBtn.setAttribute('aria-label', 'Enter unobstructed Scene View');
      desktopSceneBtn.setAttribute('title', 'Scene View');
      desktopSceneBtn.className =
        'tactile-press inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#C4BEB2] transition-colors hover:bg-white/8 hover:text-[#F4F0E6]';
      desktopSceneBtn.replaceChildren(horizonEyeIcon('h-4 w-4'));

      mobileSceneBtn.setAttribute('aria-label', 'Enter unobstructed Scene View');
      mobileSceneBtn.setAttribute('title', 'Scene View');
      mobileSceneBtn.className =
        'tactile-press inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-[#C4BEB2] transition-colors hover:bg-white/8 hover:text-[#F4F0E6]';
      mobileSceneBtn.replaceChildren(horizonEyeIcon('h-4 w-4'));
    }
  };

  const setSceneView = (active: boolean): void => {
    sceneViewActive = active;
    if (active && sheetOpen) {
      setSheetOpen(false);
    }
    document.documentElement.classList.toggle('horizon-view', active);
    mainEl.inert = active;
    if (headerEl) headerEl.inert = active;
    syncSceneButtons(active);
    onToggleSceneView?.(active);

    clearSceneTimers();
    if (active) {
      const isNarrow = window.innerWidth < 768;
      const isCoarse = window.matchMedia('(pointer: coarse)').matches;
      sceneHint.textContent = isNarrow
        ? 'Tap ‹ / › to switch islands · Back to return'
        : isCoarse
          ? 'Tap a chapter · Back to return'
          : '← / → switch islands · Esc to return';
      sceneHint.hidden = false;
      sceneHintTimer = window.setTimeout(() => {
        sceneHint.hidden = true;
        sceneHintTimer = null;
      }, 3000);
      bumpSceneActivity();
    } else {
      sceneHint.hidden = true;
      document.documentElement.classList.remove('scene-chrome-idle');
    }
  };

  syncSceneButtons(false);
  desktopSceneBtn.addEventListener('click', () => setSceneView(!sceneViewActive));
  mobileSceneBtn.addEventListener('click', () => setSceneView(!sceneViewActive));

  const setActiveChapter = (chapter: ClimateIndex): void => {
    currentChapter = chapter;
    desktopSeaTitle.textContent = CHAPTERS[chapter].dockTitle;
    mobileSeaTitle.textContent = CHAPTERS[chapter].dockTitle;

    // Desktop chapter tabs: strictly 1 active state at a time
    desktopTabButtons.forEach((btn, idx) => {
      const isCurrent = idx === chapter;
      if (isCurrent) {
        btn.setAttribute('aria-current', 'location');
        btn.className =
          'ink-primary tactile-press inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-white/8 px-2 text-xs font-semibold whitespace-nowrap transition-colors lg:px-2.5';
        desktopTabDots[idx].className =
          'accent-dot h-1.5 w-1.5 rotate-45 transition-all duration-200';
      } else {
        btn.removeAttribute('aria-current');
        btn.className =
          'ink-secondary tactile-press inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-2 text-xs font-medium whitespace-nowrap transition-colors hover:bg-white/6 hover:text-[#F4F0E6] lg:px-2.5';
        desktopTabDots[idx].className =
          'h-1.5 w-1.5 rotate-45 border border-[rgba(244,240,230,0.32)] bg-transparent transition-all duration-200';
      }
    });

    // Mobile 5-segment bar + sheet items
    mobileSegments.forEach((seg, idx) => {
      if (idx === chapter) {
        seg.className = 'accent-dot h-[3px] flex-1 rounded-full transition-all duration-200';
      } else {
        seg.className = 'h-[3px] flex-1 rounded-full bg-[rgba(244,240,230,0.18)] transition-all duration-200';
      }
    });

    mobileSheetButtons.forEach((btn, idx) => {
      const isCurrent = idx === chapter;
      if (isCurrent) {
        btn.setAttribute('aria-current', 'location');
        btn.className =
          'ink-primary tactile-press flex min-h-11 w-full cursor-pointer items-center justify-between rounded-xl border border-[rgba(244,240,230,0.16)] bg-white/8 px-3.5 py-2 text-left text-sm transition-colors';
        mobileSheetDots[idx].className = 'accent-dot h-2 w-2 rotate-45';
      } else {
        btn.removeAttribute('aria-current');
        btn.className =
          'ink-secondary tactile-press flex min-h-11 w-full cursor-pointer items-center justify-between rounded-xl px-3.5 py-2 text-left text-sm transition-colors hover:bg-white/6 hover:text-[#F4F0E6]';
        mobileSheetDots[idx].className =
          'h-2 w-2 rotate-45 border border-[rgba(226,185,111,0.45)] bg-transparent';
      }
    });
  };

  const handleDocumentClick = (event: MouseEvent): void => {
    if (!sheetOpen) return;
    const target = event.target as Node | null;
    if (target && !mobileSheet.contains(target) && !mobileSheetTrigger.contains(target)) {
      setSheetOpen(false);
    }
  };

  const handleKeyDown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape') {
      if (sheetOpen) {
        setSheetOpen(false, true);
        return;
      }
      if (sceneViewActive) {
        setSceneView(false);
        desktopSceneBtn.focus();
        return;
      }
    }

    if (sceneViewActive) {
      bumpSceneActivity();
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault();
        const delta = event.key === 'ArrowRight' ? 1 : -1;
        const nextIdx = ((currentChapter + delta + CHAPTERS.length) % CHAPTERS.length) as ClimateIndex;
        onChapterSelect(nextIdx);
      }
    }
  };

  const handleScenePointerActivity = (): void => {
    if (sceneViewActive) {
      bumpSceneActivity();
    }
  };

  document.addEventListener('click', handleDocumentClick);
  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('pointermove', handleScenePointerActivity, { passive: true });
  window.addEventListener('touchstart', handleScenePointerActivity, { passive: true });

  dockEl.append(sceneHint, sheetBackdrop, mobileSheet, desktopCapsule, mobileBubble);
  setActiveChapter(0);

  return {
    scrimEl,
    dockEl,
    needleEl: desktopDial.needle,
    mobileNeedleEl: mobileDial.needle,
    isHoverPreviewActive: () => hoverPreviewActive,
    setActiveChapter,
    setMotionState: syncMotionButtons,
    setVisible(visible: boolean): void {
      scrimEl.hidden = !visible;
      dockEl.hidden = !visible;
      if (!visible && sheetOpen) {
        setSheetOpen(false);
      }
    },
    exitSceneView(): void {
      if (sceneViewActive) {
        setSceneView(false);
      }
    },
    dispose(): void {
      clearSceneTimers();
      document.removeEventListener('click', handleDocumentClick);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('pointermove', handleScenePointerActivity);
      window.removeEventListener('touchstart', handleScenePointerActivity);
      document.documentElement.classList.remove('horizon-view', 'scene-chrome-idle');
      mainEl.inert = false;
      if (headerEl) headerEl.inert = false;
    },
  };
}
