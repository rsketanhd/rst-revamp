import type { ReactNode } from 'react'
import { cn } from '../../../lib/cn'
import { BrandLogo } from '../../auth/BrandLogo'
import { OutlineButton, PrimaryButton } from '../billing/shared'

/** Radio choice shown as a card. */
export function OptionCard({
  name,
  title,
  text,
  strong,
  tag,
  checked,
  disabled,
  onSelect,
}: {
  name: string
  title: string
  text: string
  strong?: string
  tag?: ReactNode
  checked: boolean
  disabled?: boolean
  onSelect: () => void
}) {
  return (
    <label
      className={cn(
        'flex min-w-0 items-start gap-3 rounded-xl border p-4 transition-colors',
        'has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#2D2061]/30',
        checked ? 'border-[#2D2061] bg-[#F6F4FD]' : 'border-[#E4E1EE] bg-white',
        disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
        !checked && !disabled && 'hover:border-[#B9B2D6]',
      )}
    >
      <input
        type="radio"
        name={name}
        checked={checked}
        disabled={disabled}
        onChange={onSelect}
        className="mt-0.5 size-4 shrink-0 accent-[#2D2061] focus:outline-none"
      />
      <span className="min-w-0 text-sm">
        <span className="flex flex-wrap items-center gap-2 font-semibold text-[#1A1A2E]">
          {title} {tag}
        </span>{' '}
        <span className="mt-0.5 block text-[#6B6B80]">{text}</span>{' '}
        {strong ? <span className="mt-2 block font-semibold text-[#1A1A2E]">{strong}</span> : null}
      </span>
    </label>
  )
}

/** Title and hint on the left, a control on the right. */
export function SettingRow({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-[#EEEDF3] py-4 last:border-b-0 last:pb-0">
      <div className="min-w-0 flex-1 basis-52 text-sm">
        <p className="font-semibold text-[#1A1A2E]">{title}</p>
        <p className="mt-0.5 text-[#6B6B80]">{text}</p>
      </div>
      <div className="max-w-full shrink-0">{children}</div>
    </div>
  )
}

/** Grey summary of what the chosen option means. */
export function ResultNote({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-lg bg-[#F7F6FA] px-4 py-3 text-sm" aria-live="polite">
      <p className="font-semibold text-[#1A1A2E]">{title}</p>
      <p className="mt-0.5 text-[#6B6B80]">{children}</p>
    </div>
  )
}

export function SaveBar({
  changed,
  saveLabel,
  onDiscard,
  onSave,
}: {
  changed: boolean
  saveLabel: string
  onDiscard: () => void
  onSave: () => void
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D9D3F2] bg-[#F6F4FD] px-4 py-3.5">
      <div className="min-w-0 flex-1 basis-52 text-sm" role="status">
        <p className="font-semibold text-[#2D2061]">{changed ? 'You have unsaved changes' : 'No unsaved changes'}</p>
        <p className="mt-0.5 text-[#1A1A2E]">Changes wait here until you save them.</p>
      </div>
      <div className="flex flex-wrap gap-3">
        <OutlineButton className="!border-[#D5D2E2] !bg-white" disabled={!changed} onClick={onDiscard}>
          Discard
        </OutlineButton>
        <PrimaryButton disabled={!changed} onClick={onSave}>
          {saveLabel}
        </PrimaryButton>
      </div>
    </div>
  )
}

/** Picture of the sign-in screen; nothing inside can be used. */
export function PreviewFrame({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div role="group" aria-label="Sign-in screen preview" className="rounded-xl bg-[#EDEBF3] p-4 sm:p-7">
      <div className="mx-auto flex max-w-sm flex-col gap-3 rounded-xl bg-white p-5 text-sm sm:p-6">
        <BrandLogo className="self-start" imgClassName="!h-7" />
        <p className="text-lg font-bold text-[#2D2061]">{title}</p>
        {children}
      </div>
    </div>
  )
}

export function PreviewField({ children }: { children: ReactNode }) {
  return (
    <span className="flex h-10 min-w-0 items-center rounded-md border border-[#DDD9E8] px-3 text-[#6B6B80]">
      <span className="truncate">{children}</span>
    </span>
  )
}

export function PreviewButton({ children, outline }: { children: ReactNode; outline?: boolean }) {
  return (
    <span
      className={cn(
        'flex h-10 items-center justify-center rounded-md border border-[#2D2061] px-3 font-semibold',
        outline ? 'bg-white text-[#2D2061]' : 'bg-[#2D2061] text-white',
      )}
    >
      {children}
    </span>
  )
}
