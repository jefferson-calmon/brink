# brink

> Await the user's decision before every critical action.

**brink** is a promise-based `confirm()` for React. Call it anywhere, `await` a boolean, and let a single `<Brink />` render the accessible dialog. Zero runtime dependencies, fully themeable, dark-mode aware the DX of [sonner](https://sonner.emilkowal.ski/), but for confirmations.

```tsx
const ok = await confirm({
  title: 'Delete this report?',
  description: 'This action cannot be undone.',
  destructive: true,
})

if (!ok) return
await deleteReport()
```

No providers wrapping your tree. No context plumbing. No render props. Just an `await`.

---

## Why

The naive way to build this is a hook you have to thread through every component, or a context provider that returns an `open()` you still have to wire to local state. Both leak imperative state into your render tree.

brink follows sonner's model: a **module-level store** drives a **single mounted component**, and you trigger it with a **plain async function** from anywhere in your app: event handlers, effects, even outside React.

```tsx
import { confirm } from '@jefferson-calmon/brink'

async function onArchive() {
  if (await confirm({ title: 'Archive?' })) archive()
}
```

## Install

```bash
npm install @jefferson-calmon/brink
```

```bash
pnpm add @jefferson-calmon/brink
```

`react` and `react-dom` (>= 18) are peer dependencies.

## Setup

Mount `<Brink />` **once**, near the root of your app, and import the stylesheet.

```tsx
import { Brink } from '@jefferson-calmon/brink'
import '@jefferson-calmon/brink/styles.css'

export default function App() {
  return (
    <>
      <YourApp />
      <Brink />
    </>
  )
}
```

That's the entire setup. `<Brink />` renders nothing until a confirmation is requested and portals into `document.body` when it is.

### Next.js App Router

`<Brink />` is a client component (it ships the `"use client"` directive), so it works in a Server Component layout without any extra wrapper:

```tsx
// app/layout.tsx
import { Brink } from '@jefferson-calmon/brink'
import '@jefferson-calmon/brink/styles.css'

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>
        {children}
        <Brink />
      </body>
    </html>
  )
}
```

## Usage

### Basic

```tsx
const confirmed = await confirm({
  title: 'Enviar laudo em PDF por e-mail',
  description:
    'Tem certeza que deseja enviar o laudo em PDF deste exame por e-mail para o solicitante?',
  confirmText: 'Sim, enviar',
  cancelText: 'Cancelar',
})

if (!confirmed) return
```

### Destructive

Sets the confirm button and icon to a danger tone, and focuses **Cancel** by default so a stray `Enter` never triggers the dangerous action.

```tsx
const ok = await confirm({
  title: 'Excluir exame permanentemente?',
  description: 'Não é possível desfazer esta ação.',
  destructive: true,
  confirmText: 'Excluir',
})
```

### Async action with loading state

Pass `onConfirm` and brink keeps the dialog open, shows a spinner on the confirm button, and disables both buttons while your work runs. On success it resolves `true` and closes; on error it stays open so the user can retry.

```tsx
await confirm({
  title: 'Enviar laudo por e-mail',
  confirmText: 'Enviar',
  onConfirm: async () => {
    await api.sendReport(examId)
  },
  onError: (error) => {
    toast.error('Falha ao enviar. Tente novamente.')
    console.error(error)
  },
})
```

### Rich content

`title`, `description`, and the button labels all accept any `ReactNode`.

```tsx
await confirm({
  title: <span>Delete <strong>{file.name}</strong>?</span>,
  description: <>Freeing <code>{file.size}</code> of storage.</>,
})
```

## API

### `confirm(options?): Promise<boolean>`

Resolves `true` when confirmed, `false` when cancelled, dismissed via backdrop/Escape, or when `<Brink />` unmounts with a request still pending.

| Option        | Type                              | Default          | Description                                                                 |
| ------------- | --------------------------------- | ---------------- | --------------------------------------------------------------------------- |
| `title`       | `ReactNode`                       | `"Are you sure?"`| Headline.                                                                    |
| `description` | `ReactNode`                       | —                | Supporting copy. Omitted from the DOM when absent.                          |
| `destructive` | `boolean`                         | `false`          | Danger tone + focuses Cancel by default.                                     |
| `confirmText` | `ReactNode`                       | `"Confirm"`      | Confirm button label.                                                        |
| `cancelText`  | `ReactNode`                       | `"Cancel"`       | Cancel button label.                                                         |
| `icon`        | `ReactNode \| null`               | warning icon     | Custom icon, or `null` to hide it.                                           |
| `dismissible` | `boolean`                         | `true`           | Allow closing via backdrop/Escape.                                           |
| `onConfirm`   | `() => void \| Promise<void>`     | —                | Runs on confirm with a loading state; keeps the dialog open until resolved. |
| `onError`     | `(error: unknown) => void`        | —                | Called if `onConfirm` throws; the dialog stays open.                         |

### `<Brink />` props

Set app-wide defaults and theming once at the mount point.

| Prop             | Type                              | Default    | Description                                                        |
| ---------------- | --------------------------------- | ---------- | ---------------------------------------------------------------- |
| `theme`          | `'light' \| 'dark' \| 'system'`   | `'system'` | Force a theme or follow the OS.                                   |
| `defaults`       | `BrinkDefaults`                   | —          | Default labels, tone and icon for every `confirm()` call.        |
| `render`         | `(props: ConfirmRenderProps) => ReactNode` | —  | Bring your own dialog UI (see [Custom dialog](#custom-dialog-bring-your-own-ui)). Bypasses the built-in dialog entirely. |
| `exitDuration`   | `number`                          | `180`      | Ms to keep the current item mounted after close, so exit animations can play. Match your dialog's animation. |
| `closeOnEscape`  | `boolean`                         | `true`     | Global Escape-to-cancel toggle.                                  |
| `closeOnBackdrop`| `boolean`                         | `true`     | Global backdrop-click-to-cancel toggle.                          |
| `unstyled`       | `boolean`                         | `false`    | Drop all default classes and bring your own styles.              |
| `className`      | `string`                          | —          | Extra class on the dialog content.                               |
| `classNames`     | `BrinkClassNames`                 | —          | Per-slot class overrides (`overlay`, `content`, `title`, …).     |
| `style`          | `CSSProperties`                   | —          | Inline style on the dialog content.                              |
| `container`      | `HTMLElement \| null`             | `document.body` | Portal target.                                              |

### Localized defaults

Instead of repeating labels on every call, set them once:

```tsx
<Brink
  defaults={{
    title: 'Confirmar ação',
    description: 'Tem certeza?',
    confirmText: 'Confirmar',
    cancelText: 'Cancelar',
  }}
/>
```

## Theming

brink ships its own CSS driven entirely by custom properties. Override any token globally or scoped without touching the library:

```css
.brink-overlay {
  --brink-radius: 12px;
  --brink-accent: #4f46e5;
  --brink-accent-fg: #ffffff;
  --brink-destructive: #e11d48;
}
```

Every token:

| Variable | Purpose |
| --- | --- |
| `--brink-overlay-bg` | Backdrop color |
| `--brink-content-bg` / `--brink-content-fg` | Dialog surface / text |
| `--brink-muted-fg` | Description text |
| `--brink-border` | Dialog border |
| `--brink-radius` | Corner radius |
| `--brink-shadow` | Dialog shadow |
| `--brink-accent` / `--brink-accent-fg` | Confirm button |
| `--brink-destructive` / `--brink-destructive-fg` | Destructive confirm button |
| `--brink-cancel-bg` / `--brink-cancel-fg` / `--brink-cancel-border` | Cancel button |
| `--brink-icon-bg` / `--brink-icon-fg` | Icon badge |
| `--brink-ring` | Focus ring |
| `--brink-duration` | Enter/exit animation duration |

Prefer full control? Pass `unstyled` and target the slot classes (`brink-overlay`, `brink-content`, `brink-header`, `brink-title`, `brink-description`, `brink-footer`, `brink-cancel`, `brink-confirm`) or your own via `classNames`.

## Custom dialog (bring your own UI)

Want brink's imperative `confirm()` and queue, but rendered with your **own** dialog shadcn, Radix, MUI, Headless UI, anything? Pass a `render` function. brink keeps owning the state machine (queue, promise resolution, async loading, no leaks) and hands you everything the UI needs:

```tsx
interface ConfirmRenderProps {
  open: boolean                          // true while shown, false while exiting
  pending: boolean                       // an async onConfirm is running
  options: ResolvedConfirmOptions        // title, description, destructive, labels, icon, dismissible
  confirm: () => void                    // resolve true (runs onConfirm with loading)
  cancel: () => void                     // resolve false
  onOpenChange: (open: boolean) => void  // convenience: false → cancel (matches Radix/shadcn)
}
```

When `render` is provided, brink does **not** render its overlay, focus trap, or scroll lock, your dialog owns all of that. `onOpenChange` mirrors the Radix/shadcn `open` + `onOpenChange` contract, so wiring is a one-liner. This is the exact same shape as a hand-rolled shadcn confirmation, minus the boilerplate:

```tsx
import { Brink } from '@jefferson-calmon/brink'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function ConfirmDialog() {
  return (
    <Brink
      exitDuration={200}
      render={({ open, pending, options, confirm, cancel, onOpenChange }) => (
        <AlertDialog open={open} onOpenChange={onOpenChange}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{options.title ?? 'Confirmar ação'}</AlertDialogTitle>
              {options.description ? (
                <AlertDialogDescription>{options.description}</AlertDialogDescription>
              ) : null}
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={cancel} disabled={pending}>
                {options.cancelText ?? 'Cancelar'}
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={confirm}
                disabled={pending}
                className={cn(options.destructive && buttonVariants({ variant: 'destructive' }))}
              >
                {options.confirmText ?? 'Confirmar'}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    />
  )
}
```

Now `await confirm({ title, description, destructive, onConfirm })` from anywhere drives your own component. Set `exitDuration` to match your dialog's close animation so the content stays mounted until it finishes.

> Skip the stylesheet import when you only use `render`, you're not using brink's default styles.

## Accessibility

- `role="alertdialog"` with `aria-modal`, `aria-labelledby`, and `aria-describedby`.
- Focus is trapped inside the dialog and restored to the previously focused element on close.
- Destructive dialogs focus **Cancel** first.
- `Escape` cancels (when dismissible); background scroll is locked while open.
- `aria-busy` is set while an async `onConfirm` runs.
- Honors `prefers-reduced-motion` and `prefers-color-scheme`.

## Advanced

`confirm` is bound to a module-level singleton store. For tests or isolated scopes you can create your own:

```ts
import { createConfirmStore } from '@jefferson-calmon/brink'

const store = createConfirmStore()
```

## License

MIT