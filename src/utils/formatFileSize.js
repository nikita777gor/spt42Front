/**
 * @param {number | null | undefined} size
 * @returns {string}
 */
export function formatFileSize(size) {
  if (typeof size !== 'number' || Number.isNaN(size) || size < 0) return ''
  const units = ['B', 'KB', 'MB', 'GB']
  let value = size
  let idx = 0
  while (value >= 1024 && idx < units.length - 1) {
    value /= 1024
    idx += 1
  }
  return `${value.toFixed(value >= 10 || idx === 0 ? 0 : 1)} ${units[idx]}`
}
