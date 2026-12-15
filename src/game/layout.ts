export const MIN_STAGE = 220
export const MAX_STAGE = 420

/** Размер арены под вертикальный экран: квадрат по меньшей стороне минус поля. */
export function stageSize(width: number, height: number, padding: number): number {
  const side = Math.min(width, height)
  return Math.max(MIN_STAGE, Math.min(MAX_STAGE, side - padding))
}
