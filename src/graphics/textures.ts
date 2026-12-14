export interface SpriteTexture {
  readonly texture: WebGLTexture;
  readonly width: number;
  readonly height: number;
  readonly aspect: number;
  readonly baseUvY: number;
}

export type SpriteKey =
  | 'ship'
  | 'islandDawn'
  | 'islandSakura'
  | 'islandCanals'
  | 'islandDrum'
  | 'islandArches'
  | 'fgDawn'
  | 'fgSakura'
  | 'fgCanals'
  | 'fgDrum';

export interface SceneTextures {
  readonly ship: SpriteTexture;
  readonly islandDawn: SpriteTexture;
  readonly islandSakura: SpriteTexture;
  readonly islandCanals: SpriteTexture;
  readonly islandDrum: SpriteTexture;
  readonly islandArches: SpriteTexture;
  readonly fgDawn: SpriteTexture;
  readonly fgSakura: SpriteTexture;
  readonly fgCanals: SpriteTexture;
  readonly fgDrum: SpriteTexture;
  readonly islands: readonly [
    SpriteTexture,
    SpriteTexture,
    SpriteTexture,
    SpriteTexture,
    SpriteTexture,
  ];
  readonly foregrounds: readonly [
    SpriteTexture,
    SpriteTexture,
    SpriteTexture,
    SpriteTexture,
  ];
  dispose(): void;
}

const SPRITE_MANIFEST: ReadonlyArray<{
  readonly key: SpriteKey;
  readonly url: string;
  readonly flushBottom: boolean;
  readonly floodBottomEdge: boolean;
  readonly keyEnclosedWhites: boolean;
}> = [
  {
    key: 'ship',
    url: '/assets/ship.png',
    flushBottom: false,
    floodBottomEdge: true,
    keyEnclosedWhites: true,
  },
  {
    key: 'islandDawn',
    url: '/assets/island-dawn.png',
    flushBottom: true,
    floodBottomEdge: false,
    keyEnclosedWhites: false,
  },
  {
    key: 'islandSakura',
    url: '/assets/island-sakura.png',
    flushBottom: true,
    floodBottomEdge: false,
    keyEnclosedWhites: false,
  },
  {
    key: 'islandCanals',
    url: '/assets/island-canals.png',
    flushBottom: true,
    floodBottomEdge: false,
    keyEnclosedWhites: true,
  },
  {
    key: 'islandDrum',
    url: '/assets/island-drum.png',
    flushBottom: true,
    floodBottomEdge: false,
    keyEnclosedWhites: false,
  },
  {
    key: 'islandArches',
    url: '/assets/island-arches.png',
    flushBottom: true,
    floodBottomEdge: false,
    keyEnclosedWhites: true,
  },
  {
    key: 'fgDawn',
    url: '/assets/fg-dawn.png',
    flushBottom: false,
    floodBottomEdge: true,
    keyEnclosedWhites: true,
  },
  {
    key: 'fgSakura',
    url: '/assets/fg-sakura.png',
    flushBottom: false,
    floodBottomEdge: true,
    keyEnclosedWhites: true,
  },
  {
    key: 'fgCanals',
    url: '/assets/fg-canals.png',
    flushBottom: false,
    floodBottomEdge: true,
    keyEnclosedWhites: true,
  },
  {
    key: 'fgDrum',
    url: '/assets/fg-drum.png',
    flushBottom: false,
    floodBottomEdge: true,
    keyEnclosedWhites: true,
  },
];

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (typeof img.decode === 'function') {
        void img.decode().then(() => resolve(img), () => resolve(img));
      } else {
        resolve(img);
      }
    };
    img.onerror = () => reject(new Error(`Failed to load painted asset: ${url}`));
    img.src = url;
  });
}

function isBorderNearWhite(data: Uint8ClampedArray, idx4: number): boolean {
  const r = data[idx4];
  const g = data[idx4 + 1];
  const b = data[idx4 + 2];
  if (r <= 235 || g <= 235 || b <= 235) return false;
  const maxC = Math.max(r, g, b);
  const minC = Math.min(r, g, b);
  return maxC - minC < 28;
}

function isStrictNeutralWhite(data: Uint8ClampedArray, idx4: number): boolean {
  const r = data[idx4];
  const g = data[idx4 + 1];
  const b = data[idx4 + 2];
  const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  if (luma <= 246) return false;
  const maxC = Math.max(r, g, b);
  const minC = Math.min(r, g, b);
  return maxC - minC < 12;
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
 * Edge-connected BFS flood-fill alpha keying for full-color painted sprites
 * on pure #FFFFFF paper, preserving bright ivory sails, blossoms, and stone
 * highlights while punching open white archways/leaf gaps and despilling rims.
 */
function keyPaintedSpriteCanvas(
  img: HTMLImageElement,
  flushBottom: boolean,
  floodBottomEdge: boolean,
  keyEnclosedWhites: boolean,
): { canvas: HTMLCanvasElement; baseUvY: number } {
  const width = img.naturalWidth || img.width;
  const height = img.naturalHeight || img.height;
  const totalPixels = width * height;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    throw new Error('Could not create 2D context for painted sprite keying.');
  }

  ctx.drawImage(img, 0, 0, width, height);
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;

  // bgState: 0 = opaque interior, 1 = transparent background, 2 = 1px feather ring, 3 = 2px feather ring
  const bgState = new Uint8Array(totalPixels);
  const queue = new Uint32Array(totalPixels);
  let head = 0;
  let tail = 0;

  const enqueue = (p: number): void => {
    if (bgState[p] === 0) {
      bgState[p] = 1;
      queue[tail++] = p;
    }
  };

  // Seed BFS from top, left, right borders (and bottom border when not strictly shoreline)
  for (let x = 0; x < width; x++) {
    if (isBorderNearWhite(data, x * 4)) {
      enqueue(x);
    }
    if (floodBottomEdge) {
      const bot = (height - 1) * width + x;
      if (isBorderNearWhite(data, bot * 4)) {
        enqueue(bot);
      }
    }
  }
  for (let y = 0; y < height; y++) {
    const left = y * width;
    if (isBorderNearWhite(data, left * 4)) {
      enqueue(left);
    }
    const right = y * width + (width - 1);
    if (isBorderNearWhite(data, right * 4)) {
      enqueue(right);
    }
  }

  while (head < tail) {
    const p = queue[head++];
    const x = p % width;
    const y = (p / width) | 0;

    if (x > 0 && bgState[p - 1] === 0 && isBorderNearWhite(data, (p - 1) * 4)) {
      enqueue(p - 1);
    }
    if (x + 1 < width && bgState[p + 1] === 0 && isBorderNearWhite(data, (p + 1) * 4)) {
      enqueue(p + 1);
    }
    if (y > 0 && bgState[p - width] === 0 && isBorderNearWhite(data, (p - width) * 4)) {
      enqueue(p - width);
    }
    if (
      y + 1 < height &&
      bgState[p + width] === 0 &&
      isBorderNearWhite(data, (p + width) * 4)
    ) {
      enqueue(p + width);
    }
  }

  // Optional pass for enclosed neutral paper-white cutouts (arches, rigging pockets, leaf gaps)
  if (keyEnclosedWhites) {
    for (let p = 0; p < totalPixels; p++) {
      if (bgState[p] === 0 && isStrictNeutralWhite(data, p * 4)) {
        head = 0;
        tail = 0;
        enqueue(p);
        while (head < tail) {
          const cur = queue[head++];
          const cx = cur % width;
          const cy = (cur / width) | 0;

          if (cx > 0 && bgState[cur - 1] === 0 && isStrictNeutralWhite(data, (cur - 1) * 4)) {
            enqueue(cur - 1);
          }
          if (
            cx + 1 < width &&
            bgState[cur + 1] === 0 &&
            isStrictNeutralWhite(data, (cur + 1) * 4)
          ) {
            enqueue(cur + 1);
          }
          if (
            cy > 0 &&
            bgState[cur - width] === 0 &&
            isStrictNeutralWhite(data, (cur - width) * 4)
          ) {
            enqueue(cur - width);
          }
          if (
            cy + 1 < height &&
            bgState[cur + width] === 0 &&
            isStrictNeutralWhite(data, (cur + width) * 4)
          ) {
            enqueue(cur + width);
          }
        }
      }
    }
  }

  // Mark 1px border transition ring (state 2) adjacent to flooded background
  for (let y = 0; y < height; y++) {
    const row = y * width;
    for (let x = 0; x < width; x++) {
      const p = row + x;
      if (bgState[p] !== 0) continue;
      if (
        (x > 0 && bgState[p - 1] === 1) ||
        (x + 1 < width && bgState[p + 1] === 1) ||
        (y > 0 && bgState[p - width] === 1) ||
        (y + 1 < height && bgState[p + width] === 1)
      ) {
        bgState[p] = 2;
      }
    }
  }

  // Mark 2nd transition ring (state 3) adjacent to state 2
  for (let y = 0; y < height; y++) {
    const row = y * width;
    for (let x = 0; x < width; x++) {
      const p = row + x;
      if (bgState[p] !== 0) continue;
      if (
        (x > 0 && bgState[p - 1] === 2) ||
        (x + 1 < width && bgState[p + 1] === 2) ||
        (y > 0 && bgState[p - width] === 2) ||
        (y + 1 < height && bgState[p + width] === 2)
      ) {
        bgState[p] = 3;
      }
    }
  }

  // Despill transition rings using deep opaque interior neighbor averages
  for (let y = 0; y < height; y++) {
    const row = y * width;
    for (let x = 0; x < width; x++) {
      const p = row + x;
      const state = bgState[p];
      if (state < 2) continue;

      const idx4 = p * 4;
      const r = data[idx4];
      const g = data[idx4 + 1];
      const b = data[idx4 + 2];
      const luma = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;

      let sumR = 0;
      let sumG = 0;
      let sumB = 0;
      let count = 0;
      for (let dy = -2; dy <= 2; dy++) {
        const ny = y + dy;
        if (ny < 0 || ny >= height) continue;
        for (let dx = -2; dx <= 2; dx++) {
          const nx = x + dx;
          if (nx < 0 || nx >= width) continue;
          const np = ny * width + nx;
          if (bgState[np] === 0) {
            const ni4 = np * 4;
            sumR += data[ni4];
            sumG += data[ni4 + 1];
            sumB += data[ni4 + 2];
            count += 1;
          }
        }
      }

      if (state === 2) {
        const feather = luma > 0.78 ? clamp((0.96 - luma) / 0.24, 0.08, 0.72) : 0.85;
        data[idx4 + 3] = Math.round(feather * 255);
        if (count > 0 && luma > 0.75) {
          data[idx4] = Math.round(sumR / count);
          data[idx4 + 1] = Math.round(sumG / count);
          data[idx4 + 2] = Math.round(sumB / count);
        }
      } else {
        // state === 3
        const sat = Math.max(r, g, b) - Math.min(r, g, b);
        if (luma > 0.88 && sat < 26) {
          data[idx4 + 3] = 220;
          if (count > 0) {
            data[idx4] = Math.round((r + (sumR / count) * 2) / 3);
            data[idx4 + 1] = Math.round((g + (sumG / count) * 2) / 3);
            data[idx4 + 2] = Math.round((b + (sumB / count) * 2) / 3);
          }
        }
      }
    }
  }

  // Zero alpha on flooded background AND extend clean neighbor RGB 1px outward for mipmaps
  for (let y = 0; y < height; y++) {
    const row = y * width;
    for (let x = 0; x < width; x++) {
      const p = row + x;
      if (bgState[p] !== 1) continue;
      const idx4 = p * 4;
      let fillR = 20;
      let fillG = 28;
      let fillB = 34;

      if (x > 0 && bgState[p - 1] !== 1) {
        const ni = (p - 1) * 4;
        fillR = data[ni];
        fillG = data[ni + 1];
        fillB = data[ni + 2];
      } else if (x + 1 < width && bgState[p + 1] !== 1) {
        const ni = (p + 1) * 4;
        fillR = data[ni];
        fillG = data[ni + 1];
        fillB = data[ni + 2];
      } else if (y > 0 && bgState[p - width] !== 1) {
        const ni = (p - width) * 4;
        fillR = data[ni];
        fillG = data[ni + 1];
        fillB = data[ni + 2];
      } else if (y + 1 < height && bgState[p + width] !== 1) {
        const ni = (p + width) * 4;
        fillR = data[ni];
        fillG = data[ni + 1];
        fillB = data[ni + 2];
      }

      data[idx4] = fillR;
      data[idx4 + 1] = fillG;
      data[idx4 + 2] = fillB;
      data[idx4 + 3] = 0;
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
          data[i] = 20;
          data[i + 1] = 28;
          data[i + 2] = 34;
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

function uploadSpriteTexture(
  gl: WebGL2RenderingContext,
  sourceCanvas: HTMLCanvasElement,
  baseUvY: number,
): SpriteTexture {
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

export async function loadSceneTextures(
  gl: WebGL2RenderingContext,
  onProgress?: (progress: number) => void,
): Promise<SceneTextures> {
  let completed = 0;
  const total = SPRITE_MANIFEST.length;
  onProgress?.(0);

  const entries = await Promise.all(
    SPRITE_MANIFEST.map(
      async ({ key, url, flushBottom, floodBottomEdge, keyEnclosedWhites }) => {
        const img = await loadImage(url);
        const { canvas, baseUvY } = keyPaintedSpriteCanvas(
          img,
          flushBottom,
          floodBottomEdge,
          keyEnclosedWhites,
        );
        const uploaded = uploadSpriteTexture(gl, canvas, baseUvY);
        completed += 1;
        onProgress?.(completed / total);
        return [key, uploaded] as const;
      },
    ),
  );

  const map = Object.fromEntries(entries) as Record<SpriteKey, SpriteTexture>;

  return {
    ship: map.ship,
    islandDawn: map.islandDawn,
    islandSakura: map.islandSakura,
    islandCanals: map.islandCanals,
    islandDrum: map.islandDrum,
    islandArches: map.islandArches,
    fgDawn: map.fgDawn,
    fgSakura: map.fgSakura,
    fgCanals: map.fgCanals,
    fgDrum: map.fgDrum,
    islands: [
      map.islandDawn,
      map.islandCanals,
      map.islandSakura,
      map.islandDrum,
      map.islandArches,
    ],
    foregrounds: [map.fgDawn, map.fgCanals, map.fgSakura, map.fgDrum],
    dispose() {
      for (const item of Object.values(map)) {
        gl.deleteTexture(item.texture);
      }
    },
  };
}
