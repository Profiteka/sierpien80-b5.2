/**
 * Ludzie w scenie 1: robotnicy przy pracy, grupy w etapie S1-3, pochód w stronę bramy
 * i tłum na placu w etapie S1-4 (03_SCENY.md). Miejsca, liczby i czasy są w
 * content/scena1-ludzie.json.
 *
 * Postacie są stylizowane i fikcyjne: bryły bez rysów twarzy, bez transparentów i znaków.
 * Wszystkie rysuje się instancjami: jedno wywołanie rysowania na postacie w pobliżu
 * i jedno na tłum w oddali (04_WYMAGANIA_TECHNICZNE.md).
 *
 * Trzy fazy:
 * - praca: ludzie stoją przy sekcjach, kadłubie i na drodze, kilku chodzi tam i z powrotem,
 * - grupy: każdy po chwili zwłoki idzie do swojej grupy i staje w kręgu; z hal dochodzą następni,
 * - pochód: grupy i ludzie wychodzący z hal dochodzą do drogi i idą nią w stronę bramy.
 *   Kolumna to ruchoma siatka miejsc; kto dojdzie do drogi, zajmuje najbliższe wolne miejsce.
 *   Na placu przed bramą przybywa sylwetek w oddali.
 *
 * Wszystko w układzie stoczni: początek w osi żurawia, −Z wskazuje bramę.
 */
import { Group } from '@iwsdk/core';
import data from '../../../content/scena1-ludzie.json';
import { FarCrowd, FigureCrowd, type FigureLook } from '../../engine/figure-crowd';
import { seededRandom } from '../../engine/random';
import { DAWN } from './palette';

export type PeoplePhase = 'work' | 'gather' | 'march';

const LOOK: FigureLook = {
  suit: DAWN.workerSuit,
  legs: DAWN.workerLegs,
  skin: DAWN.workerSkin,
  helmet: DAWN.workerHelmet,
  boots: DAWN.hook,
};

/** Wysokość stóp nad ziemią (m): tuż nad nawierzchniami placu, dróg i pochylni. */
const GROUND = 0.13;
const SQUARE_GROUND = 0.31;
/** Prędkość spokojnego chodu (m/s) i jej rozrzut między osobami. */
const WALK_SPEED = 1.35;
const WALK_SPREAD = 0.2;
/** Najszybszy obrót postaci w stronę kierunku ruchu (rad/s). */
const TURN_RATE = 5;
/** Odstęp osób w kręgu grupy (m) i promień pierwszego kręgu. */
const RING = { first: 1.15, step: 0.95, spacing: 0.95 } as const;
/** Kierunek marszu: w stronę bramy, czyli −Z. */
const NORTH = Math.PI;

const march = data.pochod;
const square = data.plac;

type Mode = 'hidden' | 'stand' | 'walk' | 'join' | 'column';
/** Co robi postać, gdy dojdzie do końca swojej drogi. */
type Arrival = 'stand' | 'pace' | 'join';

interface Person {
  /** Numer instancji w siatce tłumu. */
  readonly index: number;
  readonly scale: number;
  readonly pace: number;
  mode: Mode;
  x: number;
  z: number;
  heading: number;
  /** Sekundy do chwili, w której postać ruszy (albo pojawi się i ruszy). */
  wait: number;
  /** Punkty drogi, które zostały: x0, z0, x1, z1… */
  route: number[];
  arrival: Arrival;
  /** Punkt, na który postać patrzy, gdy stoi. */
  faceX: number;
  faceZ: number;
  /** Grupa z etapu S1-3 albo −1. */
  group: number;
  /** Miejsce w kolumnie pochodu. */
  row: number;
  column: number;
  jitterX: number;
  jitterZ: number;
  /** Drugi koniec odcinka, po którym postać chodzi tam i z powrotem. */
  backX: number;
  backZ: number;
}

interface GroupSpot {
  readonly x: number;
  readonly z: number;
  /** Miejsca w kręgach, od środka. */
  readonly slots: { x: number; z: number }[];
  taken: number;
  /** Droga z grupy do pochodu: x0, z0, x1, z1… */
  readonly toMarch: number[];
}

interface Source {
  readonly x: number;
  readonly z: number;
  readonly spreadX: number;
  readonly spreadZ: number;
  readonly every: number;
  readonly route: number[];
  timer: number;
}

export class People {
  /** Postacie w pobliżu i tłum w oddali; dziecko układu stoczni. */
  readonly object = new Group();

  private readonly random = seededRandom(1408);
  private readonly crowd: FigureCrowd;
  private readonly far: FarCrowd;
  private readonly people: Person[] = [];
  /** Wolne numery instancji, od największego: `pop()` oddaje najmniejszy. */
  private free: number[] = [];
  private readonly groups: GroupSpot[];
  private readonly sources: Source[];
  private readonly taken = new Set<number>();
  private phase: PeoplePhase | null = null;
  private marchSeconds = 0;

  constructor() {
    const capacity = data.limit_postaci;
    this.crowd = new FigureCrowd(capacity, LOOK, this.random);
    for (let index = 0; index < capacity; index += 1) {
      this.people.push({
        index,
        scale: 0.94 + this.random() * 0.12,
        pace: WALK_SPEED + (this.random() - 0.5) * 2 * WALK_SPREAD,
        mode: 'hidden',
        x: 0,
        z: 0,
        heading: 0,
        wait: 0,
        route: [],
        arrival: 'stand',
        faceX: 0,
        faceZ: 0,
        group: -1,
        row: 0,
        column: 0,
        jitterX: 0,
        jitterZ: 0,
        backX: 0,
        backZ: 0,
      });
    }
    this.groups = data.grupy.miejsca.map((group) => ({
      x: group.x,
      z: group.z,
      slots: ringSlots(group.x, group.z, group.ile, this.random),
      taken: 0,
      toMarch: group.do_pochodu.flat(),
    }));
    this.sources = march.zrodla.map((source) => ({
      x: source.x,
      z: source.z,
      spreadX: source.rozrzut[0],
      spreadZ: source.rozrzut[1],
      every: source.co_s,
      route: source.przez.flat(),
      timer: source.co_s * this.random(),
    }));
    this.far = new FarCrowd(squareSpots(this.random), LOOK, this.random);
    this.object.add(this.crowd.mesh, this.far.mesh);
    this.reset();
  }

  /** Ile postaci idzie w kolumnie pochodu albo do niej dochodzi. */
  get marching(): number {
    let count = 0;
    for (const person of this.people) {
      if (person.mode === 'column' || person.mode === 'join') {
        count += 1;
      }
    }
    return count;
  }

  /** Ile postaci widać w pobliżu. */
  get visible(): number {
    let count = 0;
    for (const person of this.people) {
      if (person.mode !== 'hidden') {
        count += 1;
      }
    }
    return count;
  }

  /** Część tłumu na placu, która już stoi (0–1). */
  get squareShare(): number {
    return this.far.capacity > 0 ? this.far.shown / this.far.capacity : 0;
  }

  /**
   * Przejście do fazy; dzieje się przy wygaszonym obrazie. `fresh`: scena zaczyna od tego
   * etapu, więc ludzie dostają stan, do jakiego doszliby sami. `elapsed`: tyle sekund fazy
   * ma już być za nimi.
   */
  setPhase(phase: PeoplePhase, fresh: boolean, elapsed = 0): void {
    if (phase === this.phase && !fresh) {
      return;
    }
    if (phase === 'work') {
      this.reset();
      this.startWork();
    } else if (phase === 'gather') {
      if (fresh || this.phase !== 'work') {
        this.reset();
        this.startWork();
      }
      this.startGathering();
    } else {
      if (fresh || this.phase === null) {
        this.reset();
        this.startWork();
        this.startGathering();
        this.settleGroups();
      }
      this.startMarch();
    }
    this.phase = phase;
    // Czas, który ma już być za ludźmi, mija w dużych krokach, bez rysowania.
    for (let left = elapsed; left > 0; left -= 0.25) {
      this.step(Math.min(0.25, left));
    }
    this.crowd.update(0);
  }

  update(deltaSeconds: number): void {
    this.step(deltaSeconds);
    this.crowd.update(deltaSeconds);
  }

  dispose(): void {
    this.crowd.dispose();
    this.far.dispose();
  }

  // ── Fazy ─────────────────────────────────────────────────────────────────────────────

  private reset(): void {
    for (const person of this.people) {
      person.mode = 'hidden';
      person.wait = 0;
      person.route = [];
      person.group = -1;
      this.crowd.hide(person.index);
      this.crowd.setWalking(person.index, 0);
    }
    this.free = this.people.map((person) => person.index).reverse();
    for (const group of this.groups) {
      group.taken = 0;
    }
    this.taken.clear();
    this.marchSeconds = 0;
    this.far.shown = 0;
    this.crowd.used = 0;
  }

  private take(): Person | null {
    const index = this.free.pop();
    if (index === undefined) {
      return null;
    }
    this.crowd.used = Math.max(this.crowd.mesh.count, index + 1);
    return this.people[index];
  }

  private release(person: Person): void {
    person.mode = 'hidden';
    person.route = [];
    this.crowd.hide(person.index);
    this.crowd.setWalking(person.index, 0);
    this.free.push(person.index);
  }

  /** Ludzie przy pracy: stoją przy swoich miejscach, kilku chodzi tam i z powrotem. */
  private startWork(): void {
    const { random } = this;
    for (const spot of data.praca.miejsca) {
      const group = this.groupIndex(spot.grupa);
      const placed: { x: number; z: number }[] = [];
      for (let count = 0; count < spot.ile; count += 1) {
        const person = this.take();
        if (!person) {
          return;
        }
        const place = scatter(spot.x, spot.z, spot.promien, placed, random);
        placed.push(place);
        person.x = place.x;
        person.z = place.z;
        person.faceX = spot.patrzy_na[0];
        person.faceZ = spot.patrzy_na[1];
        person.heading = Math.atan2(person.faceX - person.x, person.faceZ - person.z);
        person.group = group;
        // Droga do grupy omija to, co stoi między miejscem pracy a grupą.
        person.route = 'przez' in spot && spot.przez ? spot.przez.flat() : [];
        person.arrival = 'stand';
        this.stand(person);
      }
    }
    for (const walk of data.praca.spacery) {
      for (let count = 0; count < walk.ile; count += 1) {
        const person = this.take();
        if (!person) {
          return;
        }
        const share = random();
        const side = (count - (walk.ile - 1) / 2) * 0.9;
        person.x = walk.od[0] + (walk.do[0] - walk.od[0]) * share;
        person.z = walk.od[1] + (walk.do[1] - walk.od[1]) * share + side;
        person.backX = walk.od[0];
        person.backZ = walk.od[1] + side;
        person.route = [walk.do[0], walk.do[1] + side];
        person.arrival = 'pace';
        person.group = this.groupIndex(walk.grupa);
        person.heading = Math.atan2(walk.do[0] - walk.od[0], walk.do[1] - walk.od[1]);
        person.mode = 'walk';
        person.wait = 0;
        this.crowd.setWalking(person.index, 1);
        this.show(person);
      }
    }
  }

  /** Etap S1-3: każdy po chwili rusza do swojej grupy; z hal dochodzą następni. */
  private startGathering(): void {
    const { random } = this;
    const [from, to] = data.grupy.zwloka_s;
    for (const person of this.people) {
      if (person.mode === 'hidden') {
        continue;
      }
      // Droga, którą postać miała zapisaną (omijanie przeszkód), prowadzi do miejsca w grupie.
      const detour = person.arrival === 'pace' ? [] : person.route;
      this.sendToGroup(person, detour, from + random() * (to - from));
    }
    for (const entry of data.grupy.przybysze.miejsca) {
      for (let count = 0; count < entry.ile; count += 1) {
        const person = this.take();
        if (!person) {
          return;
        }
        person.x = entry.x + (random() - 0.5) * 1.2;
        person.z = entry.z + (random() - 0.5) * 3;
        person.group = this.groupIndex(entry.grupa);
        person.mode = 'hidden';
        this.sendToGroup(person, [], entry.od_s + random() * (entry.do_s - entry.od_s));
      }
    }
  }

  private sendToGroup(person: Person, detour: number[], wait: number): void {
    const group = this.freeGroup(person.group, person.x, person.z);
    const slot = group.slots[group.taken];
    group.taken += 1;
    person.group = this.groups.indexOf(group);
    person.route = [...detour, slot.x, slot.z];
    person.arrival = 'stand';
    person.faceX = group.x;
    person.faceZ = group.z;
    person.wait = wait;
    if (person.mode !== 'hidden') {
      // Do chwili wyruszenia postać stoi tam, gdzie pracowała.
      person.mode = 'stand';
      this.crowd.setWalking(person.index, 0);
    }
  }

  /** Stawia wszystkich w grupach, jakby etap S1-3 już minął. */
  private settleGroups(): void {
    for (const person of this.people) {
      if (person.route.length < 2 || (person.mode === 'hidden' && person.wait <= 0)) {
        continue;
      }
      person.x = person.route[person.route.length - 2];
      person.z = person.route[person.route.length - 1];
      person.route = [];
      person.wait = 0;
      person.heading = Math.atan2(person.faceX - person.x, person.faceZ - person.z);
      this.stand(person);
    }
  }

  /** Etap S1-4: kolumna już idzie drogą, a grupy i ludzie z hal do niej dochodzą. */
  private startMarch(): void {
    const { random } = this;
    this.marchSeconds = 0;
    this.taken.clear();

    // Ludzie z grup: po krótkiej zwłoce idą do drogi i zajmują miejsce w kolumnie.
    const [from, to] = march.zwloka_grup_s;
    for (const person of this.people) {
      if (person.mode === 'hidden' && person.wait <= 0) {
        continue;
      }
      const group = this.groups[person.group];
      person.route = group ? [...group.toMarch] : [];
      person.arrival = 'join';
      person.wait = from + random() * (to - from);
      if (person.mode !== 'hidden') {
        person.mode = 'stand';
        this.crowd.setWalking(person.index, 0);
      }
    }

    // Kolumna, która już idzie: rzędy między czołem a ogonem, gęstsze w środku.
    const rows = Math.round((march.ogon_na_starcie - march.czolo_na_starcie) / march.odstep_rzedow);
    for (let row = 0; row <= rows; row += 1) {
      const edge = Math.min(row, rows - row) / 6;
      const density = march.wypelnienie * Math.min(1, 0.45 + edge);
      for (let column = 0; column < march.kolumny; column += 1) {
        if (random() > density) {
          continue;
        }
        const person = this.take();
        if (!person) {
          break;
        }
        this.seat(person, row, column);
        person.mode = 'column';
        person.wait = 0;
        this.crowd.setWalking(person.index, 1);
        this.followColumn(person);
      }
    }

    // Ludzie, którzy są już w drodze od hal do pochodu.
    const routed = this.sources.filter((source) => source.route.length > 0);
    for (let count = 0; count < march.na_starcie_w_drodze && routed.length > 0; count += 1) {
      const source = routed[count % routed.length];
      const person = this.take();
      if (!person) {
        break;
      }
      const points = [source.x, source.z, ...source.route];
      const place = alongPath(points, random() * 0.92);
      person.x = place.x + (random() - 0.5) * 3;
      person.z = place.z + (random() - 0.5) * 3;
      person.route = points.slice(place.next * 2);
      person.arrival = 'join';
      person.heading = Math.atan2(person.route[0] - person.x, person.route[1] - person.z);
      person.wait = 0;
      person.mode = 'walk';
      this.crowd.setWalking(person.index, 1);
      this.show(person);
    }

    this.far.shown = this.far.capacity * square.na_starcie;
  }

  // ── Ruch ─────────────────────────────────────────────────────────────────────────────

  private step(deltaSeconds: number): void {
    if (this.phase === 'march') {
      this.marchSeconds += deltaSeconds;
      this.spawn(deltaSeconds);
      const share =
        square.na_starcie + (1 - square.na_starcie) * (this.marchSeconds / square.narastanie_s);
      this.far.shown = this.far.capacity * Math.min(1, share);
    }
    for (const person of this.people) {
      if (person.wait > 0) {
        person.wait -= deltaSeconds;
        if (person.wait > 0) {
          continue;
        }
        this.depart(person);
      }
      if (person.mode === 'walk') {
        this.walk(person, deltaSeconds);
      } else if (person.mode === 'join') {
        this.chase(person, deltaSeconds);
      } else if (person.mode === 'column') {
        this.followColumn(person);
      }
    }
  }

  /** Postać rusza w drogę; ukryta najpierw pojawia się w miejscu wyjścia. */
  private depart(person: Person): void {
    if (person.route.length >= 2) {
      if (person.mode === 'hidden') {
        person.heading = Math.atan2(person.route[0] - person.x, person.route[1] - person.z);
      }
      person.mode = 'walk';
      this.crowd.setWalking(person.index, 1);
      this.show(person);
    } else if (person.arrival === 'join') {
      if (person.mode === 'hidden') {
        person.heading = NORTH;
      }
      this.joinColumn(person);
    }
  }

  private walk(person: Person, deltaSeconds: number): void {
    const dx = person.route[0] - person.x;
    const dz = person.route[1] - person.z;
    const distance = Math.hypot(dx, dz);
    const stride = person.pace * deltaSeconds;
    if (distance <= stride) {
      person.x = person.route[0];
      person.z = person.route[1];
      person.route.splice(0, 2);
      if (person.route.length === 0) {
        this.arrive(person);
        return;
      }
    } else {
      person.x += (dx / distance) * stride;
      person.z += (dz / distance) * stride;
      this.turn(person, Math.atan2(dx, dz), deltaSeconds);
    }
    this.show(person);
  }

  private arrive(person: Person): void {
    if (person.arrival === 'stand') {
      person.heading = Math.atan2(person.faceX - person.x, person.faceZ - person.z);
      this.stand(person);
    } else if (person.arrival === 'pace') {
      // Zawraca i idzie na drugi koniec odcinka.
      const backX = person.backX;
      const backZ = person.backZ;
      person.backX = person.x;
      person.backZ = person.z;
      person.route = [backX, backZ];
      this.show(person);
    } else {
      this.joinColumn(person);
    }
  }

  /** Postać zajmuje najbliższe wolne miejsce w kolumnie i idzie do niego. */
  private joinColumn(person: Person): void {
    const { random } = this;
    const head = march.czolo_na_starcie - march.predkosc * this.marchSeconds;
    // Miejsce nieco za postacią: zanim do niego dojdzie, kolumna przesunie się do przodu.
    const base = Math.round((person.z + 2.5 - head) / march.odstep_rzedow);
    const wanted = person.x + (random() - 0.5) * 5;
    const columns = Array.from({ length: march.kolumny }, (_, column) => column).sort(
      (a, b) => Math.abs(columnX(a) - wanted) - Math.abs(columnX(b) - wanted),
    );
    for (let offset = 0; offset < 40; offset += 1) {
      // Kolejne rzędy: ten sam, potem o jeden dalej od czoła i o jeden bliżej, i tak dalej.
      const row = base + (offset % 2 === 0 ? -offset / 2 : (offset + 1) / 2);
      for (const column of columns) {
        if (!this.taken.has(slotKey(row, column))) {
          this.seat(person, row, column);
          person.mode = 'join';
          this.crowd.setWalking(person.index, 1);
          this.show(person);
          return;
        }
      }
    }
    // Brak miejsca w pobliżu: postać staje z boku i próbuje po chwili.
    person.mode = 'stand';
    person.wait = 1 + random() * 2;
    this.crowd.setWalking(person.index, 0);
  }

  private seat(person: Person, row: number, column: number): void {
    this.taken.add(slotKey(row, column));
    person.row = row;
    person.column = column;
    person.jitterX = (this.random() - 0.5) * 0.5;
    person.jitterZ = (this.random() - 0.5) * 0.7;
  }

  private slotZ(person: Person): number {
    return (
      march.czolo_na_starcie -
      march.predkosc * this.marchSeconds +
      person.row * march.odstep_rzedow +
      person.jitterZ
    );
  }

  /** Postać goni swoje miejsce w kolumnie. */
  private chase(person: Person, deltaSeconds: number): void {
    const targetX = columnX(person.column) + person.jitterX;
    const targetZ = this.slotZ(person);
    const dx = targetX - person.x;
    const dz = targetZ - person.z;
    const distance = Math.hypot(dx, dz);
    const stride = march.predkosc_dojscia * deltaSeconds;
    if (distance <= stride + 0.05) {
      person.mode = 'column';
      this.followColumn(person);
      return;
    }
    person.x += (dx / distance) * stride;
    person.z += (dz / distance) * stride;
    this.turn(person, Math.atan2(dx, dz), deltaSeconds);
    this.show(person);
  }

  private followColumn(person: Person): void {
    person.x = columnX(person.column) + person.jitterX;
    person.z = this.slotZ(person);
    if (person.z < march.koniec) {
      // Koniec drogi: postać wchodzi w tłum na placu i zwalnia miejsce dla następnych.
      this.taken.delete(slotKey(person.row, person.column));
      this.release(person);
      return;
    }
    person.heading = NORTH;
    this.show(person);
  }

  /** Nowi ludzie wychodzą z hal i zza żurawia, dopóki są wolne postacie. */
  private spawn(deltaSeconds: number): void {
    const { random } = this;
    for (const source of this.sources) {
      source.timer -= deltaSeconds;
      while (source.timer <= 0) {
        source.timer += source.every * (0.7 + random() * 0.6);
        const person = this.take();
        if (!person) {
          return;
        }
        person.x = source.x + (random() - 0.5) * 2 * source.spreadX;
        person.z = source.z + (random() - 0.5) * 2 * source.spreadZ;
        person.route = [...source.route];
        person.arrival = 'join';
        person.group = -1;
        person.wait = 0;
        if (person.route.length >= 2) {
          person.heading = Math.atan2(person.route[0] - person.x, person.route[1] - person.z);
          person.mode = 'walk';
          this.crowd.setWalking(person.index, 1);
          this.show(person);
        } else {
          person.heading = NORTH;
          this.joinColumn(person);
        }
      }
    }
  }

  // ── Pomocnicze ───────────────────────────────────────────────────────────────────────

  private stand(person: Person): void {
    person.mode = 'stand';
    this.crowd.setWalking(person.index, 0);
    this.show(person);
  }

  private show(person: Person): void {
    this.crowd.place(person.index, person.x, GROUND, person.z, person.heading, person.scale);
  }

  private turn(person: Person, wanted: number, deltaSeconds: number): void {
    const turn = Math.PI * 2;
    let difference = wanted - person.heading;
    difference -= turn * Math.round(difference / turn);
    const limit = TURN_RATE * deltaSeconds;
    person.heading += Math.min(limit, Math.max(-limit, difference));
  }

  private groupIndex(id: string): number {
    return data.grupy.miejsca.findIndex((group) => group.id === id);
  }

  /** Grupa o podanym numerze, a gdy jest pełna, najbliższa grupa z wolnym miejscem. */
  private freeGroup(preferred: number, x: number, z: number): GroupSpot {
    const wanted = this.groups[preferred];
    if (wanted && wanted.taken < wanted.slots.length) {
      return wanted;
    }
    let best: GroupSpot | null = null;
    let bestDistance = Infinity;
    for (const group of this.groups) {
      const distance = Math.hypot(group.x - x, group.z - z);
      if (group.taken < group.slots.length && distance < bestDistance) {
        best = group;
        bestDistance = distance;
      }
    }
    if (best) {
      return best;
    }
    // Wszystkie grupy pełne: największa dostaje dodatkowe miejsce na zewnętrznym kręgu.
    const largest = this.groups.reduce((a, b) => (b.slots.length > a.slots.length ? b : a));
    const angle = this.random() * Math.PI * 2;
    const radius = RING.first + RING.step * 3;
    largest.slots.push({
      x: largest.x + Math.sin(angle) * radius,
      z: largest.z + Math.cos(angle) * radius,
    });
    return largest;
  }
}

/** Położenie kolumny pochodu w poprzek drogi (m od osi drogi). */
function columnX(column: number): number {
  return (column - (march.kolumny - 1) / 2) * march.odstep_kolumn;
}

/** Numer miejsca w kolumnie pochodu; rzędy przed czołem mają numery ujemne. */
function slotKey(row: number, column: number): number {
  return (row + 100000) * 16 + column;
}

/** Miejsca w kręgach wokół środka grupy: najpierw krąg wewnętrzny, potem następne. */
function ringSlots(
  x: number,
  z: number,
  count: number,
  random: () => number,
): { x: number; z: number }[] {
  const slots: { x: number; z: number }[] = [];
  for (let ring = 0; slots.length < count; ring += 1) {
    const radius = RING.first + ring * RING.step;
    const onRing = Math.min(
      count - slots.length,
      Math.floor((Math.PI * 2 * radius) / RING.spacing),
    );
    const turn = random() * Math.PI * 2;
    for (let index = 0; index < onRing; index += 1) {
      const angle = turn + (index / onRing) * Math.PI * 2 + (random() - 0.5) * 0.25;
      const reach = radius + (random() - 0.5) * 0.3;
      slots.push({ x: x + Math.sin(angle) * reach, z: z + Math.cos(angle) * reach });
    }
  }
  return slots;
}

/** Losowe miejsce w kole, nie bliżej niż 0,8 m od miejsc już zajętych. */
function scatter(
  x: number,
  z: number,
  radius: number,
  placed: readonly { x: number; z: number }[],
  random: () => number,
): { x: number; z: number } {
  let place = { x, z };
  for (let attempt = 0; attempt < 12; attempt += 1) {
    const angle = random() * Math.PI * 2;
    const reach = Math.sqrt(random()) * radius;
    place = { x: x + Math.sin(angle) * reach, z: z + Math.cos(angle) * reach };
    const candidate = place;
    if (placed.every((other) => Math.hypot(other.x - candidate.x, other.z - candidate.z) > 0.8)) {
      break;
    }
  }
  return place;
}

/** Punkt w podanej części długości łamanej i numer następnego punktu łamanej. */
function alongPath(
  points: readonly number[],
  share: number,
): { x: number; z: number; next: number } {
  const lengths: number[] = [];
  let total = 0;
  for (let index = 0; index + 3 < points.length; index += 2) {
    const length = Math.hypot(
      points[index + 2] - points[index],
      points[index + 3] - points[index + 1],
    );
    lengths.push(length);
    total += length;
  }
  let left = total * share;
  for (let segment = 0; segment < lengths.length; segment += 1) {
    if (left <= lengths[segment] || segment === lengths.length - 1) {
      const part = lengths[segment] > 0 ? Math.min(1, left / lengths[segment]) : 0;
      const index = segment * 2;
      return {
        x: points[index] + (points[index + 2] - points[index]) * part,
        z: points[index + 1] + (points[index + 3] - points[index + 1]) * part,
        next: segment + 1,
      };
    }
    left -= lengths[segment];
  }
  return { x: points[0], z: points[1], next: 1 };
}

/** Miejsca sylwetek na placu przed bramą, w kolejności pojawiania się: od wejść w głąb placu. */
function squareSpots(random: () => number): { x: number; y: number; z: number; heading: number }[] {
  const area = (square.x1 - square.x0) * (square.z1 - square.z0);
  const cell = Math.sqrt(area / square.ile);
  const spots: { x: number; y: number; z: number; heading: number; order: number }[] = [];
  for (let x = square.x0 + cell / 2; x < square.x1; x += cell) {
    for (let z = square.z0 + cell / 2; z < square.z1; z += cell) {
      const spot = {
        x: x + (random() - 0.5) * cell * 0.8,
        y: SQUARE_GROUND,
        z: z + (random() - 0.5) * cell * 0.8,
        // Większość patrzy w stronę bramy, część w inne strony.
        heading: NORTH + (random() - 0.5) * 1.6,
        order: 0,
      };
      if (square.wolne.some((box) => inside(spot.x, spot.z, box))) {
        continue;
      }
      const nearest = Math.min(
        ...square.wejscia.map(([ex, ez]) => Math.hypot(spot.x - ex, spot.z - ez)),
      );
      spot.order = nearest + random() * 14;
      spots.push(spot);
    }
  }
  spots.sort((a, b) => a.order - b.order);
  return spots;
}

function inside(
  x: number,
  z: number,
  box: { x0: number; x1: number; z0: number; z1: number },
): boolean {
  return x >= box.x0 && x <= box.x1 && z >= box.z0 && z <= box.z1;
}
