/**
 * Wiele prostych brył w jednej geometrii z kolorem zapisanym w wierzchołkach.
 *
 * Cała nieruchoma część sceny (kabina, otoczenie) trafia do kilku siatek z jednym
 * materiałem, więc karta graficzna rysuje ją kilkoma wywołaniami zamiast setkami
 * (04_WYMAGANIA_TECHNICZNE.md: mniej niż 100 wywołań rysowania).
 */
import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  CylinderGeometry,
  Euler,
  Matrix4,
  Quaternion,
  SphereGeometry,
  Vector3,
  type ColorRepresentation,
} from '@iwsdk/core';

/** Punkt albo rozmiar: [x, y, z] w metrach. */
export type Triple = readonly [number, number, number];

const UP = new Vector3(0, 1, 0);
const UNIT_SCALE = new Vector3(1, 1, 1);

export class ShapeBatch {
  private readonly positions: number[] = [];
  private readonly normals: number[] = [];
  private readonly colors: number[] = [];
  private readonly indices: number[] = [];

  private readonly matrix = new Matrix4();
  private readonly quaternion = new Quaternion();
  private readonly euler = new Euler();
  private readonly position = new Vector3();
  private readonly color = new Color();
  private readonly shift = new Vector3();

  /** Liczba trójkątów zebranych do tej pory. */
  get triangleCount(): number {
    return this.indices.length / 3;
  }

  /**
   * Przesunięcie dodawane do wszystkich brył zbieranych od tej chwili.
   * Pozwala opisać grupę brył we własnym układzie i postawić ją w innym miejscu.
   */
  setShift(x: number, y: number, z: number): this {
    this.shift.set(x, y, z);
    return this;
  }

  /**
   * Prostopadłościan o wymiarach `size` ze środkiem w `center`.
   * `rotation` to obrót w radianach wokół osi X, Y, Z (kolejność YXZ).
   */
  box(size: Triple, center: Triple, color: ColorRepresentation, rotation?: Triple): this {
    return this.add(new BoxGeometry(size[0], size[1], size[2]), center, color, rotation);
  }

  /** Prostopadłościan podany narożnikami: od `min` do `max`. */
  block(min: Triple, max: Triple, color: ColorRepresentation): this {
    return this.box(
      [max[0] - min[0], max[1] - min[1], max[2] - min[2]],
      [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2],
      color,
    );
  }

  /** Walec albo stożek ścięty o osi pionowej, ze środkiem w `center`. */
  cylinder(
    radiusTop: number,
    radiusBottom: number,
    height: number,
    center: Triple,
    color: ColorRepresentation,
    segments = 12,
    rotation?: Triple,
  ): this {
    return this.add(
      new CylinderGeometry(radiusTop, radiusBottom, height, segments),
      center,
      color,
      rotation,
    );
  }

  sphere(radius: number, center: Triple, color: ColorRepresentation, segments = 12): this {
    return this.add(
      new SphereGeometry(radius, segments, Math.max(6, Math.round(segments * 0.7))),
      center,
      color,
    );
  }

  /** Belka o przekroju kwadratowym między dwoma punktami (pręty kratownic, liny, słupy). */
  beam(from: Triple, to: Triple, thickness: number, color: ColorRepresentation): this {
    const start = new Vector3(from[0], from[1], from[2]);
    const direction = new Vector3(to[0], to[1], to[2]).sub(start);
    const length = direction.length();
    if (length < 1e-6) {
      return this;
    }
    this.quaternion.setFromUnitVectors(UP, direction.divideScalar(length));
    this.position.copy(start).addScaledVector(direction, length / 2);
    this.matrix.compose(this.position, this.quaternion, UNIT_SCALE);
    return this.append(new BoxGeometry(thickness, length, thickness), color);
  }

  /**
   * Graniastosłup o podstawie wypukłego wielokąta w planie (współrzędne x, z),
   * od wysokości `bottom` do `top`. Wierzchołki podstawy w dowolnym kierunku obiegu.
   */
  prism(
    outline: readonly (readonly [number, number])[],
    bottom: number,
    top: number,
    color: ColorRepresentation,
    topColor: ColorRepresentation = color,
  ): this {
    const count = outline.length;
    if (count < 3) {
      return this;
    }
    // Kierunek obiegu: dodatnie pole oznacza obieg zgodny z ruchem wskazówek zegara, patrząc z góry.
    let area = 0;
    for (let index = 0; index < count; index += 1) {
      const [x1, z1] = outline[index];
      const [x2, z2] = outline[(index + 1) % count];
      area += x1 * z2 - x2 * z1;
    }
    const points = area > 0 ? outline : [...outline].reverse();

    // Ściany boczne: po jednym czworokącie na krawędź podstawy.
    for (let index = 0; index < count; index += 1) {
      const [x1, z1] = points[index];
      const [x2, z2] = points[(index + 1) % count];
      this.quad([x1, bottom, z1], [x1, top, z1], [x2, top, z2], [x2, bottom, z2], color);
    }
    // Wierzch i spód: wachlarz trójkątów.
    for (let index = 1; index < count - 1; index += 1) {
      const [x0, z0] = points[0];
      const [x1, z1] = points[index];
      const [x2, z2] = points[index + 1];
      this.triangle([x0, top, z0], [x2, top, z2], [x1, top, z1], topColor);
      this.triangle([x0, bottom, z0], [x1, bottom, z1], [x2, bottom, z2], color);
    }
    return this;
  }

  /** Czworokąt płaski. Widoczny z tej strony, z której wierzchołki biegną przeciwnie do ruchu wskazówek zegara. */
  quad(a: Triple, b: Triple, c: Triple, d: Triple, color: ColorRepresentation): this {
    this.triangle(a, b, c, color);
    this.triangle(a, c, d, color);
    return this;
  }

  /**
   * Czworokąt płaski z osobnym kolorem w każdym narożniku: kolor przechodzi między nimi płynnie.
   * Widoczny z tej strony, z której wierzchołki biegną przeciwnie do ruchu wskazówek zegara.
   */
  quadShaded(
    corners: readonly [Triple, Triple, Triple, Triple],
    colors: readonly [
      ColorRepresentation,
      ColorRepresentation,
      ColorRepresentation,
      ColorRepresentation,
    ],
  ): this {
    const [a, b, c] = corners;
    const normal = new Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2])
      .cross(new Vector3(c[0] - a[0], c[1] - a[1], c[2] - a[2]))
      .normalize();
    const first = this.positions.length / 3;
    corners.forEach((point, index) => {
      this.positions.push(
        point[0] + this.shift.x,
        point[1] + this.shift.y,
        point[2] + this.shift.z,
      );
      this.normals.push(normal.x, normal.y, normal.z);
      this.color.set(colors[index]);
      this.colors.push(this.color.r, this.color.g, this.color.b);
    });
    this.indices.push(first, first + 1, first + 2, first, first + 2, first + 3);
    return this;
  }

  /**
   * Czworokąt płaski zwrócony w stronę wskazaną wektorem `toward`.
   * Wierzchołki podaje się po obwodzie, w dowolnym kierunku obiegu.
   */
  quadFacing(
    a: Triple,
    b: Triple,
    c: Triple,
    d: Triple,
    toward: Triple,
    color: ColorRepresentation,
  ): this {
    return facesToward(a, b, c, toward)
      ? this.quad(a, b, c, d, color)
      : this.quad(d, c, b, a, color);
  }

  /** Trójkąt zwrócony w stronę wskazaną wektorem `toward`. */
  triangleFacing(
    a: Triple,
    b: Triple,
    c: Triple,
    toward: Triple,
    color: ColorRepresentation,
  ): this {
    return facesToward(a, b, c, toward)
      ? this.triangle(a, b, c, color)
      : this.triangle(c, b, a, color);
  }

  triangle(a: Triple, b: Triple, c: Triple, color: ColorRepresentation): this {
    const normal = new Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2])
      .cross(new Vector3(c[0] - a[0], c[1] - a[1], c[2] - a[2]))
      .normalize();
    this.color.set(color);
    const first = this.positions.length / 3;
    for (const point of [a, b, c]) {
      this.positions.push(
        point[0] + this.shift.x,
        point[1] + this.shift.y,
        point[2] + this.shift.z,
      );
      this.normals.push(normal.x, normal.y, normal.z);
      this.colors.push(this.color.r, this.color.g, this.color.b);
    }
    this.indices.push(first, first + 1, first + 2);
    return this;
  }

  /** Dołącza gotową geometrię przesuniętą do `center` i obróconą o `rotation`. */
  add(
    geometry: BufferGeometry,
    center: Triple,
    color: ColorRepresentation,
    rotation?: Triple,
  ): this {
    if (rotation) {
      this.quaternion.setFromEuler(this.euler.set(rotation[0], rotation[1], rotation[2], 'YXZ'));
    } else {
      this.quaternion.identity();
    }
    this.matrix.compose(
      this.position.set(center[0], center[1], center[2]),
      this.quaternion,
      UNIT_SCALE,
    );
    return this.append(geometry, color);
  }

  /**
   * Przelicza kolor każdego zebranego dotąd wierzchołka. `paint` dostaje położenie, normalną
   * i kolor wierzchołka, a kolor zmienia w miejscu. Tak zapisuje się w wierzchołkach światło,
   * które się nie zmienia; bryły dodane później zostają nietknięte.
   */
  repaint(paint: (position: Vector3, normal: Vector3, color: Color) => void): this {
    const position = new Vector3();
    const normal = new Vector3();
    const color = new Color();
    for (let offset = 0; offset < this.positions.length; offset += 3) {
      position.fromArray(this.positions, offset);
      normal.fromArray(this.normals, offset);
      color.fromArray(this.colors, offset);
      paint(position, normal, color);
      color.toArray(this.colors, offset);
    }
    return this;
  }

  /** Tworzy geometrię ze wszystkich zebranych brył. */
  build(): BufferGeometry {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(this.positions), 3));
    geometry.setAttribute('normal', new BufferAttribute(new Float32Array(this.normals), 3));
    geometry.setAttribute('color', new BufferAttribute(new Float32Array(this.colors), 3));
    const vertexCount = this.positions.length / 3;
    geometry.setIndex(
      new BufferAttribute(
        vertexCount > 65535 ? new Uint32Array(this.indices) : new Uint16Array(this.indices),
        1,
      ),
    );
    geometry.computeBoundingSphere();
    geometry.computeBoundingBox();
    return geometry;
  }

  /** Przenosi wierzchołki geometrii do zbioru, stosując bieżącą macierz. Geometria jest zwalniana. */
  private append(geometry: BufferGeometry, color: ColorRepresentation): this {
    geometry.applyMatrix4(this.matrix);
    const position = geometry.getAttribute('position');
    const normal = geometry.getAttribute('normal');
    const index = geometry.getIndex();
    const first = this.positions.length / 3;
    this.color.set(color);

    for (let vertex = 0; vertex < position.count; vertex += 1) {
      this.positions.push(
        position.getX(vertex) + this.shift.x,
        position.getY(vertex) + this.shift.y,
        position.getZ(vertex) + this.shift.z,
      );
      this.normals.push(normal.getX(vertex), normal.getY(vertex), normal.getZ(vertex));
      this.colors.push(this.color.r, this.color.g, this.color.b);
    }
    if (index) {
      for (let item = 0; item < index.count; item += 1) {
        this.indices.push(first + index.getX(item));
      }
    } else {
      for (let vertex = 0; vertex < position.count; vertex += 1) {
        this.indices.push(first + vertex);
      }
    }
    geometry.dispose();
    return this;
  }
}

/** Czy trójkąt a, b, c (obieg przeciwny do ruchu wskazówek zegara) jest zwrócony w stronę `toward`. */
function facesToward(a: Triple, b: Triple, c: Triple, toward: Triple): boolean {
  const ux = b[0] - a[0];
  const uy = b[1] - a[1];
  const uz = b[2] - a[2];
  const vx = c[0] - a[0];
  const vy = c[1] - a[1];
  const vz = c[2] - a[2];
  const nx = uy * vz - uz * vy;
  const ny = uz * vx - ux * vz;
  const nz = ux * vy - uy * vx;
  return nx * toward[0] + ny * toward[1] + nz * toward[2] >= 0;
}
