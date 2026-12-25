/**
 * Układ sceny 1: wymiary i położenia czytane z content/scena1-uklad.json.
 *
 * Dwa układy współrzędnych:
 * - układ kabiny: początek na podłodze kabiny pod głową siedzącego gracza, −Z to przód kabiny;
 *   w tym układzie stoi wszystko, co obraca się razem z żurawiem (kabina, wysięgnik, hak),
 * - układ stoczni: początek w osi obrotu żurawia na poziomie ziemi, −Z wskazuje bramę,
 *   +X pochylnię; w tym układzie stoi otoczenie.
 */
import data from '../../../content/scena1-uklad.json';

const { zuraw, ladunek, otoczenie } = data;

export const DEGREES = Math.PI / 180;

/** Wysokość podłogi kabiny nad ziemią. */
export const CABIN_FLOOR_HEIGHT = zuraw.wysokosc_podlogi_kabiny;

/** Oś obrotu żurawia (na poziomie ziemi) w układzie kabiny. */
export const AXIS_IN_CABIN = {
  x: zuraw.kabina_na_lewo_od_wysiegnika,
  y: -CABIN_FLOOR_HEIGHT,
  z: zuraw.kabina_przed_osia,
} as const;

/** Przegub wysięgnika w układzie kabiny i długość wysięgnika. */
export const JIB = {
  pivot: {
    x: zuraw.kabina_na_lewo_od_wysiegnika,
    y: zuraw.wysiegnik.przegub_nad_podloga_kabiny,
    z: zuraw.kabina_przed_osia - zuraw.wysiegnik.przegub_przed_osia,
  },
  /** Odległość przegubu od osi obrotu, mierzona w poziomie. */
  pivotAhead: zuraw.wysiegnik.przegub_przed_osia,
  length: zuraw.wysiegnik.dlugosc,
} as const;

/** Zakresy i prędkości trzech funkcji żurawia. Kąty w radianach. */
export const MOTION = {
  slew: {
    speed: zuraw.obrot.predkosc * DEGREES,
    acceleration: zuraw.obrot.przyspieszenie * DEGREES,
    braking: zuraw.obrot.hamowanie * DEGREES,
  },
  reach: {
    min: zuraw.wysieg.min,
    max: zuraw.wysieg.max,
    speed: zuraw.wysieg.predkosc,
    acceleration: zuraw.wysieg.przyspieszenie,
  },
  hook: {
    min: zuraw.hak.min,
    max: zuraw.hak.max,
    speed: zuraw.hak.predkosc,
    acceleration: zuraw.hak.przyspieszenie,
  },
  start: {
    heading: zuraw.start.obrot * DEGREES,
    reach: zuraw.start.wysieg,
    hookHeight: zuraw.start.hak,
  },
} as const;

/** Punkt w układzie stoczni leżący w podanym kierunku (stopnie od bramy, w prawo) i odległości od osi żurawia. */
export function yardPoint(directionDegrees: number, distance: number): { x: number; z: number } {
  const angle = directionDegrees * DEGREES;
  return { x: Math.sin(angle) * distance, z: -Math.cos(angle) * distance };
}

/** Ładunek: wymiary oraz miejsce startu i celu w układzie stoczni. */
export const LOAD = {
  width: ladunek.szerokosc,
  length: ladunek.dlugosc,
  height: ladunek.wysokosc,
  start: yardPoint(ladunek.start.kierunek, ladunek.start.odleglosc),
  target: yardPoint(ladunek.cel.kierunek, ladunek.cel.odleglosc),
  positionTolerance: ladunek.tolerancja_polozenia,
  rotationTolerance: ladunek.tolerancja_obrotu * DEGREES,
} as const;

/** Odległości w otoczeniu opisane w 03_SCENY.md oraz położenia sąsiednich żurawi. */
export const SURROUNDINGS = {
  hallsLeft: otoczenie.hale_po_lewej,
  gateAhead: otoczenie.brama_na_wprost,
  quayRight: otoczenie.nabrzeze_po_prawej,
  cranes: otoczenie.inne_zurawie,
} as const;
