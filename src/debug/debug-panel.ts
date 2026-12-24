/**
 * Panel diagnostyczny w scenie (?debug=1): klatki na sekundę, wywołania rysowania,
 * trójkąty, etap i ostatnie błędy JavaScript. Stoi w scenie po lewej stronie gracza.
 */
import type { World } from '@iwsdk/core';
import { UI_COLORS } from '../engine/palette';
import { TextPanel } from '../engine/text-panel';
import type { Diagnostics } from './diagnostics';

/** Odświeżanie raz na sekundę: przerysowanie tekstury nie może zaburzać pomiaru. */
const REFRESH_SECONDS = 1;
const FONT_SIZE = 0.028;

export class DebugPanel {
  private readonly panel = new TextPanel({
    width: 0.9,
    height: 0.52,
    padding: 0.03,
    background: UI_COLORS.panel,
    borderColor: UI_COLORS.panelBorder,
    borderWidth: 0.004,
    radius: 0.02,
    contentAlign: 'top',
  });
  private sinceRefresh = REFRESH_SECONDS;

  constructor(
    world: World,
    private readonly diagnostics: Diagnostics,
  ) {
    const object = this.panel.object;
    object.position.set(-1.25, 1.25, -1.5);
    object.rotation.y = Math.PI / 5;
    object.visible = false;
    // Panel należy do całej aplikacji, nie do sceny: przetrwa zmianę poziomu.
    world.createTransformEntity(object, { persistent: true });
  }

  setVisible(visible: boolean): void {
    this.panel.object.visible = visible;
    this.sinceRefresh = REFRESH_SECONDS;
  }

  update(deltaSeconds: number): void {
    if (!this.panel.object.visible) {
      return;
    }
    this.sinceRefresh += deltaSeconds;
    if (this.sinceRefresh < REFRESH_SECONDS) {
      return;
    }
    this.sinceRefresh = 0;
    const [title, ...rest] = this.diagnostics.lines();
    this.panel.setBlocks([
      { text: title ?? '', size: FONT_SIZE, weight: 700, color: UI_COLORS.accent },
      ...rest.map((line) => ({ text: line, size: FONT_SIZE, gapBefore: FONT_SIZE * 0.15 })),
    ]);
  }
}
