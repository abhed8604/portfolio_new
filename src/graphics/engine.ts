import {
  CLIMATES,
  createMutableClimateState,
  interpolateClimate,
  type MutableClimateState,
} from './climates';
import { FboManager } from './fbo';
import bloomBlurFrag from './shaders/bloom-blur.frag?raw';
import bloomThresholdFrag from './shaders/bloom-threshold.frag?raw';
import compositeFrag from './shaders/composite.frag?raw';
import foregroundFrag from './shaders/foreground.frag?raw';
import fullscreenVert from './shaders/fullscreen.vert?raw';
import particlesFrag from './shaders/particles.frag?raw';
import particlesVert from './shaders/particles.vert?raw';
import sceneBgFrag from './shaders/scene-bg.frag?raw';
import shipFrag from './shaders/ship.frag?raw';
import shipVert from './shaders/ship.vert?raw';
import { loadSceneTextures, type SceneTextures } from './textures';
import { TUNING } from './tuning';

export type ClimateIndex = 0 | 1 | 2 | 3 | 4;

export interface EngineState {
  readonly climateIndex: ClimateIndex;
  readonly secondaryClimateIndex: ClimateIndex;
  readonly climateBlend: number;
  readonly motionEnabled: boolean;
  readonly reducedMotion: boolean;
  readonly contextLost: boolean;
}

export interface EngineOptions {
  readonly initialClimate?: ClimateIndex;
  readonly onLoadProgress?: (progress: number) => void;
  readonly onError?: (message: string) => void;
}

interface SceneBgUniforms {
  readonly program: WebGLProgram;
  readonly uTime: WebGLUniformLocation | null;
  readonly uAspect: WebGLUniformLocation | null;
  readonly uPointer: WebGLUniformLocation | null;
  readonly uHorizonY: WebGLUniformLocation | null;
  readonly uLayoutMode: WebGLUniformLocation | null;
  readonly uContentEdgeX: WebGLUniformLocation | null;
  readonly uScrollProgress: WebGLUniformLocation | null;
  readonly uTransitionMist: WebGLUniformLocation | null;
  readonly uWaveSpeed: WebGLUniformLocation | null;
  readonly uWaveAmp: WebGLUniformLocation | null;
  readonly uChapterWeights: WebGLUniformLocation | null;
  readonly uSkyZenith: WebGLUniformLocation | null;
  readonly uSkyTop: WebGLUniformLocation | null;
  readonly uSkyMid: WebGLUniformLocation | null;
  readonly uSkyHorizon: WebGLUniformLocation | null;
  readonly uHorizonHaze: WebGLUniformLocation | null;
  readonly uWaterFar: WebGLUniformLocation | null;
  readonly uWaterNear: WebGLUniformLocation | null;
  readonly uIslandShadowA: WebGLUniformLocation | null;
  readonly uIslandMidA: WebGLUniformLocation | null;
  readonly uIslandHighlightA: WebGLUniformLocation | null;
  readonly uRimTintA: WebGLUniformLocation | null;
  readonly uCliffLanternsA: WebGLUniformLocation | null;
  readonly uLanternIntensityA: WebGLUniformLocation | null;
  readonly uChapterIndexA: WebGLUniformLocation | null;
  readonly uIslandShadowB: WebGLUniformLocation | null;
  readonly uIslandMidB: WebGLUniformLocation | null;
  readonly uIslandHighlightB: WebGLUniformLocation | null;
  readonly uRimTintB: WebGLUniformLocation | null;
  readonly uCliffLanternsB: WebGLUniformLocation | null;
  readonly uLanternIntensityB: WebGLUniformLocation | null;
  readonly uChapterIndexB: WebGLUniformLocation | null;
  readonly uSunColor: WebGLUniformLocation | null;
  readonly uSunPos: WebGLUniformLocation | null;
  readonly uBeamIntensity: WebGLUniformLocation | null;
  readonly uStarIntensity: WebGLUniformLocation | null;
  readonly uIslandTexA: WebGLUniformLocation | null;
  readonly uIslandTexB: WebGLUniformLocation | null;
  readonly uIslandAspectA: WebGLUniformLocation | null;
  readonly uIslandAspectB: WebGLUniformLocation | null;
  readonly uIslandPanA: WebGLUniformLocation | null;
  readonly uIslandPanB: WebGLUniformLocation | null;
  readonly uIslandCenterXA: WebGLUniformLocation | null;
  readonly uIslandCenterXB: WebGLUniformLocation | null;
  readonly uIslandOpacityA: WebGLUniformLocation | null;
  readonly uIslandOpacityB: WebGLUniformLocation | null;
  readonly uClimateBlend: WebGLUniformLocation | null;
}

interface ShipUniforms {
  readonly program: WebGLProgram;
  readonly uTime: WebGLUniformLocation | null;
  readonly uAspect: WebGLUniformLocation | null;
  readonly uPointer: WebGLUniformLocation | null;
  readonly uShipAspect: WebGLUniformLocation | null;
  readonly uBaseUvY: WebGLUniformLocation | null;
  readonly uShipWaterlineY: WebGLUniformLocation | null;
  readonly uShipX: WebGLUniformLocation | null;
  readonly uShipScale: WebGLUniformLocation | null;
  readonly uLayoutMode: WebGLUniformLocation | null;
  readonly uIsReflection: WebGLUniformLocation | null;
  readonly uShipTex: WebGLUniformLocation | null;
  readonly uSkyHorizon: WebGLUniformLocation | null;
  readonly uWaterNear: WebGLUniformLocation | null;
  readonly uSailTint: WebGLUniformLocation | null;
  readonly uSunColor: WebGLUniformLocation | null;
  readonly uSunPos: WebGLUniformLocation | null;
  readonly uLanternIntensity: WebGLUniformLocation | null;
  readonly uStarIntensity: WebGLUniformLocation | null;
  readonly uSignalPulse: WebGLUniformLocation | null;
  readonly uScrollVelocity: WebGLUniformLocation | null;
}

interface ForegroundUniforms {
  readonly program: WebGLProgram;
  readonly uFgTexDawn: WebGLUniformLocation | null;
  readonly uFgTexSakura: WebGLUniformLocation | null;
  readonly uFgTexCanals: WebGLUniformLocation | null;
  readonly uFgTexDrum: WebGLUniformLocation | null;
  readonly uTime: WebGLUniformLocation | null;
  readonly uAspect: WebGLUniformLocation | null;
  readonly uPointer: WebGLUniformLocation | null;
  readonly uLayoutMode: WebGLUniformLocation | null;
  readonly uFgWeights: WebGLUniformLocation | null;
  readonly uOpacityScale: WebGLUniformLocation | null;
  readonly uSunPos: WebGLUniformLocation | null;
  readonly uSunColor: WebGLUniformLocation | null;
  readonly uRimTint: WebGLUniformLocation | null;
  readonly uSkyHorizon: WebGLUniformLocation | null;
}

interface ParticlesUniforms {
  readonly program: WebGLProgram;
  readonly uTime: WebGLUniformLocation | null;
  readonly uParticleDrift: WebGLUniformLocation | null;
  readonly uParticleColor: WebGLUniformLocation | null;
  readonly uWinterSparkle: WebGLUniformLocation | null;
  readonly uSignalPulse: WebGLUniformLocation | null;
  readonly uChapterWeights: WebGLUniformLocation | null;
}

interface BloomThresholdUniforms {
  readonly program: WebGLProgram;
  readonly uSceneTex: WebGLUniformLocation | null;
  readonly uThreshold: WebGLUniformLocation | null;
}

interface BloomBlurUniforms {
  readonly program: WebGLProgram;
  readonly uSourceTex: WebGLUniformLocation | null;
  readonly uDirection: WebGLUniformLocation | null;
}

interface CompositeUniforms {
  readonly program: WebGLProgram;
  readonly uSceneTex: WebGLUniformLocation | null;
  readonly uBloomHalfTex: WebGLUniformLocation | null;
  readonly uBloomQuarterTex: WebGLUniformLocation | null;
  readonly uGridSize: WebGLUniformLocation | null;
  readonly uDotMinRadius: WebGLUniformLocation | null;
  readonly uDotMaxRadius: WebGLUniformLocation | null;
  readonly uDotEdgeSoftness: WebGLUniformLocation | null;
  readonly uGapFloor: WebGLUniformLocation | null;
  readonly uDotPeak: WebGLUniformLocation | null;
  readonly uBloomIntensity: WebGLUniformLocation | null;
  readonly uBloomScale: WebGLUniformLocation | null;
  readonly uSaturationBoost: WebGLUniformLocation | null;
  readonly uVignetteStrength: WebGLUniformLocation | null;
  readonly uLayoutMode: WebGLUniformLocation | null;
  readonly uContentEdgeX: WebGLUniformLocation | null;
  readonly uHorizonY: WebGLUniformLocation | null;
  readonly uChapterProgress: WebGLUniformLocation | null;
  readonly uUiScrim: WebGLUniformLocation | null;
  readonly uChartRoom: WebGLUniformLocation | null;
  readonly uReveal: WebGLUniformLocation | null;
}

interface GpuResources {
  readonly fbo: FboManager;
  readonly textures: SceneTextures;
  readonly emptyVao: WebGLVertexArrayObject;
  readonly particleVao: WebGLVertexArrayObject;
  readonly particleVbo: WebGLBuffer;
  readonly sceneBg: SceneBgUniforms;
  readonly ship: ShipUniforms;
  readonly foreground: ForegroundUniforms;
  readonly particles: ParticlesUniforms;
  readonly bloomThreshold: BloomThresholdUniforms;
  readonly bloomBlur: BloomBlurUniforms;
  readonly composite: CompositeUniforms;
}

const STATIC_REDUCED_TIME = 4.2;

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  source: string,
  label: string,
): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) {
    throw new Error(`Failed to create WebGL2 shader (${label}).`);
  }
  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  const info = gl.getShaderInfoLog(shader)?.trim();
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    throw new Error(`Shader compile error (${label}): ${info || 'Unknown error'}`);
  }
  if (info) {
    console.warn(`Shader compile log (${label}): ${info}`);
  }
  return shader;
}

function linkProgram(
  gl: WebGL2RenderingContext,
  vertSource: string,
  fragSource: string,
  label: string,
): WebGLProgram {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vertSource, `${label}.vert`);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragSource, `${label}.frag`);
  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    throw new Error(`Failed to create WebGL2 program (${label}).`);
  }

  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);

  const info = gl.getProgramInfoLog(program)?.trim();
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    throw new Error(`Program link error (${label}): ${info || 'Unknown error'}`);
  }
  if (info) {
    console.warn(`Program link log (${label}): ${info}`);
  }
  return program;
}

function createParticleBuffer(gl: WebGL2RenderingContext): {
  vao: WebGLVertexArrayObject;
  vbo: WebGLBuffer;
} {
  const count = TUNING.particleCount;
  const data = new Float32Array(count * 4);

  for (let i = 0; i < count; i++) {
    const base = i * 4;
    data[base] = (i * 0.61803398875 + 0.13) % 1.0;
    data[base + 1] = (i * 0.38196601125 + 0.27) % 1.0;
    data[base + 2] = (i * 0.75487766625) % 1.0;
    data[base + 3] = 0.65 + ((i * 0.56984029099) % 1.0) * 0.85;
  }

  const vao = gl.createVertexArray();
  const vbo = gl.createBuffer();
  if (!vao || !vbo) {
    if (vao) gl.deleteVertexArray(vao);
    if (vbo) gl.deleteBuffer(vbo);
    throw new Error('Failed to create particle VAO/VBO.');
  }

  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);

  const stride = 4 * 4;
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, stride, 0);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 1, gl.FLOAT, false, stride, 2 * 4);
  gl.enableVertexAttribArray(2);
  gl.vertexAttribPointer(2, 1, gl.FLOAT, false, stride, 3 * 4);

  gl.bindVertexArray(null);
  gl.bindBuffer(gl.ARRAY_BUFFER, null);
  return { vao, vbo };
}

function buildPrograms(gl: WebGL2RenderingContext) {
  const sceneBgProgram = linkProgram(gl, fullscreenVert, sceneBgFrag, 'scene-bg');
  const shipProgram = linkProgram(gl, shipVert, shipFrag, 'ship');
  const foregroundProgram = linkProgram(gl, fullscreenVert, foregroundFrag, 'foreground');
  const particlesProgram = linkProgram(gl, particlesVert, particlesFrag, 'particles');
  const bloomThresholdProgram = linkProgram(
    gl,
    fullscreenVert,
    bloomThresholdFrag,
    'bloom-threshold',
  );
  const bloomBlurProgram = linkProgram(gl, fullscreenVert, bloomBlurFrag, 'bloom-blur');
  const compositeProgram = linkProgram(gl, fullscreenVert, compositeFrag, 'composite');

  const sceneBg: SceneBgUniforms = {
    program: sceneBgProgram,
    uTime: gl.getUniformLocation(sceneBgProgram, 'uTime'),
    uAspect: gl.getUniformLocation(sceneBgProgram, 'uAspect'),
    uPointer: gl.getUniformLocation(sceneBgProgram, 'uPointer'),
    uHorizonY: gl.getUniformLocation(sceneBgProgram, 'uHorizonY'),
    uLayoutMode: gl.getUniformLocation(sceneBgProgram, 'uLayoutMode'),
    uContentEdgeX: gl.getUniformLocation(sceneBgProgram, 'uContentEdgeX'),
    uScrollProgress: gl.getUniformLocation(sceneBgProgram, 'uScrollProgress'),
    uTransitionMist: gl.getUniformLocation(sceneBgProgram, 'uTransitionMist'),
    uWaveSpeed: gl.getUniformLocation(sceneBgProgram, 'uWaveSpeed'),
    uWaveAmp: gl.getUniformLocation(sceneBgProgram, 'uWaveAmp'),
    uChapterWeights: gl.getUniformLocation(sceneBgProgram, 'uChapterWeights'),
    uSkyZenith: gl.getUniformLocation(sceneBgProgram, 'uSkyZenith'),
    uSkyTop: gl.getUniformLocation(sceneBgProgram, 'uSkyTop'),
    uSkyMid: gl.getUniformLocation(sceneBgProgram, 'uSkyMid'),
    uSkyHorizon: gl.getUniformLocation(sceneBgProgram, 'uSkyHorizon'),
    uHorizonHaze: gl.getUniformLocation(sceneBgProgram, 'uHorizonHaze'),
    uWaterFar: gl.getUniformLocation(sceneBgProgram, 'uWaterFar'),
    uWaterNear: gl.getUniformLocation(sceneBgProgram, 'uWaterNear'),
    uIslandShadowA: gl.getUniformLocation(sceneBgProgram, 'uIslandShadowA'),
    uIslandMidA: gl.getUniformLocation(sceneBgProgram, 'uIslandMidA'),
    uIslandHighlightA: gl.getUniformLocation(sceneBgProgram, 'uIslandHighlightA'),
    uRimTintA: gl.getUniformLocation(sceneBgProgram, 'uRimTintA'),
    uCliffLanternsA: gl.getUniformLocation(sceneBgProgram, 'uCliffLanternsA'),
    uLanternIntensityA: gl.getUniformLocation(sceneBgProgram, 'uLanternIntensityA'),
    uChapterIndexA: gl.getUniformLocation(sceneBgProgram, 'uChapterIndexA'),
    uIslandShadowB: gl.getUniformLocation(sceneBgProgram, 'uIslandShadowB'),
    uIslandMidB: gl.getUniformLocation(sceneBgProgram, 'uIslandMidB'),
    uIslandHighlightB: gl.getUniformLocation(sceneBgProgram, 'uIslandHighlightB'),
    uRimTintB: gl.getUniformLocation(sceneBgProgram, 'uRimTintB'),
    uCliffLanternsB: gl.getUniformLocation(sceneBgProgram, 'uCliffLanternsB'),
    uLanternIntensityB: gl.getUniformLocation(sceneBgProgram, 'uLanternIntensityB'),
    uChapterIndexB: gl.getUniformLocation(sceneBgProgram, 'uChapterIndexB'),
    uSunColor: gl.getUniformLocation(sceneBgProgram, 'uSunColor'),
    uSunPos: gl.getUniformLocation(sceneBgProgram, 'uSunPos'),
    uBeamIntensity: gl.getUniformLocation(sceneBgProgram, 'uBeamIntensity'),
    uStarIntensity: gl.getUniformLocation(sceneBgProgram, 'uStarIntensity'),
    uIslandTexA: gl.getUniformLocation(sceneBgProgram, 'uIslandTexA'),
    uIslandTexB: gl.getUniformLocation(sceneBgProgram, 'uIslandTexB'),
    uIslandAspectA: gl.getUniformLocation(sceneBgProgram, 'uIslandAspectA'),
    uIslandAspectB: gl.getUniformLocation(sceneBgProgram, 'uIslandAspectB'),
    uIslandPanA: gl.getUniformLocation(sceneBgProgram, 'uIslandPanA'),
    uIslandPanB: gl.getUniformLocation(sceneBgProgram, 'uIslandPanB'),
    uIslandCenterXA: gl.getUniformLocation(sceneBgProgram, 'uIslandCenterXA'),
    uIslandCenterXB: gl.getUniformLocation(sceneBgProgram, 'uIslandCenterXB'),
    uIslandOpacityA: gl.getUniformLocation(sceneBgProgram, 'uIslandOpacityA'),
    uIslandOpacityB: gl.getUniformLocation(sceneBgProgram, 'uIslandOpacityB'),
    uClimateBlend: gl.getUniformLocation(sceneBgProgram, 'uClimateBlend'),
  };

  const ship: ShipUniforms = {
    program: shipProgram,
    uTime: gl.getUniformLocation(shipProgram, 'uTime'),
    uAspect: gl.getUniformLocation(shipProgram, 'uAspect'),
    uPointer: gl.getUniformLocation(shipProgram, 'uPointer'),
    uShipAspect: gl.getUniformLocation(shipProgram, 'uShipAspect'),
    uBaseUvY: gl.getUniformLocation(shipProgram, 'uBaseUvY'),
    uShipWaterlineY: gl.getUniformLocation(shipProgram, 'uShipWaterlineY'),
    uShipX: gl.getUniformLocation(shipProgram, 'uShipX'),
    uShipScale: gl.getUniformLocation(shipProgram, 'uShipScale'),
    uLayoutMode: gl.getUniformLocation(shipProgram, 'uLayoutMode'),
    uIsReflection: gl.getUniformLocation(shipProgram, 'uIsReflection'),
    uShipTex: gl.getUniformLocation(shipProgram, 'uShipTex'),
    uSkyHorizon: gl.getUniformLocation(shipProgram, 'uSkyHorizon'),
    uWaterNear: gl.getUniformLocation(shipProgram, 'uWaterNear'),
    uSailTint: gl.getUniformLocation(shipProgram, 'uSailTint'),
    uSunColor: gl.getUniformLocation(shipProgram, 'uSunColor'),
    uSunPos: gl.getUniformLocation(shipProgram, 'uSunPos'),
    uLanternIntensity: gl.getUniformLocation(shipProgram, 'uLanternIntensity'),
    uStarIntensity: gl.getUniformLocation(shipProgram, 'uStarIntensity'),
    uSignalPulse: gl.getUniformLocation(shipProgram, 'uSignalPulse'),
    uScrollVelocity: gl.getUniformLocation(shipProgram, 'uScrollVelocity'),
  };

  const foreground: ForegroundUniforms = {
    program: foregroundProgram,
    uFgTexDawn: gl.getUniformLocation(foregroundProgram, 'uFgTexDawn'),
    uFgTexCanals: gl.getUniformLocation(foregroundProgram, 'uFgTexCanals'),
    uFgTexSakura: gl.getUniformLocation(foregroundProgram, 'uFgTexSakura'),
    uFgTexDrum: gl.getUniformLocation(foregroundProgram, 'uFgTexDrum'),
    uTime: gl.getUniformLocation(foregroundProgram, 'uTime'),
    uAspect: gl.getUniformLocation(foregroundProgram, 'uAspect'),
    uPointer: gl.getUniformLocation(foregroundProgram, 'uPointer'),
    uLayoutMode: gl.getUniformLocation(foregroundProgram, 'uLayoutMode'),
    uFgWeights: gl.getUniformLocation(foregroundProgram, 'uFgWeights'),
    uOpacityScale: gl.getUniformLocation(foregroundProgram, 'uOpacityScale'),
    uSunPos: gl.getUniformLocation(foregroundProgram, 'uSunPos'),
    uSunColor: gl.getUniformLocation(foregroundProgram, 'uSunColor'),
    uRimTint: gl.getUniformLocation(foregroundProgram, 'uRimTint'),
    uSkyHorizon: gl.getUniformLocation(foregroundProgram, 'uSkyHorizon'),
  };

  const particles: ParticlesUniforms = {
    program: particlesProgram,
    uTime: gl.getUniformLocation(particlesProgram, 'uTime'),
    uParticleDrift: gl.getUniformLocation(particlesProgram, 'uParticleDrift'),
    uParticleColor: gl.getUniformLocation(particlesProgram, 'uParticleColor'),
    uWinterSparkle: gl.getUniformLocation(particlesProgram, 'uWinterSparkle'),
    uSignalPulse: gl.getUniformLocation(particlesProgram, 'uSignalPulse'),
    uChapterWeights: gl.getUniformLocation(particlesProgram, 'uChapterWeights'),
  };

  const bloomThreshold: BloomThresholdUniforms = {
    program: bloomThresholdProgram,
    uSceneTex: gl.getUniformLocation(bloomThresholdProgram, 'uSceneTex'),
    uThreshold: gl.getUniformLocation(bloomThresholdProgram, 'uThreshold'),
  };

  const bloomBlur: BloomBlurUniforms = {
    program: bloomBlurProgram,
    uSourceTex: gl.getUniformLocation(bloomBlurProgram, 'uSourceTex'),
    uDirection: gl.getUniformLocation(bloomBlurProgram, 'uDirection'),
  };

  const composite: CompositeUniforms = {
    program: compositeProgram,
    uSceneTex: gl.getUniformLocation(compositeProgram, 'uSceneTex'),
    uBloomHalfTex: gl.getUniformLocation(compositeProgram, 'uBloomHalfTex'),
    uBloomQuarterTex: gl.getUniformLocation(compositeProgram, 'uBloomQuarterTex'),
    uGridSize: gl.getUniformLocation(compositeProgram, 'uGridSize'),
    uDotMinRadius: gl.getUniformLocation(compositeProgram, 'uDotMinRadius'),
    uDotMaxRadius: gl.getUniformLocation(compositeProgram, 'uDotMaxRadius'),
    uDotEdgeSoftness: gl.getUniformLocation(compositeProgram, 'uDotEdgeSoftness'),
    uGapFloor: gl.getUniformLocation(compositeProgram, 'uGapFloor'),
    uDotPeak: gl.getUniformLocation(compositeProgram, 'uDotPeak'),
    uBloomIntensity: gl.getUniformLocation(compositeProgram, 'uBloomIntensity'),
    uBloomScale: gl.getUniformLocation(compositeProgram, 'uBloomScale'),
    uSaturationBoost: gl.getUniformLocation(compositeProgram, 'uSaturationBoost'),
    uVignetteStrength: gl.getUniformLocation(compositeProgram, 'uVignetteStrength'),
    uLayoutMode: gl.getUniformLocation(compositeProgram, 'uLayoutMode'),
    uContentEdgeX: gl.getUniformLocation(compositeProgram, 'uContentEdgeX'),
    uHorizonY: gl.getUniformLocation(compositeProgram, 'uHorizonY'),
    uChapterProgress: gl.getUniformLocation(compositeProgram, 'uChapterProgress'),
    uUiScrim: gl.getUniformLocation(compositeProgram, 'uUiScrim'),
    uChartRoom: gl.getUniformLocation(compositeProgram, 'uChartRoom'),
    uReveal: gl.getUniformLocation(compositeProgram, 'uReveal'),
  };

  return { sceneBg, ship, foreground, particles, bloomThreshold, bloomBlur, composite };
}

export class DotMatrixEngine {
  private readonly gl: WebGL2RenderingContext;
  private gpu: GpuResources | null = null;
  private disposed = false;
  private contextLost = false;

  private climateA: ClimateIndex;
  private climateB: ClimateIndex;
  private climateBlend = 0;
  private scrollProgress = 0;
  private readonly activeClimate: MutableClimateState = createMutableClimateState();

  private targetPointerX = 0;
  private targetPointerY = 0;
  private readonly pointerVec = new Float32Array([0, 0]);
  private readonly particleDriftVec = new Float32Array([0.14, -0.045]);
  private readonly chapterWeightsVec = new Float32Array(5);
  private readonly fgWeightsVec = new Float32Array(4);
  private readonly gridSizeVec = new Float32Array(2);
  private readonly blurDirVec = new Float32Array(2);
  private readonly sunPosVec = new Float32Array(2);

  private uiScrimCurrent = 1;
  private uiScrimTarget = 1;
  private chartRoomCurrent = 0;
  private chartRoomTarget = 0;
  private signalPulseStrength = 0;
  private scrollVelocity = 0;
  private chapterLocalProgress = 0.5;
  private contentEdgeXOverride = 0;
  private revealCurrent = 0;
  private revealTarget = 1;

  private cssW = 1;
  private cssH = 1;
  private dpr = 1;

  private reducedMotionQuery: MediaQueryList;
  private reducedMotion: boolean;
  private motionEnabled: boolean;

  private rafId: number | null = null;
  private lastFrameTs = 0;
  private lastDrawTs = 0;
  private simTime = 0;

  private constructor(
    private readonly canvas: HTMLCanvasElement,
    gl: WebGL2RenderingContext,
    private readonly options: EngineOptions,
  ) {
    this.gl = gl;
    this.climateA = options.initialClimate ?? 0;
    this.climateB = this.climateA;
    interpolateClimate(this.climateA, this.climateB, 0, this.activeClimate);

    this.reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.reducedMotion = this.reducedMotionQuery.matches;
    this.motionEnabled = !this.reducedMotion;

    window.addEventListener('resize', this.handleResize);
    document.addEventListener('visibilitychange', this.handleVisibilityChange);
    this.reducedMotionQuery.addEventListener('change', this.handleReducedMotionChange);
    this.canvas.addEventListener('webglcontextlost', this.handleContextLost);
    this.canvas.addEventListener('webglcontextrestored', this.handleContextRestored);
  }

  static async create(
    canvas: HTMLCanvasElement,
    options: EngineOptions = {},
  ): Promise<DotMatrixEngine> {
    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
    });

    if (!gl) {
      throw new Error('WebGL2 is unavailable in this browser.');
    }

    const engine = new DotMatrixEngine(canvas, gl, options);
    await engine.initGpuResources();
    engine.syncViewportSize();
    if (!engine.motionEnabled) {
      engine.revealCurrent = 1;
    }
    // Render 2 warm-up FBO frames behind the opaque startup veil so shader compilation finishes pre-reveal
    engine.renderFrame(engine.motionEnabled ? engine.simTime : STATIC_REDUCED_TIME);
    engine.renderFrame(engine.motionEnabled ? engine.simTime : STATIC_REDUCED_TIME);
    if (engine.motionEnabled && !document.hidden) {
      engine.startLoop();
    }
    return engine;
  }

  private async initGpuResources(): Promise<void> {
    const gl = this.gl;
    this.cssW = Math.max(1, window.innerWidth);
    this.cssH = Math.max(1, window.innerHeight);

    const textures = await loadSceneTextures(gl, this.options.onLoadProgress);
    if (this.disposed) {
      textures.dispose();
      return;
    }

    const fbo = new FboManager(gl, this.cssW, this.cssH);
    const emptyVao = gl.createVertexArray();
    if (!emptyVao) {
      fbo.dispose();
      textures.dispose();
      throw new Error('Failed to create empty VAO.');
    }

    const { vao: particleVao, vbo: particleVbo } = createParticleBuffer(gl);
    const programs = buildPrograms(gl);

    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    gl.disable(gl.SCISSOR_TEST);

    this.gpu = {
      fbo,
      textures,
      emptyVao,
      particleVao,
      particleVbo,
      ...programs,
    };
    this.uploadStaticUniforms();
  }

  private uploadStaticUniforms(): void {
    const g = this.gpu;
    if (!g) return;
    const gl = this.gl;

    gl.useProgram(g.sceneBg.program);
    gl.uniform1i(g.sceneBg.uIslandTexA, 0);
    gl.uniform1i(g.sceneBg.uIslandTexB, 1);

    gl.useProgram(g.ship.program);
    gl.uniform1i(g.ship.uShipTex, 0);

    gl.useProgram(g.foreground.program);
    gl.uniform1i(g.foreground.uFgTexDawn, 0);
    gl.uniform1i(g.foreground.uFgTexCanals, 1);
    gl.uniform1i(g.foreground.uFgTexSakura, 2);
    gl.uniform1i(g.foreground.uFgTexDrum, 3);

    gl.useProgram(g.bloomThreshold.program);
    gl.uniform1i(g.bloomThreshold.uSceneTex, 0);
    gl.uniform1f(
      g.bloomThreshold.uThreshold,
      g.fbo.isHDR ? TUNING.bloomThresholdHDR : TUNING.bloomThresholdLDR,
    );

    gl.useProgram(g.bloomBlur.program);
    gl.uniform1i(g.bloomBlur.uSourceTex, 0);

    gl.useProgram(g.composite.program);
    gl.uniform1i(g.composite.uSceneTex, 0);
    gl.uniform1i(g.composite.uBloomHalfTex, 1);
    gl.uniform1i(g.composite.uBloomQuarterTex, 2);
    gl.uniform1f(g.composite.uDotMinRadius, TUNING.dotMinRadius);
    gl.uniform1f(g.composite.uDotMaxRadius, TUNING.dotMaxRadius);
    gl.uniform1f(g.composite.uDotEdgeSoftness, TUNING.dotEdgeSoftness);
    gl.uniform1f(g.composite.uGapFloor, TUNING.gapFloor);
    gl.uniform1f(g.composite.uDotPeak, TUNING.dotPeak);
    gl.uniform1f(g.composite.uBloomIntensity, TUNING.bloomIntensity);
    gl.uniform1f(g.composite.uSaturationBoost, TUNING.saturationBoost);
    gl.uniform1f(g.composite.uVignetteStrength, TUNING.vignetteStrength);
  }

  private disposeGpuResources(): void {
    if (!this.gpu) {
      return;
    }
    const gl = this.gl;
    const g = this.gpu;
    this.gpu = null;

    g.fbo.dispose();
    g.textures.dispose();
    gl.deleteVertexArray(g.emptyVao);
    gl.deleteVertexArray(g.particleVao);
    gl.deleteBuffer(g.particleVbo);
    gl.deleteProgram(g.sceneBg.program);
    gl.deleteProgram(g.ship.program);
    gl.deleteProgram(g.foreground.program);
    gl.deleteProgram(g.particles.program);
    gl.deleteProgram(g.bloomThreshold.program);
    gl.deleteProgram(g.bloomBlur.program);
    gl.deleteProgram(g.composite.program);
  }

  setScrollProgress(progress: number): void {
    this.scrollProgress = Math.min(1, Math.max(0, progress));
  }

  setScrollVelocity(velocity: number): void {
    this.scrollVelocity = Math.min(1.5, Math.max(-1.5, velocity));
  }

  setChapterLocalProgress(localProgress: number): void {
    this.chapterLocalProgress = Math.min(1, Math.max(0, localProgress));
  }

  setContentEdgeX(edgeX: number): void {
    this.contentEdgeXOverride = Math.min(0.65, Math.max(0, edgeX));
  }

  startReveal(): void {
    this.revealTarget = 1;
    if (!this.motionEnabled) {
      this.revealCurrent = 1;
      this.renderFrame(STATIC_REDUCED_TIME);
    }
  }

  setUiScrim(value: number): void {
    this.uiScrimTarget = Math.min(1, Math.max(0, value));
    if (!this.motionEnabled) {
      this.uiScrimCurrent = this.uiScrimTarget;
      this.renderFrame(STATIC_REDUCED_TIME);
    }
  }

  setChartRoom(active: boolean): void {
    this.chartRoomTarget = active ? 1 : 0;
    if (!this.motionEnabled) {
      this.chartRoomCurrent = this.chartRoomTarget;
      this.renderFrame(STATIC_REDUCED_TIME);
    }
  }

  triggerSignalPulse(): void {
    this.signalPulseStrength = 1;
    if (!this.motionEnabled) {
      this.renderFrame(STATIC_REDUCED_TIME);
    }
  }

  setClimateState(
    primaryIndex: ClimateIndex,
    secondaryIndex: ClimateIndex = primaryIndex,
    blend = 0,
  ): void {
    const clamped = Math.min(1, Math.max(0, blend));
    if (
      this.climateA === primaryIndex &&
      this.climateB === secondaryIndex &&
      Math.abs(this.climateBlend - clamped) < 0.0001
    ) {
      return;
    }
    this.climateA = primaryIndex;
    this.climateB = secondaryIndex;
    this.climateBlend = clamped;
    interpolateClimate(
      this.climateA,
      this.climateB,
      this.climateBlend,
      this.activeClimate,
    );

    if (!this.motionEnabled) {
      this.renderFrame(STATIC_REDUCED_TIME);
    }
  }

  setPointer(nx: number, ny: number): void {
    this.targetPointerX = Math.min(1, Math.max(-1, nx));
    this.targetPointerY = Math.min(1, Math.max(-1, ny));
    if (!this.motionEnabled) {
      this.pointerVec[0] = this.targetPointerX;
      this.pointerVec[1] = this.targetPointerY;
      this.renderFrame(STATIC_REDUCED_TIME);
    }
  }

  setMotionEnabled(enabled: boolean): void {
    this.motionEnabled = enabled;
    if (enabled) {
      if (!document.hidden && !this.contextLost) {
        this.startLoop();
      }
    } else {
      this.stopLoop();
      this.uiScrimCurrent = this.uiScrimTarget;
      this.chartRoomCurrent = this.chartRoomTarget;
      this.renderFrame(STATIC_REDUCED_TIME);
    }
  }

  getState(): EngineState {
    return {
      climateIndex: this.climateA,
      secondaryClimateIndex: this.climateB,
      climateBlend: this.climateBlend,
      motionEnabled: this.motionEnabled,
      reducedMotion: this.reducedMotion,
      contextLost: this.contextLost,
    };
  }

  private resolveLayoutMode(): number {
    const aspect = this.cssW / Math.max(1, this.cssH);
    const isLandscape = this.cssW >= 560 && this.cssH <= 540 && aspect >= 1.35;
    const isDesktop = this.cssW >= 1024 && this.cssH > 540 && aspect >= 1.1;
    const isTablet = this.cssW >= 768 && !isDesktop && !isLandscape;
    return isLandscape ? 3.0 : isDesktop ? 2.0 : isTablet ? 1.0 : 0.0;
  }

  private syncViewportSize(): void {
    this.cssW = Math.max(1, window.innerWidth);
    this.cssH = Math.max(1, window.innerHeight);

    const layoutMode = this.resolveLayoutMode();
    document.documentElement.dataset.layout =
      layoutMode > 2.5
        ? 'mobile-landscape'
        : layoutMode > 1.5
          ? 'desktop-wide'
          : layoutMode > 0.5
            ? 'tablet-portrait'
            : 'mobile-portrait';

    const maxDpr = layoutMode === 0 || layoutMode === 3 ? TUNING.maxDprMobile : TUNING.maxDprDesktop;
    this.dpr = Math.min(window.devicePixelRatio || 1, maxDpr);

    const backingW = Math.max(1, Math.round(this.cssW * this.dpr));
    const backingH = Math.max(1, Math.round(this.cssH * this.dpr));
    if (this.canvas.width !== backingW || this.canvas.height !== backingH) {
      this.canvas.width = backingW;
      this.canvas.height = backingH;
    }

    this.gpu?.fbo.resize(this.cssW, this.cssH);
  }

  private startLoop(): void {
    if (this.rafId !== null || this.disposed || this.contextLost || !this.motionEnabled) {
      return;
    }
    const now = performance.now();
    this.lastFrameTs = now;
    this.lastDrawTs = 0;
    this.rafId = requestAnimationFrame(this.tick);
  }

  private stopLoop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private readonly tick = (now: number): void => {
    this.rafId = null;
    if (this.disposed || this.contextLost || !this.motionEnabled || document.hidden) {
      return;
    }

    const inSettledChartRoom =
      this.chartRoomCurrent > 0.98 && Math.abs(this.chartRoomTarget - this.chartRoomCurrent) < 0.002;
    const minFrameMs = inSettledChartRoom ? 41.0 : 1000 / TUNING.targetFps - 0.8;
    if (this.lastDrawTs > 0 && now - this.lastDrawTs < minFrameMs) {
      this.rafId = requestAnimationFrame(this.tick);
      return;
    }
    this.lastDrawTs = now;

    const dt = Math.min(0.05, Math.max(0, (now - this.lastFrameTs) * 0.001));
    this.lastFrameTs = now;
    this.simTime += dt;

    const pointerLerp = 1 - Math.exp(-dt * 7.5);
    this.pointerVec[0] += (this.targetPointerX - this.pointerVec[0]) * pointerLerp;
    this.pointerVec[1] += (this.targetPointerY - this.pointerVec[1]) * pointerLerp;

    const scrimLerp = 1 - Math.exp(-dt * 6.5);
    this.uiScrimCurrent += (this.uiScrimTarget - this.uiScrimCurrent) * scrimLerp;

    const chartLerp = 1 - Math.exp(-dt * 5.5);
    this.chartRoomCurrent += (this.chartRoomTarget - this.chartRoomCurrent) * chartLerp;

    if (this.revealCurrent < this.revealTarget) {
      this.revealCurrent = Math.min(1, this.revealCurrent + dt / 0.52);
    }

    if (Math.abs(this.scrollVelocity) > 0.001) {
      this.scrollVelocity *= Math.exp(-dt * 6.5);
    } else {
      this.scrollVelocity = 0;
    }

    if (this.signalPulseStrength > 0) {
      this.signalPulseStrength *= Math.exp(-dt * 0.65);
      if (this.signalPulseStrength < 0.002) {
        this.signalPulseStrength = 0;
      }
    }

    // Continuous CPU integration with 1.6x drift surge at chapter crossings; slows in Chart Room
    const crossingSurge = 1 + Math.sin(Math.PI * this.climateBlend) * 0.6;
    const driftScale = (1 - this.chartRoomCurrent * 0.72) * crossingSurge;
    this.particleDriftVec[0] += this.activeClimate.particleDrift[0] * dt * driftScale;
    this.particleDriftVec[1] += this.activeClimate.particleDrift[1] * dt * driftScale;

    this.renderFrame(this.simTime);
    this.rafId = requestAnimationFrame(this.tick);
  };

  private renderFrame(timeSec: number): void {
    const g = this.gpu;
    if (!g || this.contextLost || this.disposed) {
      return;
    }

    const gl = this.gl;
    const m = g.fbo.gridMetrics;
    const aspect = this.cssW / Math.max(1, this.cssH);
    const layoutMode = this.resolveLayoutMode();
    const isLandscape = layoutMode > 2.5;
    const isDesktop = layoutMode > 1.5 && !isLandscape;
    const isSplitLayout = layoutMode > 1.5;
    const isShortLaptop = isDesktop && this.cssH <= 780;

    const horizonY = isLandscape
      ? TUNING.horizonYLandscape
      : isDesktop
        ? isShortLaptop
          ? TUNING.horizonYShort
          : TUNING.horizonY
        : layoutMode > 0.5
          ? TUNING.horizonYTablet
          : TUNING.horizonYMobile;

    const defaultEdgeX = isLandscape
      ? Math.min(0.55, Math.max(0.45, Math.min(420, Math.max(300, this.cssW * 0.52)) / Math.max(1, this.cssW)))
      : isDesktop
        ? Math.min(0.54, (Math.max(0, (this.cssW - 1440) * 0.5) + 600) / Math.max(1, this.cssW))
        : 0.5;
    const contentEdgeX = this.contentEdgeXOverride > 0 ? this.contentEdgeXOverride : defaultEdgeX;

    const oceanStart = contentEdgeX;
    const oceanSpan = Math.max(0.32, 1.0 - oceanStart);
    const oceanX = (t: number): number => oceanStart + oceanSpan * t;

    const c = this.activeClimate;
    const presetA = CLIMATES[this.climateA];
    const presetB = CLIMATES[this.climateB];
    const islandA = g.textures.islands[this.climateA];
    const islandB = g.textures.islands[this.climateB];

    const islandCenterXA = isLandscape
      ? oceanX(0.56)
      : isDesktop
        ? oceanX(presetA.islandT)
        : 0.54;
    const islandCenterXB = isLandscape
      ? oceanX(0.56)
      : isDesktop
        ? oceanX(presetB.islandT)
        : 0.54;

    this.sunPosVec[0] = isSplitLayout ? oceanX(c.sunT) : c.sunPos[0];
    this.sunPosVec[1] = c.sunPos[1];

    // Single-eased quintic blend from chapter controller keeps all layers in phase
    const blend = this.climateBlend;
    const transitionMist = Math.sin(Math.PI * blend) * 0.36;

    this.chapterWeightsVec[0] = 0;
    this.chapterWeightsVec[1] = 0;
    this.chapterWeightsVec[2] = 0;
    this.chapterWeightsVec[3] = 0;
    this.chapterWeightsVec[4] = 0;
    this.chapterWeightsVec[this.climateA] += 1 - blend;
    this.chapterWeightsVec[this.climateB] += blend;

    const panA = -0.62 * blend;
    const panB = 0.62 * (1 - blend);
    const opacityA = 1 - smoothstep(0.32, 0.90, blend);
    const opacityB = blend > 0.001 ? smoothstep(0.10, 0.68, blend) : 0;

    // Pass 1A: Layers 0-5 (Sky gradient, stars/moon/aurora, clouds, far horizon, full-color islands, ocean)
    gl.bindFramebuffer(gl.FRAMEBUFFER, g.fbo.scene.fbo);
    gl.viewport(0, 0, m.gridW, m.gridH);
    gl.disable(gl.BLEND);
    gl.bindVertexArray(g.emptyVao);

    const bg = g.sceneBg;
    gl.useProgram(bg.program);
    gl.uniform1f(bg.uTime, timeSec);
    gl.uniform1f(bg.uAspect, aspect);
    gl.uniform2fv(bg.uPointer, this.pointerVec);
    gl.uniform1f(bg.uHorizonY, horizonY);
    gl.uniform1f(bg.uLayoutMode, layoutMode);
    gl.uniform1f(bg.uContentEdgeX, contentEdgeX);
    gl.uniform1f(bg.uScrollProgress, this.scrollProgress);
    gl.uniform1f(bg.uTransitionMist, transitionMist);
    gl.uniform1f(bg.uWaveSpeed, c.waveSpeed);
    gl.uniform1f(bg.uWaveAmp, c.waveAmp);
    gl.uniform1fv(bg.uChapterWeights, this.chapterWeightsVec);

    gl.uniform3fv(bg.uSkyZenith, c.skyZenith);
    gl.uniform3fv(bg.uSkyTop, c.skyTop);
    gl.uniform3fv(bg.uSkyMid, c.skyMid);
    gl.uniform3fv(bg.uSkyHorizon, c.skyHorizon);
    gl.uniform3fv(bg.uHorizonHaze, c.horizonHaze);
    gl.uniform3fv(bg.uWaterFar, c.waterFar);
    gl.uniform3fv(bg.uWaterNear, c.waterNear);

    gl.uniform3fv(bg.uIslandShadowA, presetA.islandShadow);
    gl.uniform3fv(bg.uIslandMidA, presetA.islandMid);
    gl.uniform3fv(bg.uIslandHighlightA, presetA.islandHighlight);
    gl.uniform3fv(bg.uRimTintA, presetA.rimTint);
    gl.uniform1f(bg.uCliffLanternsA, presetA.cliffLanterns);
    gl.uniform1f(bg.uLanternIntensityA, presetA.lanternIntensity);
    gl.uniform1f(bg.uChapterIndexA, this.climateA);

    gl.uniform3fv(bg.uIslandShadowB, presetB.islandShadow);
    gl.uniform3fv(bg.uIslandMidB, presetB.islandMid);
    gl.uniform3fv(bg.uIslandHighlightB, presetB.islandHighlight);
    gl.uniform3fv(bg.uRimTintB, presetB.rimTint);
    gl.uniform1f(bg.uCliffLanternsB, presetB.cliffLanterns);
    gl.uniform1f(bg.uLanternIntensityB, presetB.lanternIntensity);
    gl.uniform1f(bg.uChapterIndexB, this.climateB);

    gl.uniform3fv(bg.uSunColor, c.sunColor);
    gl.uniform2fv(bg.uSunPos, this.sunPosVec);
    gl.uniform1f(bg.uBeamIntensity, c.beamIntensity);
    gl.uniform1f(bg.uStarIntensity, c.starIntensity);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, islandA.texture);
    gl.uniform1f(bg.uIslandAspectA, islandA.aspect);
    gl.uniform1f(bg.uIslandPanA, panA);
    gl.uniform1f(bg.uIslandCenterXA, islandCenterXA);
    gl.uniform1f(bg.uIslandOpacityA, opacityA);

    if (opacityB > 0.005) {
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, islandB.texture);
    }
    gl.uniform1f(bg.uIslandAspectB, islandB.aspect);
    gl.uniform1f(bg.uIslandPanB, panB);
    gl.uniform1f(bg.uIslandCenterXB, islandCenterXB);
    gl.uniform1f(bg.uIslandOpacityB, opacityB);
    gl.uniform1f(bg.uClimateBlend, this.climateBlend);

    gl.drawArrays(gl.TRIANGLES, 0, 3);

    // Pass 1B.1: Ship Waterline Reflection & Wake + Full-Color Caravel -> sceneFbo
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    const sh = g.ship;
    const shipTex = g.textures.ship;
    const localDrift = (this.chapterLocalProgress - 0.5) * 0.05;
    const rawSplitShipX = isLandscape
      ? oceanX(Math.min(0.72, Math.max(0.34, c.shipT)))
      : oceanX(c.shipT);
    const rawPortraitShipX =
      (layoutMode > 0.5 ? TUNING.shipTabletX : TUNING.shipMobileX) + (c.shipX - 0.68) * 0.25;
    const unclampedShipX = (isSplitLayout ? rawSplitShipX : rawPortraitShipX) + localDrift * (isSplitLayout ? 1 : 0.6);
    const shipX = isSplitLayout
      ? Math.min(0.91, Math.max(oceanStart + 0.11, unclampedShipX))
      : unclampedShipX;
    const shipScale = isLandscape ? 0.82 : c.shipScale;
    const shipWaterlineY = isLandscape
      ? TUNING.shipWaterlineYLandscape
      : isDesktop
        ? isShortLaptop
          ? TUNING.shipWaterlineYShort
          : TUNING.shipWaterlineY
        : layoutMode > 0.5
          ? TUNING.shipWaterlineYTablet
          : TUNING.shipWaterlineYMobile;

    gl.useProgram(sh.program);
    gl.uniform1f(sh.uTime, timeSec);
    gl.uniform1f(sh.uAspect, aspect);
    gl.uniform2fv(sh.uPointer, this.pointerVec);
    gl.uniform1f(sh.uShipAspect, shipTex.aspect);
    gl.uniform1f(sh.uBaseUvY, shipTex.baseUvY);
    gl.uniform1f(sh.uShipWaterlineY, shipWaterlineY);
    gl.uniform1f(sh.uShipX, shipX);
    gl.uniform1f(sh.uShipScale, shipScale);
    gl.uniform1f(sh.uLayoutMode, layoutMode);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, shipTex.texture);

    gl.uniform3fv(sh.uSkyHorizon, c.skyHorizon);
    gl.uniform3fv(sh.uWaterNear, c.waterNear);
    gl.uniform3fv(sh.uSailTint, c.sailTint);
    gl.uniform3fv(sh.uSunColor, c.sunColor);
    gl.uniform2fv(sh.uSunPos, this.sunPosVec);
    gl.uniform1f(sh.uLanternIntensity, c.lanternIntensity);
    gl.uniform1f(sh.uStarIntensity, c.starIntensity);
    gl.uniform1f(sh.uSignalPulse, this.signalPulseStrength);
    gl.uniform1f(sh.uScrollVelocity, this.scrollVelocity);

    gl.uniform1f(sh.uIsReflection, 1.0);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.uniform1f(sh.uIsReflection, 0.0);
    gl.drawArrays(gl.TRIANGLES, 0, 6);

    // Pass 1B.2: Layer 6 Backlit Top-Right Foreground Framing Sprites -> sceneFbo
    const fgOpacityScale = Math.max(0, 1 - this.chartRoomCurrent);
    this.fgWeightsVec[0] = this.chapterWeightsVec[0];
    this.fgWeightsVec[1] = this.chapterWeightsVec[1];
    this.fgWeightsVec[2] = this.chapterWeightsVec[2];
    this.fgWeightsVec[3] = this.chapterWeightsVec[3];
    if (
      this.chartRoomCurrent <= 0.98 &&
      fgOpacityScale > 0.01 &&
      this.fgWeightsVec[0] + this.fgWeightsVec[1] + this.fgWeightsVec[2] + this.fgWeightsVec[3] > 0.005
    ) {
      const fg = g.foreground;
      gl.useProgram(fg.program);
      if (this.fgWeightsVec[0] > 0.005) {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, g.textures.fgDawn.texture);
      }
      if (this.fgWeightsVec[1] > 0.005) {
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, g.textures.fgCanals.texture);
      }
      if (this.fgWeightsVec[2] > 0.005) {
        gl.activeTexture(gl.TEXTURE2);
        gl.bindTexture(gl.TEXTURE_2D, g.textures.fgSakura.texture);
      }
      if (this.fgWeightsVec[3] > 0.005) {
        gl.activeTexture(gl.TEXTURE3);
        gl.bindTexture(gl.TEXTURE_2D, g.textures.fgDrum.texture);
      }

      gl.uniform1f(fg.uTime, timeSec);
      gl.uniform1f(fg.uAspect, aspect);
      gl.uniform2fv(fg.uPointer, this.pointerVec);
      gl.uniform1f(fg.uLayoutMode, layoutMode);
      gl.uniform4fv(fg.uFgWeights, this.fgWeightsVec);
      gl.uniform1f(fg.uOpacityScale, fgOpacityScale);
      gl.uniform2fv(fg.uSunPos, this.sunPosVec);
      gl.uniform3fv(fg.uSunColor, c.sunColor);
      gl.uniform3fv(fg.uRimTint, c.rimTint);
      gl.uniform3fv(fg.uSkyHorizon, c.skyHorizon);

      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    // Pass 1B.3: Slow Meditative Weather Particles -> sceneFbo
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    gl.bindVertexArray(g.particleVao);
    const pt = g.particles;
    gl.useProgram(pt.program);
    gl.uniform1f(pt.uTime, timeSec);
    gl.uniform2fv(pt.uParticleDrift, this.particleDriftVec);
    gl.uniform3fv(pt.uParticleColor, c.particleColor);
    gl.uniform1f(pt.uWinterSparkle, this.chapterWeightsVec[3]);
    gl.uniform1f(pt.uSignalPulse, this.signalPulseStrength);
    gl.uniform1fv(pt.uChapterWeights, this.chapterWeightsVec);
    gl.drawArrays(gl.POINTS, 0, TUNING.particleCount);

    // Pass 2: 2-Level Separable Bloom
    gl.disable(gl.BLEND);
    gl.bindVertexArray(g.emptyVao);

    gl.bindFramebuffer(gl.FRAMEBUFFER, g.fbo.bloomHalfA.fbo);
    gl.viewport(0, 0, m.bloomHalfW, m.bloomHalfH);
    gl.useProgram(g.bloomThreshold.program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, g.fbo.scene.texture);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.useProgram(g.bloomBlur.program);

    gl.bindFramebuffer(gl.FRAMEBUFFER, g.fbo.bloomHalfB.fbo);
    gl.viewport(0, 0, m.bloomHalfW, m.bloomHalfH);
    gl.bindTexture(gl.TEXTURE_2D, g.fbo.bloomHalfA.texture);
    this.blurDirVec[0] = 1 / m.bloomHalfW;
    this.blurDirVec[1] = 0;
    gl.uniform2fv(g.bloomBlur.uDirection, this.blurDirVec);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.bindFramebuffer(gl.FRAMEBUFFER, g.fbo.bloomHalfA.fbo);
    gl.bindTexture(gl.TEXTURE_2D, g.fbo.bloomHalfB.texture);
    this.blurDirVec[0] = 0;
    this.blurDirVec[1] = 1 / m.bloomHalfH;
    gl.uniform2fv(g.bloomBlur.uDirection, this.blurDirVec);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.bindFramebuffer(gl.FRAMEBUFFER, g.fbo.bloomQuarterB.fbo);
    gl.viewport(0, 0, m.bloomQuarterW, m.bloomQuarterH);
    gl.bindTexture(gl.TEXTURE_2D, g.fbo.bloomHalfA.texture);
    this.blurDirVec[0] = 1 / m.bloomHalfW;
    this.blurDirVec[1] = 0;
    gl.uniform2fv(g.bloomBlur.uDirection, this.blurDirVec);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.bindFramebuffer(gl.FRAMEBUFFER, g.fbo.bloomQuarterA.fbo);
    gl.bindTexture(gl.TEXTURE_2D, g.fbo.bloomQuarterB.texture);
    this.blurDirVec[0] = 0;
    this.blurDirVec[1] = 1 / m.bloomQuarterH;
    gl.uniform2fv(g.bloomBlur.uDirection, this.blurDirVec);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    // Pass 3: Luminous Glowing Dot-Matrix Composite -> Backbuffer
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);

    const cp = g.composite;
    gl.useProgram(cp.program);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, g.fbo.scene.texture);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, g.fbo.bloomHalfA.texture);

    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, g.fbo.bloomQuarterA.texture);

    this.gridSizeVec[0] = m.gridW;
    this.gridSizeVec[1] = m.gridH;
    gl.uniform2fv(cp.uGridSize, this.gridSizeVec);
    gl.uniform1f(cp.uBloomScale, c.bloomScale);
    gl.uniform1f(cp.uLayoutMode, layoutMode);
    gl.uniform1f(cp.uContentEdgeX, contentEdgeX);
    gl.uniform1f(cp.uHorizonY, horizonY);
    gl.uniform1f(cp.uChapterProgress, this.climateA * (1 - blend) + this.climateB * blend);
    gl.uniform1f(cp.uUiScrim, this.uiScrimCurrent);
    gl.uniform1f(cp.uChartRoom, this.chartRoomCurrent);
    gl.uniform1f(cp.uReveal, this.revealCurrent);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindVertexArray(null);
  }

  private readonly handleResize = (): void => {
    if (this.disposed || this.contextLost) {
      return;
    }
    this.syncViewportSize();
    if (!this.motionEnabled) {
      this.renderFrame(STATIC_REDUCED_TIME);
    }
  };

  private readonly handleVisibilityChange = (): void => {
    if (document.hidden) {
      this.stopLoop();
    } else if (this.motionEnabled && !this.contextLost) {
      this.startLoop();
    }
  };

  private readonly handleReducedMotionChange = (event: MediaQueryListEvent): void => {
    this.reducedMotion = event.matches;
    this.setMotionEnabled(!event.matches);
  };

  private readonly handleContextLost = (event: Event): void => {
    event.preventDefault();
    this.contextLost = true;
    this.stopLoop();
  };

  private readonly handleContextRestored = (): void => {
    if (this.disposed) {
      return;
    }
    this.contextLost = false;
    this.disposeGpuResources();
    void this.initGpuResources()
      .then(() => {
        if (this.disposed) return;
        this.syncViewportSize();
        this.renderFrame(this.motionEnabled ? this.simTime : STATIC_REDUCED_TIME);
        if (this.motionEnabled && !document.hidden) {
          this.startLoop();
        }
      })
      .catch((error: unknown) => {
        const message = error instanceof Error ? error.message : String(error);
        this.options.onError?.(message);
      });
  };

  dispose(): void {
    if (this.disposed) {
      return;
    }
    this.disposed = true;
    this.stopLoop();

    window.removeEventListener('resize', this.handleResize);
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    this.reducedMotionQuery.removeEventListener('change', this.handleReducedMotionChange);
    this.canvas.removeEventListener('webglcontextlost', this.handleContextLost);
    this.canvas.removeEventListener('webglcontextrestored', this.handleContextRestored);

    this.disposeGpuResources();
  }
}
