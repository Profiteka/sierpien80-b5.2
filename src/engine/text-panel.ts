/**
 * Tekst w scenie: rysowany na płótnie 2D i nakładany jako tekstura na płaszczyznę.
 *
 * Pismo Lato jest dołączone do repozytorium (public/assets/fonts/) i ma polskie znaki
 * oraz cudzysłowy „ ” i półpauzę –, których brakuje w gotowych krojach zestawu.
 */
import {
  CanvasTexture,
  Group,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  SRGBColorSpace,
  Vector3,
} from '@iwsdk/core';
import { keepsWithNext } from './typography';

export const FONT_FAMILY = 'Lato';
const FONT_STACK = `${FONT_FAMILY}, "Helvetica Neue", Arial, sans-serif`;
const FONT_WEIGHTS = [400, 700, 900] as const;

export type FontWeight = (typeof FONT_WEIGHTS)[number];

/** Największy bok tekstury (04_WYMAGANIA_TECHNICZNE.md: do 2048 × 2048). */
const MAX_TEXTURE_SIDE = 2048;

/** Fragment tekstu o jednym stylu w obrębie akapitu. */
export interface TextRun {
  text: string;
  weight?: FontWeight;
  color?: string;
}

/** Akapit: jeden albo kilka fragmentów łamanych razem. */
export interface TextBlock {
  /** Treść: zwykły tekst albo fragmenty o różnych stylach. */
  text: string | TextRun[];
  /** Wysokość pisma w metrach. */
  size: number;
  weight?: FontWeight;
  color?: string;
  /** Interlinia jako wielokrotność wysokości pisma. */
  lineHeight?: number;
  align?: 'left' | 'center';
  /** Odstęp nad akapitem w metrach. */
  gapBefore?: number;
  /** Punkt listy: kropka przed akapitem i wcięcie kolejnych linii. */
  bullet?: boolean;
  /** Odstęp między literami jako ułamek wysokości pisma. */
  tracking?: number;
}

export interface TextPanelOptions {
  /** Szerokość panelu w metrach. */
  width: number;
  /** Stała wysokość w metrach. Bez niej panel dopasowuje się do treści. */
  height?: number;
  /** Margines wewnętrzny w metrach. */
  padding?: number;
  /** Kolor tła (CSS). Pusty napis oznacza brak tła. */
  background?: string;
  borderColor?: string;
  /** Grubość obramowania w metrach. */
  borderWidth?: number;
  /** Promień zaokrąglenia narożników w metrach. */
  radius?: number;
  /** Rozdzielczość tekstury: pikseli na metr. */
  pixelsPerMeter?: number;
  /** Który brzeg panelu leży w początku układu obiektu. */
  anchor?: 'center' | 'top' | 'bottom';
  /** Przy stałej wysokości: gdzie w panelu leży treść. */
  contentAlign?: 'top' | 'center' | 'bottom';
  /** Przy stałej wysokości: tło tylko pod treścią, reszta przezroczysta. */
  fitBackground?: boolean;
  defaultColor?: string;
  /**
   * Panel rysowany na samym końcu, także na wygaszonym obrazie: komunikat dla gracza
   * przed startem sceny.
   */
  overlay?: boolean;
  /**
   * Panel, który da się pokazać przez cienką przeszkodę stojącą bliżej gracza, na przykład
   * przez pręty bramy (`showThrough`).
   */
  seeThrough?: boolean;
}

/** Płaszczyzna w układzie świata: punkt i normalna zwrócona do gracza. */
export interface ThroughPlane {
  readonly point: Vector3;
  readonly normal: Vector3;
}

interface Word {
  text: string;
  font: string;
  color: string;
  width: number;
  /** Odstęp po słowie (szerokość spacji w stylu słowa). */
  space: number;
  /** Po tym słowie nie wolno złamać linii. */
  glued: boolean;
}

interface Line {
  words: Word[];
  width: number;
}

interface LaidOutBlock {
  block: TextBlock;
  lines: Line[];
  sizePx: number;
  linePx: number;
  gapPx: number;
  indentPx: number;
}

const sharedPlane = new PlaneGeometry(1, 1);
/** Kolejność rysowania paneli nakładanych na wygaszony obraz (sfera wygaszenia ma 10 000). */
const OVERLAY_RENDER_ORDER = 10_100;

/**
 * Dopiski do programu cieniującego panelu pokazywanego przez przeszkodę. Wierzchołek zostaje
 * na swoim miejscu na ekranie, a jego głębia jest liczona w punkcie, w którym promień od oka
 * przecina podaną płaszczyznę. Panel zasłania wtedy wszystko, co leży za tą płaszczyzną,
 * a jego samego zasłania tylko to, co leży przed nią.
 */
const THROUGH_UNIFORMS = `uniform float uThroughOn;
uniform vec3 uThroughPoint;
uniform vec3 uThroughNormal;`;
const THROUGH_DEPTH = `if (uThroughOn > 0.5) {
  vec3 throughPoint = (viewMatrix * vec4(uThroughPoint, 1.0)).xyz;
  vec3 throughNormal = mat3(viewMatrix) * uThroughNormal;
  float throughAlong = dot(throughNormal, mvPosition.xyz);
  if (abs(throughAlong) > 0.00001) {
    float throughShare = dot(throughNormal, throughPoint) / throughAlong;
    if (throughShare > 0.0 && throughShare < 1.0) {
      vec4 throughNearer = projectionMatrix * vec4(mvPosition.xyz * throughShare, 1.0);
      gl_Position.z = throughNearer.z / throughNearer.w * gl_Position.w;
    }
  }
}`;

/** Wczytuje kroje potrzebne do rysowania na płótnie. Wywołaj raz przed pierwszym panelem. */
export async function loadPanelFonts(): Promise<void> {
  if (!document.fonts) {
    return;
  }
  // Próbka z polskimi znakami wymusza pobranie obu podzbiorów kroju (łaciński i rozszerzony).
  const sample = 'Zażółć gęślą jaźń „0–9”';
  await Promise.allSettled(
    FONT_WEIGHTS.map((weight) => document.fonts.load(`${weight} 32px ${FONT_FAMILY}`, sample)),
  );
}

export class TextPanel {
  /** Obiekt do wstawienia w scenę. Tekst jest widoczny od strony osi +Z. */
  readonly object = new Group();

  private readonly options: Required<TextPanelOptions>;
  private readonly canvas = document.createElement('canvas');
  private readonly context: CanvasRenderingContext2D;
  private readonly texture: CanvasTexture;
  private readonly material: MeshBasicMaterial;
  private readonly mesh: Mesh<PlaneGeometry, MeshBasicMaterial>;
  private readonly pixelsPerMeter: number;
  private heightMeters = 0;
  /** Płaszczyzna, przed którą panel jest rysowany (`showThrough`); `on` = 0: zwykłe rysowanie. */
  private readonly through = {
    on: { value: 0 },
    point: { value: new Vector3() },
    normal: { value: new Vector3(0, 0, 1) },
  };

  constructor(options: TextPanelOptions) {
    this.options = {
      height: 0,
      padding: 0.04,
      background: '#14202f',
      borderColor: '',
      borderWidth: 0,
      radius: 0.02,
      pixelsPerMeter: 900,
      anchor: 'center',
      contentAlign: 'center',
      fitBackground: false,
      defaultColor: '#f6efe2',
      overlay: false,
      seeThrough: false,
      ...options,
    };
    this.pixelsPerMeter = Math.min(
      this.options.pixelsPerMeter,
      MAX_TEXTURE_SIDE / this.options.width,
    );

    const context = this.canvas.getContext('2d');
    if (!context) {
      throw new Error('Przeglądarka nie udostępnia rysowania 2D na płótnie.');
    }
    this.context = context;

    this.texture = new CanvasTexture(this.canvas);
    this.texture.colorSpace = SRGBColorSpace;
    this.texture.generateMipmaps = true;
    this.texture.minFilter = LinearMipmapLinearFilter;
    this.texture.magFilter = LinearFilter;
    this.texture.anisotropy = 4;

    // Bez mieszania przezroczystości: narożniki i puste pola wycina próg alfa,
    // a wygładzanie krawędzi robi antyaliasing wielopróbkowy (alphaToCoverage).
    this.material = new MeshBasicMaterial({
      map: this.texture,
      alphaTest: 0.5,
      alphaToCoverage: true,
      toneMapped: false,
      fog: false,
    });
    this.mesh = new Mesh(sharedPlane, this.material);
    if (this.options.overlay) {
      // Kolejka przezroczystych obiektów i numer wyższy niż sfera wygaszenia.
      this.material.transparent = true;
      this.material.depthTest = false;
      this.material.depthWrite = false;
      this.mesh.renderOrder = OVERLAY_RENDER_ORDER;
    }
    if (this.options.seeThrough) {
      this.material.onBeforeCompile = (shader) => {
        shader.uniforms.uThroughOn = this.through.on;
        shader.uniforms.uThroughPoint = this.through.point;
        shader.uniforms.uThroughNormal = this.through.normal;
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', `#include <common>\n${THROUGH_UNIFORMS}`)
          .replace('#include <project_vertex>', `#include <project_vertex>\n${THROUGH_DEPTH}`);
      };
      this.material.customProgramCacheKey = () => 'panel-przez-przeszkode';
    }
    this.object.add(this.mesh);
  }

  /** Wysokość panelu w metrach po ostatnim narysowaniu. */
  get height(): number {
    return this.heightMeters;
  }

  get width(): number {
    return this.options.width;
  }

  /**
   * Pokazuje panel przez przeszkodę: rysuje go tak, jakby leżał na płaszczyźnie `plane`
   * (układ świata), choć stoi dalej. `null` przywraca zwykłe rysowanie. Działa tylko
   * dla panelu założonego z opcją `seeThrough`.
   */
  showThrough(plane: ThroughPlane | null): void {
    this.through.on.value = plane ? 1 : 0;
    if (plane) {
      this.through.point.value.copy(plane.point);
      this.through.normal.value.copy(plane.normal);
    }
  }

  /** Przyciemnia albo rozjaśnia cały panel (mnożnik koloru, 1 = bez zmiany). */
  setBrightness(value: number): void {
    this.material.color.setScalar(value);
  }

  /** Układa i rysuje treść. */
  setBlocks(blocks: TextBlock[]): void {
    const { width, padding } = this.options;
    const ppm = this.pixelsPerMeter;
    const widthPx = Math.max(2, Math.round(width * ppm));
    const padPx = padding * ppm;
    const innerPx = widthPx - 2 * padPx;

    const laidOut = blocks.map((block, index) => this.layOut(block, innerPx, index === 0));
    const contentPx = laidOut.reduce(
      (sum, item) => sum + item.gapPx + item.lines.length * item.linePx,
      0,
    );

    const fixedPx = this.options.height > 0 ? Math.round(this.options.height * ppm) : 0;
    const heightPx = Math.max(2, fixedPx || Math.round(contentPx + 2 * padPx));

    if (this.canvas.width !== widthPx || this.canvas.height !== heightPx) {
      this.canvas.width = widthPx;
      this.canvas.height = heightPx;
      // Zmiana wymiarów wymaga założenia tekstury od nowa.
      this.texture.dispose();
    }

    const ctx = this.context;
    ctx.clearRect(0, 0, widthPx, heightPx);

    // Położenie treści i tła.
    let top = padPx;
    let backgroundTop = 0;
    let backgroundHeight = heightPx;
    if (fixedPx) {
      const boxPx = contentPx + 2 * padPx;
      const free = Math.max(0, heightPx - boxPx);
      const offset =
        this.options.contentAlign === 'top'
          ? 0
          : this.options.contentAlign === 'bottom'
            ? free
            : free / 2;
      top = offset + padPx;
      if (this.options.fitBackground) {
        backgroundTop = offset;
        backgroundHeight = Math.min(heightPx, boxPx);
      }
    }

    const hasContent = laidOut.some((item) => item.lines.length > 0);
    if (this.options.background && (hasContent || !this.options.fitBackground)) {
      this.drawBackground(ctx, widthPx, backgroundTop, backgroundHeight);
    }

    ctx.textBaseline = 'alphabetic';
    let y = top;
    for (const item of laidOut) {
      y += item.gapPx;
      this.drawBlock(ctx, item, padPx, innerPx, y);
      y += item.lines.length * item.linePx;
    }

    this.texture.needsUpdate = true;

    this.heightMeters = heightPx / ppm;
    this.mesh.scale.set(width, this.heightMeters, 1);
    this.mesh.position.y =
      this.options.anchor === 'top'
        ? -this.heightMeters / 2
        : this.options.anchor === 'bottom'
          ? this.heightMeters / 2
          : 0;
  }

  dispose(): void {
    this.object.removeFromParent();
    this.texture.dispose();
    this.material.dispose();
  }

  private layOut(block: TextBlock, innerPx: number, first: boolean): LaidOutBlock {
    const ppm = this.pixelsPerMeter;
    const sizePx = block.size * ppm;
    const linePx = sizePx * (block.lineHeight ?? 1.32);
    const gapPx = first ? 0 : (block.gapBefore ?? block.size * 0.45) * ppm;
    const indentPx = block.bullet ? sizePx * 0.95 : 0;

    const ctx = this.context;
    setTracking(ctx, (block.tracking ?? 0) * sizePx);

    const runs: TextRun[] = typeof block.text === 'string' ? [{ text: block.text }] : block.text;
    const words: Word[] = [];
    for (const run of runs) {
      const font = `${run.weight ?? block.weight ?? 400} ${sizePx}px ${FONT_STACK}`;
      const color = run.color ?? block.color ?? this.options.defaultColor;
      ctx.font = font;
      const space = ctx.measureText(' ').width;
      const parts = run.text.split(' ').filter((part) => part.length > 0);
      parts.forEach((part, index) => {
        const glued = keepsWithNext(part, parts[index + 1]);
        words.push({ text: part, font, color, width: ctx.measureText(part).width, space, glued });
      });
    }

    // Łamanie zachłanne; sklejone słowa przechodzą do nowej linii razem.
    const maxWidth = innerPx - indentPx;
    const lines: Line[] = [];
    let current: Line = { words: [], width: 0 };
    let index = 0;
    while (index < words.length) {
      const group: Word[] = [words[index]];
      while (group[group.length - 1].glued && index + group.length < words.length) {
        group.push(words[index + group.length]);
      }
      const groupWidth = group.reduce(
        (sum, word, i) => sum + word.width + (i < group.length - 1 ? word.space : 0),
        0,
      );
      const lead = current.words.length > 0 ? current.words[current.words.length - 1].space : 0;
      if (current.words.length > 0 && current.width + lead + groupWidth > maxWidth) {
        lines.push(current);
        current = { words: [], width: 0 };
      }
      const gap = current.words.length > 0 ? current.words[current.words.length - 1].space : 0;
      current.words.push(...group);
      current.width += gap + groupWidth;
      index += group.length;
    }
    if (current.words.length > 0) {
      lines.push(current);
    }

    return { block, lines, sizePx, linePx, gapPx, indentPx };
  }

  private drawBlock(
    ctx: CanvasRenderingContext2D,
    item: LaidOutBlock,
    padPx: number,
    innerPx: number,
    top: number,
  ): void {
    const { block, lines, sizePx, linePx, indentPx } = item;
    setTracking(ctx, (block.tracking ?? 0) * sizePx);
    // Linia bazowa: wyśrodkowanie pisma w wysokości linii.
    const baselineOffset = (linePx - sizePx) / 2 + sizePx * 0.8;

    lines.forEach((line, lineIndex) => {
      const baseline = top + lineIndex * linePx + baselineOffset;
      let x = padPx + indentPx;
      if (block.align === 'center') {
        x = padPx + (innerPx - line.width) / 2;
      }
      if (block.bullet && lineIndex === 0) {
        ctx.fillStyle = block.color ?? this.options.defaultColor;
        ctx.beginPath();
        ctx.arc(padPx + sizePx * 0.3, baseline - sizePx * 0.3, sizePx * 0.13, 0, Math.PI * 2);
        ctx.fill();
      }
      for (const word of line.words) {
        ctx.font = word.font;
        ctx.fillStyle = word.color;
        ctx.fillText(word.text, x, baseline);
        x += word.width + word.space;
      }
    });
  }

  private drawBackground(
    ctx: CanvasRenderingContext2D,
    widthPx: number,
    top: number,
    heightPx: number,
  ): void {
    const ppm = this.pixelsPerMeter;
    const radius = Math.min(this.options.radius * ppm, widthPx / 2, heightPx / 2);
    const border = this.options.borderColor ? this.options.borderWidth * ppm : 0;

    ctx.fillStyle = this.options.background;
    ctx.beginPath();
    ctx.roundRect(0, top, widthPx, heightPx, radius);
    ctx.fill();

    if (border > 0) {
      ctx.strokeStyle = this.options.borderColor;
      ctx.lineWidth = border;
      ctx.beginPath();
      ctx.roundRect(
        border / 2,
        top + border / 2,
        widthPx - border,
        heightPx - border,
        Math.max(0, radius - border / 2),
      );
      ctx.stroke();
    }
  }
}

/** Odstęp między literami; właściwość płótna dostępna w przeglądarkach opartych na Chromium. */
function setTracking(ctx: CanvasRenderingContext2D, pixels: number): void {
  if ('letterSpacing' in ctx) {
    ctx.letterSpacing = `${pixels}px`;
  }
}
