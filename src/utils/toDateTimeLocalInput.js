/**
 * Преобразует ISO-дату в значение для input[type="datetime-local"] (локальное время браузера).
 * @param {string} value
 * @returns {string}
 */
export function toDateTimeLocalInput(value) {
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return ''
  const pad = (x) => String(x).padStart(2, '0')
  const year = d.getFullYear()
  const month = pad(d.getMonth() + 1)
  const day = pad(d.getDate())
  const hh = pad(d.getHours())
  const mm = pad(d.getMinutes())
  return `${year}-${month}-${day}T${hh}:${mm}`
}
