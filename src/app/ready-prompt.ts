/**
 * Komunikat przed startem sceny: gracz siada wygodnie, trzyma kontrolery tam, gdzie chce mieć
 * dźwignie, i naciska spust. Dopiero wtedy scena staje wokół niego. Obraz jest w tym czasie
 * wygaszony; komunikat rysuje się na wygaszonym obrazie.
 *
 * Gracz nie może tu utknąć: bez naciśnięcia scena zaczyna się sama po limicie czasu.
 */
import type { World } from '@iwsdk/core';
import ui from '../../content/interfejs.json';
import type { Hands } from '../engine/hands';
import type { HeadPose } from '../engine/head-pose';
import { UI_COLORS } from '../engine/palette';
import { readableSize } from '../engine/readability';
import { fill } from '../engine/template';
import { TextPanel } from '../engine/text-panel';

/** Treść komunikatu sceny: tytuł i kroki. Uwagę o samoczynnym starcie dopisuje aplikacja. */
export interface ReadyTexts {
  tytul: string;
  kroki: string[];
}

export type ReadyState = 'waiting' | 'confirmed' | 'timeout';

/** Odległość komunikatu od głowy gracza (m). */
const DISTANCE = 1.6;
/** Naciśnięcia w pierwszych chwilach nie liczą się: to może być jeszcze kliknięcie „Wejdź do VR”. */
const ARM_SECONDS = 0.8;
/** Po tylu sekundach bez naciśnięcia scena zaczyna się sama. */
export const READY_LIMIT_SECONDS = 30;
/** Gracz patrzy w bok dłużej niż tyle sekund: komunikat staje przed nim na nowo. */
const FOLLOW_AFTER_SECONDS = 1;
/** Kąt między kierunkiem patrzenia a komunikatem, od którego liczy się patrzenie w bok (rad). */
const FOLLOW_ANGLE = 0.7;
/** Głowa dalej niż tyle metrów od miejsca, dla którego stanął komunikat, też liczy się jako odejście. */
const FOLLOW_DISTANCE = 0.6;

export class ReadyPrompt {
  private readonly panel: TextPanel;
  private readonly size = readableSize(DISTANCE);
  private seconds = 0;
  private awaySeconds = 0;
  /** Po czasie uzbrojenia musi minąć klatka bez naciśnięcia, zanim naciśnięcie się liczy. */
  private armed = false;
  /** Kierunek patrzenia i położenie głowy w chwili, w której komunikat stanął przed graczem. */
  private yaw = 0;
  private headX = 0;
  private headZ = 0;

  constructor(world: World) {
    this.panel = new TextPanel({
      width: 1.3,
      padding: 0.06,
      background: UI_COLORS.panel,
      borderColor: UI_COLORS.panelBorder,
      borderWidth: 0.006,
      radius: 0.03,
      overlay: true,
    });
    this.panel.object.visible = false;
    // Komunikat należy do całej aplikacji: przetrwa zmianę sceny.
    world.createTransformEntity(this.panel.object, { persistent: true });
  }

  get shown(): boolean {
    return this.panel.object.visible;
  }

  show(texts: ReadyTexts, head: HeadPose): void {
    const { size } = this;
    this.panel.setBlocks([
      { text: texts.tytul, size: size * 1.3, weight: 900, color: UI_COLORS.accent },
      ...texts.kroki.map((step, index) => ({
        text: step,
        size,
        weight: 700 as const,
        gapBefore: index === 0 ? size * 0.7 : size * 0.45,
      })),
      {
        text: fill(ui.gotowosc_uwaga, { s: READY_LIMIT_SECONDS }),
        size: size * 0.8,
        color: UI_COLORS.textMuted,
        gapBefore: size * 0.9,
      },
    ]);
    this.seconds = 0;
    this.awaySeconds = 0;
    this.armed = false;
    this.face(head);
    this.panel.object.visible = true;
  }

  hide(): void {
    this.panel.object.visible = false;
  }

  /** Raz na klatkę, gdy komunikat jest widoczny. */
  update(deltaSeconds: number, hands: Hands, head: HeadPose): ReadyState {
    this.seconds += deltaSeconds;

    const pressed = hands.both.some((hand) => hand.connected && hand.holding);
    if (this.seconds >= ARM_SECONDS && !pressed) {
      this.armed = true;
    }
    if (this.armed && hands.both.some((hand) => hand.connected && hand.holdStarted)) {
      return 'confirmed';
    }
    if (this.seconds >= READY_LIMIT_SECONDS) {
      return 'timeout';
    }

    const turn = Math.abs(wrapAngle(head.yaw - this.yaw));
    const moved = Math.hypot(head.position.x - this.headX, head.position.z - this.headZ);
    this.awaySeconds =
      turn > FOLLOW_ANGLE || moved > FOLLOW_DISTANCE ? this.awaySeconds + deltaSeconds : 0;
    if (this.awaySeconds >= FOLLOW_AFTER_SECONDS) {
      this.awaySeconds = 0;
      this.face(head);
    }
    return 'waiting';
  }

  /** Stawia komunikat przed graczem, na wysokości wzroku. */
  private face(head: HeadPose): void {
    const object = this.panel.object;
    this.yaw = head.yaw;
    this.headX = head.position.x;
    this.headZ = head.position.z;
    object.position.set(
      head.position.x - Math.sin(head.yaw) * DISTANCE,
      Math.max(0.7, head.position.y - 0.05),
      head.position.z - Math.cos(head.yaw) * DISTANCE,
    );
    object.rotation.set(0, head.yaw, 0);
  }
}

/** Kąt sprowadzony do zakresu od −π do π. */
function wrapAngle(angle: number): number {
  const turn = Math.PI * 2;
  return angle - turn * Math.round(angle / turn);
}
