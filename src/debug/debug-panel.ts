/**
 * Panel diagnostyczny w scenie (?debug=1): klatki na sekundę, wywołania rysowania,
 * trójkąty, etap i ostatnie błędy JavaScript. Stoi po lewej stronie gracza, w zasięgu wzroku.
 */
import type { World } from '@iwsdk/core';
import type { HeadPose } from '../engine/head-pose';
import { UI_COLORS } from '../engine/palette';
import { readableSize } from '../engine/readability';
import { TextPanel } from '../engine/text-panel';
import type { Diagnostics } from './diagnostics';

/** Odświeżanie raz na sekundę: przerysowanie tekstury nie może zaburzać pomiaru. */
const REFRESH_SECONDS = 1;
/** Odległość panelu od głowy gracza (m) i domyślny kąt w lewo od kierunku patrzenia (stopnie). */
const DISTANCE = 1;
const SIDE_ANGLE = 56;
const FONT_SIZE = readableSize(DISTANCE);

export class DebugPanel {
  private readonly panel = new TextPanel({
    width: 0.8,
    height: 0.62,
    padding: 0.025,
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
    object.visible = false;
    // Panel należy do całej aplikacji, nie do sceny: przetrwa zmianę poziomu.
    world.createTransformEntity(object, { persistent: true });
  }

  /**
   * Stawia panel po lewej stronie gracza, zwrócony do jego głowy.
   * `sideAngle`: kąt w lewo od kierunku patrzenia, w stopniach.
   */
  place(head: HeadPose, sideAngle = SIDE_ANGLE): void {
    const angle = head.yaw + (sideAngle * Math.PI) / 180;
    const object = this.panel.object;
    object.position.set(
      head.position.x - Math.sin(angle) * DISTANCE,
      Math.max(0.85, head.position.y - 0.1),
      head.position.z - Math.cos(angle) * DISTANCE,
    );
    object.rotation.set(0, angle, 0);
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
    const [title, ...rest] = this.diagnostics.lines(true);
    this.panel.setBlocks([
      { text: title ?? '', size: FONT_SIZE, weight: 700, color: UI_COLORS.accent },
      ...rest.map((line) => ({ text: line, size: FONT_SIZE, gapBefore: FONT_SIZE * 0.15 })),
    ]);
  }
}
