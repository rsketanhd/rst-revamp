import { useEffect, useId, useRef, type ReactNode } from 'react'
import { Bold, Italic, Link2, List, ListOrdered, RemoveFormatting } from 'lucide-react'
import { cn } from '../../../lib/cn'
import { FieldError, RequiredMark, fieldErrorControl, fieldLabelClass, fieldWrapperBase } from '../../ui/fieldStyles'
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
    // Remember the form the effect above will compare, so typing never reloads the field (the caret would jump)
    lastHtml.current = empty ? '' : toEditorHtml(html)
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
    <div className="flex min-w-0 flex-col gap-2">
      <span id={`${id}-label`} className={fieldLabelClass}>
        {label}
        {requiredMark ? <RequiredMark /> : null}
      </span>
      <div
        className={cn(
          'overflow-hidden',
          fieldWrapperBase,
          error && fieldErrorControl,
        )}
      >
        <div
          role="toolbar"
          aria-label="Text formatting"
          className="flex flex-wrap items-center gap-0.5 border-b border-[var(--sx-border)] bg-[var(--sx-bg-surface)] px-2 py-1"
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
              chars > maxChars ? 'font-semibold text-[var(--sx-danger-600)]' : 'text-[var(--sx-text-secondary)]',
            )}
            aria-live="polite"
          >
            {chars.toLocaleString('en-US')} / {maxChars.toLocaleString('en-US')}
          </span>
        </div>
        <div className="relative">
          {!value ? (
            <span className="pointer-events-none absolute left-3.5 top-3 text-base leading-6 text-[var(--sx-text-placeholder)]">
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
            className="rte-body min-h-[13rem] max-h-[28rem] overflow-y-auto px-3.5 py-3 text-base leading-6 text-[var(--sx-neutral-900)] outline-none [&_a]:text-[var(--sx-text-brand)] [&_a]:underline [&_h2]:mb-2 [&_h2]:text-lg [&_h2]:font-semibold [&_h3]:mb-1.5 [&_h3]:mt-3 [&_h3]:text-sm [&_h3]:font-semibold [&_li]:mb-0.5 [&_ol]:mb-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mb-2 [&_ul]:mb-2 [&_ul]:list-disc [&_ul]:pl-5"
          />
        </div>
      </div>
      {error ? (
        <FieldError id={`${id}-error`}>{error}</FieldError>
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
      className="inline-flex size-9 items-center justify-center rounded-lg text-[var(--sx-neutral-900)] transition-colors hover:bg-[var(--sx-sand)] focus-visible:outline-none focus-visible:shadow-[var(--sx-focus-ring)]"
    >
      {children}
    </button>
  )
}

const Divider = () => <span className="mx-1 h-5 w-px bg-[var(--sx-neutral-200)]" aria-hidden="true" />

/** Read-only display of the stored description. */
export function RichTextView({ html, className }: { html: string; className?: string }) {
  if (!html) return <p className={cn('text-sm text-[var(--sx-neutral-900)]', className)}>–</p>
  return (
    <div
      className={cn(
        'text-sm leading-relaxed text-[var(--sx-neutral-900)] [&_a]:text-[var(--sx-text-brand)] [&_a]:underline [&_h2]:mb-2 [&_h2]:text-lg [&_h2]:font-semibold [&_h3]:mb-1.5 [&_h3]:mt-3 [&_h3]:font-semibold [&_ol]:mb-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mb-2 [&_ul]:mb-2 [&_ul]:list-disc [&_ul]:pl-5',
        className,
      )}
      // Sanitised: only simple formatting tags survive
      dangerouslySetInnerHTML={{ __html: toEditorHtml(html) }}
    />
  )
}
