/**
 * Scena testowa (punkt kontrolny K0): podłoga ze skalą, tablica z próbkami pisma,
 * dwa przyciski wybierane promieniem i dźwignia próbna. Służy do sprawdzenia gogli,
 * kontrolerów, napisów, dźwięku i płynności. Nie zawiera treści historycznych
 * poza próbną kwestią lektora odtwarzaną z napisami.
 */
import {
  BoxGeometry,
  CanvasTexture,
  CircleGeometry,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  RepeatWrapping,
  RingGeometry,
  SRGBColorSpace,
  type Entity,
  type Vector3,
} from '@iwsdk/core';
import ui from '../../content/interfejs.json';
import scene1 from '../../content/scena1.json';
import { formatFps } from '../debug/frame-stats';
import { disposeObject } from '../engine/dispose';
import { Lever } from '../engine/lever';
import { UI_COLORS } from '../engine/palette';
import { RayButton } from '../engine/ray-button';
import { readableSize } from '../engine/readability';
import { Subtitles } from '../engine/subtitles';
import { fill } from '../engine/template';
import { TextPanel, type TextBlock } from '../engine/text-panel';
import type { SceneData } from '../types/content';
import type { GameScene, Placement, SceneContext } from './scene';

const texts = ui.test;
const speechSource: SceneData = scene1;

/** Promień podestu w metrach. */
const FLOOR_RADIUS = 6;
/** Odległość tablicy od gracza: środek zakresu czytania napisów (1,5–2 m) z zapasem. */
const BOARD_DISTANCE = 2.2;
/** Wysokości pisma próbek A, B i C w metrach. */
const SAMPLE_SIZES = [0.04, 0.055, 0.07] as const;
const SAMPLE_LABELS = ['A', 'B', 'C'] as const;

/** Wysokość korpusu stojaka dźwigni od jego podstawy do podstawy dźwigni (m). */
const STAND_HEIGHT = 0.56;
/** Długość ramienia dźwigni próbnej (m). */
const LEVER_LENGTH = 0.22;
/**
 * Gałka dźwigni staje tam, gdzie gracz trzymał prawy kontroler, gdy potwierdzał gotowość.
 * Bez tego staje w położeniu domyślnym: tyle metrów w prawo od głowy, przed nią i poniżej oczu.
 * W dwóch testach w goglach dźwignia stojąca dalej była za daleko.
 */
const DEFAULT_KNOB = { right: 0.3, ahead: 0.27, belowEyes: 0.45 } as const;
/** Granice położenia gałki w układzie sceny (m): w prawo, w przód i nad podłogą. */
const KNOB_RANGE = {
  right: [0.12, 0.55],
  ahead: [0.15, 0.55],
  height: [0.6, 1.3],
} as const;
/** Zakres ruchu wskaźnika wychylenia dźwigni w metrach. */
const GAUGE_TRAVEL = 0.08;

/** Tablica z pomiarem płynności (tylko tryb diagnostyczny): po prawej stronie tablicy głównej. */
const MEASURE_PANEL = { x: 1.5, y: 1.3, z: -1.75, width: 0.95 } as const;
/** Pomiar pokazuje liczby po tylu sekundach sceny i odświeża je co sekundę. */
const MEASURE_AFTER_SECONDS = 10;

export class TestScene implements GameScene {
  readonly id = 'test' as const;
  readonly stageName = texts.etap;
  readonly readyPrompt = texts.gotowosc;

  private readonly group = new Group();
  private readonly root: Entity;
  private readonly subtitles: Subtitles;
  private readonly lever = new Lever({ axis: 'z', length: LEVER_LENGTH });
  private readonly stand = new Group();
  private readonly gaugeMarker: Mesh<BoxGeometry, MeshLambertMaterial>;
  private readonly buttons: RayButton[] = [];
  private readonly panels: TextPanel[] = [];
  private readonly measurePanel: TextPanel | null;
  /** Położenie gałki w układzie sceny: w prawo od głowy, przed nią i nad podłogą (m). */
  private readonly knob = { right: 0, ahead: 0, height: 0 };
  private knobFitted = false;
  private knobByHand = false;
  private seconds = 0;
  private measureShownAt = -1;

  constructor(private readonly context: SceneContext) {
    this.root = context.world.createTransformEntity(this.group);
    this.subtitles = new Subtitles(context.audio, { distance: BOARD_DISTANCE });

    this.buildLights();
    this.buildFloor();
    this.buildBoard();
    this.buildButtons();
    this.gaugeMarker = this.buildLeverStand();
    this.measurePanel = context.params.debug ? this.buildMeasurePanel() : null;

    this.subtitles.object.position.set(0, 0.74, -BOARD_DISTANCE + 0.05);
    this.group.add(this.subtitles.object);
  }

  load(): Promise<void> {
    return this.context.audio.preloadSpeech([texts.kwestia_probna]);
  }

  place(placement: Placement): void {
    // Podest, tablica i stojak stają wokół miejsca, w którym gracz naprawdę jest.
    const { head, hands } = placement;
    this.group.position.set(head.position.x, 0, head.position.z);
    this.group.rotation.y = head.yaw;
    if (hands || !this.knobFitted) {
      this.fitKnob(head.position.y, hands?.right ?? null);
    }
  }

  begin(): void {
    // Scena testowa nie ma przebiegu: czeka na działania gracza.
  }

  describe(): string {
    const { right, ahead, height } = this.knob;
    const where = this.knobByHand ? 'pokazane dłonią' : 'domyślne';
    return (
      `dźwignia próbna: ${decimal(right)} m w prawo, ${decimal(ahead)} m przed głową, ` +
      `${decimal(height)} m nad podłogą · miejsce ${where}`
    );
  }

  update(deltaSeconds: number): void {
    this.seconds += deltaSeconds;
    this.subtitles.update(deltaSeconds);
    this.lever.update(deltaSeconds, this.context.hands);
    const value = this.lever.value;
    this.gaugeMarker.position.y = value * GAUGE_TRAVEL;
    // Zielony przy pełnym wychyleniu, bursztynowy w pozostałych położeniach.
    this.gaugeMarker.material.color.set(Math.abs(value) > 0.95 ? 0x6fd08c : 0xf2b872);
    this.updateMeasure();
  }

  dispose(): void {
    this.subtitles.dispose();
    for (const button of this.buttons) {
      button.dispose();
    }
    for (const panel of this.panels) {
      panel.dispose();
    }
    this.lever.dispose();
    this.root.destroy();
    disposeObject(this.group);
  }

  private buildLights(): void {
    const sky = new HemisphereLight(0xe4ecff, 0x4b4756, 3);
    // Kierunek światła nieba wyznacza jego położenie w świecie: wysoko nad sceną zostaje pionowy.
    sky.position.set(0, 1000, 0);
    const sun = new DirectionalLight(0xfff0dc, 1.8);
    sun.position.set(3, 6, 2);
    this.group.add(sky, sun, sun.target);
  }

  private buildFloor(): void {
    const floor = new Mesh(
      new CircleGeometry(FLOOR_RADIUS, 64),
      new MeshBasicMaterial({ map: createGridTexture(FLOOR_RADIUS * 2) }),
    );
    floor.rotation.x = -Math.PI / 2;
    this.group.add(floor);

    // Obrzeże podestu i okręgi w odległości 1 m i 2 m od gracza.
    const accent = new MeshBasicMaterial({ color: UI_COLORS.accent });
    const rings: [number, number][] = [
      [FLOOR_RADIUS, FLOOR_RADIUS + 0.12],
      [0.99, 1.01],
      [1.99, 2.01],
    ];
    for (const [inner, outer] of rings) {
      const ring = new Mesh(new RingGeometry(inner, outer, 96), accent);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.003;
      this.group.add(ring);
    }

    // Podpisy okręgów leżą na podłodze, na prawo od kierunku patrzenia.
    texts.odleglosci.forEach((label, index) => {
      const radius = index + 1;
      const angle = Math.PI / 9;
      const panel = this.addPanel(
        { width: 0.26, padding: 0.02, background: UI_COLORS.panel, radius: 0.02 },
        [{ text: label, size: 0.06, weight: 700, align: 'center', color: UI_COLORS.accent }],
      );
      panel.object.position.set(Math.sin(angle) * radius, 0.006, -Math.cos(angle) * radius - 0.12);
      panel.object.rotation.set(-Math.PI / 2, 0, -angle);
    });
  }

  private buildBoard(): void {
    const samples: TextBlock[] = SAMPLE_SIZES.map((size, index) => ({
      text: [
        { text: SAMPLE_LABELS[index], weight: 900, color: UI_COLORS.accent },
        { text: texts.probka },
      ],
      size,
      gapBefore: index === 0 ? 0.05 : 0.02,
    }));
    const board = this.addPanel(
      {
        width: 1.8,
        padding: 0.06,
        background: UI_COLORS.panel,
        borderColor: UI_COLORS.panelBorder,
        borderWidth: 0.006,
        radius: 0.03,
        anchor: 'bottom',
      },
      [
        { text: texts.tytul, size: 0.075, weight: 900 },
        { text: texts.wstep, size: 0.042, color: UI_COLORS.textMuted, gapBefore: 0.015 },
        ...samples,
        { text: texts.pytanie_o_probki, size: 0.042, color: UI_COLORS.textMuted, gapBefore: 0.03 },
        ...texts.instrukcje.map(
          (line, index): TextBlock => ({
            text: line,
            size: 0.042,
            gapBefore: index === 0 ? 0.05 : 0.018,
          }),
        ),
      ],
    );
    board.object.position.set(0, 1.22, -BOARD_DISTANCE);
  }

  private buildButtons(): void {
    const { world, audio } = this.context;
    const line = speechSource.teksty[texts.kwestia_probna];

    const sound = new RayButton(world, this.root, {
      label: texts.przycisk_dzwieku,
      width: 0.86,
      onPress: () => {
        this.context.confirm();
        audio.unlock();
        void this.subtitles.say(texts.kwestia_probna, line);
      },
    });
    const leave = new RayButton(world, this.root, {
      label: texts.przycisk_wyjscia,
      width: 0.86,
      onPress: () => {
        this.context.confirm();
        this.context.exit();
      },
    });

    [sound, leave].forEach((button, index) => {
      button.object.position.set(index === 0 ? -0.46 : 0.46, 0.6, -BOARD_DISTANCE + 0.1);
      // Lekkie odchylenie do góry: przyciski są poniżej linii wzroku.
      button.object.rotation.x = -0.2;
      this.buttons.push(button);
    });
  }

  /**
   * Stawia stojak tak, żeby gałka dźwigni była przy prawej dłoni gracza. `hand`: punkt chwytu
   * dłoni w układzie sceny z chwili, w której gracz potwierdził gotowość, albo `null`.
   */
  private fitKnob(eyeHeight: number, hand: Vector3 | null): void {
    // Dłoń trzymana przed tułowiem i poniżej oczu; dłoń opuszczona albo za plecami się nie liczy.
    const shown = hand !== null && hand.z < -0.08 && hand.y > 0.4 && hand.y < eyeHeight - 0.1;
    const wanted = shown
      ? { right: hand.x, ahead: -hand.z, height: hand.y }
      : {
          right: DEFAULT_KNOB.right,
          ahead: DEFAULT_KNOB.ahead,
          height: eyeHeight - DEFAULT_KNOB.belowEyes,
        };
    this.knob.right = clamp(wanted.right, ...KNOB_RANGE.right);
    this.knob.ahead = clamp(wanted.ahead, ...KNOB_RANGE.ahead);
    this.knob.height = clamp(wanted.height, ...KNOB_RANGE.height);
    this.knobFitted = true;
    this.knobByHand = shown;
    this.stand.position.set(
      this.knob.right,
      this.knob.height - (STAND_HEIGHT + 0.03 + LEVER_LENGTH),
      -this.knob.ahead,
    );
  }

  /** Tablica z pomiarem płynności, zwrócona do gracza. */
  private buildMeasurePanel(): TextPanel {
    const panel = this.addPanel(
      {
        width: MEASURE_PANEL.width,
        padding: 0.05,
        background: UI_COLORS.panel,
        borderColor: UI_COLORS.panelBorder,
        borderWidth: 0.006,
        radius: 0.03,
      },
      [],
    );
    panel.object.position.set(MEASURE_PANEL.x, MEASURE_PANEL.y, MEASURE_PANEL.z);
    panel.object.rotation.y = Math.atan2(-MEASURE_PANEL.x, -MEASURE_PANEL.z);
    return panel;
  }

  /** Raz na sekundę przepisuje liczby pomiaru na tablicę. */
  private updateMeasure(): void {
    const panel = this.measurePanel;
    const second = Math.floor(this.seconds);
    if (!panel || second === this.measureShownAt) {
      return;
    }
    this.measureShownAt = second;
    const size = readableSize(Math.hypot(MEASURE_PANEL.x, MEASURE_PANEL.z));
    const title: TextBlock = {
      text: texts.pomiar.tytul,
      size: size * 0.9,
      weight: 900,
      color: UI_COLORS.accent,
    };
    if (second < MEASURE_AFTER_SECONDS) {
      panel.setBlocks([
        title,
        {
          text: fill(texts.pomiar.czekaj, { s: MEASURE_AFTER_SECONDS }),
          size: size * 0.9,
          color: UI_COLORS.textMuted,
          gapBefore: size * 0.5,
        },
      ]);
      return;
    }
    const measure = this.context.measure();
    const values = {
      srednio: formatFps(measure.averageFps),
      najgorsze: formatFps(measure.onePercentLowFps),
      hz:
        measure.refreshRate > 0
          ? fill(texts.pomiar.hz, { hz: measure.refreshRate })
          : texts.pomiar.bez_gogli,
      rysowanie: measure.maxDrawCalls,
    };
    panel.setBlocks([
      title,
      ...texts.pomiar.wiersze.map(
        (line, index): TextBlock => ({
          text: fill(line, values),
          size,
          weight: 700,
          gapBefore: index === 0 ? size * 0.5 : size * 0.25,
        }),
      ),
    ]);
  }

  /** Buduje stojak z dźwignią i wskaźnikiem wychylenia. Zwraca ruchomy znacznik wskaźnika. */
  private buildLeverStand(): Mesh<BoxGeometry, MeshLambertMaterial> {
    const height = STAND_HEIGHT;
    const stand = this.stand;

    // Korpus sięga pod podłogę, żeby po podniesieniu stojaka nie wisiał w powietrzu.
    const below = 0.7;
    const body = new Mesh(
      new BoxGeometry(0.18, height + below, 0.18),
      new MeshLambertMaterial({ color: 0x33475c }),
    );
    body.position.y = (height - below) / 2;
    stand.add(body);

    this.lever.object.position.y = height + 0.03;
    stand.add(this.lever.object);

    // Wskaźnik: listwa za dźwignią i znacznik, który przesuwa się razem z wychyleniem.
    const gauge = new Group();
    gauge.position.set(0, height + 0.2, -0.16);
    const rail = new Mesh(
      new BoxGeometry(0.05, GAUGE_TRAVEL * 2 + 0.06, 0.012),
      new MeshLambertMaterial({ color: 0x1b2533 }),
    );
    const marker = new Mesh(
      new BoxGeometry(0.07, 0.022, 0.02),
      new MeshLambertMaterial({ color: 0xf2b872 }),
    );
    marker.position.z = 0.012;
    gauge.add(rail, marker);
    stand.add(gauge);

    const label = this.addPanel(
      { width: 0.3, padding: 0.015, background: UI_COLORS.panel, radius: 0.012 },
      [{ text: texts.dzwignia, size: 0.026, weight: 700, align: 'center' }],
      stand,
    );
    // Podpis na ściance stojaka zwróconej do gracza.
    label.object.position.set(0, height - 0.07, 0.092);

    this.group.add(stand);
    return marker;
  }

  private addPanel(
    options: ConstructorParameters<typeof TextPanel>[0],
    blocks: TextBlock[],
    parent: Group = this.group,
  ): TextPanel {
    const panel = new TextPanel(options);
    panel.setBlocks(blocks);
    parent.add(panel.object);
    this.panels.push(panel);
    return panel;
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Liczba z dwoma miejscami po przecinku, w polskim zapisie. */
function decimal(value: number): string {
  return value.toFixed(2).replace('.', ',');
}

/** Tekstura podłogi: kratka o oczku 1 m, powtarzana na całym podeście. */
function createGridTexture(sizeMeters: number): CanvasTexture {
  const cell = 128;
  const canvas = document.createElement('canvas');
  canvas.width = cell;
  canvas.height = cell;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#39465a';
    ctx.fillRect(0, 0, cell, cell);
    ctx.strokeStyle = '#5b6b84';
    ctx.lineWidth = 3;
    ctx.strokeRect(0, 0, cell, cell);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(sizeMeters, sizeMeters);
  texture.anisotropy = 8;
  return texture;
}
