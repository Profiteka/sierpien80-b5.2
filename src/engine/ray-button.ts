/**
 * Przycisk w scenie wybierany promieniem z kontrolera i spustem.
 *
 * Wskazywanie obsługuje zestaw: obiekt ze znacznikiem `RayInteractable` dostaje
 * zdarzenia wskaźnika (najechanie, naciśnięcie), także od myszy w podglądzie bez gogli.
 */
import { RayInteractable, type Entity, type World } from '@iwsdk/core';
import { UI_COLORS } from './palette';
import { TextPanel } from './text-panel';

export interface RayButtonOptions {
  label: string;
  /** Szerokość w metrach. */
  width: number;
  /** Wysokość pisma w metrach. */
  fontSize?: number;
  onPress: () => void;
}

const BRIGHTNESS_IDLE = 0.8;
const BRIGHTNESS_HOVER = 1;
const BRIGHTNESS_PRESSED = 0.62;
/** Najkrótszy odstęp między dwoma wyborami tego samego przycisku (s). */
const REPEAT_GUARD_SECONDS = 0.5;

export class RayButton {
  readonly entity: Entity;
  private readonly panel: TextPanel;
  private lastPress = -Infinity;
  private hovered = false;

  constructor(world: World, parent: Entity, options: RayButtonOptions) {
    const fontSize = options.fontSize ?? 0.05;
    this.panel = new TextPanel({
      width: options.width,
      padding: fontSize * 0.75,
      background: UI_COLORS.accent,
      radius: fontSize * 0.5,
      defaultColor: UI_COLORS.accentText,
    });
    this.panel.setBlocks([{ text: options.label, size: fontSize, weight: 700, align: 'center' }]);
    this.panel.setBrightness(BRIGHTNESS_IDLE);

    this.entity = world.createTransformEntity(this.panel.object, { parent });
    this.entity.addComponent(RayInteractable);

    const target = this.entity.object3D;
    target?.addEventListener('pointerenter', () => {
      this.hovered = true;
      this.panel.setBrightness(BRIGHTNESS_HOVER);
    });
    target?.addEventListener('pointerleave', () => {
      this.hovered = false;
      this.panel.setBrightness(BRIGHTNESS_IDLE);
    });
    target?.addEventListener('pointerup', () => {
      this.panel.setBrightness(this.hovered ? BRIGHTNESS_HOVER : BRIGHTNESS_IDLE);
    });
    target?.addEventListener('pointerdown', () => {
      this.panel.setBrightness(BRIGHTNESS_PRESSED);
      const now = performance.now() / 1000;
      if (now - this.lastPress < REPEAT_GUARD_SECONDS) {
        return;
      }
      this.lastPress = now;
      options.onPress();
    });
  }

  /** Położenie i obrót przycisku w układzie rodzica. */
  get object() {
    return this.panel.object;
  }

  get height(): number {
    return this.panel.height;
  }

  dispose(): void {
    this.entity.destroy();
    this.panel.dispose();
  }
}
