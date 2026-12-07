import { animalsIn, type AnimalKey, type WorldKey } from './animals';

export const ANY_ANIMAL = 'any';
export const EACH_ANIMAL = 'each';
export type GoalAnimal = AnimalKey | typeof ANY_ANIMAL | typeof EACH_ANIMAL;

// Forældrenes aftale med barnet: et tidspunkt, et antal dyr der skal findes fra nu af,
// eller et antal af hvert dyr i den verden, man er i (fx 3 af hvert dyr)
export type ParentLimit =
  | { kind: 'time'; endsAt: number }
  | { kind: 'goal'; animal: AnimalKey | typeof ANY_ANIMAL; target: number; found: number }
  | { kind: 'each'; target: number; found: Partial<Record<AnimalKey, number>> };

// Hvor mange af verdenens dyr der er fundet mindst `target` gange, ud af hvor mange dyr verdenen har
export function eachProgress(limit: Extract<ParentLimit, { kind: 'each' }>, world: WorldKey) {
  const animals = animalsIn(world);
  const done = animals.filter((key) => (limit.found[key] ?? 0) >= limit.target).length;
  return { done, total: animals.length };
}

export interface ParentState {
  limit?: ParentLimit;
  locked: boolean;
}

const STORAGE_KEY = 'safari-parent-limit';

// Gemmes i browseren, så spillet stadig er låst, hvis siden genindlæses
export function loadParentState(): ParentState {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
    if (typeof saved?.locked === 'boolean') return saved;
  } catch {
    // Lageret kan være blokeret, fx i et privat vindue. Så gælder grænsen kun, til siden lukkes.
  }
  return { locked: false };
}

export function saveParentState(state: ParentState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Se loadParentState
  }
}
