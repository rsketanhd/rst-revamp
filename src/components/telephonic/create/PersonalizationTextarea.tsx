import { useRef } from 'react'
import { Textarea } from '../../ui'
import { PERSONALIZATION_TOKENS } from './types'

type Props = {
  id: string
  label: string
  value: string
  placeholder: string
  helperText: string
  onChange: (value: string) => void
}

/**
 * Message textarea with clickable personalization tokens that insert at the
 * cursor position.
 */
export function PersonalizationTextarea({
  id,
  label,
  value,
  placeholder,
  helperText,
  onChange,
}: Props) {
  const ref = useRef<HTMLTextAreaElement>(null)

  function insertToken(token: string) {
    const el = ref.current
    const start = el?.selectionStart ?? value.length
    const end = el?.selectionEnd ?? value.length
    const next = `${value.slice(0, start)}${token}${value.slice(end)}`
    onChange(next)
    requestAnimationFrame(() => {
      if (!el) return
      el.focus()
      const caret = start + token.length
      el.setSelectionRange(caret, caret)
    })
  }

  return (
    <div className="flex flex-col gap-2">
      <Textarea
        ref={ref}
        id={id}
        label={label}
        rows={3}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-1 text-xs text-[var(--sx-neutral-600)]">Personalization</span>
        {PERSONALIZATION_TOKENS.map((token) => (
          <button
            key={token}
            type="button"
            onClick={() => insertToken(token)}
            className="inline-flex h-6 items-center rounded border border-[var(--sx-primary-200)] bg-[var(--sx-neutral-50)] px-2 text-[11px] font-medium text-[var(--sx-primary-600)] transition-colors hover:bg-[var(--sx-primary-50)]"
          >
            {token}
          </button>
        ))}
      </div>
      <p className="text-xs italic text-[var(--sx-neutral-500)]">{helperText}</p>
    </div>
  )
}
