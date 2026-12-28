/**
 * Zasłona świata za oknami kabiny: ciemna powłoka tuż za ścianami, która na chwilę przygasza
 * wszystko, co widać przez okna. Kabina, dźwignie, dłonie i napisy zostają widoczne.
 *
 * Służy do zmiany etapu, która wypada w trakcie ruchu gracza (wejście w etap S1-3 w połowie
 * drogi ładunku). Zmiany etapów odbywają się przez wygaszenie obrazu (03_SCENY.md), ale
 * w dwóch testach w goglach wygaszenie całego obrazu w tym miejscu przeszkadzało: gracz tracił
 * z oczu dźwignie, które właśnie trzymał. Kabina jest stałym punktem odniesienia, więc zostaje.
 */
import { BackSide, BoxGeometry, Mesh, MeshBasicMaterial } from '@iwsdk/core';
import { CABIN } from './cabin';

/** O tyle metrów powłoka odstaje od ścian, podłogi i dachu kabiny. */
const MARGIN = 0.12;
/** Najmocniejsze przygaszenie: tyle światła zabiera zasłona w najciemniejszej chwili. */
const DEPTH = 0.9;
/** Tyle sekund zasłona zostaje najciemniejsza, zanim świat zacznie się rozjaśniać. */
const HOLD_SECONDS = 0.1;

type Phase = 'idle' | 'down' | 'hold' | 'up';

export class WorldVeil {
  /** Powłoka do wstawienia w układ kabiny. */
  readonly object: Mesh<BoxGeometry, MeshBasicMaterial>;

  private phase: Phase = 'idle';
  /** Postęp bieżącej fazy, od 0 do 1. */
  private progress = 0;
  private downSeconds = 0;
  private upSeconds = 0;
  private change: (() => void) | null = null;
  private settle: (() => void) | null = null;

  constructor() {
    const { halfWidth, back, front, ceiling, wall } = CABIN;
    const width = 2 * (halfWidth + wall + MARGIN);
    const bottom = -0.08 - MARGIN;
    const top = ceiling + wall + MARGIN;
    const near = back + wall + MARGIN;
    const far = front - 0.06 - MARGIN;
    const material = new MeshBasicMaterial({
      color: 0x04070d,
      transparent: true,
      opacity: 0,
      // Gracz jest w środku powłoki i patrzy na jej ściany od wewnątrz.
      side: BackSide,
      // Powłoka nie zapisuje głębi, ale jej słucha: to, co stoi w kabinie, zostaje przed nią.
      depthWrite: false,
      fog: false,
      toneMapped: false,
    });
    this.object = new Mesh(new BoxGeometry(width, top - bottom, near - far), material);
    this.object.position.set(0, (top + bottom) / 2, (near + far) / 2);
    // Po przezroczystych elementach otoczenia (cień ładunku), przed panelami nakładanymi na obraz.
    this.object.renderOrder = 500;
    this.object.visible = false;
  }

  /**
   * Przygasza świat przez `downSeconds`, w najciemniejszej chwili wykonuje `change`,
   * po czym rozjaśnia go przez `upSeconds`. Obietnica spełnia się po rozjaśnieniu.
   */
  run(downSeconds: number, upSeconds: number, change: () => void): Promise<void> {
    // Zmiana, która jeszcze czekała na swoją ciemną chwilę, wykonuje się od razu.
    this.finish();
    this.downSeconds = Math.max(0.01, downSeconds);
    this.upSeconds = Math.max(0.01, upSeconds);
    this.change = change;
    this.phase = 'down';
    this.progress = 0;
    this.object.visible = true;
    return new Promise((resolve) => {
      this.settle = resolve;
    });
  }

  update(deltaSeconds: number): void {
    if (this.phase === 'idle') {
      return;
    }
    const seconds =
      this.phase === 'down'
        ? this.downSeconds
        : this.phase === 'hold'
          ? HOLD_SECONDS
          : this.upSeconds;
    this.progress += deltaSeconds / seconds;
    if (this.progress >= 1) {
      this.progress = 0;
      if (this.phase === 'down') {
        this.phase = 'hold';
        this.set(1);
        const change = this.change;
        this.change = null;
        change?.();
      } else if (this.phase === 'hold') {
        this.phase = 'up';
      } else {
        this.finish();
      }
      return;
    }
    if (this.phase === 'down') {
      this.set(smooth(this.progress));
    } else if (this.phase === 'up') {
      this.set(1 - smooth(this.progress));
    }
  }

  dispose(): void {
    this.phase = 'idle';
    this.change = null;
    this.settle = null;
    this.object.geometry.dispose();
    this.object.material.dispose();
  }

  /** Kończy bieżące przygaszenie od razu: zaległa zmiana się wykonuje, świat jest jasny. */
  private finish(): void {
    const change = this.change;
    const settle = this.settle;
    this.change = null;
    this.settle = null;
    this.phase = 'idle';
    this.progress = 0;
    this.set(0);
    this.object.visible = false;
    change?.();
    settle?.();
  }

  private set(level: number): void {
    this.object.material.opacity = level * DEPTH;
  }
}

/** Łagodny start i koniec ruchu (krzywa „smoothstep”). */
function smooth(value: number): number {
  return value * value * (3 - 2 * value);
}
