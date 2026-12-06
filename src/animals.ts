import Phaser from 'phaser';

// Verdener med dyr, man kan køre rundt i. Startmenuens kort står i worlds.ts.
export type WorldKey = 'safari' | 'jungle' | 'ice' | 'australia' | 'sea' | 'dino' | 'europe' | 'asia';

export type AnimalKey =
  // Savannen
  | 'elephant'
  | 'giraffe'
  | 'zebra'
  | 'lion'
  | 'baboon'
  | 'hippo'
  | 'rhino'
  | 'buffalo'
  | 'ostrich'
  | 'hyena'
  | 'gazelle'
  | 'gnu'
  | 'crocodile'
  | 'flyingfox'
  // Junglen
  | 'tiger'
  | 'leopard'
  | 'puma'
  | 'snake'
  | 'okapi'
  | 'gorilla'
  | 'chimp'
  | 'parrot'
  | 'toucan'
  | 'sloth'
  // Isen
  | 'polarbear'
  | 'penguin'
  | 'seal'
  | 'sealion'
  | 'puffin'
  | 'walrus'
  | 'arcticfox'
  | 'reindeer'
  | 'orca'
  | 'owl'
  | 'wolf'
  | 'mammoth'
  | 'leopardseal'
  // Australien
  | 'kangaroo'
  | 'koala'
  | 'wombat'
  | 'platypus'
  | 'emu'
  | 'kookaburra'
  | 'tasdevil'
  | 'dingo'
  | 'cockatoo'
  | 'echidna'
  | 'canetoad'
  | 'cassowary'
  // Under vandet
  | 'spermwhale'
  | 'dolphin'
  | 'shark'
  | 'clownfish'
  | 'manatee'
  | 'octopus'
  | 'seaturtle'
  | 'seahorse'
  | 'crab'
  | 'jellyfish'
  | 'eel'
  | 'starfish'
  // Dinosaurer
  | 'giganotosaurus'
  | 'tyrannosaurus'
  | 'spinosaurus'
  | 'triceratops'
  | 'stegosaurus'
  | 'brachiosaurus'
  | 'ankylosaurus'
  | 'parasaurolophus'
  | 'pachycephalosaurus'
  | 'troodon'
  | 'pteranodon'
  | 'quetzalcoatlus'
  // Europa
  | 'reddeer'
  | 'eagle'
  | 'sheep'
  | 'cow'
  | 'goat'
  | 'horse'
  | 'pig'
  | 'boar'
  | 'fox'
  | 'badger'
  | 'hedgehog'
  | 'squirrel'
  | 'brownbear'
  | 'stork'
  | 'swan'
  // Asien (tigeren er også med, se `alsoIn`)
  | 'panda'
  | 'snowleopard'
  | 'otter'
  | 'slothbear'
  | 'tapir'
  | 'redpanda'
  | 'komodo'
  | 'anteater'
  | 'pygmyhog'
  | 'galago'
  | 'aardvark';

// Hvor dyret er: på jorden (standard), hængende under en gren, siddende oven på en gren (eller klippe),
// svømmende (kun i landskabets vand, fx spækhuggeren, eller i hulen under vandet, fx murænen),
// eller oppe på bjergene langt væk (fx sneleoparden), så man skal bruge kikkerten
export type Pose = 'ground' | 'hang' | 'perch' | 'swim' | 'mountain';

export interface AnimalDef {
  world: WorldKey;
  alsoIn?: WorldKey[]; // andre verdener, dyret også lever i. Tællingen er fælles.
  name: string; // "en elefant", siges af Abdul
  plural: string; // "elefanter", til "Nu har du fundet 3 elefanter"
  variants?: number; // antal tegninger, fx lion.svg og lion-2.svg (standard 1)
  pose?: Pose;
  // Hvor i tegningen (0 = top, 1 = bund) grenen er, for dyr i træer. For dyr på jorden er det fødderne (1).
  anchorY?: number;
  scale?: number; // størrelse i forhold til de andre dyr (standard 1)
  float?: number; // hvor højt over bunden dyret svømmer eller flyver, målt i normale dyrestørrelser (standard 0)
}

export const ANIMALS: Record<AnimalKey, AnimalDef> = {
  elephant: { world: 'safari', name: 'en elefant', plural: 'elefanter' },
  giraffe: { world: 'safari', name: 'en giraf', plural: 'giraffer' },
  zebra: { world: 'safari', name: 'en zebra', plural: 'zebraer' },
  lion: { world: 'safari', name: 'en løve', plural: 'løver', variants: 2 },
  baboon: { world: 'safari', name: 'en bavian', plural: 'bavianer' },
  hippo: { world: 'safari', name: 'en flodhest', plural: 'flodheste' },
  rhino: { world: 'safari', name: 'et næsehorn', plural: 'næsehorn' },
  buffalo: { world: 'safari', name: 'en bøffel', plural: 'bøfler' },
  ostrich: { world: 'safari', name: 'en struds', plural: 'strudse' },
  hyena: { world: 'safari', name: 'en hyæne', plural: 'hyæner' },
  gazelle: { world: 'safari', name: 'en gazelle', plural: 'gazeller' },
  gnu: { world: 'safari', name: 'en gnu', plural: 'gnuer' },
  crocodile: { world: 'safari', name: 'en krokodille', plural: 'krokodiller' },
  // Flagermus, der hænger med hovedet nedad under akacietræets krone
  flyingfox: { world: 'safari', name: 'en flyvende hund', plural: 'flyvende hunde', pose: 'hang', anchorY: 0.06, scale: 0.9 },

  tiger: { world: 'jungle', alsoIn: ['asia'], name: 'en tiger', plural: 'tigre' },
  leopard: { world: 'jungle', name: 'en træleopard', plural: 'træleoparder', pose: 'perch', anchorY: 0.55, scale: 1.2 },
  puma: { world: 'jungle', name: 'en puma', plural: 'pumaer' },
  snake: { world: 'jungle', name: 'en slange', plural: 'slanger', pose: 'hang', anchorY: 0.06 },
  okapi: { world: 'jungle', name: 'en okapi', plural: 'okapier' },
  gorilla: { world: 'jungle', name: 'en gorilla', plural: 'gorillaer' },
  chimp: { world: 'jungle', name: 'en chimpanse', plural: 'chimpanser' },
  parrot: { world: 'jungle', name: 'en papegøje', plural: 'papegøjer', pose: 'perch', anchorY: 0.65, scale: 0.9 },
  toucan: { world: 'jungle', name: 'en tukan', plural: 'tukaner', pose: 'perch', anchorY: 0.83, scale: 0.8 },
  sloth: { world: 'jungle', name: 'et dovendyr', plural: 'dovendyr', pose: 'hang', anchorY: 0.09 },

  polarbear: { world: 'ice', name: 'en isbjørn', plural: 'isbjørne' },
  penguin: { world: 'ice', name: 'en pingvin', plural: 'pingviner', scale: 0.75 },
  seal: { world: 'ice', name: 'en sæl', plural: 'sæler', scale: 0.85 },
  sealion: { world: 'ice', name: 'en søløve', plural: 'søløver', scale: 0.9 },
  puffin: { world: 'ice', name: 'en søpapegøje', plural: 'søpapegøjer', pose: 'perch', scale: 0.6 },
  walrus: { world: 'ice', name: 'en hvalros', plural: 'hvalrosser' },
  arcticfox: { world: 'ice', name: 'en polarræv', plural: 'polarræve', scale: 0.7 },
  reindeer: { world: 'ice', name: 'et rensdyr', plural: 'rensdyr' },
  orca: { world: 'ice', name: 'en spækhugger', plural: 'spækhuggere', pose: 'swim' },
  owl: { world: 'ice', name: 'en sneugle', plural: 'sneugler', pose: 'perch', scale: 0.65 },
  wolf: { world: 'ice', name: 'en ulv', plural: 'ulve', scale: 0.85 },
  mammoth: { world: 'ice', name: 'en mammut', plural: 'mammutter', scale: 1.15 }, // uddød, men en 4-årigs favorit
  leopardseal: { world: 'ice', name: 'en søleopard', plural: 'søleoparder' },

  kangaroo: { world: 'australia', name: 'en kænguru', plural: 'kænguruer' },
  koala: { world: 'australia', name: 'en koala', plural: 'koalaer', pose: 'perch', anchorY: 0.92, scale: 0.75 },
  wombat: { world: 'australia', name: 'en wombat', plural: 'wombatter', scale: 0.7 },
  platypus: { world: 'australia', name: 'et næbdyr', plural: 'næbdyr', pose: 'swim' },
  emu: { world: 'australia', name: 'en emu', plural: 'emuer' },
  kookaburra: { world: 'australia', name: 'en latterfugl', plural: 'latterfugle', pose: 'perch', anchorY: 0.86, scale: 0.65 },
  tasdevil: { world: 'australia', name: 'en tasmansk djævel', plural: 'tasmanske djævle', scale: 0.6 },
  dingo: { world: 'australia', name: 'en dingo', plural: 'dingoer', scale: 0.85 },
  cockatoo: { world: 'australia', name: 'en kakadue', plural: 'kakaduer', pose: 'perch', anchorY: 0.79, scale: 0.7 },
  echidna: { world: 'australia', name: 'et myrepindsvin', plural: 'myrepindsvin', scale: 0.55 },
  canetoad: { world: 'australia', name: 'en agatudse', plural: 'agatudser', scale: 0.35 },
  cassowary: { world: 'australia', name: 'en kasuar', plural: 'kasuarer' },

  spermwhale: { world: 'sea', name: 'en kaskelot', plural: 'kaskelotter', scale: 1.6, float: 0.9 },
  dolphin: { world: 'sea', name: 'en delfin', plural: 'delfiner', scale: 1.1, float: 1.3 },
  shark: { world: 'sea', name: 'en haj', plural: 'hajer', scale: 1.2, float: 1 },
  clownfish: { world: 'sea', name: 'en klovnefisk', plural: 'klovnefisk', scale: 0.45, float: 0.8 },
  manatee: { world: 'sea', name: 'en søko', plural: 'søkøer', scale: 1.1, float: 0.4 },
  octopus: { world: 'sea', name: 'en blæksprutte', plural: 'blæksprutter', scale: 0.7 },
  seaturtle: { world: 'sea', name: 'en havskildpadde', plural: 'havskildpadder', scale: 0.9, float: 0.9 },
  seahorse: { world: 'sea', name: 'en søhest', plural: 'søheste', pose: 'perch', anchorY: 0.85, scale: 0.6 },
  crab: { world: 'sea', name: 'en krabbe', plural: 'krabber', scale: 0.5 },
  jellyfish: { world: 'sea', name: 'en vandmand', plural: 'vandmænd', scale: 0.6, float: 1.6 },
  eel: { world: 'sea', name: 'en muræne', plural: 'muræner', pose: 'swim' }, // kigger op af hulen
  starfish: { world: 'sea', name: 'en søstjerne', plural: 'søstjerner', scale: 0.4 }, // ligger på bunden

  // "Gigantosaurus" som i tegnefilmen; den rigtige hedder giganotosaurus
  giganotosaurus: { world: 'dino', name: 'en gigantosaurus', plural: 'gigantosaurusser', scale: 1.45 },
  tyrannosaurus: { world: 'dino', name: 'en T-rex', plural: 'T-rexer', scale: 1.35 },
  spinosaurus: { world: 'dino', name: 'en spinosaurus', plural: 'spinosaurusser', scale: 1.45 },
  triceratops: { world: 'dino', name: 'en triceratops', plural: 'triceratopser', scale: 1.1 },
  stegosaurus: { world: 'dino', name: 'en stegosaurus', plural: 'stegosaurusser', scale: 1.1 },
  brachiosaurus: { world: 'dino', name: 'en brachiosaurus', plural: 'brachiosaurusser', scale: 1.6 },
  ankylosaurus: { world: 'dino', name: 'en ankylosaurus', plural: 'ankylosaurusser' },
  parasaurolophus: { world: 'dino', name: 'en parasaurolophus', plural: 'parasaurolophusser', scale: 1.1 },
  pachycephalosaurus: { world: 'dino', name: 'en pachycephalosaurus', plural: 'pachycephalosaurusser', scale: 0.8 },
  troodon: { world: 'dino', name: 'en troodon', plural: 'troodonner', scale: 0.55 },
  // Flyveøglerne flyver højt oppe på himlen
  pteranodon: { world: 'dino', name: 'en pteranodon', plural: 'pteranodonner', scale: 0.9, float: 2.2 },
  quetzalcoatlus: { world: 'dino', name: 'en quetzalcoatlus', plural: 'quetzalcoatlusser', float: 1.8 },

  reddeer: { world: 'europe', name: 'en kronhjort', plural: 'kronhjorte', scale: 1.15 },
  eagle: { world: 'europe', name: 'en ørn', plural: 'ørne', scale: 0.9, float: 2 }, // svæver på himlen
  sheep: { world: 'europe', name: 'et får', plural: 'får', scale: 0.75 },
  cow: { world: 'europe', name: 'en ko', plural: 'køer', scale: 1.1 },
  goat: { world: 'europe', name: 'en ged', plural: 'geder', scale: 0.75 },
  horse: { world: 'europe', name: 'en hest', plural: 'heste', scale: 1.15 },
  pig: { world: 'europe', name: 'en gris', plural: 'grise', scale: 0.7 },
  boar: { world: 'europe', name: 'et vildsvin', plural: 'vildsvin', scale: 0.8 },
  fox: { world: 'europe', name: 'en ræv', plural: 'ræve', scale: 0.65 },
  badger: { world: 'europe', name: 'en grævling', plural: 'grævlinger', scale: 0.6 },
  hedgehog: { world: 'europe', name: 'et pindsvin', plural: 'pindsvin', scale: 0.4 },
  squirrel: { world: 'europe', name: 'et egern', plural: 'egern', pose: 'perch', anchorY: 0.95, scale: 0.6 },
  brownbear: { world: 'europe', name: 'en brunbjørn', plural: 'brunbjørne', scale: 1.1 },
  stork: { world: 'europe', name: 'en stork', plural: 'storke', scale: 0.85 },
  swan: { world: 'europe', name: 'en svane', plural: 'svaner', pose: 'swim' }, // svømmer i søen

  panda: { world: 'asia', name: 'en panda', plural: 'pandaer' },
  snowleopard: { world: 'asia', name: 'en sneleopard', plural: 'sneleoparder', pose: 'mountain' },
  otter: { world: 'asia', name: 'en dværgodder', plural: 'dværgoddere', pose: 'swim' }, // svømmer i floden
  slothbear: { world: 'asia', name: 'en læbebjørn', plural: 'læbebjørne' },
  tapir: { world: 'asia', name: 'en tapir', plural: 'tapirer', scale: 0.95 },
  redpanda: { world: 'asia', name: 'en rød panda', plural: 'røde pandaer', pose: 'perch', anchorY: 0.71, scale: 0.65 },
  komodo: { world: 'asia', name: 'en komodovaran', plural: 'komodovaraner' },
  anteater: { world: 'asia', name: 'en kæmpemyresluger', plural: 'kæmpemyreslugere' },
  pygmyhog: { world: 'asia', name: 'et dværgvildsvin', plural: 'dværgvildsvin', scale: 0.45 },
  galago: { world: 'asia', name: 'en galago', plural: 'galagoer', pose: 'perch', anchorY: 0.69, scale: 0.55 },
  aardvark: { world: 'asia', name: 'et jordsvin', plural: 'jordsvin', scale: 0.85 },
};

export const ANIMAL_KEYS = Object.keys(ANIMALS) as AnimalKey[];

export function animalsIn(world: WorldKey): AnimalKey[] {
  return ANIMAL_KEYS.filter((key) => ANIMALS[key].world === world || ANIMALS[key].alsoIn?.includes(world));
}

// Et tilfældigt dyr på land eller i træerne. Dyr der kun svømmer, er med i landskabets vand,
// og dyr på bjergene sætter LookoutScene selv op på bjergene.
export function randomAnimal(world: WorldKey): AnimalKey {
  return Phaser.Utils.Array.GetRandom(animalsIn(world).filter((key) => poseOf(key) !== 'swim' && poseOf(key) !== 'mountain'));
}

export function poseOf(key: AnimalKey): Pose {
  return ANIMALS[key].pose ?? 'ground';
}

// Den verden, man valgte i startmenuen. Ligger i registry ligesom tællingen.
export function currentWorld(scene: Phaser.Scene): WorldKey {
  return scene.registry.get('world') ?? 'safari';
}

// Hvor mange af hvert dyr spilleren har fundet. Ligger i Phasers registry, som deles af alle scener.
export type Counts = Partial<Record<AnimalKey, number>>;

export function getCounts(scene: Phaser.Scene): Counts {
  return scene.registry.get('counts') ?? {};
}

// Sendes på game.events for hvert fundet dyr. Forælder-timeren lytter, så "start forfra" ikke påvirker den.
export const ANIMAL_COUNTED = 'animal-counted';

// Tæller et fundet dyr og returnerer det nye antal
export function countAnimal(scene: Phaser.Scene, key: AnimalKey): number {
  const counts = { ...getCounts(scene) };
  const count = (counts[key] ?? 0) + 1;
  counts[key] = count;
  scene.registry.set('counts', counts);
  scene.game.events.emit(ANIMAL_COUNTED, key);
  return count;
}
