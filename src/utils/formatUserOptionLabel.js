/**
 * Единый формат подписи пользователя для селектов назначения.
 *
 * @param {{ lastName?: string, firstName?: string, middleName?: string, position?: string }} user
 * @returns {string}
 */
export function formatUserOptionLabel(user) {
  const fi = user.firstName ? `${user.firstName.charAt(0)}.` : ''
  const mi = user.middleName ? `${user.middleName.charAt(0)}.` : ''
  const initials = [fi, mi].filter(Boolean).join('\u00A0')
  const tail = user.position ? ` · ${user.position}` : ''
  return `${user.lastName ?? ''} ${initials}${tail}`.trim()
}
