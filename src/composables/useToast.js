import { useToastStore } from '@/stores/toast.js'

/**
 * Тосты: правый нижний угол, стек, daisy-варианты. Используйте вместо разовых alert на странице.
 * @returns {Pick<ReturnType<typeof useToastStore>, 'success' | 'error' | 'warning' | 'info' | 'dismiss' | 'push'>}
 */
export function useToast() {
  const s = useToastStore()
  return {
    push: s.push,
    dismiss: s.dismiss,
    success: s.success,
    error: s.error,
    warning: s.warning,
    info: s.info,
  }
}
