/**
 * Wygaszenie obrazu: czarna sfera wokół głowy, rysowana na samym końcu.
 * Zmiany etapów i scen odbywają się przez wygaszenie (03_SCENY.md).
 */
import { BackSide, Mesh, MeshBasicMaterial, SphereGeometry, type World } from '@iwsdk/core';

export class Fade {
  private readonly mesh: Mesh<SphereGeometry, MeshBasicMaterial>;
  /** 0 = obraz w pełni widoczny, 1 = czerń. */
  private level = 0;
  private target = 0;
  private rate = 0;
  private settle: (() => void) | null = null;

  constructor(world: World) {
    const material = new MeshBasicMaterial({
      color: 0x000000,
      transparent: true,
      opacity: 0,
      side: BackSide,
      depthTest: false,
      depthWrite: false,
      fog: false,
      toneMapped: false,
    });
    this.mesh = new Mesh(new SphereGeometry(0.4, 16, 12), material);
    this.mesh.renderOrder = 10_000;
    this.mesh.frustumCulled = false;
    this.mesh.visible = false;
    // Sfera jest dzieckiem kamery, więc w VR podąża za głową.
    world.camera.add(this.mesh);
  }

  /** Natychmiast ustawia poziom wygaszenia. */
  set(level: 0 | 1): void {
    this.level = level;
    this.target = level;
    this.apply();
    this.finish();
  }

  /** Płynnie wygasza (1) albo rozjaśnia (0) obraz. */
  to(level: 0 | 1, seconds: number): Promise<void> {
    this.finish();
    this.target = level;
    if (seconds <= 0 || this.level === level) {
      this.set(level);
      return Promise.resolve();
    }
    this.rate = 1 / seconds;
    return new Promise((resolve) => {
      this.settle = resolve;
    });
  }

  update(deltaSeconds: number): void {
    if (this.level === this.target) {
      return;
    }
    const step = this.rate * deltaSeconds;
    this.level =
      this.level < this.target
        ? Math.min(this.target, this.level + step)
        : Math.max(this.target, this.level - step);
    this.apply();
    if (this.level === this.target) {
      this.finish();
    }
  }

  private apply(): void {
    this.mesh.material.opacity = this.level;
    this.mesh.visible = this.level > 0.001;
  }

  private finish(): void {
    const settle = this.settle;
    this.settle = null;
    settle?.();
  }
}
