import Phaser from 'phaser';
import { Abdul } from '../abdul';
import { addAnimalImage } from '../animalArt';
import { ANIMALS, animalsIn, currentWorld, getCounts, type AnimalKey, type Diet } from '../animals';
import { LANDSCAPES, type Landscape } from '../landscapes';
import { line, LINES } from '../lines';
import { loadMazeLevel, Maze, MAZE_LEVELS, placeStartAndGoals, type Cell, type Direction } from '../maze';
import { addWeather } from '../scenery';
import { playAnimalSound } from '../sound';
import { addKeyBadge, makeButton, popIn } from '../ui';

// Labyrinten fylder et kvadrat til højre. Til venstre står Abdul og et kort med dyret og dets mål.
const AREA = { left: 475, top: 50, size: 630 };
const PANEL = { x: 235, y: 235, w: 330, h: 270 };
const MOVE_MS = 150;
const HINT_DELAY_MS = 10_000; // så længe dyret skal stå stille, før vejen lyser op
const HINT_STEPS = 3;
const BOTH_CHANCE = 0.4; // hvor tit en labyrint har både mad og vand, når sværhedsgraden tillader det
const FOOD_ICON: Record<Diet, string> = { meat: '🍖', plants: '🌿', fish: '🐟' };
const KEY_LABELS = '123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ'; // tasterne ved dyrene i dyrevalget, som i kikkerten
const NEW_ANIMAL_KEY = '2'; // samme tast som 🐾 efter en klaret labyrint
const KEY_DIRECTIONS: Record<string, Direction> = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'up',
  ArrowDown: 'down',
};

type GoalKind = 'food' | 'water';

interface Goal {
  kind: GoalKind;
  cell: Cell;
  marker: Phaser.GameObjects.Container;
  panelIcon: Phaser.GameObjects.Container;
  reached: boolean;
}

// Labyrinten: først vælger man et af de dyr, man har fundet i verdenen, og så hjælper man det
// gennem labyrinten med piletasterne hen til mad eller vand (eller begge dele).
export class MazeScene extends Phaser.Scene {
  private land!: Landscape;
  private abdul!: Abdul;
  private animal?: AnimalKey;
  private maze!: Maze;
  private cellSize = 0;
  private position: Cell = { col: 0, row: 0 };
  private sprite!: Phaser.GameObjects.Image;
  private goals: Goal[] = [];
  private moving = false;
  private queued?: Direction;
  private finished = false;
  private leaving = false;
  private hintTimer?: Phaser.Time.TimerEvent;
  private hintMarks: Phaser.GameObjects.Arc[] = [];
  // Knapper der kan vælges med en tast: dyrene i dyrevalget, 🐾 under spillet og 1, 2, 3 når labyrinten er klaret
  private keyButtons = new Map<string, Phaser.GameObjects.Container>();
  private newAnimalButton?: Phaser.GameObjects.Container;

  constructor() {
    super('Maze');
  }

  create(data: { animal?: AnimalKey }) {
    // Scenen genbruges (også når man tager en labyrint til), så alt nulstilles her
    this.animal = data.animal;
    this.goals = [];
    this.moving = false;
    this.queued = undefined;
    this.finished = false;
    this.leaving = false;
    this.hintTimer = undefined;
    this.hintMarks = [];
    this.keyButtons = new Map();
    this.newAnimalButton = undefined;
    this.land = LANDSCAPES[currentWorld(this)];
    this.cameras.main.fadeIn(400);

    this.drawBackdrop();
    makeButton(this, 58, 40, '🏠', 0xffffff, () => this.leave('Menu'), 32);
    this.abdul = new Abdul(this, 150, 620, 0.75);
    this.input.keyboard?.on('keydown', (event: KeyboardEvent) => this.onKey(event));

    if (this.animal) this.startMaze(this.animal);
    else this.showAnimalPicker();
  }

  private drawBackdrop() {
    const land = this.land;
    this.add.rectangle(640, 360, 1280, 720, land.ground);
    this.add.rectangle(AREA.left / 2, 170, AREA.left, 340, land.sky);
    if (land.sun) this.add.circle(250, 55, 32, 0xffd23f);
    this.add.rectangle(AREA.left / 2, 345, AREA.left, 30, land.haze);
    if (land.weather) addWeather(this, land.weather, { x: 0, y: -10, width: 1280, height: 730 }, 40).forEach((p) => p.setDepth(6));
  }

  private cellCenter(cell: Cell) {
    return {
      x: AREA.left + (cell.col + 0.5) * this.cellSize,
      y: AREA.top + (cell.row + 0.5) * this.cellSize,
    };
  }

  // ---- Vælg dyr ----

  private showAnimalPicker() {
    const world = currentWorld(this);
    const counts = getCounts(this);
    const found = animalsIn(world).filter((key) => (counts[key] ?? 0) > 0);
    const centerX = AREA.left + AREA.size / 2;
    const centerY = AREA.top + AREA.size / 2;

    if (found.length === 0) {
      this.abdul.say(line(LINES.mazeNoAnimals));
      // Knappen kører direkte på safari i samme verden
      const drive = makeButton(this, centerX, centerY, this.land.vehicle.goIcon, 0x52b788, () => this.leave('Drive'));
      addKeyBadge(this, drive, '1');
      this.keyButtons.set('1', drive);
      return;
    }

    this.abdul.say(line(LINES.mazeChoose));
    const columns = Math.min(4, Math.ceil(Math.sqrt(found.length)));
    const rows = Math.ceil(found.length / columns);
    const spacing = 155;
    found.forEach((key, i) => {
      const x = centerX + ((i % columns) - (columns - 1) / 2) * spacing;
      const y = centerY + (Math.floor(i / columns) - (rows - 1) / 2) * spacing;
      const tile = this.add.graphics();
      tile.fillStyle(0x000000, 0.2).fillRoundedRect(-66, -62, 140, 140, 20);
      tile.fillStyle(0xfff8e7).fillRoundedRect(-70, -70, 140, 140, 20);
      const image = addAnimalImage(this, key, 0, 55, 110, 1);
      const card = this.add.container(x, y, [tile, image]).setSize(140, 140).setInteractive({ useHandCursor: true });
      const keyLabel = KEY_LABELS[i];
      if (keyLabel) {
        addKeyBadge(this, card, keyLabel, 60);
        this.keyButtons.set(keyLabel, card);
      }
      popIn(this, card);
      card.on('pointerdown', () => {
        if (this.leaving) return;
        this.leaving = true;
        playAnimalSound(this, key);
        this.tweens.add({ targets: card, scale: 1.2, duration: 200, yoyo: true });
        this.time.delayedCall(450, () => this.scene.restart({ animal: key }));
      });
    });
  }

  // ---- Labyrinten ----

  private startMaze(animal: AnimalKey) {
    const level = MAZE_LEVELS[loadMazeLevel()];
    this.maze = Maze.generate(level.size, level.braid);
    this.cellSize = AREA.size / level.size;

    let kinds: GoalKind[];
    if (!this.land.mazeWater) kinds = ['food'];
    else if (level.both && Math.random() < BOTH_CHANCE) kinds = Phaser.Utils.Array.Shuffle<GoalKind>(['food', 'water']);
    else kinds = [Math.random() < 0.5 ? 'food' : 'water'];
    const placed = placeStartAndGoals(this.maze, kinds.length);

    this.drawMaze();
    this.drawPanel(animal);
    kinds.forEach((kind, i) => {
      const cell = placed.goals[i];
      const marker = this.makeGoalIcon(kind, animal, this.cellSize * 0.8).setDepth(3);
      const { x, y } = this.cellCenter(cell);
      marker.setPosition(x, y);
      this.tweens.add({ targets: marker, scale: 1.08, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      this.goals.push({ kind, cell, marker, panelIcon: this.addPanelGoal(kind, animal, i, kinds.length), reached: false });
    });

    this.position = placed.start;
    const { x, y } = this.cellCenter(this.position);
    this.sprite = addAnimalImage(this, animal, x, y + this.cellSize * 0.38, this.cellSize * 0.78, 1).setDepth(4);
    // popIn ville sætte skalaen til 1, men tegningernes skala afhænger af størrelsen
    this.tweens.add({ targets: this.sprite, scale: { from: 0, to: this.sprite.scale }, duration: 400, ease: 'Back.easeOut' });
    playAnimalSound(this, animal);

    let intro = LINES.mazeStartFood;
    if (kinds.length === 2) intro = LINES.mazeStartBoth;
    else if (kinds[0] === 'water') intro = LINES.mazeStartWater;
    this.abdul.say(line(intro));

    // Valgte man forkert dyr, kan man vælge et nyt. Labyrinten starter så forfra.
    // Knappen sidder i hjørnet af kortet med dyret
    const corner = { x: PANEL.x + PANEL.w / 2 - 12, y: PANEL.y - PANEL.h / 2 + 12 };
    this.newAnimalButton = makeButton(this, corner.x, corner.y, '🐾', 0xf4a261, () => this.restartOnce({}), 38);
    addKeyBadge(this, this.newAnimalButton, NEW_ANIMAL_KEY, 34);
    this.keyButtons.set(NEW_ANIMAL_KEY, this.newAnimalButton);
    this.restartHintTimer();
  }

  // Gulv og vægge i verdenens farver. Væggene får runde samlinger og små prikker (blomster, sne osv.).
  private drawMaze() {
    const { maze, cellSize: c } = this;
    const { fill, edge, dots } = this.land.mazeWall;
    const floor = this.add.graphics().setDepth(0);
    floor.fillStyle(0x000000, 0.2).fillRoundedRect(AREA.left - 6, AREA.top - 2, AREA.size + 16, AREA.size + 16, 12);
    floor.fillStyle(this.land.ground).fillRect(AREA.left, AREA.top, AREA.size, AREA.size);
    floor.fillStyle(0xffffff, 0.12).fillRect(AREA.left, AREA.top, AREA.size, AREA.size);

    // Alle vægstykker som linjer mellem to hjørner i gitteret
    const segments: [number, number, number, number][] = [];
    const n = maze.size;
    for (let i = 0; i < n; i++) {
      segments.push([i, 0, i + 1, 0], [i, n, i + 1, n], [0, i, 0, i + 1], [n, i, n, i + 1]);
    }
    for (let row = 0; row < n; row++) {
      for (let col = 0; col < n; col++) {
        if (col < n - 1 && maze.right[row][col]) segments.push([col + 1, row, col + 1, row + 1]);
        if (row < n - 1 && maze.down[row][col]) segments.push([col, row + 1, col + 1, row + 1]);
      }
    }
    const px = (gx: number) => AREA.left + gx * c;
    const py = (gy: number) => AREA.top + gy * c;
    const thickness = Math.max(6, c * 0.16);
    const walls = this.add.graphics().setDepth(2);
    for (const [width, color] of [
      [thickness + 5, edge],
      [thickness, fill],
    ]) {
      walls.lineStyle(width, color).fillStyle(color);
      for (const [x1, y1, x2, y2] of segments) {
        walls.lineBetween(px(x1), py(y1), px(x2), py(y2));
        walls.fillCircle(px(x1), py(y1), width / 2).fillCircle(px(x2), py(y2), width / 2);
      }
    }
    const dotsPerWall = c >= 60 ? 2 : 1; // færre prikker, når labyrinten er stor og væggene korte
    for (const [x1, y1, x2, y2] of segments) {
      for (let k = 0; k < dotsPerWall; k++) {
        const t = Phaser.Math.FloatBetween(0.15, 0.85);
        walls.fillStyle(Phaser.Utils.Array.GetRandom(dots));
        walls.fillCircle(px(x1 + (x2 - x1) * t), py(y1 + (y2 - y1) * t), thickness * 0.2);
      }
    }
  }

  // Ikon for et mål: verdenens eget vand, eller maden som passer til dyret
  private makeGoalIcon(kind: GoalKind, animal: AnimalKey, size: number) {
    if (kind === 'water') {
      const water = this.land.water(this, 0, 0, 120, 60).setScale(size / 160);
      return this.add.container(0, 0, [water]);
    }
    const food = ANIMALS[animal].food ?? FOOD_ICON[ANIMALS[animal].diet];
    const text = this.add.text(0, 0, food, { fontSize: `${Math.round(size * 0.7)}px`, padding: { x: 6, y: 6 } }).setOrigin(0.5);
    return this.add.container(0, 0, [text]);
  }

  // Kortet til venstre: dyret og de mål, det skal nå. Et mål får et flueben, når det er nået.
  private drawPanel(animal: AnimalKey) {
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.2).fillRoundedRect(PANEL.x - PANEL.w / 2 + 6, PANEL.y - PANEL.h / 2 + 8, PANEL.w, PANEL.h, 24);
    g.fillStyle(0xfff8e7, 0.95).fillRoundedRect(PANEL.x - PANEL.w / 2, PANEL.y - PANEL.h / 2, PANEL.w, PANEL.h, 24);
    addAnimalImage(this, animal, PANEL.x, PANEL.y + 15, 150, 1);
  }

  private addPanelGoal(kind: GoalKind, animal: AnimalKey, index: number, total: number) {
    const x = PANEL.x + (index - (total - 1) / 2) * 100;
    const icon = this.makeGoalIcon(kind, animal, 80).setPosition(x, PANEL.y + 80);
    return icon;
  }

  // ---- Styring ----

  private onKey(event: KeyboardEvent) {
    if (event.repeat) return;
    const button = this.keyButtons.get(event.key.toUpperCase());
    if (button?.visible) {
      button.emit('pointerdown');
      return;
    }
    const direction = KEY_DIRECTIONS[event.key];
    if (!direction || !this.animal || this.finished || this.leaving) return;
    event.preventDefault();
    // Ét felt pr. tryk. Trykker man, mens dyret går, tager det det næste skridt bagefter.
    if (this.moving) this.queued = direction;
    else this.move(direction);
  }

  private move(direction: Direction) {
    this.restartHintTimer();
    this.clearHint();
    if (direction === 'left' || direction === 'right') this.sprite.setFlipX(direction === 'right'); // tegningerne kigger mod venstre

    const to = this.maze.canMove(this.position, direction);
    if (!to) {
      this.bump(direction);
      return;
    }
    this.position = to;
    this.moving = true;
    const { x, y } = this.cellCenter(to);
    this.tweens.add({
      targets: this.sprite,
      x,
      y: y + this.cellSize * 0.38,
      duration: MOVE_MS,
      ease: 'Sine.easeInOut',
      onComplete: () => {
        this.moving = false;
        this.checkGoal();
        const next = this.queued;
        this.queued = undefined;
        if (next && !this.finished) this.move(next);
      },
    });
  }

  // Dyret skubber blidt til væggen og går tilbage
  private bump(direction: Direction) {
    const d = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[direction];
    const nudge = this.cellSize * 0.12;
    this.moving = true;
    this.tweens.add({
      targets: this.sprite,
      x: this.sprite.x + d[0] * nudge,
      y: this.sprite.y + d[1] * nudge,
      duration: 70,
      yoyo: true,
      onComplete: () => {
        this.moving = false;
        this.queued = undefined;
      },
    });
  }

  private checkGoal() {
    const goal = this.goals.find((g) => !g.reached && g.cell.col === this.position.col && g.cell.row === this.position.row);
    if (!goal || !this.animal) return;
    goal.reached = true;
    playAnimalSound(this, this.animal);

    // Dyret hopper af glæde, og maden/vandet forsvinder
    const baseY = this.sprite.y;
    this.tweens.add({ targets: this.sprite, y: baseY - this.cellSize * 0.2, duration: 150, yoyo: true, repeat: 2 });
    this.tweens.killTweensOf(goal.marker);
    this.tweens.add({ targets: goal.marker, scale: 0, alpha: 0, duration: 900, delay: 200 });
    const check = this.add.text(0, 10, '✅', { fontSize: '44px', padding: { x: 4, y: 4 } }).setOrigin(0.5);
    goal.panelIcon.add(check);
    popIn(this, check);

    const remaining = this.goals.find((g) => !g.reached);
    if (remaining) {
      this.abdul.say(line(remaining.kind === 'water' ? LINES.mazeNowWater : LINES.mazeNowFood));
      return;
    }
    this.finish();
  }

  // ---- Hjælp ----

  private restartHintTimer() {
    this.hintTimer?.remove();
    this.hintTimer = this.time.addEvent({ delay: HINT_DELAY_MS, loop: true, callback: () => this.showHint() });
  }

  // De næste felter på vejen hen til det nærmeste mål lyser svagt op
  private showHint() {
    if (this.finished || this.moving) return;
    this.clearHint();
    const paths = this.goals.filter((g) => !g.reached).map((g) => this.maze.path(this.position, g.cell));
    const path = paths.reduce((a, b) => (b.length < a.length ? b : a));
    for (const cell of path.slice(0, HINT_STEPS)) {
      const { x, y } = this.cellCenter(cell);
      const mark = this.add.circle(x, y, this.cellSize * 0.28, 0xffd23f, 0.6).setDepth(1);
      this.tweens.add({ targets: mark, alpha: 0.2, duration: 600, yoyo: true, repeat: -1 });
      this.hintMarks.push(mark);
    }
    this.abdul.say(line(LINES.mazeHint));
  }

  private clearHint() {
    this.hintMarks.forEach((m) => m.destroy());
    this.hintMarks = [];
  }

  // ---- Slut ----

  private finish() {
    this.finished = true;
    this.hintTimer?.remove();
    this.clearHint();
    this.time.delayedCall(700, () => this.abdul.say(line(LINES.mazeDone)));
    this.confetti();

    const animal = this.animal;
    this.time.delayedCall(2600, () => {
      const centerX = AREA.left + AREA.size / 2;
      const centerY = AREA.top + AREA.size / 2;
      this.add.rectangle(centerX, centerY, AREA.size, AREA.size, 0x000000, 0.35).setDepth(10);
      const buttons = [
        makeButton(this, centerX - 190, centerY, '🔁', 0x52b788, () => this.restartOnce({ animal }), 75),
        makeButton(this, centerX, centerY, '🐾', 0xf4a261, () => this.restartOnce({}), 75),
        makeButton(this, centerX + 190, centerY, '🏠', 0xffffff, () => this.leave('Menu'), 75),
      ];
      buttons.forEach((b, i) => {
        addKeyBadge(this, b, String(i + 1), 62);
        popIn(this, b.setDepth(11));
      });
      // Nu vælger 1, 2, 3 knapperne: samme dyr, andet dyr, startmenuen. 🐾 i hjørnet er der ikke brug for mere.
      this.newAnimalButton?.setVisible(false);
      this.keyButtons = new Map(buttons.map((b, i) => [String(i + 1), b]));
      this.abdul.say(line(LINES.mazeAgain));
    });
  }

  // Dobbelttryk må ikke genstarte scenen to gange
  private restartOnce(data: { animal?: AnimalKey }) {
    if (this.leaving) return;
    this.leaving = true;
    this.scene.restart(data);
  }

    private confetti() {
    const colors = [0xe63946, 0xffd23f, 0x52b788, 0x457b9d, 0xf4a6c1];
    for (let i = 0; i < 70; i++) {
      const x = Phaser.Math.Between(AREA.left, AREA.left + AREA.size);
      const piece = this.add
        .rectangle(x, Phaser.Math.Between(-150, -10), 10, 16, Phaser.Utils.Array.GetRandom(colors))
        .setDepth(12)
        .setAngle(Phaser.Math.Between(0, 360));
      this.tweens.add({
        targets: piece,
        y: 760,
        x: x + Phaser.Math.Between(-80, 80),
        angle: piece.angle + Phaser.Math.Between(180, 720),
        duration: Phaser.Math.Between(1800, 3000),
        delay: Phaser.Math.Between(0, 600),
        onComplete: () => piece.destroy(),
      });
    }
  }

  private leave(scene: 'Menu' | 'Drive') {
    if (this.leaving) return;
    this.leaving = true;
    this.hintTimer?.remove();
    this.cameras.main.fadeOut(400);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => this.scene.start(scene));
  }
}
