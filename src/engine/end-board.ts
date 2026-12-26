/**
 * Plansza końcowa sceny: sekcje z punktami, wiersz „Zobacz w ECS” i przyciski wybierane
 * promieniem. Treść pochodzi co do słowa z content/scena*.json (03_SCENY.md).
 * W trybie diagnostycznym plansza pokazuje też pomiar płynności całej sceny
 * (04_WYMAGANIA_TECHNICZNE.md).
 */
import { Group, type Entity, type World } from '@iwsdk/core';
import type { BoardData } from '../types/content';
import { UI_COLORS } from './palette';
import { RayButton } from './ray-button';
import { readableSize } from './readability';
import { TextPanel, type TextBlock } from './text-panel';

export interface EndBoardOptions {
  /** Odległość planszy od oczu gracza (m): od niej zależy wielkość pisma. */
  distance: number;
  /** Szerokość planszy (m). */
  width: number;
  /** Wiersz z pomiarem płynności; pusty poza trybem diagnostycznym. */
  measurement: string;
  /** Gracz wybrał przycisk: zdarzenie z danych planszy. */
  onChoice(event: string): void;
  /** Potwierdzenie wyboru: dźwięk i wibracja. */
  confirm(): void;
}

/** Odstęp między dolną krawędzią planszy a przyciskami (m). */
const BUTTON_GAP = 0.07;

export class EndBoard {
  /** Plansza z przyciskami. Środek planszy leży w początku układu; tekst widać od strony +Z. */
  readonly object = new Group();
  /** Wysokość planszy bez przycisków (m). */
  readonly height: number;
  /** O tyle metrów przyciski sięgają poniżej dolnej krawędzi planszy. */
  readonly below: number;

  private readonly entity: Entity;
  private readonly panel: TextPanel;
  private readonly buttons: RayButton[] = [];

  constructor(world: World, parent: Entity, data: BoardData, options: EndBoardOptions) {
    const size = readableSize(options.distance);
    this.entity = world.createTransformEntity(this.object, { parent });

    const blocks: TextBlock[] = [];
    data.sekcje.forEach((section, sectionIndex) => {
      blocks.push({
        text: section.naglowek,
        size: size * 1.2,
        weight: 900,
        color: UI_COLORS.accent,
        gapBefore: sectionIndex === 0 ? 0 : size * 0.9,
      });
      section.punkty.forEach((point) => {
        blocks.push({ text: point, size, bullet: true, gapBefore: size * 0.4 });
      });
    });
    blocks.push({
      text: [
        { text: `${data.zobacz.etykieta} `, weight: 900, color: UI_COLORS.accent },
        { text: data.zobacz.tekst },
      ],
      size,
      gapBefore: size * 0.9,
    });
    if (options.measurement) {
      blocks.push({
        text: options.measurement,
        size: size * 0.8,
        color: UI_COLORS.textMuted,
        gapBefore: size * 0.9,
      });
    }

    this.panel = new TextPanel({
      width: options.width,
      padding: size * 1.1,
      background: UI_COLORS.panel,
      borderColor: UI_COLORS.panelBorder,
      borderWidth: 0.006,
      radius: 0.03,
    });
    this.panel.setBlocks(blocks);
    this.height = this.panel.height;
    this.object.add(this.panel.object);

    // Przyciski pod planszą, lekko bliżej gracza i odchylone do góry.
    const buttonWidth = Math.min(0.9, options.width / data.przyciski.length - 0.12);
    const spacing = buttonWidth + 0.14;
    let below = 0;
    data.przyciski.forEach((item, index) => {
      const button = new RayButton(world, this.entity, {
        label: item.napis,
        width: buttonWidth,
        fontSize: size * 1.1,
        onPress: () => {
          options.confirm();
          options.onChoice(item.zdarzenie);
        },
      });
      button.object.position.set(
        (index - (data.przyciski.length - 1) / 2) * spacing,
        -this.height / 2 - button.height / 2 - BUTTON_GAP,
        0.06,
      );
      button.object.rotation.x = -0.18;
      below = Math.max(below, button.height + BUTTON_GAP);
      this.buttons.push(button);
    });
    this.below = below;
  }

  dispose(): void {
    for (const button of this.buttons) {
      button.dispose();
    }
    this.panel.dispose();
    this.entity.destroy();
  }
}
