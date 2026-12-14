import { TUNING } from './tuning';

export interface FramebufferTarget {
  readonly fbo: WebGLFramebuffer;
  readonly texture: WebGLTexture;
  width: number;
  height: number;
}

export interface GridMetrics {
  readonly gridW: number;
  readonly gridH: number;
  readonly cellSize: number;
  readonly bloomHalfW: number;
  readonly bloomHalfH: number;
  readonly bloomQuarterW: number;
  readonly bloomQuarterH: number;
}

export function computeGridMetrics(cssW: number, cssH: number): GridMetrics {
  const safeW = Math.max(1, cssW);
  const safeH = Math.max(1, cssH);
  const isCompact = safeW < 768 || (safeW >= 560 && safeH <= 540 && safeW / safeH >= 1.35);
  const cellSize = isCompact ? TUNING.mobileCellSize : TUNING.desktopCellSize;
  const maxCells = safeW < 1024 || safeH <= 540 ? TUNING.maxCellsMobile : TUNING.maxCellsDesktop;

  let gridW = Math.max(48, Math.round(safeW / cellSize));
  let gridH = Math.max(48, Math.round(safeH / cellSize));

  if (gridW * gridH > maxCells) {
    const scale = Math.sqrt(maxCells / (gridW * gridH));
    gridW = Math.max(48, Math.floor(gridW * scale));
    gridH = Math.max(48, Math.floor(gridH * scale));
  }

  return {
    gridW,
    gridH,
    cellSize,
    bloomHalfW: Math.max(16, gridW >> 1),
    bloomHalfH: Math.max(16, gridH >> 1),
    bloomQuarterW: Math.max(8, gridW >> 2),
    bloomQuarterH: Math.max(8, gridH >> 2),
  };
}

function probeHdrColorBufferSupport(gl: WebGL2RenderingContext): boolean {
  const hasFloatExt =
    gl.getExtension('EXT_color_buffer_float') !== null ||
    gl.getExtension('EXT_color_buffer_half_float') !== null;

  if (!hasFloatExt) {
    return false;
  }

  const testTex = gl.createTexture();
  const testFbo = gl.createFramebuffer();
  if (!testTex || !testFbo) {
    if (testTex) gl.deleteTexture(testTex);
    if (testFbo) gl.deleteFramebuffer(testFbo);
    return false;
  }

  gl.bindTexture(gl.TEXTURE_2D, testTex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, 16, 16, 0, gl.RGBA, gl.HALF_FLOAT, null);

  gl.bindFramebuffer(gl.FRAMEBUFFER, testFbo);
  gl.framebufferTexture2D(
    gl.FRAMEBUFFER,
    gl.COLOR_ATTACHMENT0,
    gl.TEXTURE_2D,
    testTex,
    0,
  );
  const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);

  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.bindTexture(gl.TEXTURE_2D, null);
  gl.deleteFramebuffer(testFbo);
  gl.deleteTexture(testTex);

  return status === gl.FRAMEBUFFER_COMPLETE;
}

function createTarget(
  gl: WebGL2RenderingContext,
  width: number,
  height: number,
  isHDR: boolean,
): FramebufferTarget {
  const texture = gl.createTexture();
  const fbo = gl.createFramebuffer();
  if (!texture || !fbo) {
    if (texture) gl.deleteTexture(texture);
    if (fbo) gl.deleteFramebuffer(fbo);
    throw new Error('Failed to allocate WebGL2 FBO resources.');
  }

  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  allocateTargetStorage(gl, texture, width, height, isHDR);

  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(
    gl.FRAMEBUFFER,
    gl.COLOR_ATTACHMENT0,
    gl.TEXTURE_2D,
    texture,
    0,
  );

  const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.bindTexture(gl.TEXTURE_2D, null);

  if (status !== gl.FRAMEBUFFER_COMPLETE) {
    gl.deleteFramebuffer(fbo);
    gl.deleteTexture(texture);
    throw new Error(`Incomplete framebuffer status: 0x${status.toString(16)}`);
  }

  return { fbo, texture, width, height };
}

function allocateTargetStorage(
  gl: WebGL2RenderingContext,
  texture: WebGLTexture,
  width: number,
  height: number,
  isHDR: boolean,
): void {
  gl.bindTexture(gl.TEXTURE_2D, texture);
  if (isHDR) {
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA16F,
      width,
      height,
      0,
      gl.RGBA,
      gl.HALF_FLOAT,
      null,
    );
  } else {
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA8,
      width,
      height,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      null,
    );
  }
}

export class FboManager {
  readonly isHDR: boolean;
  readonly scene: FramebufferTarget;
  readonly bloomHalfA: FramebufferTarget;
  readonly bloomHalfB: FramebufferTarget;
  readonly bloomQuarterA: FramebufferTarget;
  readonly bloomQuarterB: FramebufferTarget;

  private metrics: GridMetrics;

  constructor(private readonly gl: WebGL2RenderingContext, cssW: number, cssH: number) {
    this.isHDR = probeHdrColorBufferSupport(gl);
    this.metrics = computeGridMetrics(cssW, cssH);

    const m = this.metrics;
    this.scene = createTarget(gl, m.gridW, m.gridH, this.isHDR);
    this.bloomHalfA = createTarget(gl, m.bloomHalfW, m.bloomHalfH, this.isHDR);
    this.bloomHalfB = createTarget(gl, m.bloomHalfW, m.bloomHalfH, this.isHDR);
    this.bloomQuarterA = createTarget(gl, m.bloomQuarterW, m.bloomQuarterH, this.isHDR);
    this.bloomQuarterB = createTarget(gl, m.bloomQuarterW, m.bloomQuarterH, this.isHDR);
  }

  get gridMetrics(): GridMetrics {
    return this.metrics;
  }

  resize(cssW: number, cssH: number): boolean {
    const next = computeGridMetrics(cssW, cssH);
    if (next.gridW === this.metrics.gridW && next.gridH === this.metrics.gridH) {
      return false;
    }

    this.metrics = next;
    this.resizeTarget(this.scene, next.gridW, next.gridH);
    this.resizeTarget(this.bloomHalfA, next.bloomHalfW, next.bloomHalfH);
    this.resizeTarget(this.bloomHalfB, next.bloomHalfW, next.bloomHalfH);
    this.resizeTarget(this.bloomQuarterA, next.bloomQuarterW, next.bloomQuarterH);
    this.resizeTarget(this.bloomQuarterB, next.bloomQuarterW, next.bloomQuarterH);
    this.gl.bindTexture(this.gl.TEXTURE_2D, null);
    return true;
  }

  private resizeTarget(target: FramebufferTarget, width: number, height: number): void {
    allocateTargetStorage(this.gl, target.texture, width, height, this.isHDR);
    target.width = width;
    target.height = height;
  }

  dispose(): void {
    const targets = [
      this.scene,
      this.bloomHalfA,
      this.bloomHalfB,
      this.bloomQuarterA,
      this.bloomQuarterB,
    ];
    for (const target of targets) {
      this.gl.deleteFramebuffer(target.fbo);
      this.gl.deleteTexture(target.texture);
    }
  }
}
