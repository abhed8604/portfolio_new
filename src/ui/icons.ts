import type { SocialId } from '../data/portfolio';

const SVG_NS = 'http://www.w3.org/2000/svg';

export interface SvgPrimitive {
  readonly tag: 'path' | 'circle' | 'polygon' | 'line' | 'rect';
  readonly attrs: Record<string, string>;
}

export function createSvg(
  viewBox: string,
  className: string,
  paths: readonly SvgPrimitive[],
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

export function nauticalStarIcon(className: string): SVGSVGElement {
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

export function menuIcon(className: string): SVGSVGElement {
  return createSvg('0 0 24 24', className, [
    { tag: 'line', attrs: { x1: '4', y1: '7', x2: '20', y2: '7' } },
    { tag: 'line', attrs: { x1: '4', y1: '12', x2: '20', y2: '12' } },
    { tag: 'line', attrs: { x1: '4', y1: '17', x2: '20', y2: '17' } },
  ]);
}

export function closeIcon(className: string): SVGSVGElement {
  return createSvg('0 0 24 24', className, [
    { tag: 'line', attrs: { x1: '6', y1: '6', x2: '18', y2: '18' } },
    { tag: 'line', attrs: { x1: '18', y1: '6', x2: '6', y2: '18' } },
  ]);
}

export function breezeIcon(className: string): SVGSVGElement {
  return createSvg('0 0 24 24', className, [
    { tag: 'path', attrs: { d: 'M3 8h11a2.5 2.5 0 1 0-2.5-2.5' } },
    { tag: 'path', attrs: { d: 'M3 13h15a2.5 2.5 0 1 1-2.5 2.5' } },
    { tag: 'path', attrs: { d: 'M3 18h8' } },
  ]);
}

export function stillIcon(className: string): SVGSVGElement {
  return createSvg('0 0 24 24', className, [
    { tag: 'path', attrs: { d: 'M4 12h16' } },
    { tag: 'path', attrs: { d: 'M7 16h10' } },
    { tag: 'circle', attrs: { cx: '12', cy: '7', r: '2' } },
  ]);
}

export function horizonEyeIcon(className: string): SVGSVGElement {
  return createSvg('0 0 24 24', className, [
    { tag: 'path', attrs: { d: 'M2.5 12s3.8-6 9.5-6 9.5 6 9.5 6-3.8 6-9.5 6-9.5-6-9.5-6z' } },
    { tag: 'circle', attrs: { cx: '12', cy: '12', r: '2.5' } },
  ]);
}

export function externalLinkIcon(className: string): SVGSVGElement {
  return createSvg('0 0 24 24', className, [
    { tag: 'path', attrs: { d: 'M14 4h6v6' } },
    { tag: 'path', attrs: { d: 'M10 14L20 4' } },
    { tag: 'path', attrs: { d: 'M20 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h5' } },
  ]);
}

export function downloadIcon(className: string): SVGSVGElement {
  return createSvg('0 0 24 24', className, [
    { tag: 'path', attrs: { d: 'M12 4v11' } },
    { tag: 'path', attrs: { d: 'M7 11l5 5 5-5' } },
    { tag: 'path', attrs: { d: 'M4 19h16' } },
  ]);
}

export function mailIcon(className: string): SVGSVGElement {
  return createSvg('0 0 24 24', className, [
    { tag: 'rect', attrs: { x: '3', y: '5', width: '18', height: '14', rx: '2' } },
    { tag: 'path', attrs: { d: 'M4 7l8 6 8-6' } },
  ]);
}

export function codeIcon(className: string): SVGSVGElement {
  return createSvg('0 0 24 24', className, [
    { tag: 'path', attrs: { d: 'M8 7l-5 5 5 5' } },
    { tag: 'path', attrs: { d: 'M16 7l5 5-5 5' } },
    { tag: 'path', attrs: { d: 'M14 4l-4 16' } },
  ]);
}

export function copyIcon(className: string): SVGSVGElement {
  return createSvg('0 0 24 24', className, [
    { tag: 'rect', attrs: { x: '9', y: '9', width: '11', height: '11', rx: '2' } },
    { tag: 'path', attrs: { d: 'M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1' } },
  ]);
}

export function checkIcon(className: string): SVGSVGElement {
  return createSvg('0 0 24 24', className, [
    { tag: 'path', attrs: { d: 'M5 12.5l4.5 4.5L19 7' } },
  ]);
}

export function alertIcon(className: string): SVGSVGElement {
  return createSvg('0 0 24 24', className, [
    { tag: 'circle', attrs: { cx: '12', cy: '12', r: '9' } },
    { tag: 'line', attrs: { x1: '12', y1: '8', x2: '12', y2: '12' } },
    { tag: 'line', attrs: { x1: '12', y1: '16', x2: '12.01', y2: '16' } },
  ]);
}

export function socialIcon(id: SocialId, className: string): SVGSVGElement {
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

export function arrowRightIcon(className: string): SVGSVGElement {
  return createSvg('0 0 24 24', className, [
    { tag: 'path', attrs: { d: 'M5 12h14' } },
    { tag: 'path', attrs: { d: 'M13 6l6 6-6 6' } },
  ]);
}

export function arrowLeftIcon(className: string): SVGSVGElement {
  return createSvg('0 0 24 24', className, [
    { tag: 'path', attrs: { d: 'M19 12H5' } },
    { tag: 'path', attrs: { d: 'M11 6l-6 6 6 6' } },
  ]);
}

export function chevronUpIcon(className: string): SVGSVGElement {
  return createSvg('0 0 24 24', className, [
    { tag: 'path', attrs: { d: 'M6 15l6-6 6 6' } },
  ]);
}

export function chevronRightIcon(className: string): SVGSVGElement {
  return createSvg('0 0 24 24', className, [
    { tag: 'path', attrs: { d: 'M9 6l6 6-6 6' } },
  ]);
}

export function chevronLeftIcon(className: string): SVGSVGElement {
  return createSvg('0 0 24 24', className, [
    { tag: 'path', attrs: { d: 'M15 6l-6 6 6 6' } },
  ]);
}

export function pauseIcon(className: string): SVGSVGElement {
  return createSvg('0 0 24 24', className, [
    { tag: 'line', attrs: { x1: '9', y1: '6', x2: '9', y2: '18' } },
    { tag: 'line', attrs: { x1: '15', y1: '6', x2: '15', y2: '18' } },
  ]);
}

export function playIcon(className: string): SVGSVGElement {
  return createSvg('0 0 24 24', className, [
    {
      tag: 'polygon',
      attrs: {
        points: '8 5.5 19 12 8 18.5 8 5.5',
        fill: 'currentColor',
        'fill-opacity': '0.28',
      },
    },
  ]);
}

export function createChapterHeading(caption: string, heading: string): HTMLElement {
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

export function addCartographerTicks(card: HTMLElement): void {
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
