import { useEffect, useId, useRef, type ReactNode } from 'react'
import { Bold, Italic, Link2, List, ListOrdered, RemoveFormatting } from 'lucide-react'
import { cn } from '../../../lib/cn'
import { htmlToText, sanitizeHtml, toEditorHtml } from './jobFormHelpers'

type Props = {
  label: string
  value: string
  onChange: (html: string) => void
  placeholder?: string
  requiredMark?: boolean
  error?: string
  maxChars: number
}

/**
 * Small rich text field for the job description: bold, italic, headings,
 * lists and links. Stores sanitised HTML.
 */
export function RichTextEditor({ label, value, onChange, placeholder, requiredMark, error, maxChars }: Props) {
  const id = useId()
  const ref = useRef<HTMLDivElement>(null)
  const lastHtml = useRef('')

  // Load outside changes (copy, AI draft, upload) without moving the caret while typing
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const html = toEditorHtml(value)
    if (html !== lastHtml.current) {
      el.innerHTML = html
      lastHtml.current = html
    }
  }, [value])

  const chars = htmlToText(value).length

  function emit() {
    const el = ref.current
    if (!el) return
    const html = sanitizeHtml(el.innerHTML)
    const empty = !el.textContent?.trim()
    lastHtml.current = empty ? '' : html
    onChange(empty ? '' : html)
  }

  function run(command: string, arg?: string) {
    ref.current?.focus()
    document.execCommand(command, false, arg)
    emit()
  }

  function addLink() {
    const url = window.prompt('Link address (https://…)')
    if (!url) return
    if (!/^(https?:\/\/|mailto:)/i.test(url.trim())) return
    run('createLink', url.trim())
  }

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <span id={`${id}-label`} className="text-xs font-medium text-[var(--sx-neutral-900)]">
        {label}
        {requiredMark ? (
          <span className="ml-0.5 text-[var(--sx-danger-500)]" aria-hidden="true">
            *
          </span>
        ) : null}
      </span>
      <div
        className={cn(
          'overflow-hidden rounded-md border bg-white focus-within:ring-2',
          error
            ? 'border-[var(--sx-danger-500)] focus-within:ring-[var(--sx-danger-500)]/15'
            : 'border-[var(--sx-neutral-300)] focus-within:border-[var(--sx-neutral-900)] focus-within:ring-[var(--sx-neutral-900)]/10',
        )}
      >
        <div
          role="toolbar"
          aria-label="Text formatting"
          className="flex flex-wrap items-center gap-0.5 border-b border-[var(--sx-neutral-100)] px-2 py-1.5"
        >
          <ToolButton label="Bold" onClick={() => run('bold')}>
            <Bold className="size-4" strokeWidth={2.25} aria-hidden="true" />
          </ToolButton>
          <ToolButton label="Italic" onClick={() => run('italic')}>
            <Italic className="size-4" strokeWidth={2} aria-hidden="true" />
          </ToolButton>
          <Divider />
          <ToolButton label="Heading 2" onClick={() => run('formatBlock', 'H2')}>
            <span className="text-xs font-bold">H2</span>
          </ToolButton>
          <ToolButton label="Heading 3" onClick={() => run('formatBlock', 'H3')}>
            <span className="text-xs font-bold">H3</span>
          </ToolButton>
          <Divider />
          <ToolButton label="Bulleted list" onClick={() => run('insertUnorderedList')}>
            <List className="size-4" strokeWidth={2} aria-hidden="true" />
          </ToolButton>
          <ToolButton label="Numbered list" onClick={() => run('insertOrderedList')}>
            <ListOrdered className="size-4" strokeWidth={2} aria-hidden="true" />
          </ToolButton>
          <Divider />
          <ToolButton label="Add link" onClick={addLink}>
            <Link2 className="size-4" strokeWidth={2} aria-hidden="true" />
          </ToolButton>
          <ToolButton label="Clear formatting" onClick={() => run('removeFormat')}>
            <RemoveFormatting className="size-4" strokeWidth={2} aria-hidden="true" />
          </ToolButton>
          <span
            className={cn(
              'ml-auto pr-1 text-xs tabular-nums',
              chars > maxChars ? 'font-semibold text-[var(--sx-danger-500)]' : 'text-[var(--sx-neutral-600)]',
            )}
            aria-live="polite"
          >
            {chars.toLocaleString('en-GB')} / {maxChars.toLocaleString('en-GB')}
          </span>
        </div>
        <div className="relative">
          {!value ? (
            <span className="pointer-events-none absolute left-3 top-3 text-sm text-[var(--sx-neutral-600)]">
              {placeholder}
            </span>
          ) : null}
          <div
            ref={ref}
            role="textbox"
            aria-multiline="true"
            aria-labelledby={`${id}-label`}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${id}-error` : undefined}
            contentEditable
            suppressContentEditableWarning
            onInput={emit}
            onBlur={emit}
            onPaste={(event) => {
              // Paste as plain text so outside styles don't come along
              event.preventDefault()
              document.execCommand('insertText', false, event.clipboardData.getData('text/plain'))
            }}
            className="rte-body min-h-[13rem] max-h-[28rem] overflow-y-auto px-3 py-3 text-sm leading-relaxed text-[var(--sx-neutral-900)] outline-none [&_a]:text-[var(--sx-primary-600)] [&_a]:underline [&_h2]:mb-2 [&_h2]:text-base [&_h2]:font-bold [&_h3]:mb-1.5 [&_h3]:mt-3 [&_h3]:text-sm [&_h3]:font-bold [&_li]:mb-0.5 [&_ol]:mb-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mb-2 [&_ul]:mb-2 [&_ul]:list-disc [&_ul]:pl-5"
          />
        </div>
      </div>
      {error ? (
        <p id={`${id}-error`} className="text-xs text-[var(--sx-danger-500)]">
          {error}
        </p>
      ) : null}
    </div>
  )
}

function ToolButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className="inline-flex size-8 items-center justify-center rounded-md text-[var(--sx-neutral-700)] transition-colors hover:bg-[var(--sx-neutral-50)] hover:text-[var(--sx-neutral-900)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sx-neutral-900)]/20"
    >
      {children}
    </button>
  )
}

const Divider = () => <span className="mx-1 h-5 w-px bg-[var(--sx-neutral-200)]" aria-hidden="true" />

/** Read-only display of the stored description. */
export function RichTextView({ html, className }: { html: string; className?: string }) {
  if (!html) return <p className={cn('text-sm text-[var(--sx-neutral-900)]', className)}>—</p>
  return (
    <div
      className={cn(
        'text-sm leading-relaxed text-[var(--sx-neutral-900)] [&_a]:text-[var(--sx-primary-600)] [&_a]:underline [&_h2]:mb-2 [&_h2]:text-base [&_h2]:font-bold [&_h3]:mb-1.5 [&_h3]:mt-3 [&_h3]:font-bold [&_ol]:mb-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mb-2 [&_ul]:mb-2 [&_ul]:list-disc [&_ul]:pl-5',
        className,
      )}
      // Sanitised: only simple formatting tags survive
      dangerouslySetInnerHTML={{ __html: toEditorHtml(html) }}
    />
  )
}
