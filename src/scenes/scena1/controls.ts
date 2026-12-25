/**
 * Sterowanie żurawiem: trzy dźwignie na pulpitach i ich opisy.
 *
 * Każda dźwignia ma jedną funkcję, a kierunek jej ruchu jest kierunkiem ruchu haka
 * widzianego z kabiny: obrót w lewo i w prawo, wysięg od siebie i do siebie, hak w górę
 * i w dół (03_SCENY.md: najwyżej trzy funkcje).
 */
import { Group, Mesh, type Material, type Vector3 } from '@iwsdk/core';
import ui from '../../../content/interfejs.json';
import type { Hands } from '../../engine/hands';
import { Lever, updateLevers } from '../../engine/lever';
import { UI_COLORS } from '../../engine/palette';
import { readableSize } from '../../engine/readability';
import { TextPanel } from '../../engine/text-panel';
import type { Placement } from '../scene';
import { CONTROLS, LABEL_PLATES, buildConsoleGeometry } from './cabin';

const texts = ui.scena1.dzwignie;

const FUNCTIONS = ['slew', 'reach', 'hook'] as const;

export type CraneFunction = (typeof FUNCTIONS)[number];

/** Wychylenia dźwigni od −1 do 1: obrót w prawo, wysięg od siebie, hak w górę są dodatnie. */
export interface ControlInput {
  slew: number;
  reach: number;
  hook: number;
}

/** Odległość oczu od tabliczek z opisami (m); od niej zależy wielkość pisma. */
const LABEL_DISTANCE = 0.8;
/** Wychylenie, od którego dźwignia liczy się jako użyta. */
const USED_THRESHOLD = 0.5;
/**
 * Położenie gałek dźwigni stojących względem głowy gracza, gdy gracz nie pokazał dłońmi,
 * gdzie chce je mieć: tyle metrów przed oczami i tyle poniżej oczu. W dwóch testach
 * w goglach dźwignie stojące dalej były za daleko.
 */
const DEFAULT_KNOB = { ahead: 0.26, belowEyes: 0.45 } as const;
/** Zakres przesunięcia pulpitów względem położenia wzorcowego: w przód i w tył, w dół i w górę (m). */
const SHIFT_RANGE = { forward: 0.06, back: 0.16, down: 0.2, up: 0.16 } as const;

export class CraneControls {
  /** Pulpity z dźwigniami i opisami. Wysokość grupy dopasowuje się do gracza. */
  readonly object = new Group();
  /** Dźwignie, których gracz już użył. */
  readonly used = new Set<CraneFunction>();
  readonly input: ControlInput = { slew: 0, reach: 0, hook: 0 };

  private readonly levers: Record<CraneFunction, Lever>;
  private readonly all: readonly Lever[];
  private readonly labels: TextPanel[] = [];
  private fitted = false;
  private fittedToHands = false;

  constructor(material: Material) {
    this.object.add(new Mesh(buildConsoleGeometry(), material));

    const slew = new Lever({ axis: 'x', length: CONTROLS.uprightLeverLength, base: false });
    slew.object.position.set(...CONTROLS.slewLever);

    const reach = new Lever({ axis: 'z', length: CONTROLS.uprightLeverLength, base: false });
    reach.object.position.set(...CONTROLS.reachLever);

    // Dźwignia haka leży poziomo: ramię wskazuje gracza, a gałka chodzi w górę i w dół.
    const hook = new Lever({ axis: 'z', length: CONTROLS.hookLeverLength, base: false });
    hook.object.position.set(...CONTROLS.hookLever);
    hook.object.rotation.x = Math.PI / 2;

    this.levers = { slew, reach, hook };
    this.all = [slew, reach, hook];
    this.object.add(slew.object, reach.object, hook.object);

    this.addLabel(LABEL_PLATES.slew, texts.obrot);
    this.addLabel(LABEL_PLATES.reach, texts.wysieg);
    this.addLabel(LABEL_PLATES.hook, texts.hak);
  }

  /** Czy gracz trzyma teraz którąkolwiek dźwignię. */
  get anyHeld(): boolean {
    return this.levers.slew.held || this.levers.reach.held || this.levers.hook.held;
  }

  /** Dopasowanie pulpitów do gracza, do trybu diagnostycznego. */
  get fitNote(): string {
    const { y, z } = this.object.position;
    const source = this.fittedToHands ? 'przy dłoniach' : 'domyślnie';
    return `pulpity ${source}: ${centimetres(y)} cm w górę, ${centimetres(z)} cm do gracza`;
  }

  /**
   * Stawia pulpity tak, żeby gałki dźwigni były przy dłoniach gracza. `hands`: punkty chwytu
   * dłoni w układzie kabiny z chwili, w której gracz potwierdził gotowość. Bez nich pulpity
   * zostają tam, gdzie były, a przy pierwszym ustawieniu stają według wysokości oczu.
   */
  fit(eyeHeight: number, hands: Placement['hands']): void {
    if (!hands && this.fitted) {
      return;
    }
    this.fitted = true;
    const rest = CONTROLS.slewLever;
    const restKnob = { y: rest[1] + CONTROLS.uprightLeverLength, z: rest[2] };

    // Wysokość oczu spoza zakresu siedzenia (gracz stoi albo kuca) zostawia wysokość wzorcową.
    const seated = eyeHeight > 0.95 && eyeHeight < 1.45;
    let knobY = seated ? eyeHeight - DEFAULT_KNOB.belowEyes : restKnob.y;
    let knobZ = -DEFAULT_KNOB.ahead;

    const shown = [hands?.left, hands?.right].filter(
      (point): point is Vector3 => point != null && isHandInFront(point, eyeHeight),
    );
    this.fittedToHands = shown.length > 0;
    if (this.fittedToHands) {
      knobY = shown.reduce((sum, point) => sum + point.y, 0) / shown.length;
      knobZ = shown.reduce((sum, point) => sum + point.z, 0) / shown.length;
    }
    this.object.position.set(
      0,
      clamp(knobY - restKnob.y, -SHIFT_RANGE.down, SHIFT_RANGE.up),
      clamp(knobZ - restKnob.z, -SHIFT_RANGE.forward, SHIFT_RANGE.back),
    );
  }

  /** Podpowiedź sceny: wskazane dźwignie pulsują światłem. */
  setAttention(names: readonly CraneFunction[]): void {
    for (const name of FUNCTIONS) {
      this.levers[name].attention = names.includes(name);
    }
  }

  update(deltaSeconds: number, hands: Hands): void {
    updateLevers(this.all, deltaSeconds, hands);
    for (const name of FUNCTIONS) {
      const value = this.levers[name].value;
      this.input[name] = value;
      if (Math.abs(value) >= USED_THRESHOLD) {
        this.used.add(name);
      }
    }
  }

  /**
   * Lekka wibracja w dłoniach trzymających dźwignie, gdy żuraw się rusza.
   * `strength` to prędkość każdej funkcji od 0 do 1, `milliseconds` to długość wibracji.
   */
  pulse(strength: Record<CraneFunction, number>, milliseconds: number): void {
    for (const name of FUNCTIONS) {
      if (strength[name] > 0.05) {
        this.levers[name].holdingHand?.pulse(Math.min(0.22, strength[name] * 0.22), milliseconds);
      }
    }
  }

  dispose(): void {
    for (const lever of Object.values(this.levers)) {
      lever.dispose();
    }
    for (const label of this.labels) {
      label.dispose();
    }
  }

  private addLabel(
    plate: (typeof LABEL_PLATES)[keyof typeof LABEL_PLATES],
    text: { nazwa: string; opis: string[] },
  ): void {
    const size = readableSize(LABEL_DISTANCE);
    const panel = new TextPanel({
      width: plate.width,
      padding: 0.012,
      background: UI_COLORS.panel,
      radius: 0.008,
      // Tabliczki czyta się z bliska: gęstsza tekstura niż na tablicach stojących dalej.
      pixelsPerMeter: 3200,
    });
    panel.setBlocks([
      { text: text.nazwa, size: size * 1.3, weight: 900, color: UI_COLORS.accent, align: 'center' },
      ...text.opis.map((line, index) => ({
        text: line,
        size,
        weight: 700 as const,
        align: 'center' as const,
        gapBefore: index === 0 ? size * 0.3 : size * 0.1,
      })),
    ]);
    panel.object.position.set(...plate.position);
    panel.object.rotation.set(-plate.tilt, plate.yaw, 0, 'YXZ');
    // Tabliczka leży tuż przed podkładką, żeby powierzchnie się nie pokrywały.
    panel.object.translateZ(0.013);
    this.object.add(panel.object);
    this.labels.push(panel);
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Metry jako całe centymetry ze znakiem. */
function centimetres(meters: number): string {
  const value = Math.round(meters * 100);
  return value > 0 ? `+${value}` : String(value);
}

/**
 * Czy dłoń jest tam, gdzie da się postawić dźwignię: przed tułowiem, poniżej oczu
 * i w zasięgu ręki. Dłoń leżąca na kolanach albo wyciągnięta w bok się nie liczy.
 */
function isHandInFront(point: Vector3, eyeHeight: number): boolean {
  return (
    point.z < -0.08 &&
    point.z > -0.65 &&
    Math.abs(point.x) < 0.7 &&
    point.y > 0.4 &&
    point.y < eyeHeight - 0.1
  );
}
