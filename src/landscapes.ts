import Phaser from 'phaser';
import type { AnimalKey, WorldKey } from './animals';
import { LINES } from './lines';
import { drawJeepIcon, drawSubmarineIcon, type ButtonIcon } from './ui';
import {
  drawAcacia,
  drawAsianPine,
  drawBamboo,
  drawBillabong,
  drawBush,
  drawCoralTree,
  drawCycad,
  drawEucalyptus,
  drawFern,
  drawHill,
  drawIceHole,
  drawIceRock,
  drawFlowerBush,
  drawJungleTree,
  drawMountain,
  drawOak,
  drawPond,
  drawSeaCave,
  drawSeaweed,
  drawSnowDrift,
  drawSpinifex,
  drawSwamp,
  drawVolcano,
  drawWaterhole,
  type Weather,
} from './scenery';

type Draw = (scene: Phaser.Scene, x: number, y: number, scale?: number) => Phaser.GameObjects.Graphics;
type DrawWater = (scene: Phaser.Scene, x: number, y: number, width: number, height: number) => Phaser.GameObjects.Graphics;
type DrawHill = (scene: Phaser.Scene, x: number, y: number, width: number, height: number, color: number) => Phaser.GameObjects.Graphics;

// Dyr der ligger i vandet, så kun den øverste del (waterline) stikker op
export interface Swimmer {
  key: AnimalKey;
  dx: number; // i forhold til vandets midte
  dy: number;
  size: number;
  waterline: number;
  chance: number; // sandsynlighed for at den er der
}

// Abduls replikker, der handler om køretøjet ("Rejs dig op!" eller "Svøm ud og se!")
type VehicleLines = Record<
  'brake' | 'stoppedSeen' | 'stoppedNothing' | 'drive' | 'wake' | 'homeward' | 'backToSafari' | 'iceCreamDone',
  string[]
>;

// Det køretøj, man sidder i (jeep eller ubåd): farver, knapper og det Abdul siger
export interface Vehicle {
  body: number;
  trim: number; // vinduesramme og kant
  rivets: boolean; // nitter rundt om vinduet, som på en ubåd
  goIcon: ButtonIcon; // knappen "kør/sejl videre"
  exitIcon: ButtonIcon; // knappen "rejs dig op/svøm ud"
  lines: VehicleLines;
}

const JEEP: Vehicle = {
  body: 0x4a5530,
  trim: 0x2f3720,
  rivets: false,
  goIcon: drawJeepIcon,
  exitIcon: '🧍',
  lines: {
    brake: LINES.brake,
    stoppedSeen: LINES.stoppedSeen,
    stoppedNothing: LINES.stoppedNothing,
    drive: LINES.drive,
    wake: LINES.wake,
    homeward: LINES.homeward,
    backToSafari: LINES.backToSafari,
    iceCreamDone: LINES.iceCreamDone,
  },
};

const SUBMARINE: Vehicle = {
  body: 0xf2b705,
  trim: 0xa87a05,
  rivets: true,
  goIcon: drawSubmarineIcon,
  exitIcon: '🤿',
  lines: {
    brake: LINES.brakeSea,
    stoppedSeen: LINES.stoppedSeenSea,
    stoppedNothing: LINES.stoppedNothingSea,
    drive: LINES.driveSea,
    wake: LINES.wakeSea,
    homeward: LINES.homewardSea,
    backToSafari: LINES.backToSafariSea,
    iceCreamDone: LINES.iceCreamDoneSea,
  },
};

// Nogle af bakkerne langt væk er vulkaner
function drawHillOrVolcano(scene: Phaser.Scene, x: number, y: number, width: number, height: number, color: number) {
  return Math.random() < 0.35 ? drawVolcano(scene, x, y, width, height) : drawHill(scene, x, y, width, height, color);
}

// Nogle af bakkerne langt væk (en andel `chance`) er høje bjerge med sne på toppen (Alperne, Himalaya)
function hillOrMountain(chance: number): DrawHill {
  return (scene, x, y, width, height, color) =>
    Math.random() < chance ? drawMountain(scene, x, y, width, height) : drawHill(scene, x, y, width, height, color);
}

// Labyrintens vægge: fyldfarve, mørk kant og små prikker ovenpå (blomster, sne, bambusled osv.)
export interface MazeWall {
  fill: number;
  edge: number;
  dots: number[];
}

// Alt det, der gør en verden forskellig fra de andre: farver, træer, vand og Abduls velkomst
export interface Landscape {
  sky: number;
  sun: boolean;
  weather?: Weather; // sne eller bobler, der bevæger sig hen over billedet
  vehicle: Vehicle;
  beach?: boolean; // iskiosken ligger oppe på en strand, og ubåden skal op til overfladen
  hill: number; // bakker langt væk, set fra bilen
  farHill: DrawHill; // hvordan bakkerne langt væk tegnes
  lookoutHill: number; // bakker set stående
  ground: number;
  haze: number; // lyst bånd ved horisonten
  tree: Draw;
  bush: Draw;
  water: DrawWater;
  driveTrees: number; // træer i baggrunden, når man kører
  lookoutTrees: number;
  swimmers: Swimmer[];
  drinkers: AnimalKey[]; // dyr der drikker ved vandet
  intro: string[];
  mazeWall: MazeWall;
  mazeWater: boolean; // om dyrene kan skulle finde vand i labyrinten (ikke under vandet)
}

export const LANDSCAPES: Record<WorldKey, Landscape> = {
  safari: {
    sky: 0x8fd3f4,
    sun: true,
    vehicle: JEEP,
    hill: 0xa3b18a,
    farHill: drawHill,
    lookoutHill: 0xb5c99a,
    ground: 0xe9c46a,
    haze: 0xf0d58c,
    tree: drawAcacia,
    bush: drawBush,
    water: drawWaterhole,
    driveTrees: 4,
    lookoutTrees: 14,
    swimmers: [
      { key: 'hippo', dx: -60, dy: 10, size: 110, waterline: 0.55, chance: 1 },
      { key: 'crocodile', dx: 110, dy: 16, size: 160, waterline: 0.45, chance: 0.6 },
    ],
    drinkers: ['elephant', 'zebra', 'buffalo', 'giraffe', 'gnu', 'gazelle'],
    intro: LINES.intro,
    mazeWall: { fill: 0x6a994e, edge: 0x4f7a3a, dots: [0xa3b18a] }, // tornede buske
    mazeWater: true,
  },
  jungle: {
    sky: 0xb7e4c7,
    sun: false,
    vehicle: JEEP,
    hill: 0x2d6a4f,
    farHill: drawHill,
    lookoutHill: 0x40916c,
    ground: 0x7c9a54,
    haze: 0x95b98a,
    tree: drawJungleTree,
    bush: drawFern,
    water: drawPond,
    driveTrees: 7,
    lookoutTrees: 22,
    swimmers: [],
    drinkers: ['tiger', 'okapi', 'gorilla', 'puma'],
    intro: LINES.introJungle,
    mazeWall: { fill: 0x2d6a4f, edge: 0x1b4332, dots: [0x95d5b2] }, // tæt jungle
    mazeWater: true,
  },
  ice: {
    sky: 0xcaf0f8,
    sun: true,
    weather: 'snow',
    vehicle: JEEP,
    hill: 0xe3f2fa,
    farHill: drawHill,
    lookoutHill: 0xeef7fb,
    ground: 0xf5fbfd,
    haze: 0xe0f1f8,
    tree: drawIceRock,
    bush: drawSnowDrift,
    water: drawIceHole,
    driveTrees: 3,
    lookoutTrees: 10,
    swimmers: [
      { key: 'seal', dx: -70, dy: 12, size: 110, waterline: 0.6, chance: 1 },
      { key: 'orca', dx: 100, dy: 18, size: 170, waterline: 0.5, chance: 0.7 },
      { key: 'leopardseal', dx: 10, dy: 30, size: 130, waterline: 0.6, chance: 0.35 },
    ],
    drinkers: ['polarbear', 'penguin', 'walrus', 'sealion'],
    intro: LINES.introIce,
    mazeWall: { fill: 0x8ecae6, edge: 0x5fa8d3, dots: [0xffffff] }, // isblokke med sne
    mazeWater: true,
  },
  australia: {
    sky: 0x7cc6ee,
    sun: true,
    vehicle: JEEP,
    hill: 0xb5532c, // røde klipper langt væk
    farHill: drawHill,
    lookoutHill: 0xc8693f,
    ground: 0xd9824a, // rødt sand
    haze: 0xe8a66c,
    tree: drawEucalyptus,
    bush: drawSpinifex,
    water: drawBillabong,
    driveTrees: 4,
    lookoutTrees: 12,
    swimmers: [{ key: 'platypus', dx: -40, dy: 14, size: 120, waterline: 0.58, chance: 1 }],
    drinkers: ['kangaroo', 'emu', 'dingo', 'wombat'],
    intro: LINES.introAustralia,
    mazeWall: { fill: 0xa0522d, edge: 0x6b2f17, dots: [0xc8693f] }, // røde klipper
    mazeWater: true,
  },
  // Under vandet: "himlen" er havet, jorden er sandbunden, og man sidder i en gul ubåd
  sea: {
    sky: 0x1f7fbf,
    sun: false,
    weather: 'bubbles',
    vehicle: SUBMARINE,
    beach: true,
    hill: 0x2a6f97, // rev langt væk
    farHill: drawHill,
    lookoutHill: 0x3d85b0,
    ground: 0xe6d3a3,
    haze: 0xa9c9c4,
    tree: drawCoralTree,
    bush: drawSeaweed,
    water: drawSeaCave,
    driveTrees: 4,
    lookoutTrees: 12,
    swimmers: [{ key: 'eel', dx: 0, dy: 10, size: 120, waterline: 0.55, chance: 1 }],
    drinkers: ['crab', 'octopus', 'seaturtle'],
    intro: LINES.introSea,
    mazeWall: { fill: 0xf28482, edge: 0xc25b5b, dots: [0xffd6a5, 0xf6bd60] }, // koralrev
    mazeWater: false,
  },
  // Dinosaurernes land: varm, diset himmel, vulkaner og en sump, hvor spinosaurus vader
  dino: {
    sky: 0xffd6a5,
    sun: true,
    vehicle: JEEP,
    hill: 0x7f8f5a,
    farHill: drawHillOrVolcano,
    lookoutHill: 0x8fa066,
    ground: 0x8fb35a,
    haze: 0xc6d49a,
    tree: drawCycad,
    bush: drawFern,
    water: drawSwamp,
    driveTrees: 5,
    lookoutTrees: 16,
    swimmers: [{ key: 'spinosaurus', dx: -40, dy: 14, size: 120, waterline: 0.5, chance: 0.8 }],
    drinkers: ['triceratops', 'stegosaurus', 'brachiosaurus', 'parasaurolophus', 'ankylosaurus'],
    intro: LINES.introDino,
    mazeWall: { fill: 0x386641, edge: 0x1f3d24, dots: [0x6a994e] }, // bregner
    mazeWater: true,
  },
  // Europa: grønne marker, egetræer med egern, snedækkede bjerge og en sø med svaner
  europe: {
    sky: 0x9fd8f5,
    sun: true,
    vehicle: JEEP,
    hill: 0x6a994e,
    farHill: hillOrMountain(0.4),
    lookoutHill: 0x7fb069,
    ground: 0x9cc96b,
    haze: 0xc5e0a5,
    tree: drawOak,
    bush: drawFlowerBush,
    water: drawPond,
    driveTrees: 5,
    lookoutTrees: 16,
    swimmers: [
      { key: 'swan', dx: -60, dy: 10, size: 100, waterline: 0.62, chance: 1 },
      { key: 'swan', dx: 70, dy: 16, size: 90, waterline: 0.62, chance: 0.5 },
    ],
    drinkers: ['cow', 'horse', 'reddeer', 'sheep', 'goat', 'stork'],
    intro: LINES.introEurope,
    mazeWall: { fill: 0x2f6b3a, edge: 0x1d4526, dots: [0xe63946, 0xffffff] }, // hække med blomster
    mazeWater: true,
  },
  // Asien: bambus, fyrretræer med røde pandaer, en flod med dværgoddere og Himalayas bjerge, hvor sneleoparden bor
  asia: {
    sky: 0xa9d8ee,
    sun: true,
    vehicle: JEEP,
    hill: 0x5f8d4e,
    farHill: hillOrMountain(0.55),
    lookoutHill: 0x74a35f,
    ground: 0x8fbf6a,
    haze: 0xc2dda6,
    tree: drawAsianPine,
    bush: drawBamboo,
    water: drawPond,
    driveTrees: 5,
    lookoutTrees: 16,
    swimmers: [
      { key: 'otter', dx: -80, dy: 8, size: 90, waterline: 0.62, chance: 1 },
      { key: 'otter', dx: -20, dy: 18, size: 80, waterline: 0.62, chance: 0.7 },
      { key: 'tapir', dx: 90, dy: 14, size: 130, waterline: 0.55, chance: 0.4 }, // tapirer elsker at bade
    ],
    drinkers: ['tiger', 'panda', 'slothbear', 'pygmyhog', 'tapir'],
    intro: LINES.introAsia,
    mazeWall: { fill: 0x9bbf4d, edge: 0x5f7d2a, dots: [0x5f7d2a] }, // bambus med led
    mazeWater: true,
  },
};
