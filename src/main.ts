import './styles/main.css';
import { CLIMATES } from './graphics/climates';
import { loadSilhouetteTextures, type SilhouetteTexture } from './graphics/textures';
import { TUNING } from './graphics/tuning';

interface SilhouetteCardSpec {
  readonly label: string;
  readonly filename: string;
  readonly asset: SilhouetteTexture;
}

interface CoverCardSpec {
  readonly label: string;
  readonly filename: string;
  readonly src: string;
}

const PROJECT_COVERS: readonly CoverCardSpec[] = [
  { label: 'Bathymetric Currents', filename: 'project-1.png', src: '/assets/project-1.png' },
  { label: 'Celestial Chart', filename: 'project-2.png', src: '/assets/project-2.png' },
  { label: 'Harmonic Wake', filename: 'project-3.png', src: '/assets/project-3.png' },
  { label: 'Harbor Beacon', filename: 'project-4.png', src: '/assets/project-4.png' },
];

const VERTEX_SHADER_SRC = `#version 300 es
precision highp float;

const vec2 POSITIONS[3] = vec2[3](
  vec2(-1.0, -1.0),
  vec2( 3.0, -1.0),
  vec2(-1.0,  3.0)
);

out vec2 vUv;

void main() {
  vec2 pos = POSITIONS[gl_VertexID];
  vUv = pos * 0.5 + 0.5;
  gl_Position = vec4(pos, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER_SRC = `#version 300 es
precision highp float;

uniform sampler2D uSilhouette;
in vec2 vUv;
out vec4 fragColor;

void main() {
  // Bright cyan-to-amber diagnostic gradient so any white halo or bad alpha pops immediately.
  float gradT = clamp(vUv.x * 0.72 + (1.0 - vUv.y) * 0.28, 0.0, 1.0);
  vec3 cyan = vec3(0.08, 0.92, 0.88);
  vec3 amber = vec3(1.00, 0.70, 0.20);
  vec3 backdrop = mix(cyan, amber, gradT);

  vec4 ink = texture(uSilhouette, vUv);
  vec3 composited = mix(backdrop, ink.rgb, ink.a);
  fragColor = vec4(composited, 1.0);
}
`;

function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  source: string,
): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) {
    throw new Error('Failed to create WebGL2 shader.');
  }
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(shader) ?? 'Unknown compile error';
    gl.deleteShader(shader);
    throw new Error(`Shader compilation failed: ${info}`);
  }
  return shader;
}

function createInspectionProgram(gl: WebGL2RenderingContext): WebGLProgram {
  const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC);
  const program = gl.createProgram();
  if (!program) {
    throw new Error('Failed to create WebGL2 program.');
  }
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const info = gl.getProgramInfoLog(program) ?? 'Unknown link error';
    gl.deleteProgram(program);
    throw new Error(`Program link failed: ${info}`);
  }
  return program;
}

function renderSilhouettePreview(
  gl: WebGL2RenderingContext,
  glCanvas: HTMLCanvasElement,
  program: WebGLProgram,
  uniformLoc: WebGLUniformLocation | null,
  targetCanvas: HTMLCanvasElement,
  asset: SilhouetteTexture,
): void {
  const displayWidth = Math.max(320, Math.round(asset.width));
  const displayHeight = Math.max(180, Math.round(asset.height));

  glCanvas.width = displayWidth;
  glCanvas.height = displayHeight;
  targetCanvas.width = displayWidth;
  targetCanvas.height = displayHeight;

  gl.viewport(0, 0, displayWidth, displayHeight);
  gl.clearColor(0, 0, 0, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);

  gl.useProgram(program);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, asset.texture);
  if (uniformLoc) {
    gl.uniform1i(uniformLoc, 0);
  }
  gl.drawArrays(gl.TRIANGLES, 0, 3);

  const ctx2d = targetCanvas.getContext('2d');
  if (ctx2d) {
    ctx2d.clearRect(0, 0, displayWidth, displayHeight);
    ctx2d.drawImage(glCanvas, 0, 0);
  }
}

function createSectionHeading(title: string, subtitle: string): HTMLElement {
  const header = document.createElement('div');
  header.className = 'mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-800 pb-2';

  const h2 = document.createElement('h2');
  h2.className = 'text-sm font-semibold tracking-wider text-slate-200 uppercase';
  h2.textContent = title;

  const p = document.createElement('p');
  p.className = 'text-xs text-slate-400';
  p.textContent = subtitle;

  header.append(h2, p);
  return header;
}

async function initPhase1Inspection(): Promise<void> {
  const root = document.getElementById('app');
  if (!root) {
    return;
  }

  root.innerHTML = '';

  const topBar = document.createElement('header');
  topBar.className = 'mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-5';

  const titleWrap = document.createElement('div');
  const h1 = document.createElement('h1');
  h1.className = 'text-xl font-semibold tracking-tight text-slate-50';
  h1.textContent = 'Phase 1 Visual Inspection — Silhouettes & Covers';

  const meta = document.createElement('p');
  meta.className = 'mt-1 text-xs text-slate-400';
  meta.textContent = `WebGL2 white-to-alpha keying check · ${CLIMATES.length} Grand Line climates · maxCells ${TUNING.maxCells.toLocaleString()} · maxDpr ${TUNING.maxDpr}`;
  titleWrap.append(h1, meta);

  const statusBadge = document.createElement('p');
  statusBadge.className = 'rounded-full border border-slate-700 bg-slate-900/90 px-3 py-1 text-xs font-medium text-cyan-300';
  statusBadge.textContent = 'Loading silhouettes: 0%';

  topBar.append(titleWrap, statusBadge);
  root.append(topBar);

  const glCanvas = document.createElement('canvas');
  const gl = glCanvas.getContext('webgl2', { alpha: false, antialias: false });
  if (!gl) {
    statusBadge.textContent = 'WebGL2 unavailable in this browser';
    statusBadge.className = 'rounded-full border border-rose-500/40 bg-rose-950/60 px-3 py-1 text-xs font-medium text-rose-200';
    return;
  }

  let disposeTextures: (() => void) | null = null;
  let program: WebGLProgram | null = null;
  let vao: WebGLVertexArrayObject | null = null;

  try {
    const bundle = await loadSilhouetteTextures(gl, (progress) => {
      statusBadge.textContent = `Loading silhouettes: ${Math.round(progress * 100)}%`;
    });
    disposeTextures = () => bundle.dispose();

    program = createInspectionProgram(gl);
    vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const uniformLoc = gl.getUniformLocation(program, 'uSilhouette');

    const silhouettes: readonly SilhouetteCardSpec[] = [
      { label: 'Ship Caravel', filename: 'ship.png', asset: bundle.ship },
      { label: 'Climate 0 · Dawn Coast', filename: 'island-dawn.png', asset: bundle.islandDawn },
      { label: 'Climate 1 · Sakura Harbor', filename: 'island-sakura.png', asset: bundle.islandSakura },
      { label: 'Climate 2 · Canal City', filename: 'island-canals.png', asset: bundle.islandCanals },
      { label: 'Climate 3 · Calm Belt Arches', filename: 'island-arches.png', asset: bundle.islandArches },
    ];

    const silSection = document.createElement('section');
    silSection.className = 'mb-10';
    silSection.append(
      createSectionHeading(
        'Processed Silhouettes (WebGL2 Keyed Alpha over Cyan-Amber Gradient)',
        'Inspect edges for white halos, horizon flatness, and bold readability',
      ),
    );

    const silGrid = document.createElement('div');
    silGrid.className = 'grid grid-cols-1 gap-5 md:grid-cols-2';

    for (const item of silhouettes) {
      const figure = document.createElement('figure');
      figure.className = 'overflow-hidden rounded-xl border border-slate-800 bg-slate-950/60';
      if (item.filename !== 'ship.png') {
        figure.classList.add('md:col-span-1');
      }

      const canvas = document.createElement('canvas');
      canvas.className = 'w-full';
      canvas.style.aspectRatio = `${item.asset.width} / ${item.asset.height}`;
      renderSilhouettePreview(gl, glCanvas, program, uniformLoc, canvas, item.asset);

      const caption = document.createElement('figcaption');
      caption.className = 'flex items-center justify-between gap-2 border-t border-slate-800/80 px-3.5 py-2.5 text-xs';
      const left = document.createElement('span');
      left.className = 'font-medium text-slate-200';
      left.textContent = `${item.label} (${item.filename})`;

      const right = document.createElement('span');
      right.className = 'font-mono text-slate-400';
      right.textContent = `${item.asset.width}×${item.asset.height} · baseUvY=${item.asset.baseUvY.toFixed(4)}`;

      caption.append(left, right);
      figure.append(canvas, caption);
      silGrid.append(figure);
    }

    silSection.append(silGrid);
    root.append(silSection);

    const glErr = gl.getError();
    statusBadge.textContent =
      glErr === gl.NO_ERROR
        ? 'All 5 silhouettes keyed & uploaded (WebGL2 OK)'
        : `WebGL2 error: 0x${glErr.toString(16)}`;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    statusBadge.textContent = `Load error: ${message}`;
    statusBadge.className = 'rounded-full border border-rose-500/40 bg-rose-950/60 px-3 py-1 text-xs font-medium text-rose-200';
  }

  const coverSection = document.createElement('section');
  coverSection.append(
    createSectionHeading(
      'Project Cover Illustrations (16:10)',
      'Minimal atmospheric cards without text or UI chrome',
    ),
  );

  const coverGrid = document.createElement('div');
  coverGrid.className = 'grid grid-cols-1 gap-5 sm:grid-cols-2';

  for (const cover of PROJECT_COVERS) {
    const figure = document.createElement('figure');
    figure.className = 'overflow-hidden rounded-xl border border-slate-800 bg-slate-950/60';

    const img = document.createElement('img');
    img.src = cover.src;
    img.alt = cover.label;
    img.width = 960;
    img.height = 600;
    img.className = 'aspect-[16/10] w-full object-cover';

    const caption = document.createElement('figcaption');
    caption.className = 'flex items-center justify-between gap-2 border-t border-slate-800/80 px-3.5 py-2.5 text-xs';
    const left = document.createElement('span');
    left.className = 'font-medium text-slate-200';
    left.textContent = cover.label;

    const right = document.createElement('span');
    right.className = 'font-mono text-slate-400';
    right.textContent = `${cover.filename} · 16:10`;

    caption.append(left, right);
    figure.append(img, caption);
    coverGrid.append(figure);
  }

  coverSection.append(coverGrid);
  root.append(coverSection);

  window.addEventListener(
    'pagehide',
    () => {
      disposeTextures?.();
      if (vao) {
        gl.deleteVertexArray(vao);
      }
      if (program) {
        gl.deleteProgram(program);
      }
    },
    { once: true },
  );
}

void initPhase1Inspection();
