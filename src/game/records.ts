export interface Records {
  best: number
  bestTimed: number
}

const STORAGE_KEY = 'orbit-sync:records'
const EMPTY: Records = { best: 0, bestTimed: 0 }

function sanitize(value: unknown): Records {
  if (typeof value !== 'object' || value === null) return { ...EMPTY }
  const raw = value as Partial<Record<keyof Records, unknown>>
  const pick = (n: unknown) =>
    typeof n === 'number' && Number.isFinite(n) && n > 0 ? Math.floor(n) : 0
  return { best: pick(raw.best), bestTimed: pick(raw.bestTimed) }
}

export function loadRecords(): Records {
  try {
    if (typeof localStorage === 'undefined') return { ...EMPTY }
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { ...EMPTY }
    return sanitize(JSON.parse(raw))
  } catch {
    return { ...EMPTY }
  }
}

export function saveRecords(records: Records): void {
  try {
    if (typeof localStorage === 'undefined') return
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records))
  } catch {
    // Приватный режим или переполнение — рекорд просто не сохранится.
  }
}

export function updateRecord(
  records: Records,
  mode: 'classic' | 'timed',
  score: number,
): { records: Records; isNew: boolean } {
  const key = mode === 'timed' ? 'bestTimed' : 'best'
  if (score <= records[key]) return { records, isNew: false }
  return { records: { ...records, [key]: score }, isNew: true }
}
