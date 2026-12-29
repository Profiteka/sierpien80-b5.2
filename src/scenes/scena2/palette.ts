/**
 * Kolory sceny 2: zmierzch pod bramą. Kierunek wizualny według obrazów R5 i R8 z docs/ref/:
 * granatowe niebo z łuną nad stocznią, ciepłe światło lamp i żarówek, stonowane barwy,
 * płaskie cieniowanie. Kolory brył są kolorami powierzchni w świetle białym; światło
 * zmierzchu dokłada do nich src/scenes/scena2/light.ts.
 */
export const DUSK = {
  // Niebo i mgła
  skyZenith: 0x0d1736,
  skyHigh: 0x18275a,
  skyLow: 0x3a3a7c,
  horizon: 0x4a4384,
  glowHigh: 0x8a4f86,
  glowLow: 0xe08a5c,
  fog: 0x1b2248,

  // Światło: niebo, łuna i lampy (barwy światła, nie powierzchni)
  lightSky: 0x5d79c8,
  lightGlow: 0xb86a6a,
  lightWarm: 0xffc37a,
  lightStreet: 0xffb166,
  lightWindow: 0xffd28a,
  lightBulbs: 0xffd9a8,

  // Elementy świecące: rysowane bez cieniowania
  lampGlass: 0xffe2a6,
  window: 0xffd58f,
  windowDim: 0xd9a25e,
  farWindow: 0xe8b56c,
  bulbs: [0xff5a4a, 0xffc93c, 0x5fd16a, 0x4aa8ff, 0xff8a3c, 0xf46acb] as const,

  // Teren
  asphalt: 0x6b6d75,
  paving: 0x86838a,
  kerb: 0xa9a59c,
  yardRoad: 0x62646b,
  yardGround: 0x55524f,

  // Brama, mur, słupy
  gateSteel: 0x4d5a66,
  gateFrame: 0x414d58,
  post: 0xb7b0a4,
  postCap: 0x9b948a,
  wall: 0xa59e94,
  wallCap: 0x8a847b,
  lanternMetal: 0x2f3338,

  // Wystrój bramy: kwiaty i dwie ramy z nieczytelnym wypełnieniem
  flowers: [0xd8363c, 0xf3eee2, 0xe8859f, 0xf1c443, 0xe98b3c, 0xb24c8c] as const,
  flowerStems: 0x3f6b3a,
  flowerPaper: 0xcfc6ae,
  pictureFrame: 0x7d5c33,
  pictureBack: 0x3a2f28,
  pictureFill: [0x6e5747, 0xb7996a, 0x55607a, 0xcdbf9c] as const,

  // Biuro przepustek, płyty, głośniki
  office: 0xc2b8a6,
  officePlinth: 0x8f887d,
  officeRoof: 0x4a5160,
  officeFrame: 0x5a4a3c,
  door: 0x4b5563,
  step: 0x9a948a,
  board: 0xf1e7cd,
  boardEdge: 0xbfae8a,
  boardLine: 0x6e5a4a,
  pole: 0x5a5f66,
  horn: 0xa7adb3,
  hornInside: 0x3a3e44,

  // Tło: sylwetki stoczni i miasta
  silhouette: 0x232a4a,
  silhouetteFar: 0x2c3158,
  hull: 0x3a2f45,
  hullTop: 0x2a3050,
  city: 0x20264a,

  // Stoczniowcy za bramą: te same kolory co w scenie 1 (kaski i kombinezony bez oznaczeń)
  workerSuit: 0x3f5673,
  workerLegs: 0x2f3d52,
  workerHelmet: 0xf2c230,
  workerBoots: 0x3b3d42,

  // Postacie przed bramą: stylizowane, bez rysów twarzy
  skin: 0xd9b08c,
  hairDark: 0x3a2f28,
  hairBrown: 0x5a4636,
  shoes: 0x2c2a2a,
  stockings: 0xc7a98c,
  tops: [
    0x8a8f99, 0x6f7a8c, 0x9a8e7a, 0x7a6a5a, 0x5f6f66, 0xb9b3a3, 0x8f5f55, 0x4f5d78, 0xc9c2b0,
    0x6a5a70, 0x7d8a94, 0xa39a86,
  ] as const,
  bottoms: [0x3f4654, 0x4a443e, 0x55595f, 0x2f3a4a, 0x6b655a, 0x5a4f4a] as const,
  skirts: [0x7d5a5a, 0x59667a, 0x8a8068, 0x4f5f58, 0x6a5f78, 0x3f4654, 0x9a8f80] as const,
} as const;
