import type { ConfirmOptions, ConfirmStore, PendingConfirm } from './types'

export const createConfirmStore = (): ConfirmStore => {
  const listeners = new Set<() => void>()

  let queue: PendingConfirm[] = []
  let sequence = 0

  const emit = () => {
    for (const listener of listeners) listener()
  }

  const subscribe = (listener: () => void) => {
    listeners.add(listener)

    return () => {
      listeners.delete(listener)
    }
  }

  const getSnapshot = () => queue[0]

  const getServerSnapshot = () => undefined

  const enqueue = (options: ConfirmOptions) =>
    new Promise<boolean>((resolve) => {
      const pending: PendingConfirm = {
        ...options,
        id: ++sequence,
        settled: false,
        resolve,
      }

      queue = [...queue, pending]
      emit()
    })

  const settle = (id: number, result: boolean) => {
    const pending = queue.find((item) => item.id === id)

    if (!pending || pending.settled) return

    pending.settled = true
    pending.resolve(result)
  }

  const remove = (id: number) => {
    const next = queue.filter((item) => item.id !== id)

    if (next.length === queue.length) return

    queue = next
    emit()
  }

  const clear = () => {
    for (const pending of queue) {
      if (pending.settled) continue

      pending.settled = true
      pending.resolve(false)
    }

    queue = []
    emit()
  }

  return { subscribe, getSnapshot, getServerSnapshot, enqueue, settle, remove, clear }
}

export const confirmStore = createConfirmStore()

export const confirm = (options: ConfirmOptions = {}) => confirmStore.enqueue(options)
