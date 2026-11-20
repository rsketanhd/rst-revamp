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
        <span className="mr-1 text-xs text-[#6B6B80]">Personalization</span>
        {PERSONALIZATION_TOKENS.map((token) => (
          <button
            key={token}
            type="button"
            onClick={() => insertToken(token)}
            className="inline-flex h-6 items-center rounded border border-[#D8C8F5] bg-[#F7F2FF] px-2 text-[11px] font-medium text-[#7C3AED] transition-colors hover:bg-[#EDE3FD]"
          >
            {token}
          </button>
        ))}
      </div>
      <p className="text-xs italic text-[#8B8B9E]">{helperText}</p>
    </div>
  )
}
