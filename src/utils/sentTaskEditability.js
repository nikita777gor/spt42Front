/**
 * Отправленную задачу можно редактировать только в статусе «В ожидании».
 * @param {import('@/types/tasks.js').TaskStatus | string | undefined | null} status
 * @returns {boolean}
 */
export function isSentTaskEditable(status) {
  return status === 'PENDING'
}
