import { useId, useRef, type ReactNode } from 'react'
import {
  AlertTriangle,
  Bot,
  Check,
  ImageIcon,
  Sparkles,
  Upload,
  Wand2,
  X,
} from 'lucide-react'
import { Logo } from 'sparxs-ui'
import { cn } from '../../../lib/cn'
import { Button } from '../../ui'
import { fieldLabelClass } from '../../ui/fieldStyles'
import type { BrandFile, CopilotIcon } from './brandingModel'
import { contrastRatio, normalizeHex, safeHex } from './colorUtils'

/* ------------------------------------------------------------------ */
/* Layout pieces                                                       */
/* ------------------------------------------------------------------ */

export function FieldLabel({ children, htmlFor }: { children: ReactNode; htmlFor?: string }) {
  return (
    <label htmlFor={htmlFor} className={cn(fieldLabelClass, 'mb-1.5 block')}>
      {children}
    </label>
  )
}

export function Hint({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn('mt-1.5 text-xs leading-relaxed text-[var(--sx-neutral-500)]', className)}>
      {children}
    </p>
  )
}

/** A titled group inside a tab. Groups after the first get a divider. */
export function Group({
  title,
  description,
  aside,
  children,
}: {
  title: string
  description?: ReactNode
  aside?: ReactNode
  children: ReactNode
}) {
  return (
    <section className="border-t border-[var(--sx-neutral-100)] pt-5 first:border-t-0 first:pt-0">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-bold text-[var(--sx-neutral-900)]">{title}</h3>
          {description ? (
            <p className="mt-0.5 text-xs leading-relaxed text-[var(--sx-neutral-500)]">
              {description}
            </p>
          ) : null}
        </div>
        {aside ? <div className="shrink-0">{aside}</div> : null}
      </div>
      {children}
    </section>
  )
}

export function Notice({
  tone = 'info',
  children,
  className,
}: {
  tone?: 'info' | 'warning' | 'success'
  children: ReactNode
  className?: string
}) {
  const tones = {
    info: 'border-[var(--sx-info-200)] bg-[var(--sx-info-50)] text-[var(--sx-info-700)]',
    warning: 'border-[var(--sx-warning-200)] bg-[var(--sx-warning-50)] text-[var(--sx-warning-700)]',
    success: 'border-[var(--sx-success-200)] bg-[var(--sx-success-50)] text-[var(--sx-success-700)]',
  }
  return (
    <div className={cn('rounded-md border px-3 py-2.5 text-xs leading-relaxed', tones[tone], className)}>
      {children}
    </div>
  )
}

export function Chip({
  tone = 'neutral',
  children,
}: {
  tone?: 'neutral' | 'brand' | 'success' | 'warning'
  children: ReactNode
}) {
  const tones = {
    neutral: 'bg-[var(--sx-neutral-100)] text-[var(--sx-neutral-700)]',
    brand: 'bg-[var(--sx-bg-selected)] text-[var(--sx-text-brand)]',
    success: 'bg-[var(--sx-success-50)] text-[var(--sx-success-700)]',
    warning: 'bg-[var(--sx-warning-50)] text-[var(--sx-warning-700)]',
  }
  return (
    <span className={cn('inline-flex h-5 shrink-0 items-center gap-1 rounded-full px-2 text-[11px] font-semibold', tones[tone])}>
      {children}
    </span>
  )
}

/* ------------------------------------------------------------------ */
/* Choice cards (corners, menu style, sign-in left side…)             */
/* ------------------------------------------------------------------ */

export function ChoiceCards<T extends string>({
  label,
  value,
  options,
  onChange,
  columns = 3,
}: {
  label: string
  value: T
  options: Array<{ value: T; label: string; hint?: string; visual?: ReactNode }>
  onChange: (value: T) => void
  columns?: 2 | 3
}) {
  const name = useId()
  return (
    <fieldset>
      <legend className={cn(fieldLabelClass, 'mb-1.5')}>{label}</legend>
      <div className={cn('grid grid-cols-1 gap-3', columns === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2')}>
        {options.map((option) => {
          const active = option.value === value
          return (
            <label
              key={option.value}
              className={cn(
                'relative flex cursor-pointer flex-col gap-2 rounded-lg border bg-white p-3 transition-colors focus-within:shadow-[var(--sx-focus-ring)]',
                active
                  ? 'border-[var(--sx-neutral-900)] ring-1 ring-[var(--sx-neutral-900)]'
                  : 'border-[var(--sx-neutral-200)] hover:border-[var(--sx-neutral-400)]',
              )}
            >
              <input
                type="radio"
                name={name}
                className="sr-only"
                checked={active}
                onChange={() => onChange(option.value)}
              />
              {option.visual ? <span aria-hidden="true">{option.visual}</span> : null}
              <span className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-[var(--sx-neutral-900)]">{option.label}</span>
                {active ? (
                  <span className="inline-flex size-4 items-center justify-center rounded-full bg-[var(--sx-neutral-900)]">
                    <Check className="size-3 text-white" strokeWidth={3} />
                  </span>
                ) : null}
              </span>
              {option.hint ? (
                <span className="text-xs leading-relaxed text-[var(--sx-neutral-500)]">{option.hint}</span>
              ) : null}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

/* ------------------------------------------------------------------ */
/* Colour field with readability check                                 */
/* ------------------------------------------------------------------ */

export function ContrastBadge({ fg, bg, label }: { fg: string; bg: string; label?: string }) {
  const ratio = contrastRatio(fg, bg)
  const ok = ratio >= 4.5
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 text-[11px] font-semibold',
        ok ? 'text-[var(--sx-success-700)]' : 'text-[var(--sx-warning-700)]',
      )}
      title={`Contrast ${ratio.toFixed(1)} : 1 — at least 4.5 : 1 is needed for normal text`}
    >
      {ok ? <Check className="size-3.5" strokeWidth={2.5} /> : <AlertTriangle className="size-3.5" strokeWidth={2} />}
      {label ? `${label} · ` : ''}
      {ratio.toFixed(1)} : 1 {ok ? 'readable' : 'hard to read'}
    </span>
  )
}

export function ColorField({
  label,
  value,
  placeholder,
  disabled,
  onChange,
  check,
  hint,
}: {
  label: string
  value: string
  placeholder?: string
  disabled?: boolean
  onChange: (value: string) => void
  /** Show a readability check of this colour against `check.against`. */
  check?: { against: string; label?: string; asText?: boolean }
  hint?: ReactNode
}) {
  const id = useId()
  const valid = normalizeHex(value)
  const swatch = valid ?? normalizeHex(placeholder?.split(' ')[0] ?? '') ?? '#FFFFFF'
  const invalid = value.trim() !== '' && !valid
  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', disabled && 'opacity-50')}>
      <label htmlFor={id} className={fieldLabelClass}>
        {label}
      </label>
      <div
        className={cn(
          'flex h-11 items-stretch overflow-hidden rounded-md border bg-white focus-within:border-[var(--sx-neutral-900)] focus-within:ring-2 focus-within:ring-[var(--sx-neutral-900)]/10',
          invalid ? 'border-[var(--sx-danger-500)]' : 'border-[var(--sx-neutral-300)]',
        )}
      >
        <span
          className={cn(
            'relative inline-flex w-11 shrink-0 items-center justify-center border-r border-[var(--sx-neutral-200)]',
            disabled ? 'cursor-not-allowed' : 'cursor-pointer',
          )}
        >
          <span
            className="size-7 rounded border border-[var(--sx-neutral-200)]"
            style={{ backgroundColor: swatch }}
            aria-hidden="true"
          />
          <input
            type="color"
            disabled={disabled}
            value={swatch.toLowerCase()}
            onChange={(e) => onChange(e.target.value.toUpperCase())}
            className="absolute inset-0 cursor-pointer opacity-0 disabled:cursor-not-allowed"
            aria-label={`${label} picker`}
          />
        </span>
        <input
          id={id}
          type="text"
          value={value}
          disabled={disabled}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          onBlur={() => {
            const n = normalizeHex(value)
            if (n && n !== value) onChange(n)
          }}
          aria-invalid={invalid || undefined}
          className="min-w-0 flex-1 border-0 bg-white px-3 font-mono text-sm text-[var(--sx-neutral-900)] outline-none placeholder:font-sans placeholder:text-[var(--sx-neutral-400)] disabled:cursor-not-allowed"
          spellCheck={false}
        />
      </div>
      {invalid ? (
        <p className="text-xs text-[var(--sx-danger-600)]">Use a hex colour such as #E4472B.</p>
      ) : check && valid ? (
        <ContrastBadge
          fg={check.asText ? valid : check.against}
          bg={check.asText ? check.against : valid}
          label={check.label}
        />
      ) : null}
      {hint ? <p className="text-xs leading-relaxed text-[var(--sx-neutral-500)]">{hint}</p> : null}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* File upload tile with thumbnail                                     */
/* ------------------------------------------------------------------ */

export function UploadTile({
  label,
  file,
  accept,
  notes,
  background = '#FFFFFF',
  square = false,
  disabled,
  onPick,
  onClear,
  kind = 'image',
}: {
  label: string
  file: BrandFile
  accept: string
  notes: string[]
  /** Background the thumbnail is shown on (light or dark). */
  background?: string
  square?: boolean
  disabled?: boolean
  onPick: (file: File) => void
  onClear: () => void
  kind?: 'image' | 'video'
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const has = Boolean(file.name)
  return (
    <div className={cn('flex min-w-0 flex-col rounded-lg border border-[var(--sx-neutral-200)] bg-white p-3', disabled && 'opacity-60')}>
      <div className="flex items-center justify-between gap-2">
        <p className="truncate text-sm font-semibold text-[var(--sx-neutral-900)]">{label}</p>
        {has ? <Chip tone="success"><Check className="size-3" strokeWidth={2.5} />Uploaded</Chip> : <Chip>Optional</Chip>}
      </div>

      <div
        className={cn(
          'mt-3 flex items-center justify-center overflow-hidden rounded-md border border-dashed border-[var(--sx-neutral-300)]',
          square ? 'h-20' : 'h-20',
        )}
        style={{ backgroundColor: background }}
      >
        {file.url && kind === 'image' ? (
          <img
            src={file.url}
            alt=""
            className={cn('object-contain', square ? 'size-14' : 'max-h-12 max-w-[80%]')}
          />
        ) : has ? (
          <span className="max-w-[90%] truncate px-2 text-xs font-medium" style={{ color: background === '#FFFFFF' ? '#404040' : '#FFFFFF' }}>
            {file.name}
          </span>
        ) : (
          <ImageIcon className="size-6 text-[var(--sx-neutral-400)]" strokeWidth={1.5} aria-hidden="true" />
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="sr-only"
        tabIndex={-1}
        disabled={disabled}
        onChange={(e) => {
          const picked = e.target.files?.[0]
          if (picked) onPick(picked)
          e.target.value = ''
        }}
      />
      <div className="mt-3 flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
          aria-label={`${has ? 'Replace' : 'Upload'} ${label}`}
        >
          <Upload className="size-4" strokeWidth={1.75} aria-hidden="true" />
          {has ? 'Replace' : 'Upload'}
        </Button>
        {has ? (
          <button
            type="button"
            disabled={disabled}
            onClick={onClear}
            aria-label={`Remove ${label}`}
            className="inline-flex size-9 items-center justify-center rounded-md text-[var(--sx-neutral-500)] hover:bg-[var(--sx-neutral-100)] hover:text-[var(--sx-neutral-900)]"
          >
            <X className="size-4" strokeWidth={2} />
          </button>
        ) : null}
      </div>
      <ul className="mt-2.5 space-y-0.5 text-[11px] leading-relaxed text-[var(--sx-neutral-500)]">
        {notes.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* URL field with icon                                                 */
/* ------------------------------------------------------------------ */

export function UrlField({
  label,
  value,
  placeholder,
  onChange,
  icon,
}: {
  label: string
  value: string
  placeholder?: string
  onChange: (value: string) => void
  icon: ReactNode
}) {
  const id = useId()
  const invalid = value.trim() !== '' && !/^https?:\/\/\S+\.\S+/.test(value.trim())
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className={fieldLabelClass}>
        {label}
      </label>
      <div
        className={cn(
          'flex h-11 overflow-hidden rounded-md border bg-white focus-within:border-[var(--sx-neutral-900)] focus-within:ring-2 focus-within:ring-[var(--sx-neutral-900)]/10',
          invalid ? 'border-[var(--sx-danger-500)]' : 'border-[var(--sx-neutral-300)]',
        )}
      >
        <span className="inline-flex w-11 shrink-0 items-center justify-center border-r border-[var(--sx-neutral-200)] bg-[var(--sx-neutral-50)]">
          {icon}
        </span>
        <input
          id={id}
          type="url"
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={invalid || undefined}
          className="min-w-0 flex-1 border-0 bg-white px-3 text-sm text-[var(--sx-neutral-900)] outline-none placeholder:text-[var(--sx-neutral-400)]"
        />
      </div>
      {invalid ? (
        <p className="text-xs text-[var(--sx-danger-600)]">Start with https:// — for example https://www.yourcompany.com</p>
      ) : null}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Brand marks                                                         */
/* ------------------------------------------------------------------ */

/** The customer's logo (or SparXs), picked for a light or dark background. */
export function BrandMark({
  own,
  light,
  dark,
  name,
  onDark = false,
  size = 'md',
}: {
  own: boolean
  light: BrandFile
  dark: BrandFile
  name: string
  onDark?: boolean
  size?: 'sm' | 'md'
}) {
  const h = size === 'sm' ? 18 : 22
  if (!own) {
    return (
      <span className={cn(onDark && 'rounded bg-white px-1.5 py-0.5')}>
        <Logo height={h} />
      </span>
    )
  }
  const file = onDark && dark.url ? dark : light
  if (file.url) {
    return (
      <img
        src={file.url}
        alt={`${name} logo`}
        style={{ height: h + 4 }}
        className={cn('w-auto object-contain', onDark && !dark.url && 'rounded bg-white px-1.5 py-0.5')}
      />
    )
  }
  const text = onDark ? '#FFFFFF' : '#161616'
  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        className="inline-flex items-center justify-center rounded-md text-[11px] font-bold"
        style={{
          width: h + 2,
          height: h + 2,
          backgroundColor: onDark ? '#FFFFFF' : '#161616',
          color: onDark ? '#161616' : '#FFFFFF',
        }}
      >
        {(name || 'S').charAt(0).toUpperCase()}
      </span>
      <span className={cn('font-bold', size === 'sm' ? 'text-xs' : 'text-sm')} style={{ color: text }}>
        {name}
      </span>
    </span>
  )
}

export function CopilotGlyph({ icon, className }: { icon: CopilotIcon; className?: string }) {
  const Icon = icon === 'bot' ? Bot : icon === 'wand' ? Wand2 : Sparkles
  return <Icon className={className ?? 'size-4'} strokeWidth={1.75} aria-hidden="true" />
}

/** A colour swatch with its name and value. */
export function Swatch({ name, color, locked }: { name: string; color: string; locked?: boolean }) {
  return (
    <div className="flex min-w-0 items-center gap-2">
      <span
        className="size-8 shrink-0 rounded-md border border-black/10"
        style={{ backgroundColor: color.startsWith('#') ? safeHex(color) : color }}
        aria-hidden="true"
      />
      <span className="min-w-0">
        <span className="block truncate text-xs font-medium text-[var(--sx-neutral-900)]">{name}</span>
        <span className="block font-mono text-[11px] text-[var(--sx-neutral-500)]">
          {locked ? 'Fixed' : color.startsWith('#') ? color.toUpperCase() : 'Auto'}
        </span>
      </span>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Social icons                                                        */
/* ------------------------------------------------------------------ */

export function BrandIconFacebook() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
      <circle cx="12" cy="12" r="12" fill="#1877F2" />
      <path fill="#fff" d="M13.2 18.5v-5.7h1.9l.3-2.2h-2.2V9.3c0-.6.2-1.1 1.1-1.1h1.2V6.1c-.2 0-.9-.1-1.8-.1-1.8 0-3 1.1-3 3v1.6H8.6v2.2h2.1v5.7h2.5z" />
    </svg>
  )
}

export function BrandIconX() {
  return (
    <svg viewBox="0 0 24 24" className="size-3.5 text-[var(--sx-neutral-900)]" aria-hidden="true">
      <path fill="currentColor" d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.727-8.835L1.254 2.25H8.08l4.253 5.622L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77z" />
    </svg>
  )
}

export function BrandIconYoutube() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
      <path fill="#FF0000" d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.5 31.5 0 0 0 0 12a31.5 31.5 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.5 31.5 0 0 0 24 12a31.5 31.5 0 0 0-.5-5.8z" />
      <path fill="#fff" d="M9.75 15.02V8.98L15.5 12l-5.75 3.02z" />
    </svg>
  )
}

export function BrandIconLinkedIn() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
      <rect width="24" height="24" rx="3" fill="#0A66C2" />
      <path fill="#fff" d="M7.1 9.7H4.9V19h2.2V9.7zM6 5a1.3 1.3 0 1 0 0 2.6A1.3 1.3 0 0 0 6 5zm12.2 7.3c0-2.4-1.3-3.5-3-3.5-1.4 0-2 .8-2.3 1.3V9.7H11c0 .5 0 8.3 0 8.3h2.1v-4.6c0-.3 0-.5.1-.7.2-.5.6-1 1.4-1 1 0 1.4.7 1.4 1.8V19h2.2v-4.7z" />
    </svg>
  )
}

export function BrandIconInstagram() {
  const id = useId()
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#FEDA75" />
          <stop offset="0.35" stopColor="#FA7E1E" />
          <stop offset="0.65" stopColor="#D62976" />
          <stop offset="1" stopColor="#4F5BD5" />
        </linearGradient>
      </defs>
      <rect width="24" height="24" rx="6" fill={`url(#${id})`} />
      <rect x="6" y="6" width="12" height="12" rx="3.5" fill="none" stroke="#fff" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="2.8" fill="none" stroke="#fff" strokeWidth="1.8" />
      <circle cx="16.1" cy="7.9" r="1" fill="#fff" />
    </svg>
  )
}
