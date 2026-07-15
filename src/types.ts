import type { CSSProperties, ReactNode } from 'react'

export interface ResolvedConfirmOptions {
  title?: ReactNode
  description?: ReactNode
  destructive: boolean
  confirmText?: ReactNode
  cancelText?: ReactNode
  icon?: ReactNode | null
  dismissible: boolean
}

export interface ConfirmRenderProps {
  open: boolean
  pending: boolean
  options: ResolvedConfirmOptions
  confirm: () => void
  cancel: () => void
  onOpenChange: (open: boolean) => void
}

export interface ConfirmOptions {
  title?: ReactNode
  description?: ReactNode
  destructive?: boolean
  confirmText?: ReactNode
  cancelText?: ReactNode
  icon?: ReactNode | null
  dismissible?: boolean
  onConfirm?: () => void | Promise<void>
  onError?: (error: unknown) => void
}

export interface PendingConfirm extends ConfirmOptions {
  id: number
  settled: boolean
  resolve: (result: boolean) => void
}

export interface ConfirmStore {
  subscribe: (listener: () => void) => () => void
  getSnapshot: () => PendingConfirm | undefined
  getServerSnapshot: () => undefined
  enqueue: (options: ConfirmOptions) => Promise<boolean>
  settle: (id: number, result: boolean) => void
  remove: (id: number) => void
  clear: () => void
}

export type BrinkTheme = 'light' | 'dark' | 'system'

export interface BrinkClassNames {
  overlay?: string
  content?: string
  header?: string
  icon?: string
  heading?: string
  title?: string
  description?: string
  footer?: string
  cancel?: string
  confirm?: string
}

export interface BrinkDefaults {
  title?: ReactNode
  description?: ReactNode
  confirmText?: ReactNode
  cancelText?: ReactNode
  destructive?: boolean
  icon?: ReactNode | null
  dismissible?: boolean
}

export interface BrinkProps {
  theme?: BrinkTheme
  defaults?: BrinkDefaults
  render?: (props: ConfirmRenderProps) => ReactNode
  exitDuration?: number
  className?: string
  classNames?: BrinkClassNames
  style?: CSSProperties
  unstyled?: boolean
  closeOnEscape?: boolean
  closeOnBackdrop?: boolean
  container?: HTMLElement | null
}
