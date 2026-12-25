/**
 * Sterowanie żurawiem: trzy dźwignie na pulpitach i ich opisy.
 *
 * Każda dźwignia ma jedną funkcję, a kierunek jej ruchu jest kierunkiem ruchu haka
 * widzianego z kabiny: obrót w lewo i w prawo, wysięg od siebie i do siebie, hak w górę
 * i w dół (03_SCENY.md: najwyżej trzy funkcje).
 */
import { Group, Mesh, type Material } from '@iwsdk/core';
import ui from '../../../content/interfejs.json';
import type { Hands } from '../../engine/hands';
import { Lever } from '../../engine/lever';
import { UI_COLORS } from '../../engine/palette';
import { readableSize } from '../../engine/readability';
import { TextPanel } from '../../engine/text-panel';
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
/** Największa poprawka wysokości pulpitów względem wzorcowej (m). */
const MAX_LIFT = 0.12;

export class CraneControls {
  /** Pulpity z dźwigniami i opisami. Wysokość grupy dopasowuje się do gracza. */
  readonly object = new Group();
  /** Dźwignie, których gracz już użył. */
  readonly used = new Set<CraneFunction>();
  readonly input: ControlInput = { slew: 0, reach: 0, hook: 0 };

  private readonly levers: Record<CraneFunction, Lever>;
  private readonly labels: TextPanel[] = [];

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
    this.object.add(slew.object, reach.object, hook.object);

    this.addLabel(LABEL_PLATES.slew, texts.obrot);
    this.addLabel(LABEL_PLATES.reach, texts.wysieg);
    this.addLabel(LABEL_PLATES.hook, texts.hak);
  }

  /** Czy gracz trzyma teraz którąkolwiek dźwignię. */
  get anyHeld(): boolean {
    return this.levers.slew.held || this.levers.reach.held || this.levers.hook.held;
  }

  /**
   * Dopasowuje wysokość pulpitów do wysokości oczu siedzącego gracza.
   * Wysokość spoza zakresu siedzenia (gracz stoi albo kuca) zostawia pulpity bez zmian.
   */
  fitTo(eyeHeight: number): void {
    const seated = eyeHeight > 0.95 && eyeHeight < 1.45;
    const lift = seated ? eyeHeight - CONTROLS.referenceEyeHeight : 0;
    this.object.position.y = Math.min(MAX_LIFT, Math.max(-MAX_LIFT, lift));
  }

  update(deltaSeconds: number, hands: Hands): void {
    for (const name of FUNCTIONS) {
      const lever = this.levers[name];
      lever.update(deltaSeconds, hands);
      this.input[name] = lever.value;
      if (Math.abs(lever.value) >= USED_THRESHOLD) {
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
