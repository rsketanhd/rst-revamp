import { useEffect, useId, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import {
  KeyRound,
  LogOut,
  Settings,
  UserRound,
} from 'lucide-react'
import { cn } from '../../lib/cn'

export type ProfileMenuItemId =
  | 'myProfile'
  | 'changePassword'
  | 'settings'
  | 'logout'

export type ProfileMenuItem = {
  id: string
  label: string
  icon: typeof UserRound
  destructive?: boolean
}

export type ProfileMenuCandidateSummary = {
  name: string
  designation: string
  initials?: string
}

export type ProfileMenuProps = {
  open: boolean
  onClose: () => void
  anchorRef: RefObject<HTMLElement | null>
  onItemSelect?: (id: string) => void
  onViewProfile?: () => void
  candidateSummary?: ProfileMenuCandidateSummary
  /** When true, render menu items below the profile summary instead of replacing them. */
  keepMenuItems?: boolean
  items?: ProfileMenuItem[]
  className?: string
}

type Coords = { top: number; left: number }

const PANEL_GAP = 8
const VIEWPORT_PAD = 8

const ITEMS: ProfileMenuItem[] = [
  { id: 'myProfile', label: 'My Profile', icon: UserRound },
  { id: 'changePassword', label: 'Change Password', icon: KeyRound },
  { id: 'settings', label: 'Settings', icon: Settings },
  { id: 'logout', label: 'Logout', icon: LogOut, destructive: true },
]

/**
 * Top-bar profile dropdown — recruiter menu or candidate profile summary.
 */
export function ProfileMenu({
  open,
  onClose,
  anchorRef,
  onItemSelect,
  onViewProfile,
  candidateSummary,
  keepMenuItems = false,
  items = ITEMS,
  className,
}: ProfileMenuProps) {
  const panelId = useId()
  const panelRef = useRef<HTMLDivElement>(null)
  const [coords, setCoords] = useState<Coords | null>(null)
  const isCandidateSummary = Boolean(candidateSummary)
  const showItems = !isCandidateSummary || keepMenuItems

  function updatePosition() {
    const anchor = anchorRef.current
    const panel = panelRef.current
    if (!anchor || !panel) return

    const rect = anchor.getBoundingClientRect()
    const panelW = panel.offsetWidth || 220
    const panelH = panel.offsetHeight || 180

    let left = rect.right - panelW
    left = Math.min(
      Math.max(VIEWPORT_PAD, left),
      window.innerWidth - panelW - VIEWPORT_PAD,
    )

    let top = rect.bottom + PANEL_GAP
    if (top + panelH > window.innerHeight - VIEWPORT_PAD) {
      top = Math.max(VIEWPORT_PAD, rect.top - panelH - PANEL_GAP)
    }

    setCoords({ top, left })
  }

  useLayoutEffect(() => {
    if (!open) {
      setCoords(null)
      return
    }
    updatePosition()
    const onReposition = () => updatePosition()
    window.addEventListener('resize', onReposition)
    window.addEventListener('scroll', onReposition, true)
    return () => {
      window.removeEventListener('resize', onReposition)
      window.removeEventListener('scroll', onReposition, true)
    }
  }, [
    open,
    isCandidateSummary,
    keepMenuItems,
    candidateSummary?.name,
    candidateSummary?.designation,
  ])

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

    document.addEventListener('mousedown', handlePointerDown)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [open, onClose, anchorRef])

  if (!open || typeof document === 'undefined') return null

  function handleViewProfile() {
    onViewProfile?.()
    onClose()
  }

  return createPortal(
    <div
      ref={panelRef}
      id={panelId}
      role={isCandidateSummary && !showItems ? 'dialog' : 'menu'}
      aria-label={isCandidateSummary ? 'Profile summary' : 'Account menu'}
      style={
        coords
          ? { top: coords.top, left: coords.left }
          : { top: -9999, left: -9999, visibility: 'hidden' as const }
      }
      className={cn(
        'fixed z-[110] min-w-[14rem] overflow-hidden rounded-lg border border-[var(--sx-neutral-200)] bg-white',
        isCandidateSummary && !showItems ? 'px-4 py-4' : isCandidateSummary ? 'py-0' : 'py-1.5',
        'shadow-[0_8px_28px_rgba(22,22,22,0.14)]',
        className,
      )}
    >
      {isCandidateSummary && candidateSummary ? (
        <div
          className={cn(
            'flex items-center gap-3',
            showItems ? 'px-4 py-3.5' : null,
          )}
        >
          <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-[var(--sx-neutral-300)] text-[var(--sx-neutral-900)]">
            {candidateSummary.initials ? (
              <span className="text-sm font-bold">{candidateSummary.initials}</span>
            ) : (
              <UserRound className="size-5" strokeWidth={1.75} aria-hidden="true" />
            )}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[var(--sx-neutral-900)]">
              {candidateSummary.name}
            </p>
            <p className="truncate text-xs text-[var(--sx-neutral-600)]">
              {candidateSummary.designation}
            </p>
            <button
              type="button"
              onClick={handleViewProfile}
              className="mt-1 text-left text-[13px] font-medium text-[var(--sx-neutral-900)] transition-colors hover:text-[var(--sx-neutral-800)] hover:underline"
            >
              View Profile
            </button>
          </div>
        </div>
      ) : null}
      {showItems
        ? items.map((item, index) => {
            const Icon = item.icon
            return (
              <button
                key={item.id}
                type="button"
                role="menuitem"
                onClick={() => {
                  onItemSelect?.(item.id)
                  onClose()
                }}
                className={cn(
                  'flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-sm font-medium transition-colors',
                  isCandidateSummary && index === 0 ? 'border-t border-[var(--sx-neutral-200)]' : null,
                  item.destructive
                    ? 'text-[var(--sx-danger-500)] hover:bg-[var(--sx-danger-50)]'
                    : 'text-[var(--sx-neutral-900)] hover:bg-[var(--sx-neutral-50)]',
                )}
              >
                <Icon
                  className="size-4 shrink-0 opacity-80"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                {item.label}
              </button>
            )
          })
        : null}
    </div>,
    document.body,
  )
}
