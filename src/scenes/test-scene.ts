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
} from '@iwsdk/core';
import ui from '../../content/interfejs.json';
import scene1 from '../../content/scena1.json';
import { disposeObject } from '../engine/dispose';
import type { HeadPose } from '../engine/head-pose';
import { Lever } from '../engine/lever';
import { UI_COLORS } from '../engine/palette';
import { RayButton } from '../engine/ray-button';
import { Subtitles } from '../engine/subtitles';
import { TextPanel, type TextBlock } from '../engine/text-panel';
import type { SceneData } from '../types/content';
import type { GameScene, SceneContext } from './scene';

const texts = ui.test;
const speechSource: SceneData = scene1;

/** Promień podestu w metrach. */
const FLOOR_RADIUS = 6;
/** Odległość tablicy od gracza: środek zakresu czytania napisów (1,5–2 m) z zapasem. */
const BOARD_DISTANCE = 2.2;
/** Wysokości pisma próbek A, B i C w metrach. */
const SAMPLE_SIZES = [0.04, 0.055, 0.07] as const;
const SAMPLE_LABELS = ['A', 'B', 'C'] as const;

/**
 * Stojak dźwigni: po prawej, w zasięgu dłoni bez wyciągania ręki (w teście K0 stał za daleko).
 * `height` to wysokość stojaka dla wzorcowej wysokości oczu; stojak dopasowuje się do gracza.
 */
const LEVER_STAND = { x: 0.32, z: -0.34, height: 0.56 } as const;
/** Długość ramienia dźwigni próbnej (m). */
const LEVER_LENGTH = 0.22;
/** Gałka dźwigni stoi tyle metrów poniżej oczu gracza, w podanych granicach wysokości. */
const KNOB_BELOW_EYES = 0.42;
const KNOB_HEIGHT_RANGE = [0.7, 1.2] as const;
/** Zakres ruchu wskaźnika wychylenia dźwigni w metrach. */
const GAUGE_TRAVEL = 0.08;

export class TestScene implements GameScene {
  readonly id = 'test' as const;
  readonly stageName = texts.etap;

  private readonly group = new Group();
  private readonly root: Entity;
  private readonly subtitles: Subtitles;
  private readonly lever = new Lever({ axis: 'z', length: LEVER_LENGTH });
  private readonly stand = new Group();
  private readonly gaugeMarker: Mesh<BoxGeometry, MeshLambertMaterial>;
  private readonly buttons: RayButton[] = [];
  private readonly panels: TextPanel[] = [];

  constructor(private readonly context: SceneContext) {
    this.root = context.world.createTransformEntity(this.group);
    this.subtitles = new Subtitles(context.audio, { distance: BOARD_DISTANCE });

    this.buildLights();
    this.buildFloor();
    this.buildBoard();
    this.buildButtons();
    this.gaugeMarker = this.buildLeverStand();

    this.subtitles.object.position.set(0, 0.74, -BOARD_DISTANCE + 0.05);
    this.group.add(this.subtitles.object);
  }

  load(): Promise<void> {
    return this.context.audio.preloadSpeech([texts.kwestia_probna]);
  }

  place(head: HeadPose): void {
    // Podest, tablica i stojak stają wokół miejsca, w którym gracz naprawdę jest.
    this.group.position.set(head.position.x, 0, head.position.z);
    this.group.rotation.y = head.yaw;
    const [lowest, highest] = KNOB_HEIGHT_RANGE;
    const knob = Math.min(highest, Math.max(lowest, head.position.y - KNOB_BELOW_EYES));
    this.stand.position.y = knob - (LEVER_STAND.height + 0.03 + LEVER_LENGTH);
  }

  begin(): void {
    // Scena testowa nie ma przebiegu: czeka na działania gracza.
  }

  describe(): string {
    return '';
  }

  update(deltaSeconds: number): void {
    this.subtitles.update(deltaSeconds);
    this.lever.update(deltaSeconds, this.context.hands);
    const value = this.lever.value;
    this.gaugeMarker.position.y = value * GAUGE_TRAVEL;
    // Zielony przy pełnym wychyleniu, bursztynowy w pozostałych położeniach.
    this.gaugeMarker.material.color.set(Math.abs(value) > 0.95 ? 0x6fd08c : 0xf2b872);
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

  /** Buduje stojak z dźwignią i wskaźnikiem wychylenia. Zwraca ruchomy znacznik wskaźnika. */
  private buildLeverStand(): Mesh<BoxGeometry, MeshLambertMaterial> {
    const { x, z, height } = LEVER_STAND;
    const stand = this.stand;
    stand.position.set(x, 0, z);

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
