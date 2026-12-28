/**
 * Scena 2: pod bramą nr 2 o zmierzchu.
 *
 * To wydanie pokazuje podgląd sceny: przestrzeń z brył, światło zmierzchu i tłum rysowany
 * instancjami (docs/PLAN.md, zadania T28–T30). Przebieg z lektorem, rozmowami i paczką
 * dojdzie w następnych zadaniach; jego dane są już w content/scena2.json.
 *
 * Gracz stoi ok. 5 m przed bramą i się nie przemieszcza. Przed nim, poniżej linii wzroku,
 * stoi pulpit z pomiarem płynności i przyciskiem powrotu do ekranu startowego.
 */
import {
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  type BufferGeometry,
  type Entity,
  type Object3D,
  type Scene,
} from '@iwsdk/core';
import ui from '../../../content/interfejs.json';
import { formatFps } from '../../debug/frame-stats';
import { findBackdrop } from '../../engine/backdrop';
import { UI_COLORS } from '../../engine/palette';
import { RayButton } from '../../engine/ray-button';
import { readableSize } from '../../engine/readability';
import { fill } from '../../engine/template';
import { TextPanel, type TextBlock } from '../../engine/text-panel';
import type { GameScene, Placement, SceneContext } from '../scene';
import { GateCrowd } from './crowd';
import { DuskSky } from './dusk-sky';
import { buildHaloMesh } from './halo';
import { LAYOUT } from './layout';
import { buildPlaceGeometry } from './place';

const texts = ui.scena2;

/**
 * Pulpit podglądu stoi w przejściu do bramy, na wprost gracza i poniżej linii wzroku na bramę.
 * `ahead`: odległość od gracza; `belowEyes`: o ile środek leży poniżej oczu; `tilt`: odchylenie
 * do tyłu (rad); `reading`: odległość, dla której dobrana jest wielkość pisma (m).
 */
const DESK = { ahead: 1.15, belowEyes: 0.74, tilt: 0.78, width: 0.9, reading: 1.5 } as const;
/** Pomiar pokazuje liczby po tylu sekundach sceny i odświeża je co sekundę. */
const MEASURE_AFTER_SECONDS = 10;

/**
 * Światło postaci. Barwę i ilość światła postać dostaje z miejsca, w którym stoi (light.ts);
 * te dwa białe światła dodają tylko kształt: bryły zwrócone w stronę bramy, gdzie są latarnie
 * i żarówki, są jaśniejsze niż te zwrócone od niej.
 */
const FIGURE_LIGHT = {
  around: 1.15,
  ground: 0x8c8c8c,
  fromGate: 2.5,
  /** Skąd świeci światło od bramy i dokąd jest skierowane (układ sceny, m). */
  from: [0, 7, -14],
  to: [0, 1, 6],
} as const;

export class Scene2 implements GameScene {
  readonly id = 'scena2' as const;
  readonly stageName = texts.etap;
  readonly readyPrompt = texts.gotowosc;
  /** Panel diagnostyczny stoi z lewej strony, z dala od bramy i od pulpitu podglądu. */
  readonly debugPanelAngle = 75;

  private readonly group = new Group();
  private readonly root: Entity;
  private readonly surroundings: Mesh<BufferGeometry, MeshBasicMaterial>;
  private readonly sky = new DuskSky();
  private readonly halos = buildHaloMesh();
  private readonly crowd = new GateCrowd();
  private readonly desk = new Group();
  private readonly deskEntity: Entity;
  private readonly deskPanel: TextPanel;
  private readonly leave: RayButton;
  private readonly world: Scene;
  private readonly previousFog: Scene['fog'];
  private readonly backdrop: Object3D | null;

  private seconds = 0;
  private measureShownAt = -1;
  /** O tyle metrów ziemia sceny leży poniżej podłogi pokoju (gracz siedzi). */
  private lift = 0;

  constructor(private readonly context: SceneContext) {
    this.root = context.world.createTransformEntity(this.group);

    // Otoczenie: jedna siatka z gotowymi kolorami, bez liczenia światła na karcie graficznej.
    this.surroundings = new Mesh(
      buildPlaceGeometry(),
      new MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
    );
    this.surroundings.frustumCulled = false;

    const around = new HemisphereLight(0xffffff, FIGURE_LIGHT.ground, FIGURE_LIGHT.around);
    // Kierunek światła nieba wyznacza położenie w układzie świata: wysoko nad sceną.
    around.position.set(0, 1000, 0);
    const fromGate = new DirectionalLight(0xffffff, FIGURE_LIGHT.fromGate);
    fromGate.position.set(...FIGURE_LIGHT.from);
    fromGate.target.position.set(...FIGURE_LIGHT.to);
    this.group.add(
      this.surroundings,
      this.sky.object,
      this.halos,
      this.crowd.object,
      around,
      fromGate,
      fromGate.target,
    );

    // Pulpit podglądu: tytuł, wiersz pomiaru i przycisk powrotu.
    this.deskEntity = context.world.createTransformEntity(this.desk, { parent: this.root });
    this.desk.rotation.x = -DESK.tilt;
    this.deskPanel = new TextPanel({
      width: DESK.width,
      padding: 0.035,
      background: UI_COLORS.panel,
      borderColor: UI_COLORS.panelBorder,
      borderWidth: 0.005,
      radius: 0.02,
      anchor: 'bottom',
      pixelsPerMeter: 1400,
    });
    this.desk.add(this.deskPanel.object);
    this.leave = new RayButton(context.world, this.deskEntity, {
      label: texts.podglad.przycisk_wyjscia,
      width: 0.62,
      fontSize: readableSize(DESK.reading),
      onPress: () => {
        this.context.confirm();
        this.context.exit();
      },
    });
    this.leave.object.position.set(0, -0.07 - this.leave.height / 2, 0);
    this.showMeasure();

    // Mgła i tło należą do całej sceny 3D: po zakończeniu sceny wracają do stanu sprzed niej.
    this.world = context.world.scene;
    this.previousFog = this.world.fog;
    this.world.fog = this.sky.fog;
    this.backdrop = findBackdrop(this.world);
    if (this.backdrop) {
      this.backdrop.visible = false;
    }
  }

  load(): Promise<void> {
    return Promise.resolve();
  }

  place(placement: Placement): void {
    // Brama staje ok. 5 m przed graczem, tam gdzie on patrzy. Gracz, który siedzi, ma oczy niżej
    // niż stojący wokół ludzie: ziemia sceny leży wtedy odpowiednio niżej niż podłoga pokoju
    // i gracz patrzy z wysokości stojącego człowieka.
    const { head } = placement;
    this.lift = Math.max(0, LAYOUT.gracz.oczy_min - head.position.y);
    this.group.position.set(head.position.x, -this.lift, head.position.z);
    this.group.rotation.y = head.yaw;
    this.desk.position.set(0, head.position.y + this.lift - DESK.belowEyes, -DESK.ahead);
  }

  begin(): void {
    // Podgląd nie ma przebiegu: gracz się rozgląda i wraca przyciskiem.
  }

  update(deltaSeconds: number): void {
    this.seconds += deltaSeconds;
    this.crowd.update(deltaSeconds);
    this.showMeasure();
  }

  describe(): string {
    const eyes = this.context.head().position.y + this.lift;
    return (
      `scena 2, podgląd: przed bramą ${this.crowd.before} postaci, za bramą ${this.crowd.behind}, ` +
      `najbliższa ${decimal(this.crowd.nearest)} m od gracza · ` +
      `oczy ${decimal(eyes)} m nad ziemią sceny` +
      (this.lift > 0 ? ` (ziemia ${decimal(this.lift)} m poniżej podłogi)` : '')
    );
  }

  dispose(): void {
    this.world.fog = this.previousFog;
    if (this.backdrop) {
      this.backdrop.visible = true;
    }
    this.leave.dispose();
    this.deskPanel.dispose();
    this.deskEntity.destroy();
    this.crowd.dispose();
    this.sky.dispose();
    this.root.destroy();
    this.group.removeFromParent();
    this.surroundings.geometry.dispose();
    this.surroundings.material.dispose();
    this.halos.geometry.dispose();
    this.halos.material.dispose();
  }

  /** Raz na sekundę przepisuje liczby pomiaru na pulpit. */
  private showMeasure(): void {
    const second = Math.floor(this.seconds);
    if (second === this.measureShownAt) {
      return;
    }
    this.measureShownAt = second;
    const size = readableSize(DESK.reading);
    const blocks: TextBlock[] = [
      { text: texts.podglad.tytul, size: size * 1.15, weight: 900, color: UI_COLORS.accent },
      { text: texts.podglad.opis, size, color: UI_COLORS.textMuted, gapBefore: size * 0.35 },
    ];
    if (this.context.showMeasure) {
      let numbers: string;
      if (second < MEASURE_AFTER_SECONDS) {
        numbers = fill(texts.podglad.pomiar_czekaj, { s: MEASURE_AFTER_SECONDS - second });
      } else {
        const measure = this.context.measure();
        numbers = fill(texts.podglad.pomiar, {
          srednio: formatFps(measure.averageFps),
          najgorsze: formatFps(measure.onePercentLowFps),
          hz:
            measure.refreshRate > 0
              ? fill(texts.podglad.hz, { hz: measure.refreshRate })
              : texts.podglad.bez_gogli,
        });
      }
      // Tytuł i liczby w osobnych wierszach: liczby stoją razem i łatwo je przepisać.
      blocks.push(
        {
          text: texts.podglad.pomiar_tytul,
          size,
          weight: 900,
          color: UI_COLORS.accent,
          gapBefore: size * 0.6,
        },
        { text: numbers, size, weight: 700, gapBefore: size * 0.15 },
      );
    }
    this.deskPanel.setBlocks(blocks);
  }
}

/** Liczba z jednym miejscem po przecinku, w polskim zapisie. */
function decimal(value: number): string {
  return value.toFixed(1).replace('.', ',');
}
