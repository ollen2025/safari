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

// Hvad dyret spiser. Bruges i labyrinten, hvor dyret skal finde mad (eller vand).
export type Diet = 'meat' | 'plants' | 'fish';

export interface AnimalDef {
  world: WorldKey;
  diet: Diet;
  food?: string; // emoji for maden, hvis den skal være mere præcis end kosten (fx bambus til pandaen)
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
  elephant: { world: 'safari', diet: 'plants', name: 'en elefant', plural: 'elefanter' },
  giraffe: { world: 'safari', diet: 'plants', name: 'en giraf', plural: 'giraffer' },
  zebra: { world: 'safari', diet: 'plants', name: 'en zebra', plural: 'zebraer' },
  lion: { world: 'safari', diet: 'meat', name: 'en løve', plural: 'løver', variants: 2 },
  baboon: { world: 'safari', diet: 'plants', food: '🍌', name: 'en bavian', plural: 'bavianer' },
  hippo: { world: 'safari', diet: 'plants', name: 'en flodhest', plural: 'flodheste' },
  rhino: { world: 'safari', diet: 'plants', name: 'et næsehorn', plural: 'næsehorn' },
  buffalo: { world: 'safari', diet: 'plants', name: 'en bøffel', plural: 'bøfler' },
  ostrich: { world: 'safari', diet: 'plants', name: 'en struds', plural: 'strudse' },
  hyena: { world: 'safari', diet: 'meat', name: 'en hyæne', plural: 'hyæner' },
  gazelle: { world: 'safari', diet: 'plants', name: 'en gazelle', plural: 'gazeller' },
  gnu: { world: 'safari', diet: 'plants', name: 'en gnu', plural: 'gnuer' },
  crocodile: { world: 'safari', diet: 'fish', name: 'en krokodille', plural: 'krokodiller' },
  // Flagermus, der hænger med hovedet nedad under akacietræets krone
  flyingfox: { world: 'safari', diet: 'plants', name: 'en flyvende hund', plural: 'flyvende hunde', pose: 'hang', anchorY: 0.06, scale: 0.9 },

  tiger: { world: 'jungle', diet: 'meat', alsoIn: ['asia'], name: 'en tiger', plural: 'tigre' },
  leopard: { world: 'jungle', diet: 'meat', name: 'en træleopard', plural: 'træleoparder', pose: 'perch', anchorY: 0.55, scale: 1.2 },
  puma: { world: 'jungle', diet: 'meat', name: 'en puma', plural: 'pumaer' },
  snake: { world: 'jungle', diet: 'meat', name: 'en slange', plural: 'slanger', pose: 'hang', anchorY: 0.06 },
  okapi: { world: 'jungle', diet: 'plants', name: 'en okapi', plural: 'okapier' },
  gorilla: { world: 'jungle', diet: 'plants', food: '🍌', name: 'en gorilla', plural: 'gorillaer' },
  chimp: { world: 'jungle', diet: 'plants', food: '🍌', name: 'en chimpanse', plural: 'chimpanser' },
  parrot: { world: 'jungle', diet: 'plants', name: 'en papegøje', plural: 'papegøjer', pose: 'perch', anchorY: 0.65, scale: 0.9 },
  toucan: { world: 'jungle', diet: 'plants', name: 'en tukan', plural: 'tukaner', pose: 'perch', anchorY: 0.83, scale: 0.8 },
  sloth: { world: 'jungle', diet: 'plants', name: 'et dovendyr', plural: 'dovendyr', pose: 'hang', anchorY: 0.09 },

  polarbear: { world: 'ice', diet: 'meat', name: 'en isbjørn', plural: 'isbjørne' },
  penguin: { world: 'ice', diet: 'fish', name: 'en pingvin', plural: 'pingviner', scale: 0.75 },
  seal: { world: 'ice', diet: 'fish', name: 'en sæl', plural: 'sæler', scale: 0.85 },
  sealion: { world: 'ice', diet: 'fish', name: 'en søløve', plural: 'søløver', scale: 0.9 },
  puffin: { world: 'ice', diet: 'fish', name: 'en søpapegøje', plural: 'søpapegøjer', pose: 'perch', scale: 0.6 },
  walrus: { world: 'ice', diet: 'fish', name: 'en hvalros', plural: 'hvalrosser' },
  arcticfox: { world: 'ice', diet: 'meat', name: 'en polarræv', plural: 'polarræve', scale: 0.7 },
  reindeer: { world: 'ice', diet: 'plants', name: 'et rensdyr', plural: 'rensdyr' },
  orca: { world: 'ice', diet: 'fish', name: 'en spækhugger', plural: 'spækhuggere', pose: 'swim' },
  owl: { world: 'ice', diet: 'meat', name: 'en sneugle', plural: 'sneugler', pose: 'perch', scale: 0.65 },
  wolf: { world: 'ice', diet: 'meat', name: 'en ulv', plural: 'ulve', scale: 0.85 },
  mammoth: { world: 'ice', diet: 'plants', name: 'en mammut', plural: 'mammutter', scale: 1.15 }, // uddød, men en 4-årigs favorit
  leopardseal: { world: 'ice', diet: 'fish', name: 'en søleopard', plural: 'søleoparder' },

  kangaroo: { world: 'australia', diet: 'plants', name: 'en kænguru', plural: 'kænguruer' },
  koala: { world: 'australia', diet: 'plants', food: '🌿', name: 'en koala', plural: 'koalaer', pose: 'perch', anchorY: 0.92, scale: 0.75 },
  wombat: { world: 'australia', diet: 'plants', name: 'en wombat', plural: 'wombatter', scale: 0.7 },
  platypus: { world: 'australia', diet: 'meat', name: 'et næbdyr', plural: 'næbdyr', pose: 'swim' },
  emu: { world: 'australia', diet: 'plants', name: 'en emu', plural: 'emuer' },
  kookaburra: { world: 'australia', diet: 'meat', name: 'en latterfugl', plural: 'latterfugle', pose: 'perch', anchorY: 0.86, scale: 0.65 },
  tasdevil: { world: 'australia', diet: 'meat', name: 'en tasmansk djævel', plural: 'tasmanske djævle', scale: 0.6 },
  dingo: { world: 'australia', diet: 'meat', name: 'en dingo', plural: 'dingoer', scale: 0.85 },
  cockatoo: { world: 'australia', diet: 'plants', name: 'en kakadue', plural: 'kakaduer', pose: 'perch', anchorY: 0.79, scale: 0.7 },
  echidna: { world: 'australia', diet: 'meat', food: '🐜', name: 'et myrepindsvin', plural: 'myrepindsvin', scale: 0.55 },
  canetoad: { world: 'australia', diet: 'meat', name: 'en agatudse', plural: 'agatudser', scale: 0.35 },
  cassowary: { world: 'australia', diet: 'plants', name: 'en kasuar', plural: 'kasuarer' },

  spermwhale: { world: 'sea', diet: 'fish', name: 'en kaskelot', plural: 'kaskelotter', scale: 1.6, float: 0.9 },
  dolphin: { world: 'sea', diet: 'fish', name: 'en delfin', plural: 'delfiner', scale: 1.1, float: 1.3 },
  shark: { world: 'sea', diet: 'fish', name: 'en haj', plural: 'hajer', scale: 1.2, float: 1 },
  clownfish: { world: 'sea', diet: 'plants', name: 'en klovnefisk', plural: 'klovnefisk', scale: 0.45, float: 0.8 },
  manatee: { world: 'sea', diet: 'plants', name: 'en søko', plural: 'søkøer', scale: 1.1, float: 0.4 },
  octopus: { world: 'sea', diet: 'fish', name: 'en blæksprutte', plural: 'blæksprutter', scale: 0.7 },
  seaturtle: { world: 'sea', diet: 'plants', name: 'en havskildpadde', plural: 'havskildpadder', scale: 0.9, float: 0.9 },
  seahorse: { world: 'sea', diet: 'plants', name: 'en søhest', plural: 'søheste', pose: 'perch', anchorY: 0.85, scale: 0.6 },
  crab: { world: 'sea', diet: 'plants', name: 'en krabbe', plural: 'krabber', scale: 0.5 },
  jellyfish: { world: 'sea', diet: 'fish', name: 'en vandmand', plural: 'vandmænd', scale: 0.6, float: 1.6 },
  eel: { world: 'sea', diet: 'fish', name: 'en muræne', plural: 'muræner', pose: 'swim' }, // kigger op af hulen
  starfish: { world: 'sea', diet: 'fish', name: 'en søstjerne', plural: 'søstjerner', scale: 0.4 }, // ligger på bunden

  // "Gigantosaurus" som i tegnefilmen; den rigtige hedder giganotosaurus
  giganotosaurus: { world: 'dino', diet: 'meat', name: 'en gigantosaurus', plural: 'gigantosaurusser', scale: 1.45 },
  tyrannosaurus: { world: 'dino', diet: 'meat', name: 'en T-rex', plural: 'T-rexer', scale: 1.35 },
  spinosaurus: { world: 'dino', diet: 'fish', name: 'en spinosaurus', plural: 'spinosaurusser', scale: 1.45 },
  triceratops: { world: 'dino', diet: 'plants', name: 'en triceratops', plural: 'triceratopser', scale: 1.1 },
  stegosaurus: { world: 'dino', diet: 'plants', name: 'en stegosaurus', plural: 'stegosaurusser', scale: 1.1 },
  brachiosaurus: { world: 'dino', diet: 'plants', name: 'en brachiosaurus', plural: 'brachiosaurusser', scale: 1.6 },
  ankylosaurus: { world: 'dino', diet: 'plants', name: 'en ankylosaurus', plural: 'ankylosaurusser' },
  parasaurolophus: { world: 'dino', diet: 'plants', name: 'en parasaurolophus', plural: 'parasaurolophusser', scale: 1.1 },
  pachycephalosaurus: { world: 'dino', diet: 'plants', name: 'en pachycephalosaurus', plural: 'pachycephalosaurusser', scale: 0.8 },
  troodon: { world: 'dino', diet: 'meat', name: 'en troodon', plural: 'troodonner', scale: 0.55 },
  // Flyveøglerne flyver højt oppe på himlen
  pteranodon: { world: 'dino', diet: 'fish', name: 'en pteranodon', plural: 'pteranodonner', scale: 0.9, float: 2.2 },
  quetzalcoatlus: { world: 'dino', diet: 'meat', name: 'en quetzalcoatlus', plural: 'quetzalcoatlusser', float: 1.8 },

  reddeer: { world: 'europe', diet: 'plants', name: 'en kronhjort', plural: 'kronhjorte', scale: 1.15 },
  eagle: { world: 'europe', diet: 'meat', name: 'en ørn', plural: 'ørne', scale: 0.9, float: 2 }, // svæver på himlen
  sheep: { world: 'europe', diet: 'plants', name: 'et får', plural: 'får', scale: 0.75 },
  cow: { world: 'europe', diet: 'plants', name: 'en ko', plural: 'køer', scale: 1.1 },
  goat: { world: 'europe', diet: 'plants', name: 'en ged', plural: 'geder', scale: 0.75 },
  horse: { world: 'europe', diet: 'plants', name: 'en hest', plural: 'heste', scale: 1.15 },
  pig: { world: 'europe', diet: 'plants', name: 'en gris', plural: 'grise', scale: 0.7 },
  boar: { world: 'europe', diet: 'plants', name: 'et vildsvin', plural: 'vildsvin', scale: 0.8 },
  fox: { world: 'europe', diet: 'meat', name: 'en ræv', plural: 'ræve', scale: 0.65 },
  badger: { world: 'europe', diet: 'meat', name: 'en grævling', plural: 'grævlinger', scale: 0.6 },
  hedgehog: { world: 'europe', diet: 'meat', name: 'et pindsvin', plural: 'pindsvin', scale: 0.4 },
  squirrel: { world: 'europe', diet: 'plants', food: '🌰', name: 'et egern', plural: 'egern', pose: 'perch', anchorY: 0.95, scale: 0.6 },
  brownbear: { world: 'europe', diet: 'fish', name: 'en brunbjørn', plural: 'brunbjørne', scale: 1.1 },
  stork: { world: 'europe', diet: 'meat', name: 'en stork', plural: 'storke', scale: 0.85 },
  swan: { world: 'europe', diet: 'plants', name: 'en svane', plural: 'svaner', pose: 'swim' }, // svømmer i søen

  panda: { world: 'asia', diet: 'plants', name: 'en panda', plural: 'pandaer' },
  snowleopard: { world: 'asia', diet: 'meat', name: 'en sneleopard', plural: 'sneleoparder', pose: 'mountain' },
  otter: { world: 'asia', diet: 'fish', name: 'en dværgodder', plural: 'dværgoddere', pose: 'swim' }, // svømmer i floden
  slothbear: { world: 'asia', diet: 'meat', food: '🐜', name: 'en læbebjørn', plural: 'læbebjørne' },
  tapir: { world: 'asia', diet: 'plants', name: 'en tapir', plural: 'tapirer', scale: 0.95 },
  redpanda: { world: 'asia', diet: 'plants', name: 'en rød panda', plural: 'røde pandaer', pose: 'perch', anchorY: 0.71, scale: 0.65 },
  komodo: { world: 'asia', diet: 'meat', name: 'en komodovaran', plural: 'komodovaraner' },
  anteater: { world: 'asia', diet: 'meat', food: '🐜', name: 'en kæmpemyresluger', plural: 'kæmpemyreslugere' },
  pygmyhog: { world: 'asia', diet: 'plants', name: 'et dværgvildsvin', plural: 'dværgvildsvin', scale: 0.45 },
  galago: { world: 'asia', diet: 'meat', name: 'en galago', plural: 'galagoer', pose: 'perch', anchorY: 0.69, scale: 0.55 },
  aardvark: { world: 'asia', diet: 'meat', food: '🐜', name: 'et jordsvin', plural: 'jordsvin', scale: 0.85 },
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
