import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, MouseEvent } from 'react'

import { DefaultIcon, Spinner } from './icons'
import { useFocusTrap } from './hooks/use-focus-trap'
import { useScrollLock } from './hooks/use-scroll-lock'
import type { BrinkClassNames, BrinkTheme, ResolvedConfirmOptions } from './types'

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ')

interface ConfirmDialogProps {
  itemId: number
  options: ResolvedConfirmOptions
  open: boolean
  pending: boolean
  onConfirm: () => void
  onCancel: () => void
  theme: BrinkTheme
  unstyled: boolean
  className?: string
  classNames?: BrinkClassNames
  style?: CSSProperties
  closeOnEscape: boolean
  closeOnBackdrop: boolean
}

export const ConfirmDialog = (props: ConfirmDialogProps) => {
  const {
    itemId,
    options,
    open,
    pending,
    onConfirm,
    onCancel,
    theme,
    unstyled,
    className,
    classNames,
    style,
    closeOnEscape,
    closeOnBackdrop,
  } = props

  const contentRef = useRef<HTMLDivElement>(null)
  const pointerDownOnOverlay = useRef(false)
  const [visualState, setVisualState] = useState<'open' | 'closed'>('closed')

  const { destructive, dismissible } = options
  const title = options.title ?? 'Are you sure?'
  const description = options.description
  const confirmText = options.confirmText ?? 'Confirm'
  const cancelText = options.cancelText ?? 'Cancel'
  const icon = options.icon === undefined ? <DefaultIcon /> : options.icon

  const canDismiss = dismissible && !pending

  useScrollLock(true)
  useFocusTrap(contentRef, { active: open, preferLast: !destructive })

  useEffect(() => {
    if (!open) {
      setVisualState('closed')
      return
    }

    const frame = requestAnimationFrame(() => setVisualState('open'))

    return () => cancelAnimationFrame(frame)
  }, [open])

  useEffect(() => {
    if (!open || !closeOnEscape) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (!canDismiss) return

      event.preventDefault()
      onCancel()
    }

    document.addEventListener('keydown', onKeyDown)

    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open, closeOnEscape, canDismiss, onCancel])

  const handleOverlayMouseDown = (event: MouseEvent<HTMLDivElement>) => {
    pointerDownOnOverlay.current = event.target === event.currentTarget
  }

  const handleOverlayClick = (event: MouseEvent<HTMLDivElement>) => {
    if (!closeOnBackdrop || !canDismiss) return
    if (event.target !== event.currentTarget) return
    if (!pointerDownOnOverlay.current) return

    onCancel()
  }

  const titleId = `brink-title-${itemId}`
  const descriptionId = description ? `brink-description-${itemId}` : undefined

  return (
    <div
      className={cx(!unstyled && 'brink-overlay', classNames?.overlay)}
      data-brink-theme={theme !== 'system' ? theme : undefined}
      data-state={visualState}
      onMouseDown={handleOverlayMouseDown}
      onClick={handleOverlayClick}
    >
      <div
        ref={contentRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        aria-busy={pending || undefined}
        tabIndex={-1}
        data-state={visualState}
        data-destructive={destructive || undefined}
        className={cx(!unstyled && 'brink-content', className, classNames?.content)}
        style={style}
      >
        <div className={cx(!unstyled && 'brink-header', classNames?.header)}>
          {icon ? (
            <div className={cx(!unstyled && 'brink-icon', classNames?.icon)} aria-hidden="true">
              {icon}
            </div>
          ) : null}

          <div className={cx(!unstyled && 'brink-heading', classNames?.heading)}>
            <h2 id={titleId} className={cx(!unstyled && 'brink-title', classNames?.title)}>
              {title}
            </h2>

            {description ? (
              <p
                id={descriptionId}
                className={cx(!unstyled && 'brink-description', classNames?.description)}
              >
                {description}
              </p>
            ) : null}
          </div>
        </div>

        <div className={cx(!unstyled && 'brink-footer', classNames?.footer)}>
          <button
            type="button"
            className={cx(!unstyled && 'brink-button', !unstyled && 'brink-cancel', classNames?.cancel)}
            onClick={onCancel}
            disabled={pending}
          >
            {cancelText}
          </button>

          <button
            type="button"
            className={cx(!unstyled && 'brink-button', !unstyled && 'brink-confirm', classNames?.confirm)}
            data-destructive={destructive || undefined}
            data-pending={pending || undefined}
            onClick={onConfirm}
            disabled={pending}
          >
            {pending ? <Spinner /> : null}
            <span>{confirmText}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
