/**
 * Niebo o świcie, słońce i światło sceny 1.
 *
 * Niebo jest sferą z kolorem zapisanym w wierzchołkach: bez tekstur i bez przezroczystości.
 * Rysuje się na końcu i tylko tam, gdzie nie zasłania go otoczenie, więc nie obciąża
 * karty graficznej podwójnym wypełnianiem obrazu. Tarcza słońca i poświata wokół niej
 * należą do tej samej siatki: jedno wywołanie rysowania.
 */
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DirectionalLight,
  DoubleSide,
  Fog,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  SphereGeometry,
  Vector3,
} from '@iwsdk/core';
import { DEGREES } from './layout';
import { DAWN } from './palette';

/** Promień sfery nieba (m). Mgła kończy się bliżej, więc krawędź terenu nie odcina się od nieba. */
export const SKY_RADIUS = 1400;
/** Odległość, od której otoczenie zaczyna blednąć, i odległość pełnej mgły (m). */
const FOG_NEAR = 140;
const FOG_FAR = 1380;

/** Promień tarczy słońca i poświaty, w stopniach kątowych. */
const SUN_DISC = 1.25;
const SUN_HALO = 5;
/** Tarcza i poświata leżą tuż przed sferą nieba. */
const SUN_DISTANCE = SKY_RADIUS - 40;

export interface SkyOptions {
  /** Kierunek słońca w stopniach od kierunku na bramę, w prawo. */
  sunDirection: number;
  /** Wysokość tarczy słońca nad horyzontem w stopniach. */
  sunElevation: number;
  /** Wysokość, z której pada światło, w stopniach. Większa od wysokości tarczy: wyraźniejsza bryła. */
  lightElevation: number;
}

export class Sky {
  /** Sfera nieba ze słońcem i światło słoneczne. Dziecko układu stoczni: obraca się z otoczeniem. */
  readonly object = new Group();
  /**
   * Światło nieba. Jego kierunek wyznacza położenie w układzie świata, dlatego stoi wysoko
   * nad sceną i nie należy do obracanego otoczenia.
   */
  readonly ambient = new HemisphereLight(DAWN.lightSky, DAWN.lightGround, 3.2);
  /** Poranna mgiełka: dalekie plany bledną do koloru horyzontu. */
  readonly fog = new Fog(DAWN.horizon, FOG_NEAR, FOG_FAR);

  private readonly dome: Mesh<BufferGeometry, MeshBasicMaterial>;

  constructor(options: SkyOptions) {
    const sun = direction(options.sunDirection, options.sunElevation);

    this.dome = new Mesh(
      buildSkyGeometry(sun),
      new MeshBasicMaterial({
        vertexColors: true,
        side: DoubleSide,
        fog: false,
        depthWrite: false,
        toneMapped: false,
      }),
    );
    // Po całym otoczeniu: test głębi odrzuca niebo tam, gdzie coś je zasłania.
    this.dome.renderOrder = 1000;
    this.dome.frustumCulled = false;

    const light = new DirectionalLight(DAWN.lightSun, 2.3);
    light.position
      .copy(direction(options.sunDirection, options.lightElevation))
      .multiplyScalar(200);
    // Cel światła musi należeć do sceny, żeby kierunek obracał się razem z otoczeniem.
    this.object.add(this.dome, light, light.target);

    this.ambient.position.set(0, 1000, 0);
  }

  dispose(): void {
    this.object.removeFromParent();
    this.ambient.removeFromParent();
    this.dome.geometry.dispose();
    this.dome.material.dispose();
  }
}

/** Wektor jednostkowy w układzie stoczni: kierunek w stopniach od bramy w prawo i wysokość nad horyzontem. */
function direction(azimuthDegrees: number, elevationDegrees: number): Vector3 {
  const azimuth = azimuthDegrees * DEGREES;
  const elevation = elevationDegrees * DEGREES;
  return new Vector3(
    Math.sin(azimuth) * Math.cos(elevation),
    Math.sin(elevation),
    -Math.cos(azimuth) * Math.cos(elevation),
  );
}

const HORIZON = new Color(DAWN.horizon);
const SKY_LOW = new Color(DAWN.skyLow);
const SKY_HIGH = new Color(DAWN.skyHigh);
const ZENITH = new Color(DAWN.skyZenith);
const GLOW = new Color(DAWN.sunGlow);
const SUN = new Color(DAWN.sun);

/** Kolor nieba w podanym kierunku: pasy od horyzontu po zenit i ciepła łuna wokół słońca. */
function skyColor(toward: Vector3, sun: Vector3, target: Color): Color {
  const elevation = Math.asin(Math.min(1, Math.max(-1, toward.y))) / DEGREES;
  if (elevation <= 0) {
    // Pod horyzontem niebo ma kolor mgły, w której ginie teren.
    return target.copy(HORIZON);
  }
  if (elevation < 9) {
    target.lerpColors(HORIZON, SKY_LOW, elevation / 9);
  } else if (elevation < 34) {
    target.lerpColors(SKY_LOW, SKY_HIGH, (elevation - 9) / 25);
  } else {
    target.lerpColors(SKY_HIGH, ZENITH, Math.min(1, (elevation - 34) / 46));
  }

  // Łuna: szeroka wzdłuż horyzontu, wąska w pionie.
  const sunElevation = Math.asin(sun.y) / DEGREES;
  let around = (Math.atan2(toward.x, -toward.z) - Math.atan2(sun.x, -sun.z)) / DEGREES;
  around -= 360 * Math.round(around / 360);
  const glow = Math.exp(-((around / 46) ** 2) - ((elevation - sunElevation) / 13) ** 2);
  return target.lerp(GLOW, 0.82 * glow);
}

function buildSkyGeometry(sun: Vector3): BufferGeometry {
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  const toward = new Vector3();
  const color = new Color();

  // Sfera: gęstsze pierścienie niż potrzeba dla kształtu, bo między nimi kolor zmienia się liniowo.
  const sphere = new SphereGeometry(SKY_RADIUS, 48, 36);
  const spherePosition = sphere.getAttribute('position');
  for (let vertex = 0; vertex < spherePosition.count; vertex += 1) {
    toward.fromBufferAttribute(spherePosition, vertex);
    positions.push(toward.x, toward.y, toward.z);
    skyColor(toward.normalize(), sun, color);
    colors.push(color.r, color.g, color.b);
  }
  const sphereIndex = sphere.getIndex();
  if (sphereIndex) {
    for (let item = 0; item < sphereIndex.count; item += 1) {
      indices.push(sphereIndex.getX(item));
    }
  }
  sphere.dispose();

  // Słońce: poświata przechodząca w kolor nieba i jasna tarcza. Trójkąty słońca są
  // w siatce po sferze, więc rysują się na niej.
  const side = new Vector3(0, 1, 0).cross(sun).normalize();
  const up = new Vector3().crossVectors(sun, side);
  const segments = 40;
  const ring = (radiusDegrees: number, paint: (toward: Vector3) => Color): number => {
    const first = positions.length / 3;
    const radius = radiusDegrees * DEGREES;
    for (let step = 0; step < segments; step += 1) {
      const angle = (step / segments) * Math.PI * 2;
      toward
        .copy(sun)
        .multiplyScalar(Math.cos(radius))
        .addScaledVector(side, Math.cos(angle) * Math.sin(radius))
        .addScaledVector(up, Math.sin(angle) * Math.sin(radius));
      const painted = paint(toward);
      positions.push(toward.x * SUN_DISTANCE, toward.y * SUN_DISTANCE, toward.z * SUN_DISTANCE);
      colors.push(painted.r, painted.g, painted.b);
    }
    return first;
  };
  const haloInner = new Color().lerpColors(GLOW, SUN, 0.55);
  const haloOuter = ring(SUN_HALO, (point) => skyColor(point, sun, color));
  const haloEdge = ring(SUN_DISC, () => haloInner);
  const discEdge = ring(SUN_DISC, () => SUN);
  const center = positions.length / 3;
  positions.push(sun.x * SUN_DISTANCE, sun.y * SUN_DISTANCE, sun.z * SUN_DISTANCE);
  colors.push(SUN.r, SUN.g, SUN.b);

  for (let step = 0; step < segments; step += 1) {
    const next = (step + 1) % segments;
    indices.push(haloOuter + step, haloOuter + next, haloEdge + next);
    indices.push(haloOuter + step, haloEdge + next, haloEdge + step);
    indices.push(center, discEdge + step, discEdge + next);
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3));
  geometry.setAttribute('color', new BufferAttribute(new Float32Array(colors), 3));
  geometry.setIndex(indices);
  return geometry;
}
