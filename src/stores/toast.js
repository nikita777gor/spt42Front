import { defineStore } from 'pinia'
import { ref } from 'vue'

/**
 * @typedef {'success' | 'error' | 'warning' | 'info'} ToastVariant
 */

/**
 * @typedef {Object} ToastPayload
 * @property {string} title
 * @property {string} [body]
 * @property {string} [detail] Доп. текст (например JSON ответа API) — обычно только в dev.
 * @property {number} [duration] мс, 0 = не скрывать автоматически
 */

/**
 * @typedef {ToastPayload & { id: string, variant: ToastVariant }} ToastItem
 */

const MAX_VISIBLE = 5

export const useToastStore = defineStore('toast', () => {
  /** @type {import('vue').Ref<ToastItem[]>} */
  const items = ref([])
  /** @type {Map<string, ReturnType<typeof setTimeout>>} */
  const timers = new Map()
  let seq = 0

  function clearTimer(id) {
    const t = timers.get(id)
    if (t) {
      clearTimeout(t)
      timers.delete(id)
    }
  }

  /**
   * @param {ToastPayload & { variant: ToastVariant }} partial
   * @returns {string}
   */
  function push(partial) {
    const id = `t-${Date.now()}-${++seq}`
    const duration =
      partial.duration !== undefined
        ? partial.duration
        : partial.variant === 'error'
          ? 9000
          : 5500

    const item = /** @type {ToastItem} */ ({
      id,
      variant: partial.variant,
      title: partial.title,
      body: partial.body ?? '',
      // detail: partial.detail ?? '',
      detail: '',
      duration,
    })

    const merged = [...items.value, item].slice(-MAX_VISIBLE)
    const nextIds = new Set(merged.map((x) => x.id))
    for (const x of items.value) {
      if (!nextIds.has(x.id)) clearTimer(x.id)
    }
    items.value = merged

    clearTimer(id)
    if (duration > 0) {
      timers.set(
        id,
        setTimeout(() => {
          dismiss(id)
        }, duration),
      )
    }

    return id
  }

  /**
   * @param {string} id
   */
  function dismiss(id) {
    clearTimer(id)
    items.value = items.value.filter((x) => x.id !== id)
  }

  /** @param {Omit<ToastPayload, never>} p */
  function success(p) {
    return push({ variant: 'success', ...p })
  }

  /** @param {Omit<ToastPayload, never>} p */
  function error(p) {
    return push({ variant: 'error', ...p })
  }

  /** @param {Omit<ToastPayload, never>} p */
  function warning(p) {
    return push({ variant: 'warning', ...p })
  }

  /** @param {Omit<ToastPayload, never>} p */
  function info(p) {
    return push({ variant: 'info', ...p })
  }

  return {
    items,
    push,
    dismiss,
    success,
    error,
    warning,
    info,
  }
})
