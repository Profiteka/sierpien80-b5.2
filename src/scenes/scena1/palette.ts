/**
 * Kolory sceny 1: świt nad stocznią. Kierunek wizualny według obrazów R1, R2, R4 i R9
 * z docs/ref/ (stonowane barwy, płaskie cieniowanie, różowo-fioletowe niebo).
 */
export const DAWN = {
  // Niebo, mgła i światło
  skyZenith: 0x6f7fc0,
  skyHigh: 0x9d9fd2,
  skyLow: 0xdcaec3,
  horizon: 0xeec0ae,
  sunGlow: 0xffdcae,
  sun: 0xfff2c2,
  lightSky: 0xd6ccf2,
  lightGround: 0xa8968a,
  lightSun: 0xffd3a4,

  // Teren
  ground: 0xb9aaa2,
  yard: 0xa79a97,
  slipway: 0xc5b7aa,
  road: 0xcbbdb1,
  square: 0xd2c4b6,
  joint: 0x978b86,
  rail: 0x5c524d,
  water: 0xaaa3ca,
  waterGlint: 0xf4d9c4,
  farShore: 0x8e87a8,

  // Budynki
  hallWall: 0xd0c7bb,
  hallRoof: 0x70809a,
  hallLantern: 0xa3b4c9,
  hallDoor: 0x505c6c,
  hallBand: 0x95a6ba,
  brick: 0xa3806f,
  office: 0xc9bca8,
  officeWindow: 0x6c7b93,
  city: 0xb6aaa7,
  cityRoof: 0x8b8596,
  tree: 0x61795f,
  lamp: 0x54575e,
  lampHead: 0xf5e3b5,

  // Statek, sekcje, podpory
  hullRed: 0xa5503c,
  hullGrey: 0x74839a,
  hullInside: 0x6b3a30,
  sectionRed: 0xa95943,
  sectionGrey: 0x7b889a,
  steel: 0x8d8f96,
  timber: 0xd7a65b,
  scaffold: 0xd9a441,

  // Żurawie
  craneBlue: 0x5f7e98,
  craneRust: 0xa9583c,
  craneGlass: 0xe6e2cf,
  ownJib: 0xd9a23c,
  ownBody: 0x58655d,
  rope: 0x2e2f33,
  hookBlock: 0xa9583c,
  hook: 0x3b3d42,

  // Kabina
  cabinFrame: 0x5f6b5c,
  cabinWall: 0x7f8c7a,
  cabinFloor: 0x3e4541,
  cabinCeiling: 0x6a7667,
  cabinDoor: 0x717e6d,
  console: 0x67735f,
  consoleTop: 0x57624f,
  consoleDark: 0x2d3432,
  seat: 0x8a4b3a,
  seatBase: 0x3a3f3c,
  dialFace: 0xe8dcc0,
  dialRim: 0x343a37,
  lampGlass: 0xefe6c8,
  sirenHandle: 0xb03a2e,
  arrow: 0xf2b441,

  // Sygnalista: postać stylizowana, bez rysów twarzy
  workerSuit: 0x3f5673,
  workerLegs: 0x2f3d52,
  workerSkin: 0xd9b08c,
  workerHelmet: 0xf2c230,
  workerGlove: 0xf5f1e6,
  signalFlag: 0xff6a1f,
  signalVest: 0xf2c230,
  signalSpot: 0xefe7d6,
} as const;

/** Kolory znacznika celu: rysowane bez cieniowania, żeby były widoczne z kabiny o każdej porze. */
export const MARKER = {
  target: 0xffd23f,
  help: 0xfff6c8,
  done: 0x63d58f,
} as const;
