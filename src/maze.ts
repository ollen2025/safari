import Phaser from 'phaser';

// Sværhedsgrader, som forældrene vælger i forælder-timeren.
// `braid` er hvor stor en del af blindgyderne der åbnes op, så de små labyrinter næsten ingen har.
// `both` betyder, at dyret nogle gange skal finde både mad og vand.
export interface MazeLevel {
  label: string;
  size: number; // felter på hver led
  braid: number;
  both: boolean;
}

export const MAZE_LEVELS: MazeLevel[] = [
  { label: 'Let', size: 4, braid: 0.5, both: false },
  { label: 'Mellem', size: 6, braid: 0.3, both: true },
  { label: 'Svær', size: 8, braid: 0, both: true },
  { label: 'Ekspert', size: 12, braid: 0, both: true },
  { label: 'Voksen', size: 16, braid: 0, both: true },
];

const LEVEL_STORAGE_KEY = 'safari-maze-level';

export function loadMazeLevel(): number {
  try {
    const saved = Number(localStorage.getItem(LEVEL_STORAGE_KEY));
    if (Number.isInteger(saved) && saved >= 0 && saved < MAZE_LEVELS.length) return saved;
  } catch {
    // Lageret kan være blokeret, fx i et privat vindue. Så bruges den lette labyrint.
  }
  return 0;
}

export function saveMazeLevel(level: number) {
  try {
    localStorage.setItem(LEVEL_STORAGE_KEY, String(level));
  } catch {
    // Se loadMazeLevel
  }
}

export interface Cell {
  col: number;
  row: number;
}

export const DIRECTIONS = {
  left: { col: -1, row: 0 },
  right: { col: 1, row: 0 },
  up: { col: 0, row: -1 },
  down: { col: 0, row: 1 },
};
export type Direction = keyof typeof DIRECTIONS;

// En kvadratisk labyrint. `right[row][col]` er en væg mellem feltet og feltet til højre,
// `down[row][col]` en væg mellem feltet og feltet nedenunder.
export class Maze {
  readonly right: boolean[][];
  readonly down: boolean[][];

  constructor(readonly size: number) {
    this.right = Array.from({ length: size }, () => Array<boolean>(size).fill(true));
    this.down = Array.from({ length: size }, () => Array<boolean>(size).fill(true));
  }

  // Laver en tilfældig labyrint, hvor alle felter kan nås ("recursive backtracker"),
  // og åbner bagefter en del af blindgyderne
  static generate(size: number, braid: number): Maze {
    const maze = new Maze(size);
    const visited = Array.from({ length: size }, () => Array<boolean>(size).fill(false));
    const start = { col: Phaser.Math.Between(0, size - 1), row: Phaser.Math.Between(0, size - 1) };
    const stack: Cell[] = [start];
    visited[start.row][start.col] = true;
    while (stack.length > 0) {
      const cell = stack[stack.length - 1];
      const next = maze.neighbours(cell).filter((n) => !visited[n.row][n.col]);
      if (next.length === 0) {
        stack.pop();
        continue;
      }
      const chosen: Cell = Phaser.Utils.Array.GetRandom(next);
      maze.setWall(cell, chosen, false);
      visited[chosen.row][chosen.col] = true;
      stack.push(chosen);
    }
    maze.braid(braid);
    return maze;
  }

  inside(cell: Cell) {
    return cell.col >= 0 && cell.row >= 0 && cell.col < this.size && cell.row < this.size;
  }

  // Nabofelterne inden for labyrinten, uanset vægge
  neighbours(cell: Cell): Cell[] {
    return Object.values(DIRECTIONS)
      .map((d) => ({ col: cell.col + d.col, row: cell.row + d.row }))
      .filter((n) => this.inside(n));
  }

  // Nabofelterne man kan gå direkte hen til
  openNeighbours(cell: Cell): Cell[] {
    return this.neighbours(cell).filter((n) => !this.hasWall(cell, n));
  }

  hasWall(a: Cell, b: Cell): boolean {
    if (a.row === b.row) return this.right[a.row][Math.min(a.col, b.col)];
    return this.down[Math.min(a.row, b.row)][a.col];
  }

  private setWall(a: Cell, b: Cell, wall: boolean) {
    if (a.row === b.row) this.right[a.row][Math.min(a.col, b.col)] = wall;
    else this.down[Math.min(a.row, b.row)][a.col] = wall;
  }

  canMove(from: Cell, direction: Direction): Cell | undefined {
    const d = DIRECTIONS[direction];
    const to = { col: from.col + d.col, row: from.row + d.row };
    return this.inside(to) && !this.hasWall(from, to) ? to : undefined;
  }

  // Åbner en væg i en andel af blindgyderne, helst over til en anden blindgyde
  private braid(chance: number) {
    if (chance <= 0) return;
    const cells = this.allCells();
    Phaser.Utils.Array.Shuffle(cells);
    for (const cell of cells) {
      if (this.openNeighbours(cell).length !== 1 || Math.random() >= chance) continue;
      const closed = this.neighbours(cell).filter((n) => this.hasWall(cell, n));
      const deadEnds = closed.filter((n) => this.openNeighbours(n).length === 1);
      const chosen: Cell = Phaser.Utils.Array.GetRandom(deadEnds.length > 0 ? deadEnds : closed);
      this.setWall(cell, chosen, false);
    }
  }

  allCells(): Cell[] {
    const cells: Cell[] = [];
    for (let row = 0; row < this.size; row++) for (let col = 0; col < this.size; col++) cells.push({ col, row });
    return cells;
  }

  // Antal skridt fra `from` til hvert felt (bredde-først søgning)
  distances(from: Cell): number[][] {
    const dist = Array.from({ length: this.size }, () => Array<number>(this.size).fill(-1));
    dist[from.row][from.col] = 0;
    const queue: Cell[] = [from];
    for (let i = 0; i < queue.length; i++) {
      const cell = queue[i];
      for (const n of this.openNeighbours(cell)) {
        if (dist[n.row][n.col] !== -1) continue;
        dist[n.row][n.col] = dist[cell.row][cell.col] + 1;
        queue.push(n);
      }
    }
    return dist;
  }

  // Den korteste vej fra `from` til `to`, uden startfeltet
  path(from: Cell, to: Cell): Cell[] {
    const dist = this.distances(to);
    const path: Cell[] = [];
    let cell = from;
    while (dist[cell.row][cell.col] > 0) {
      const next = this.openNeighbours(cell).find((n) => dist[n.row][n.col] === dist[cell.row][cell.col] - 1);
      if (!next) break;
      path.push(next);
      cell = next;
    }
    return path;
  }
}

// Vælger startfelt i et hjørne og mål langt væk. Med to mål ligger de også langt fra hinanden.
export function placeStartAndGoals(maze: Maze, goals: number): { start: Cell; goals: Cell[] } {
  const last = maze.size - 1;
  const corners: Cell[] = [
    { col: 0, row: 0 },
    { col: last, row: 0 },
    { col: 0, row: last },
    { col: last, row: last },
  ];
  const start: Cell = Phaser.Utils.Array.GetRandom(corners);
  const fromStart = maze.distances(start);
  const cells = maze.allCells();
  const farthest = (score: (c: Cell) => number) => cells.reduce((best, c) => (score(c) > score(best) ? c : best));

  const first = farthest((c) => fromStart[c.row][c.col]);
  if (goals === 1) return { start, goals: [first] };
  const fromFirst = maze.distances(first);
  const second = farthest((c) => Math.min(fromStart[c.row][c.col], fromFirst[c.row][c.col]));
  return { start, goals: [first, second] };
}
