import type { StoryTree } from './types'
import { initialTrees } from './initialData'

const TREES_KEY = 'storybranch:trees'
const ACTIVE_KEY = 'storybranch:activeTreeId'

export function loadTrees(): StoryTree[] {
  try {
    const raw = localStorage.getItem(TREES_KEY)
    if (raw) return JSON.parse(raw) as StoryTree[]
  } catch {
    // corrupted data → fall back to default
  }
  return initialTrees
}

export function saveTrees(trees: StoryTree[]): void {
  localStorage.setItem(TREES_KEY, JSON.stringify(trees))
}

export function loadActiveTreeId(trees: StoryTree[]): string {
  const saved = localStorage.getItem(ACTIVE_KEY)
  if (saved && trees.some(t => t.id === saved)) return saved
  return trees[0].id
}

export function saveActiveTreeId(id: string): void {
  localStorage.setItem(ACTIVE_KEY, id)
}
