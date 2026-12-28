import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Mail, MapPin, X } from 'lucide-react'
import { Button } from '../ui'
import { cn } from '../../lib/cn'
import {
  PROFILE_MORE_TAGS,
  PROFILE_STATUS_OPTIONS,
  PROFILE_VISIBLE_TAGS,
  type ProfileIdentity,
} from '../../data/candidateProfile'

export type CandidateProfileBannerProps = {
  identity: ProfileIdentity
  status: string
  onStatusChange: (status: string) => void
  onSendMail: () => void
}

export function CandidateProfileBanner({
  identity,
  status,
  onStatusChange,
  onSendMail,
}: CandidateProfileBannerProps) {
  const [tagsOpen, setTagsOpen] = useState(false)
  const [tags, setTags] = useState<string[]>([
    ...PROFILE_VISIBLE_TAGS,
    ...PROFILE_MORE_TAGS,
  ])
  const [draftTag, setDraftTag] = useState('')
  const manageRef = useRef<HTMLButtonElement>(null)
  const shownTags = tags.slice(0, 2)
  const hiddenCount = Math.max(0, tags.length - shownTags.length)
  const initials = identity.name
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0] ?? '')
    .join('')
    .toUpperCase()

  function addTag() {
    const next = draftTag.trim()
    if (!next) return
    setTags((current) =>
      current.some((tag) => tag.toLowerCase() === next.toLowerCase())
        ? current
        : [...current, next],
    )
    setDraftTag('')
  }

  function removeTag(tag: string) {
    setTags((current) => current.filter((item) => item !== tag))
  }

  return (
    <section className="shrink-0 overflow-hidden rounded-xl bg-[var(--sx-bg-inverse)] text-white shadow-[0_8px_24px_rgba(22,22,22,0.12)]">
      <div className="flex min-h-[8.5rem] flex-col gap-4 px-4 py-5 sm:min-h-[10.5rem] sm:gap-5 sm:px-6 sm:py-7 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 items-center gap-3 sm:gap-5">
          <span
            className="inline-flex size-14 shrink-0 items-center justify-center rounded-full border-2 border-white/80 bg-[var(--sx-warning-200)] text-base font-semibold text-[var(--sx-danger-700)] sm:size-[5.5rem] sm:text-2xl"
            aria-hidden="true"
          >
            {initials}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-semibold tracking-tight sm:text-[1.75rem]">
                {identity.name}
              </h1>
              <span className="rounded-full bg-[var(--sx-info-50)] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[var(--sx-info-500)]">
                New
              </span>
            </div>
            <p className="mt-1 text-sm text-white/90 sm:text-[15px]">
              {identity.headline}
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-white/85 sm:text-sm">
              <span className="inline-flex min-w-0 items-center gap-1.5">
                <Mail className="size-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
                <span className="min-w-0 break-all">{identity.email}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-3.5" strokeWidth={2} aria-hidden="true" />
                {identity.location}
              </span>
              <span>{identity.appliedAgo}</span>
            </div>
            <div className="mt-3.5 flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-medium uppercase tracking-wide text-white/70">
                Tags
              </span>
              {shownTags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-white/15 px-2.5 py-1 text-[12px] font-medium text-white"
                >
                  {tag}
                </span>
              ))}
              <button
                ref={manageRef}
                type="button"
                aria-expanded={tagsOpen}
                onClick={() => setTagsOpen((current) => !current)}
                className="rounded-full bg-[var(--sx-neutral-900)] px-3 py-1 text-[12px] font-semibold text-white hover:bg-[var(--sx-neutral-800)]"
              >
                {hiddenCount > 0 ? `+${hiddenCount} more • Manage` : 'Manage'}
              </button>
            </div>
            <ManageTagsOverlay
              open={tagsOpen}
              anchorRef={manageRef}
              tags={tags}
              draft={draftTag}
              onDraftChange={setDraftTag}
              onAdd={addTag}
              onRemove={removeTag}
              onClose={() => setTagsOpen(false)}
            />
          </div>
        </div>

        <div className="flex w-full shrink-0 flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-end">
          <label className="flex w-full flex-col gap-1 text-[11px] font-medium text-white/75 sm:w-auto">
            Current Status
            <select
              value={status}
              onChange={(event) => onStatusChange(event.target.value)}
              className="h-9 w-full min-w-0 appearance-none rounded-md border border-white/15 bg-white px-3 text-[13px] font-medium text-[var(--sx-neutral-900)] outline-none sm:min-w-[11rem]"
            >
              {PROFILE_STATUS_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onSendMail}
            className="!h-9 w-full !rounded-md border-white/20 bg-white px-4 text-[13px] font-semibold text-[var(--sx-neutral-900)] hover:bg-[var(--sx-neutral-50)] sm:w-auto"
          >
            Send Mail
          </Button>
        </div>
      </div>
    </section>
  )
}

function ManageTagsOverlay({
  open,
  anchorRef,
  tags,
  draft,
  onDraftChange,
  onAdd,
  onRemove,
  onClose,
}: {
  open: boolean
  anchorRef: React.RefObject<HTMLButtonElement | null>
  tags: string[]
  draft: string
  onDraftChange: (value: string) => void
  onAdd: () => void
  onRemove: (tag: string) => void
  onClose: () => void
}) {
  const panelId = useId()
  const panelRef = useRef<HTMLDivElement>(null)
  const [coords, setCoords] = useState<{ top: number; left: number } | null>(null)

  function updatePosition() {
    const anchor = anchorRef.current
    const panel = panelRef.current
    if (!anchor || !panel) return
    const rect = anchor.getBoundingClientRect()
    const panelW = panel.offsetWidth || 280
    const panelH = panel.offsetHeight || 220
    let left = rect.left
    if (left + panelW > window.innerWidth - 8) {
      left = window.innerWidth - panelW - 8
    }
    left = Math.max(8, left)
    let top = rect.bottom + 8
    if (top + panelH > window.innerHeight - 8) {
      top = Math.max(8, rect.top - panelH - 8)
    }
    setCoords({ top, left })
  }

  useLayoutEffect(() => {
    if (!open) return
    updatePosition()
    const frame = window.requestAnimationFrame(updatePosition)
    return () => window.cancelAnimationFrame(frame)
  }, [open, tags, anchorRef])

  useEffect(() => {
    if (!open) return
    function handlePointerDown(event: MouseEvent) {
      const target = event.target as Node
      if (panelRef.current?.contains(target)) return
      if (anchorRef.current?.contains(target)) return
      onClose()
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    function handleReposition() {
      updatePosition()
    }
    document.addEventListener('mousedown', handlePointerDown)
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('resize', handleReposition)
    window.addEventListener('scroll', handleReposition, true)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('resize', handleReposition)
      window.removeEventListener('scroll', handleReposition, true)
    }
  }, [open, onClose, anchorRef])

  if (!open || typeof document === 'undefined') return null

  return createPortal(
    <div
      ref={panelRef}
      id={panelId}
      role="dialog"
      aria-label="Manage tags"
      style={
        coords
          ? { top: coords.top, left: coords.left }
          : { top: -9999, left: -9999, visibility: 'hidden' }
      }
      className={cn(
        'fixed z-[110] w-[min(18rem,calc(100vw-1rem))] rounded-xl border border-[var(--sx-neutral-200)] bg-white p-3',
        'shadow-[0_12px_40px_rgba(22,22,22,0.16)]',
      )}
    >
      <div className="flex flex-wrap gap-2">
        {tags.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 rounded-full bg-[var(--sx-neutral-100)] px-2.5 py-1 text-[13px] font-medium text-[var(--sx-neutral-600)]"
          >
            {tag}
            <button
              type="button"
              aria-label={`Remove ${tag}`}
              onClick={() => onRemove(tag)}
              className="text-[var(--sx-neutral-500)] hover:text-[var(--sx-neutral-900)]"
            >
              <X className="size-3" strokeWidth={2} aria-hidden="true" />
            </button>
          </span>
        ))}
      </div>
      <form
        className="mt-3"
        onSubmit={(event) => {
          event.preventDefault()
          onAdd()
        }}
      >
        <input
          value={draft}
          onChange={(event) => onDraftChange(event.target.value)}
          placeholder="Add a tag and press Enter"
          aria-label="Add a tag"
          className="h-10 w-full rounded-lg border border-[var(--sx-neutral-200)] px-3 text-[13px] text-[var(--sx-neutral-900)] outline-none placeholder:text-[var(--sx-neutral-400)] focus:border-[var(--sx-neutral-900)]"
        />
      </form>
    </div>,
    document.body,
  )
}
