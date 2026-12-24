/**
 * Przerwanie sceny: przytrzymanie przycisku B albo Y przez sekundę pokazuje
 * przed graczem pytanie z dwoma przyciskami. Pytanie chroni przed przypadkowym
 * wyjściem i samo znika, jeśli gracz nic nie wybierze.
 */
import { Vector3, type Entity, type World } from '@iwsdk/core';
import ui from '../../content/interfejs.json';
import type { Hands } from '../engine/hands';
import { UI_COLORS } from '../engine/palette';
import { RayButton } from '../engine/ray-button';
import { TextPanel } from '../engine/text-panel';

const texts = ui.przerwanie;

const HOLD_SECONDS = 1;
const AUTO_CLOSE_SECONDS = 10;
/** Odległość pytania od głowy gracza w metrach. */
const DISTANCE = 1.3;

interface Dialog {
  root: Entity;
  question: TextPanel;
  buttons: RayButton[];
}

export class AbortControl {
  private heldSeconds = 0;
  private openSeconds = 0;
  private dialog: Dialog | null = null;
  /** Wybór gracza czeka do następnej klatki: przycisków nie usuwa się w trakcie obsługi wskazania. */
  private choice: 'leave' | 'stay' | null = null;

  constructor(
    private readonly world: World,
    private readonly hands: Hands,
    private readonly onConfirm: () => void,
    private readonly onChoice: () => void,
  ) {}

  update(deltaSeconds: number): void {
    const pressed = this.hands.left.abortPressed || this.hands.right.abortPressed;
    this.heldSeconds = pressed ? this.heldSeconds + deltaSeconds : 0;

    if (this.choice) {
      const leave = this.choice === 'leave';
      this.close();
      if (leave) {
        this.onConfirm();
      }
      return;
    }
    if (!this.dialog && this.heldSeconds >= HOLD_SECONDS) {
      this.open();
    }
    if (this.dialog) {
      this.openSeconds += deltaSeconds;
      if (this.openSeconds > AUTO_CLOSE_SECONDS) {
        this.close();
      }
    }
  }

  close(): void {
    this.choice = null;
    const dialog = this.dialog;
    if (!dialog) {
      return;
    }
    this.dialog = null;
    for (const button of dialog.buttons) {
      button.dispose();
    }
    dialog.question.dispose();
    dialog.root.destroy();
  }

  private open(): void {
    this.openSeconds = 0;
    const { world } = this;

    // Pytanie staje przed graczem na wysokości wzroku i zostaje w tym miejscu sceny.
    const head = world.camera.getWorldPosition(new Vector3());
    const forward = world.camera.getWorldDirection(new Vector3());
    forward.y = 0;
    if (forward.lengthSq() < 1e-6) {
      forward.set(0, 0, -1);
    }
    forward.normalize();

    const root = world.createTransformEntity(undefined, { persistent: true });
    const object = root.object3D;
    if (!object) {
      return;
    }
    object.position.copy(head).addScaledVector(forward, DISTANCE);
    object.position.y = Math.max(0.9, head.y - 0.12);
    object.rotation.y = Math.atan2(-forward.x, -forward.z);

    const question = new TextPanel({
      width: 1.1,
      padding: 0.05,
      background: UI_COLORS.panel,
      borderColor: UI_COLORS.panelBorder,
      borderWidth: 0.005,
      radius: 0.03,
      anchor: 'bottom',
    });
    question.setBlocks([{ text: texts.pytanie, size: 0.06, weight: 700, align: 'center' }]);
    question.object.position.y = 0.2;
    object.add(question.object);

    const confirm = new RayButton(world, root, {
      label: texts.tak,
      width: 0.82,
      onPress: () => {
        this.onChoice();
        this.choice = 'leave';
      },
    });
    const stay = new RayButton(world, root, {
      label: texts.nie,
      width: 0.82,
      onPress: () => {
        this.onChoice();
        this.choice = 'stay';
      },
    });
    confirm.object.position.set(0, 0.08, 0.02);
    stay.object.position.set(0, -0.1, 0.02);

    this.dialog = { root, question, buttons: [confirm, stay] };
  }
}
