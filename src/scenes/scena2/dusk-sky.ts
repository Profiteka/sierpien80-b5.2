/**
 * Niebo sceny 2: granatowy zmierzch z łuną nad stocznią, za bramą (03_SCENY.md, obrazy R5 i R8).
 *
 * Niebo jest sferą z kolorem zapisanym w wierzchołkach: bez tekstur i bez przezroczystości.
 * Rysuje się po całym otoczeniu i tylko tam, gdzie nic go nie zasłania. Nie ma na nim
 * gwiazd ani niczego, co by migotało.
 */
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  Fog,
  Mesh,
  MeshBasicMaterial,
  SphereGeometry,
  Vector3,
} from '@iwsdk/core';
import { DEGREES } from './layout';
import { DUSK } from './palette';

/** Promień sfery nieba (m). */
const SKY_RADIUS = 900;
/** Odległość, od której sylwetki w tle zaczynają ginąć w mroku, i odległość pełnej mgły (m). */
const FOG_NEAR = 45;
const FOG_FAR = 330;

/** Łuna: szerokość wzdłuż horyzontu i wysokość, w stopniach kątowych. */
const GLOW_WIDTH = 62;
const GLOW_HEIGHT = 15;

const ZENITH = new Color(DUSK.skyZenith);
const HIGH = new Color(DUSK.skyHigh);
const LOW = new Color(DUSK.skyLow);
const HORIZON = new Color(DUSK.horizon);
const GLOW_HIGH = new Color(DUSK.glowHigh);
const GLOW_LOW = new Color(DUSK.glowLow);

export class DuskSky {
  readonly object: Mesh<BufferGeometry, MeshBasicMaterial>;
  /** Mrok, w którym giną dalekie plany. */
  readonly fog = new Fog(DUSK.fog, FOG_NEAR, FOG_FAR);

  constructor() {
    this.object = new Mesh(
      buildSkyGeometry(),
      new MeshBasicMaterial({
        vertexColors: true,
        side: DoubleSide,
        fog: false,
        depthWrite: false,
        toneMapped: false,
      }),
    );
    // Po całym otoczeniu: test głębi odrzuca niebo tam, gdzie coś je zasłania.
    this.object.renderOrder = 1000;
    this.object.frustumCulled = false;
  }

  dispose(): void {
    this.object.removeFromParent();
    this.object.geometry.dispose();
    this.object.material.dispose();
  }
}

/** Kolor nieba w podanym kierunku: pasy od horyzontu po zenit i łuna od strony bramy (−Z). */
function skyColor(toward: Vector3, target: Color): Color {
  const elevation = Math.asin(Math.min(1, Math.max(-1, toward.y))) / DEGREES;
  const height = Math.max(0, elevation);
  if (height < 8) {
    target.lerpColors(HORIZON, LOW, height / 8);
  } else if (height < 30) {
    target.lerpColors(LOW, HIGH, (height - 8) / 22);
  } else {
    target.lerpColors(HIGH, ZENITH, Math.min(1, (height - 30) / 40));
  }

  // Łuna: szeroka wzdłuż horyzontu, niska; przy samym horyzoncie pomarańczowa, wyżej fioletowa.
  const around = Math.atan2(toward.x, -toward.z) / DEGREES;
  const spread = Math.exp(-((around / GLOW_WIDTH) ** 2));
  const low = Math.exp(-((height / (GLOW_HEIGHT * 0.45)) ** 2));
  const high = Math.exp(-((height / GLOW_HEIGHT) ** 2));
  target.lerp(GLOW_HIGH, 0.75 * spread * high);
  target.lerp(GLOW_LOW, 0.9 * spread * low);
  return target;
}

function buildSkyGeometry(): BufferGeometry {
  // Gęste pierścienie: między nimi kolor zmienia się liniowo, a łuna jest niska.
  const sphere = new SphereGeometry(SKY_RADIUS, 48, 48);
  const position = sphere.getAttribute('position');
  const colors = new Float32Array(position.count * 3);
  const toward = new Vector3();
  const color = new Color();
  for (let vertex = 0; vertex < position.count; vertex += 1) {
    toward.fromBufferAttribute(position, vertex).normalize();
    skyColor(toward, color).toArray(colors, vertex * 3);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', position.clone());
  geometry.setAttribute('color', new BufferAttribute(colors, 3));
  geometry.setIndex(sphere.getIndex());
  sphere.dispose();
  return geometry;
}
