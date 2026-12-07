const columnStep = 12;
const rowStep = 16;
const waveDuration = 3100;

type Glyph = {
  x: number;
  y: number;
  diagonal: number;
  vertical: number;
  horizontal: number;
  threshold: number;
  edge: number;
  kind: number;
};

type Wave = {
  x: number;
  y: number;
  start: number;
};

const unit = (value: number) => Math.min(1, Math.max(0, value));

function layoutGlyphs(width: number, height: number) {
  const glyphs: Glyph[] = [];
  for (let row = 0, y = rowStep / 2; y < height; row++, y += rowStep) {
    const v = y / height;
    for (let column = 0, x = columnStep / 2; x < width; column++, x += columnStep) {
      const u = x / width;
      const warp = 0.48 * Math.sin(9 * u + 2 * v) * Math.cos(7 * v - 3 * u) + 0.15 * Math.sin(19 * u + 13 * v);
      const salt = Math.imul(column + 1, 0x45d9f3b) ^ Math.imul(row + 1, 0x119de1f3);
      const random = ((Math.imul(salt ^ (salt >>> 16), 0x45d9f3b) >>> 0) % 1024) / 1024;
      glyphs.push({
        x,
        y,
        horizontal: 12 * u + 3 * v + warp,
        vertical: 16 * v + warp,
        diagonal: 19 * u - 15 * v + warp,
        threshold: 0.83 + random * 0.11,
        edge: unit(Math.min(u, 1 - u) * 32) * unit(Math.min(v, 1 - v) * 25),
        kind: random > 0.9 ? 2 : random > 0.64 ? 1 : 0,
      });
    }
  }
  return glyphs;
}

function paintGlyph(context: CanvasRenderingContext2D, { x, y, kind }: Glyph) {
  if (kind === 2) {
    context.fillRect(x - 1.65, y - 0.45, 3.3, 0.9);
    context.fillRect(x - 0.45, y - 1.65, 0.9, 3.3);
  } else {
    context.fillRect(x - 0.6, y - 0.6, 1.2, 1.2);
    if (kind === 1) context.fillRect(x - 0.6, y + 1.7, 1.2, 1.2);
  }
}

export function createPortfolioGlyphField(canvas: HTMLCanvasElement, context: CanvasRenderingContext2D) {
  let glyphs: Glyph[] = [];
  let width = 0;
  let height = 0;
  let scale = 0;
  let baseColor = '';
  let waveColor = '';
  let wave: Wave | undefined;

  function resize(nextWidth: number, nextHeight: number, pixelRatio: number) {
    const nextScale = Math.min(pixelRatio, 2);
    if (width === nextWidth && height === nextHeight && scale === nextScale) return;
    if (width !== nextWidth || height !== nextHeight) glyphs = layoutGlyphs(nextWidth, nextHeight);
    width = nextWidth;
    height = nextHeight;
    scale = nextScale;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    context.setTransform(scale, 0, 0, scale, 0, 0);
    const style = getComputedStyle(canvas);
    baseColor = style.color;
    waveColor = style.getPropertyValue('--portfolio-accent').trim();
  }

  function burst(x: number, y: number, start: number) {
    wave = { x, y, start };
  }

  function draw(now: number, elapsed: number, pointerX: number, pointerY: number, pointerWeight: number) {
    if (wave && now - wave.start >= waveDuration) wave = undefined;
    const progress = wave ? (now - wave.start) / waveDuration : 0;
    const waveWidth = Math.min(width, height) * (0.088 + 0.04 * progress);
    const waveReach = wave ? Math.hypot(Math.max(wave.x, width - wave.x), Math.max(wave.y, height - wave.y)) : 0;
    const waveRadius = 12 + (waveReach + waveWidth) * progress;
    const fade = unit((1 - progress) / 0.24);
    const waveFade = fade * fade * (3 - 2 * fade);
    const pointerRadius = Math.min(width, height) * 0.38;
    const pointerRadiusSquared = pointerRadius * pointerRadius;
    const phase = elapsed * 0.00015;

    context.clearRect(0, 0, width, height);
    context.fillStyle = baseColor;
    for (const glyph of glyphs) {
      let influence = 0;
      if (pointerWeight > 0) {
        const dx = glyph.x - pointerX;
        const dy = glyph.y - pointerY;
        const distanceSquared = dx * dx + dy * dy;
        if (distanceSquared < pointerRadiusSquared) {
          influence = (1 - Math.sqrt(distanceSquared) / pointerRadius) ** 2 * pointerWeight;
        }
      }
      const terrain =
        Math.sin(glyph.horizontal + phase) +
        0.58 * Math.sin(glyph.vertical - phase * 0.7) +
        0.3 * Math.cos(glyph.diagonal + phase * 0.46) +
        1.15 * influence;
      let displacement = 0;
      let energy = 0;
      if (wave) {
        const distance = Math.hypot(glyph.x - wave.x, glyph.y - wave.y);
        const unevenFront = terrain * 16 + Math.sin(glyph.diagonal) * 9;
        const offset = (distance + unevenFront - waveRadius) / waveWidth;
        const falloff = Math.max(0, 1 - offset * offset);
        energy = falloff * falloff * waveFade;
        displacement = energy * (offset * 0.45 - 0.16);
      }
      const crest = Math.abs(Math.sin((terrain + displacement) * 2.45));
      const visibility = unit((crest - glyph.threshold) / 0.115);
      if (visibility > 0) {
        context.globalAlpha = visibility * glyph.edge * (0.32 + 0.22 * influence);
        paintGlyph(context, glyph);
      }
      if (energy > 0) {
        // The front grazes the gaps but concentrates its light along the glyph bands.
        const ridge = unit((crest - glyph.threshold + 0.17) / 0.28);
        const glow = energy * (0.12 + 0.84 * ridge);
        if (glow > 0.02) {
          context.fillStyle = waveColor;
          context.globalAlpha = glow * glyph.edge;
          paintGlyph(context, glyph);
          context.fillStyle = baseColor;
        }
      }
    }
  }

  return {
    resize,
    burst,
    draw,
    get waving() {
      return wave !== undefined;
    },
    clearWave() {
      wave = undefined;
    },
  };
}
