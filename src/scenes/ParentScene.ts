import Phaser from 'phaser';
import { Abdul } from '../abdul';
import { addAnimalImage } from '../animalArt';
import { ANIMAL_COUNTED, ANIMALS, animalsIn, currentWorld, type AnimalKey } from '../animals';
import { line, LINES } from '../lines';
import { loadMazeLevel, MAZE_LEVELS, saveMazeLevel } from '../maze';
import {
  ANY_ANIMAL,
  EACH_ANIMAL,
  eachProgress,
  loadParentState,
  saveParentState,
  type GoalAnimal,
  type ParentLimit,
  type ParentState,
} from '../parentLimit';
import { makeButton } from '../ui';

const BUTTON = { x: 1148, y: 40, radius: 26 }; // med vilje lille: det er forældrenes knap, ikke barnets
const LOCK_DELAY_MS = 3500; // så barnet når at se og høre det sidste dyr blive talt
const TIME_CHOICES = [5, 10, 15, 20, 30]; // minutter
const DEFAULT_GOAL = 3;
const MAX_GOAL = 20;
const ANIMALS_PER_ROW = 9; // så en verden med op til 16 dyr (plus de to valg) kan være på to rækker
const RESET_CONFIRM_MS = 4000; // "start forfra" kræver to tryk inden for denne tid
const FONT = { fontFamily: 'sans-serif', fontStyle: 'bold', color: '#fff' };
const MATH_X = 880;

function formatTime(ms: number) {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

function describeGoal(animal: GoalAnimal, target: number) {
  if (animal === ANY_ANIMAL) return `${target} dyr`;
  if (animal === EACH_ANIMAL) return `${target} af hvert dyr`;
  return target === 1 ? ANIMALS[animal].name : `${target} ${ANIMALS[animal].plural}`;
}

// Forældre-timer: et lag oven på alle andre scener, så en aftale kan laves midt i en tur.
// Spillet fryser, mens laget er åbent, og fortsætter bagefter præcis hvor det slap.
export class ParentScene extends Phaser.Scene {
  private state: ParentState = { locked: false };
  private button!: Phaser.GameObjects.Container;
  private status!: Phaser.GameObjects.Text;
  private screen?: Phaser.GameObjects.Container;
  private abdul?: Abdul;
  private pressKey?: (key: string) => void; // sat, mens et regnestykke vises
  private settingsOpen = false;
  private readonly pausedScenes = new Set<string>();

  constructor() {
    super('Parent');
  }

  create() {
    this.state = loadParentState();
    this.button = makeButton(this, BUTTON.x, BUTTON.y, '⏱️', 0xffffff, () => this.openGate(), BUTTON.radius);
    this.status = this.add
      .text(BUTTON.x, BUTTON.y + BUTTON.radius + 16, '', {
        ...FONT,
        fontSize: '20px',
        stroke: '#000',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(20);

    const onCounted = (key: AnimalKey) => this.onAnimalCounted(key);
    this.game.events.on(ANIMAL_COUNTED, onCounted);
    // game.events lever videre, hvis scenen genstartes, så lytteren skal fjernes igen
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.game.events.off(ANIMAL_COUNTED, onCounted));
    this.input.keyboard?.on('keydown', (event: KeyboardEvent) => this.onKey(event));
    if (this.state.locked) this.lock();
  }

  update() {
    // Også i update, fordi en scene kan nå at starte, efter laget er åbnet
    if (this.screen) this.pauseGame();

    const { limit, locked } = this.state;
    // Ikke mens en voksen er i gang med at ændre aftalen. Låsen kommer, når indstillingerne lukkes.
    if (limit?.kind === 'time' && !locked && !this.settingsOpen && Date.now() >= limit.endsAt) this.lock();
    this.refreshStatus();
  }

  private refreshStatus() {
    const { limit } = this.state;
    let text = '';
    if (limit?.kind === 'time') text = formatTime(limit.endsAt - Date.now());
    if (limit?.kind === 'goal') text = `${limit.found}/${limit.target}`;
    if (limit?.kind === 'each') {
      const { done, total } = eachProgress(limit, currentWorld(this));
      text = `${done}/${total}`;
    }
    if (this.status.text !== text) this.status.setText(text);
  }

  private onAnimalCounted(key: AnimalKey) {
    const { limit, locked } = this.state;
    if (!limit || locked) return;
    let updated: ParentLimit;
    let reached: boolean;
    if (limit.kind === 'goal') {
      if (limit.animal !== ANY_ANIMAL && limit.animal !== key) return;
      updated = { ...limit, found: limit.found + 1 };
      reached = updated.found >= limit.target;
    } else if (limit.kind === 'each') {
      updated = { ...limit, found: { ...limit.found, [key]: (limit.found[key] ?? 0) + 1 } };
      const { done, total } = eachProgress(updated, currentWorld(this));
      reached = done === total;
    } else {
      return;
    }
    // Låsen gemmes med det samme, så forsinkelsen ikke kan bruges til at slippe uden om den
    this.setState({ locked: reached, limit: updated });
    if (reached) this.time.delayedCall(LOCK_DELAY_MS, () => this.lock());
  }

  private setLimit(limit?: ParentLimit) {
    this.setState({ locked: false, limit });
    this.closeScreen();
  }

  private setState(state: ParentState) {
    this.state = state;
    saveParentState(state);
    this.refreshStatus();
  }

  private lock() {
    this.setState({ locked: true });
    const screen = this.newScreen();
    screen.add(this.add.text(320, 110, '🌙 Turen er slut', { ...FONT, fontSize: '56px' }).setOrigin(0.5));
    screen.add(this.add.text(320, 185, 'Hent en voksen', { ...FONT, fontSize: '36px', color: '#ffd23f' }).setOrigin(0.5));
    this.abdul = new Abdul(this, 200, 540);
    this.abdul.say(line(LINES.parentStop));
    this.addMath(screen, () => {
      this.setState({ locked: false });
      this.showSettings();
    });
  }

  private openGate() {
    if (this.state.locked || this.screen) return;
    // Regnestykket skal kun beskytte en aftale, der allerede er lavet
    if (!this.state.limit) {
      this.showSettings();
      return;
    }
    const screen = this.newScreen();
    screen.add(this.add.text(320, 300, '⏱️', { fontSize: '120px', padding: { x: 10, y: 10 } }).setOrigin(0.5));
    screen.add(this.add.text(320, 420, 'Kun for voksne', { ...FONT, fontSize: '48px' }).setOrigin(0.5));
    this.addCloseButton(screen, 1210, 70);
    this.addMath(screen, () => this.showSettings());
  }

  private addMath(screen: Phaser.GameObjects.Container, onSolved: () => void) {
    const question = this.add.text(MATH_X, 90, '', { ...FONT, fontSize: '64px' }).setOrigin(0.5);
    const display = this.add.text(MATH_X, 180, '', { ...FONT, fontSize: '64px', color: '#ffd23f' }).setOrigin(0.5);
    screen.add([question, display]);

    let answer = '';
    let typed = '';
    const refresh = () => display.setText(typed.padEnd(answer.length, '_').split('').join(' '));
    // Facit er altid mellem 10 og 20: let for en voksen, men for svært for et barn på 4
    const newProblem = () => {
      const a = Phaser.Math.Between(5, 10);
      const b = Phaser.Math.Between(5, 10);
      answer = String(a + b);
      typed = '';
      question.setText(`${a} + ${b} =`);
      refresh();
    };
    newProblem();

    this.pressKey = (key) => {
      typed = key === '⌫' ? typed.slice(0, -1) : typed + key;
      refresh();
      if (typed.length < answer.length) return;
      if (typed === answer) {
        this.pressKey = undefined; // ét rigtigt svar er nok, også hvis onSolved ikke skifter skærm
        onSolved();
        return;
      }
      this.tweens.killTweensOf(display);
      this.tweens.add({ targets: display, x: { from: MATH_X, to: MATH_X + 15 }, duration: 60, yoyo: true, repeat: 3 });
      newProblem();
    };

    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0'];
    keys.forEach((key, i) => {
      const x = 780 + (i % 3) * 100;
      const y = 285 + Math.floor(i / 3) * 100;
      screen.add(this.textButton(x, y, 90, 90, key, 0x457b9d, () => this.pressKey?.(key)));
    });
  }

  private onKey(event: KeyboardEvent) {
    if (!this.screen) return;
    if (event.key === 'Escape' && !this.state.locked) this.closeScreen();
    else if (/^[0-9]$/.test(event.key)) this.pressKey?.(event.key);
    else if (event.key === 'Backspace') this.pressKey?.('⌫');
  }

  private showSettings() {
    const screen = this.newScreen();
    this.settingsOpen = true;
    screen.add(this.add.rectangle(640, 360, 1100, 680, 0x264653).setStrokeStyle(4, 0xffffff, 0.5));
    screen.add(this.add.text(640, 55, '⏱️ Forælder-timer', { ...FONT, fontSize: '40px', padding: { y: 6 } }).setOrigin(0.5));
    this.addCloseButton(screen, 1140, 60);
    screen.add(this.add.text(640, 102, this.describeLimit(), { ...FONT, fontSize: '26px', color: '#ffd23f' }).setOrigin(0.5));

    this.addHeading(screen, 145, 'Stop om:');
    TIME_CHOICES.forEach((minutes, i) => {
      const x = 640 + (i - (TIME_CHOICES.length - 1) / 2) * 190;
      screen.add(
        this.textButton(x, 195, 170, 60, `${minutes} min`, 0x2a9d8f, () =>
          this.setLimit({ kind: 'time', endsAt: Date.now() + minutes * 60_000 }),
        ),
      );
    });

    this.addHeading(screen, 248, 'Eller stop når barnet har fundet:');
    this.addGoalPicker(screen);
    this.addMazeLevelPicker(screen);

    this.addResetButton(screen, this.state.limit ? 440 : 640);
    if (this.state.limit) {
      screen.add(this.textButton(840, 650, 340, 60, 'Fjern grænsen', 0x6c757d, () => this.setLimit(undefined)));
    }
  }

  // Nulstiller de fundne dyr i samlingen. Ligger her, så barnet ikke kan starte forfra ved et uheld.
  // Første tryk spørger, andet tryk (inden for et par sekunder) nulstiller.
  private addResetButton(screen: Phaser.GameObjects.Container, x: number) {
    const label = '🔄 Start forfra';
    const button = this.textButton(x, 650, 340, 60, label, 0xe76f51, () => {
      if (this.time.now > armedUntil) {
        armedUntil = this.time.now + RESET_CONFIRM_MS;
        text.setText('Tryk igen');
        this.time.delayedCall(RESET_CONFIRM_MS, () => text.active && text.setText(label));
        return;
      }
      this.registry.set('counts', {});
      this.closeScreen();
    });
    const text = button.getAt(1) as Phaser.GameObjects.Text;
    let armedUntil = 0;
    screen.add(button);
  }

  private describeLimit() {
    const { limit } = this.state;
    if (limit?.kind === 'time') return `Stopper om ${formatTime(limit.endsAt - Date.now())}`;
    if (limit?.kind === 'goal') {
      return `Stopper efter ${describeGoal(limit.animal, limit.target)} (${limit.found} fundet)`;
    }
    if (limit?.kind === 'each') {
      const { done, total } = eachProgress(limit, currentWorld(this));
      return `Stopper efter ${describeGoal(EACH_ANIMAL, limit.target)} (${done} af ${total} dyr er klaret)`;
    }
    return 'Ingen grænse lige nu';
  }

  private addHeading(screen: Phaser.GameObjects.Container, y: number, text: string) {
    screen.add(this.add.text(120, y, text, { ...FONT, fontSize: '26px' }).setOrigin(0, 0.5));
  }

  private addGoalPicker(screen: Phaser.GameObjects.Container) {
    let chosen: GoalAnimal = ANY_ANIMAL;
    let target = DEFAULT_GOAL;

    const options: GoalAnimal[] = [ANY_ANIMAL, EACH_ANIMAL, ...animalsIn(currentWorld(this))];
    const tiles = options.map((animal, i) => {
      const x = 640 + ((i % ANIMALS_PER_ROW) - (ANIMALS_PER_ROW - 1) / 2) * 118;
      const y = 305 + Math.floor(i / ANIMALS_PER_ROW) * 88;
      const tile = this.add.rectangle(x, y, 108, 80, 0xfff8e7).setInteractive({ useHandCursor: true });
      let icon: Phaser.GameObjects.GameObject;
      if (animal === ANY_ANIMAL) {
        icon = this.add.text(x, y, '🐾', { fontSize: '44px', padding: { x: 6, y: 6 } }).setOrigin(0.5);
      } else if (animal === EACH_ANIMAL) {
        icon = this.add
          .text(x, y, 'Hvert\ndyr', { ...FONT, fontSize: '22px', color: '#264653', align: 'center' })
          .setOrigin(0.5);
      } else {
        icon = addAnimalImage(this, animal, x, y + 34, 66, 1);
      }
      screen.add([tile, icon]);
      tile.on('pointerdown', () => {
        chosen = animal;
        markChosen();
      });
      return { tile, animal };
    });
    const markChosen = () => {
      for (const { tile, animal } of tiles) tile.setStrokeStyle(6, animal === chosen ? 0xffd23f : 0xfff8e7);
    };
    markChosen();

    const y = 488;
    const count = this.add.text(420, y, String(target), { ...FONT, fontSize: '44px' }).setOrigin(0.5);
    const change = (by: number) => {
      target = Phaser.Math.Clamp(target + by, 1, MAX_GOAL);
      count.setText(String(target));
    };
    this.addHeading(screen, y, 'Antal:');
    screen.add([
      this.textButton(320, y, 80, 60, '−', 0x457b9d, () => change(-1)),
      count,
      this.textButton(520, y, 80, 60, '+', 0x457b9d, () => change(1)),
      this.textButton(860, y, 460, 60, 'Stop ved dette antal', 0x2a9d8f, () =>
        this.setLimit(
          chosen === EACH_ANIMAL
            ? { kind: 'each', target, found: {} }
            : { kind: 'goal', animal: chosen, target, found: 0 },
        ),
      ),
    ]);
  }

  // Labyrintens størrelse. Gemmes med det samme og gælder fra næste labyrint.
  private addMazeLevelPicker(screen: Phaser.GameObjects.Container) {
    const y = 568;
    this.addHeading(screen, y, 'Labyrint:');
    const buttons = MAZE_LEVELS.map((level, i) => {
      const x = 400 + i * 165;
      const label = `${level.label} ${level.size}x${level.size}`;
      const button = this.textButton(x, y, 155, 60, label, 0x457b9d, () => {
        saveMazeLevel(i);
        markChosen();
      });
      (button.getAt(1) as Phaser.GameObjects.Text).setFontSize(22);
      screen.add(button);
      return button;
    });
    const markChosen = () => {
      const chosen = loadMazeLevel();
      buttons.forEach((b, i) => (b.getAt(0) as Phaser.GameObjects.Rectangle).setFillStyle(i === chosen ? 0x2a9d8f : 0x457b9d));
    };
    markChosen();
  }

  private addCloseButton(screen: Phaser.GameObjects.Container, x: number, y: number) {
    screen.add(this.textButton(x, y, 70, 70, '✕', 0xd62828, () => this.closeScreen()));
  }

  private textButton(x: number, y: number, w: number, h: number, label: string, color: number, onTap: () => void) {
    const bg = this.add.rectangle(0, 0, w, h, color).setStrokeStyle(3, 0xffffff, 0.6);
    const text = this.add.text(0, 0, label, { ...FONT, fontSize: '32px' }).setOrigin(0.5);
    const button = this.add.container(x, y, [bg, text]).setSize(w, h);
    button.setInteractive({ useHandCursor: true });
    button.on('pointerdown', onTap);
    return button;
  }

  private newScreen() {
    this.clearScreen();
    this.setHudVisible(false);
    // Under Abduls depth, så han står foran det mørke lag
    this.screen = this.add.container(0, 0, [this.add.rectangle(640, 360, 1280, 720, 0x000000, 0.8)]).setDepth(10);
    this.pauseGame();
    return this.screen;
  }

  private clearScreen() {
    this.screen?.destroy();
    this.screen = undefined;
    this.abdul?.destroy();
    this.abdul = undefined;
    this.pressKey = undefined;
    this.settingsOpen = false;
  }

  private setHudVisible(visible: boolean) {
    this.button.setVisible(visible);
    this.status.setVisible(visible);
  }

  private closeScreen() {
    this.clearScreen();
    this.setHudVisible(true);
    for (const key of this.pausedScenes) {
      if (this.scene.isPaused(key)) this.scene.resume(key);
    }
    this.pausedScenes.clear();
  }

  private pauseGame() {
    for (const scene of this.game.scene.getScenes(true)) {
      const key = scene.scene.key;
      // Phaser udfører først pausen senere i samme frame, så scenen kan stadig se aktiv ud
      if (scene === this || this.pausedScenes.has(key)) continue;
      this.scene.pause(key);
      this.pausedScenes.add(key);
    }
  }
}
