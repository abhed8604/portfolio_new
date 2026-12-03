export interface SilhouetteTexture {
  readonly texture: WebGLTexture;
  readonly width: number;
  readonly height: number;
  readonly aspect: number;
  readonly baseUvY: number;
}

export type SilhouetteKey =
  | 'ship'
  | 'islandDawn'
  | 'islandSakura'
  | 'islandCanals'
  | 'islandArches';

export interface SilhouetteTextures {
  readonly ship: SilhouetteTexture;
  readonly islandDawn: SilhouetteTexture;
  readonly islandSakura: SilhouetteTexture;
  readonly islandCanals: SilhouetteTexture;
  readonly islandArches: SilhouetteTexture;
  readonly islands: readonly [
    SilhouetteTexture,
    SilhouetteTexture,
    SilhouetteTexture,
    SilhouetteTexture,
  ];
  dispose(): void;
}

const SILHOUETTE_MANIFEST: ReadonlyArray<{
  readonly key: SilhouetteKey;
  readonly url: string;
  readonly flushBottom: boolean;
}> = [
  { key: 'ship', url: '/assets/ship.png', flushBottom: false },
  { key: 'islandDawn', url: '/assets/island-dawn.png', flushBottom: true },
  { key: 'islandSakura', url: '/assets/island-sakura.png', flushBottom: true },
  { key: 'islandCanals', url: '/assets/island-canals.png', flushBottom: true },
  { key: 'islandArches', url: '/assets/island-arches.png', flushBottom: true },
];

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load silhouette asset: ${url}`));
    img.src = url;
  });
}

function findLowestOpaqueRow(
  data: Uint8ClampedArray,
  width: number,
  height: number,
): number {
  for (let y = height - 1; y >= 0; y--) {
    const rowOffset = y * width * 4;
    for (let x = 0; x < width; x++) {
      if (data[rowOffset + x * 4 + 3] > 128) {
        return y;
      }
    }
  }
  return height - 1;
}

/**
 * Keys a white-background ink silhouette onto an offscreen canvas, converting
 * paper luminance into smooth alpha, despilling bright edge fringes, and
 * aligning islands flush to the bottom row (v = 0.0) or measuring ship keel UV.
 */
function keyWhiteToAlphaCanvas(
  img: HTMLImageElement,
  flushBottom: boolean,
): { canvas: HTMLCanvasElement; baseUvY: number } {
  const width = img.naturalWidth || img.width;
  const height = img.naturalHeight || img.height;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    throw new Error('Could not create 2D context for silhouette keying.');
  }

  ctx.drawImage(img, 0, 0, width, height);
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    const luma = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    const t = clamp((0.92 - luma) / (0.92 - 0.72), 0, 1);
    const alpha = t * t * (3 - 2 * t);

    if (alpha > 0) {
      data[i] = Math.min(r, 24);
      data[i + 1] = Math.min(g, 30);
      data[i + 2] = Math.min(b, 42);
      data[i + 3] = Math.round(alpha * 255);
    } else {
      // Keep transparent texels at ink RGB so linear/mipmap filtering never bleeds white.
      data[i] = 17;
      data[i + 1] = 21;
      data[i + 2] = 28;
      data[i + 3] = 0;
    }
  }

  let maxY = findLowestOpaqueRow(data, width, height);

  if (flushBottom) {
    const shift = height - 1 - maxY;
    if (shift > 0) {
      const rowBytes = width * 4;
      for (let y = height - 1; y >= shift; y--) {
        const dstOffset = y * rowBytes;
        const srcOffset = (y - shift) * rowBytes;
        data.copyWithin(dstOffset, srcOffset, srcOffset + rowBytes);
      }
      for (let y = 0; y < shift; y++) {
        const rowOffset = y * rowBytes;
        for (let x = 0; x < width; x++) {
          const i = rowOffset + x * 4;
          data[i] = 17;
          data[i + 1] = 21;
          data[i + 2] = 28;
          data[i + 3] = 0;
        }
      }
      maxY = height - 1;
    }
  }

  const baseUvY = (height - 1 - maxY) / height;

  ctx.putImageData(imageData, 0, 0);
  return { canvas, baseUvY };
}

function uploadSilhouetteTexture(
  gl: WebGL2RenderingContext,
  sourceCanvas: HTMLCanvasElement,
  baseUvY: number,
): SilhouetteTexture {
  const texture = gl.createTexture();
  if (!texture) {
    throw new Error('Failed to allocate WebGL2 texture.');
  }

  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    sourceCanvas,
  );
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.bindTexture(gl.TEXTURE_2D, null);

  const { width, height } = sourceCanvas;
  return {
    texture,
    width,
    height,
    aspect: width / height,
    baseUvY,
  };
}

export async function loadSilhouetteTextures(
  gl: WebGL2RenderingContext,
  onProgress?: (progress: number) => void,
): Promise<SilhouetteTextures> {
  let completed = 0;
  const total = SILHOUETTE_MANIFEST.length;
  onProgress?.(0);

  const entries = await Promise.all(
    SILHOUETTE_MANIFEST.map(async ({ key, url, flushBottom }) => {
      const img = await loadImage(url);
      const { canvas, baseUvY } = keyWhiteToAlphaCanvas(img, flushBottom);
      const uploaded = uploadSilhouetteTexture(gl, canvas, baseUvY);
      completed += 1;
      onProgress?.(completed / total);
      return [key, uploaded] as const;
    }),
  );

  const map = Object.fromEntries(entries) as Record<SilhouetteKey, SilhouetteTexture>;

  return {
    ship: map.ship,
    islandDawn: map.islandDawn,
    islandSakura: map.islandSakura,
    islandCanals: map.islandCanals,
    islandArches: map.islandArches,
    islands: [
      map.islandDawn,
      map.islandSakura,
      map.islandCanals,
      map.islandArches,
    ],
    dispose() {
      for (const item of Object.values(map)) {
        gl.deleteTexture(item.texture);
      }
    },
  };
}
