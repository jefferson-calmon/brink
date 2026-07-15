'use client'

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'

import { ConfirmDialog } from './ConfirmDialog'
import { confirmStore } from './store'
import type { BrinkDefaults, BrinkProps, PendingConfirm, ResolvedConfirmOptions } from './types'

const DEFAULT_EXIT_DURATION = 180

const resolveOptions = (item: PendingConfirm, defaults?: BrinkDefaults): ResolvedConfirmOptions => ({
  title: item.title ?? defaults?.title,
  description: item.description ?? defaults?.description,
  confirmText: item.confirmText ?? defaults?.confirmText,
  cancelText: item.cancelText ?? defaults?.cancelText,
  icon: item.icon !== undefined ? item.icon : defaults?.icon,
  destructive: item.destructive ?? defaults?.destructive ?? false,
  dismissible: item.dismissible ?? defaults?.dismissible ?? true,
})

export const Brink = (props: BrinkProps) => {
  const {
    theme = 'system',
    defaults,
    render,
    exitDuration = DEFAULT_EXIT_DURATION,
    className,
    classNames,
    style,
    unstyled = false,
    closeOnEscape = true,
    closeOnBackdrop = true,
    container,
  } = props

  const head = useSyncExternalStore(
    confirmStore.subscribe,
    confirmStore.getSnapshot,
    confirmStore.getServerSnapshot,
  )

  const [active, setActive] = useState<PendingConfirm | undefined>(undefined)
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState(false)
  const activeRef = useRef<PendingConfirm | undefined>(undefined)
  const pendingRef = useRef(false)
  const closingRef = useRef(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => {
    activeRef.current = active
  }, [active])

  useEffect(() => {
    pendingRef.current = pending
  }, [pending])

  useEffect(() => {
    if (head && !active) {
      closingRef.current = false
      setPending(false)
      setActive(head)
      setOpen(true)
    }
  }, [head, active])

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
      confirmStore.clear()
    }
  }, [])

  const finalize = useCallback(
    (result: boolean) => {
      const current = activeRef.current
      if (!current || closingRef.current) return

      closingRef.current = true
      confirmStore.settle(current.id, result)
      setOpen(false)

      timerRef.current = setTimeout(() => {
        confirmStore.remove(current.id)
        activeRef.current = undefined
        setActive(undefined)
      }, exitDuration)
    },
    [exitDuration],
  )

  const confirm = useCallback(async () => {
    const current = activeRef.current
    if (!current || closingRef.current || pendingRef.current) return

    const { onConfirm, onError } = current

    if (!onConfirm) {
      finalize(true)
      return
    }

    try {
      setPending(true)
      await onConfirm()
      finalize(true)
    } catch (error) {
      onError?.(error)
      setPending(false)
    }
  }, [finalize])

  const cancel = useCallback(() => {
    if (pendingRef.current) return

    finalize(false)
  }, [finalize])

  const onOpenChange = useCallback(
    (next: boolean) => {
      if (next) return

      cancel()
    },
    [cancel],
  )

  if (!active) return null

  const options = resolveOptions(active, defaults)

  if (render) {
    return <>{render({ open, pending, options, confirm, cancel, onOpenChange })}</>
  }

  if (typeof document === 'undefined') return null

  const target = container ?? document.body

  return createPortal(
    <ConfirmDialog
      itemId={active.id}
      options={options}
      open={open}
      pending={pending}
      onConfirm={confirm}
      onCancel={cancel}
      theme={theme}
      unstyled={unstyled}
      className={className}
      classNames={classNames}
      style={style}
      closeOnEscape={closeOnEscape}
      closeOnBackdrop={closeOnBackdrop}
    />,
    target,
  )
}
