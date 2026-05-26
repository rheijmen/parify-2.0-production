import { ref, readonly } from 'vue'

export interface Toast {
  id: number
  type: 'info' | 'success' | 'warning' | 'error'
  title: string
  message?: string
  duration?: number
}

const toasts = ref<Toast[]>([])
let toastId = 0

function addToast(type: Toast['type'], title: string, message?: string, duration = 5000) {
  const id = ++toastId
  const toast: Toast = { id, type, title, message, duration }
  toasts.value.push(toast)

  if (duration > 0) {
    setTimeout(() => removeToast(id), duration)
  }

  return id
}

function removeToast(id: number) {
  const index = toasts.value.findIndex(t => t.id === id)
  if (index > -1) {
    toasts.value.splice(index, 1)
  }
}

export function useToast() {
  return {
    toasts: readonly(toasts),
    info: (title: string, message?: string) => addToast('info', title, message),
    success: (title: string, message?: string) => addToast('success', title, message),
    warning: (title: string, message?: string) => addToast('warning', title, message),
    error: (title: string, message?: string) => addToast('error', title, message),
    remove: removeToast,
  }
}
