export type EffectKind = 'upgrade' | 'miss' | 'wave' | 'perfect'

export interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  size: number
  color: string
}

export interface Palette {
  name: string
  coreInner: string
  coreMid: string
  coreOuter: string
  ring: string
  accent: string
  background: string
}

export const PALETTES: Palette[] = [
  {
    name: 'Спокойная',
    coreInner: '#fff4c2',
    coreMid: '#ffb347',
    coreOuter: '#ff5f6d',
    ring: '#7cffb2',
    accent: '#5ad0ff',
    background: '#070a14',
  },
  {
    name: 'Тёплая',
    coreInner: '#fff0c9',
    coreMid: '#ff9f43',
    coreOuter: '#ff4d6d',
    ring: '#ffd166',
    accent: '#ff8a5b',
    background: '#120c18',
  },
  {
    name: 'Плотная',
    coreInner: '#f5e6ff',
    coreMid: '#b482ff',
    coreOuter: '#ff5f9e',
    ring: '#e7a5ff',
    accent: '#b482ff',
    background: '#0d0a1c',
  },
  {
    name: 'Раскалённая',
    coreInner: '#fffbe0',
    coreMid: '#ffd60a',
    coreOuter: '#ff2e63',
    ring: '#ff8a5b',
    accent: '#ffd60a',
    background: '#1a0710',
  },
]

/** Палитра сменяется каждые две волны и упирается в последнюю — экран не мигает. */
export function paletteForWave(wave: number): Palette {
  const index = Math.min(PALETTES.length - 1, Math.max(0, Math.floor(wave / 2)))
  return PALETTES[index]
}

export const MAX_PARTICLES = 48

/** Сила тряски экрана по типу события: идеальное попадание сильнее обычного, промах встряхивает. */
export function shakeFor(kind: EffectKind, perfect = false): number {
  if (kind === 'miss') return 0.7
  if (kind === 'wave') return 0.5
  if (kind === 'upgrade') return perfect ? 0.8 : 0.35
  return 0.6
}

export function shakeOffset(strength: number, seed: number): { x: number; y: number } {
  if (strength <= 0) return { x: 0, y: 0 }
  const angle = seed * 12.9898
  const x = Math.sin(angle) * strength * 10
  const y = Math.cos(angle * 1.37) * strength * 10
  const scale = Math.min(1, 10 / Math.max(1, Math.hypot(x, y)))
  return { x: x * scale, y: y * scale }
}

function scatter(seed: number): number {
  const value = Math.sin(seed * 127.1) * 43758.5453
  return value - Math.floor(value)
}

/** Частицы разлетаются от центра; при промахе — внутрь и гаснут быстрее. */
export function spawnParticles(
  kind: EffectKind,
  x: number,
  y: number,
  palette: Palette,
  seed: number,
): Particle[] {
  const count = kind === 'perfect' ? 14 : kind === 'miss' ? 10 : 8
  const inward = kind === 'miss'
  const color = kind === 'miss' ? '#ff6e82' : kind === 'wave' ? palette.ring : palette.accent
  const particles: Particle[] = []
  for (let i = 0; i < count; i += 1) {
    const angle = ((i + scatter(seed + i)) / count) * Math.PI * 2
    const speed = 60 + scatter(seed * 3 + i) * 140
    const dir = inward ? -1 : 1
    const maxLife = 0.45 + scatter(seed * 5 + i) * 0.35
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed * dir,
      vy: Math.sin(angle) * speed * dir,
      life: maxLife,
      maxLife,
      size: 2 + scatter(seed * 7 + i) * 3,
      color,
    })
  }
  return particles
}

/** Продвинуть частицы на dt секунд и отбросить погасшие, сохраняя лимит. */
export function stepParticles(particles: Particle[], dt: number): Particle[] {
  const next: Particle[] = []
  for (const p of particles) {
    const life = p.life - dt
    if (life <= 0) continue
    next.push({ ...p, x: p.x + p.vx * dt, y: p.y + p.vy * dt, vx: p.vx * 0.96, vy: p.vy * 0.96, life })
  }
  return next.length > MAX_PARTICLES ? next.slice(next.length - MAX_PARTICLES) : next
}

