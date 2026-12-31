import { useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, BookOpen, CircleHelp, Coins, Menu, RefreshCw, X } from 'lucide-react'
import {
  getMyProfile,
  getProfileDesignation,
  getProfileDisplayName,
  getProfileInitials,
} from '../../data/myProfile'
import { hasUnseenKnowledgeRelease } from '../../data/releaseNotes'
import { useShellNav } from '../layout/ShellNavContext'
import { cn } from '../../lib/cn'
import {
  DEFAULT_NOTIFICATIONS,
  NotificationsPanel,
  type AppNotification,
} from './NotificationsPanel'
import { HelpFeedbackModal } from './HelpFeedbackModal'
import { ProfileMenu, type ProfileMenuItemId, type ProfileMenuProps } from './ProfileMenu'
import { getUserRole, setAuthenticated } from '../../lib/auth'
import { getAuthEmail } from '../../lib/copilot'
import {
  FREE_CREDITS,
  dismissWelcome,
  isNewAccountEmail,
  shouldShowWelcome,
} from '../../lib/newAccount'
import { WelcomeCreditsModal } from './WelcomeCreditsModal'

const TOP_BAR_PILL =
  'inline-flex size-8 items-center justify-center gap-1.5 rounded-full border-[1.5px] border-[var(--sx-neutral-900)] bg-white text-[13px] font-semibold text-[var(--sx-neutral-900)] shadow-[0_1px_2px_rgba(22,22,22,0.12)] transition-colors hover:bg-[var(--sx-neutral-900)] hover:text-white focus-visible:outline-none focus-visible:shadow-[var(--sx-focus-ring)] sm:h-8 sm:w-auto sm:px-3'

/** Available AI credits shown in the top bar for the demo account (recruiters only). */
const DEMO_CREDIT_BALANCE = 10197

export type AppTopBarProps = {
  /** ISO or display string, e.g. `"08/14/2023 9:23 PM"` */
  lastSyncLabel?: string
  /** Profile initials shown in the avatar */
  profileInitials?: string
  profileAriaLabel?: string
  onSync?: () => void | Promise<void>
  onNotificationsClick?: () => void
  onProfileClick?: () => void
  /** Controlled syncing indicator (icon spins when true) */
  syncing?: boolean
  className?: string
  /** Whether to show the red notification dot (defaults from unread items) */
  hasNotifications?: boolean
  /** Initial / controlled notification list for the dropdown */
  notifications?: AppNotification[]
  /** When set, used instead of the built-in profile navigation. */
  onItemSelect?: (id: string) => void
  profileMenuItems?: ProfileMenuProps['items']
  profileSummary?: ProfileMenuProps['candidateSummary']
  onViewProfile?: () => void
}

/**
 * Shared app header: Last Sync action + notifications + profile.
 * Background always `#fbf8f2` for consistency across pages.
 */
export function AppTopBar({
  lastSyncLabel = '08/14/2023 9:23 PM',
  profileInitials = 'KS',
  profileAriaLabel = 'User profile',
  onSync,
  onNotificationsClick,
  onProfileClick,
  syncing: syncingProp,
  className,
  hasNotifications,
  notifications: notificationsProp,
  onItemSelect,
  profileMenuItems,
  profileSummary,
  onViewProfile,
}: AppTopBarProps) {
  const navigate = useNavigate()
  const { mobileNavOpen, toggleMobileNav } = useShellNav()
  const [internalSyncing, setInternalSyncing] = useState(false)
  const [panelOpen, setPanelOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const [welcomeOpen, setWelcomeOpen] = useState(() => shouldShowWelcome())
  // A workspace made through sign-up starts with the free credits.
  const CREDIT_BALANCE = isNewAccountEmail(getAuthEmail()) ? FREE_CREDITS : DEMO_CREDIT_BALANCE

  function closeWelcome(next?: string) {
    dismissWelcome()
    setWelcomeOpen(false)
    if (next) navigate(next)
  }
  const [notifications, setNotifications] = useState<AppNotification[]>(
    () => notificationsProp ?? DEFAULT_NOTIFICATIONS,
  )
  const bellRef = useRef<HTMLButtonElement>(null)
  const profileRef = useRef<HTMLButtonElement>(null)
  const syncing = syncingProp ?? internalSyncing
  const userRole = getUserRole()
  const candidateSummary = useMemo(() => {
    if (userRole !== 'candidate') return undefined

    const profile = getMyProfile()
    return {
      name: getProfileDisplayName(profile),
      designation: getProfileDesignation(profile),
      initials: getProfileInitials(profile),
    }
  }, [userRole, profileOpen])

  const topBarInitials =
    profileSummary?.initials ??
    (userRole === 'candidate'
      ? candidateSummary?.initials ?? profileInitials
      : profileInitials)

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications],
  )
  const showDot = hasNotifications ?? unreadCount > 0

  async function handleSync() {
    if (!onSync) {
      setInternalSyncing(true)
      await new Promise((resolve) => window.setTimeout(resolve, 600))
      setInternalSyncing(false)
      return
    }
    setInternalSyncing(true)
    try {
      await onSync()
    } finally {
      setInternalSyncing(false)
    }
  }

  function handleBellClick() {
    setProfileOpen(false)
    setPanelOpen((open) => !open)
    onNotificationsClick?.()
  }

  function handleProfileClick() {
    setPanelOpen(false)
    setProfileOpen((open) => !open)
    onProfileClick?.()
  }

  function handleProfileItem(id: string) {
    if (onItemSelect) {
      onItemSelect(id)
      return
    }

    const role = getUserRole()

    switch (id as ProfileMenuItemId) {
      case 'myProfile':
        navigate(role === 'candidate' ? '/my-profile' : '/settings/recruiter-profile')
        return
      case 'changePassword':
        navigate(
          role === 'candidate'
            ? '/settings/account-settings'
            : '/settings/recruiter-profile',
        )
        return
      case 'settings':
        navigate(
          role === 'candidate'
            ? '/settings/account-settings'
            : '/settings',
        )
        return
      case 'logout':
        setAuthenticated(false)
        navigate('/login', { replace: true })
        return
      default:
        return
    }
  }

  return (
    <div
      className={cn(
        'sticky top-0 z-30 flex h-shell-header shrink-0 items-center justify-between gap-2 border-b border-line bg-surface-soft px-3 sm:gap-3 sm:px-5 lg:px-8',
        className,
      )}
    >
      <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={toggleMobileNav}
          aria-label={mobileNavOpen ? 'Close navigation' : 'Open navigation'}
          aria-expanded={mobileNavOpen}
          className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-[var(--sx-neutral-900)] transition-colors hover:bg-black/5 lg:hidden"
        >
          {mobileNavOpen ? (
            <X className="size-5" strokeWidth={2} aria-hidden="true" />
          ) : (
            <Menu className="size-5" strokeWidth={2} aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            void handleSync()
          }}
          className="inline-flex min-w-0 items-center gap-1.5 text-xs text-[var(--sx-neutral-600)] transition-colors hover:text-[var(--sx-neutral-900)] sm:gap-2 sm:text-sm"
        >
          <RefreshCw
            className={cn(
              'size-4 shrink-0 text-[var(--sx-neutral-600)]',
              syncing && 'animate-spin',
            )}
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <span className="hidden min-w-0 truncate sm:inline">
            Last Sync :{' '}
            <span className="font-medium text-[var(--sx-neutral-700)]">{lastSyncLabel}</span>
          </span>
        </button>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
        {userRole !== 'candidate' ? (
          <button
            type="button"
            onClick={() => navigate('/settings/billing-plan-credits')}
            aria-label={`${CREDIT_BALANCE.toLocaleString('en-US')} credits available. Open Plan & Credits`}
            title="Plan & Credits"
            className="inline-flex h-8 items-center gap-1.5 rounded-full border-[1.5px] border-[var(--sx-primary-500)] bg-[var(--sx-primary-100)] px-2.5 text-[13px] font-semibold text-[var(--sx-primary-700)] shadow-[0_1px_2px_rgba(228,71,43,0.2)] transition-colors hover:bg-[var(--sx-primary-500)] hover:text-white focus-visible:outline-none focus-visible:shadow-[var(--sx-focus-ring)] sm:px-3"
          >
            <Coins className="size-4 shrink-0" strokeWidth={2} aria-hidden="true" />
            <span className="tabular-nums">
              {CREDIT_BALANCE.toLocaleString('en-US')}
              <span className="hidden sm:inline"> credits</span>
            </span>
          </button>
        ) : null}

        <button
          type="button"
          onClick={() => {
            setPanelOpen(false)
            setProfileOpen(false)
            setHelpOpen(true)
          }}
          aria-label="Help"
          className={TOP_BAR_PILL}
        >
          <CircleHelp
            className="size-4 shrink-0"
            strokeWidth={2}
            aria-hidden="true"
          />
          <span className="hidden sm:inline">Help</span>
        </button>

        <button
          type="button"
          onClick={() => navigate('/knowledgebase')}
          aria-label="Knowledgebase"
          className={cn('relative', TOP_BAR_PILL)}
        >
          <BookOpen
            className="size-4 shrink-0"
            strokeWidth={2}
            aria-hidden="true"
          />
          <span className="hidden sm:inline">Knowledgebase</span>
          {hasUnseenKnowledgeRelease() ? (
            <span
              className="absolute -right-0.5 -top-0.5 size-2 rounded-full bg-[var(--sx-primary-500)] ring-2 ring-white"
              aria-hidden="true"
            />
          ) : null}
        </button>

        <button
          ref={bellRef}
          type="button"
          aria-label="Notifications"
          aria-expanded={panelOpen}
          aria-haspopup="dialog"
          onClick={handleBellClick}
          className="relative inline-flex size-8 items-center justify-center rounded-full text-[var(--sx-neutral-600)] transition-colors hover:bg-black/5 hover:text-[var(--sx-neutral-900)]"
        >
          <Bell className="size-[1.125rem]" strokeWidth={1.75} />
          {showDot ? (
            <span className="absolute right-1 top-1 size-1.5 rounded-full bg-[var(--sx-danger-500)] ring-2 ring-surface-soft" />
          ) : null}
        </button>

        <NotificationsPanel
          open={panelOpen}
          onClose={() => setPanelOpen(false)}
          anchorRef={bellRef}
          notifications={notifications}
          onNotificationsChange={setNotifications}
        />

        <button
          ref={profileRef}
          type="button"
          aria-label={profileAriaLabel}
          aria-expanded={profileOpen}
          aria-haspopup="menu"
          onClick={handleProfileClick}
          className="size-7 overflow-hidden rounded-full bg-[var(--sx-neutral-300)] shadow-[0_0_0_1px_rgba(22,22,22,0.08)] transition-opacity hover:opacity-90"
        >
          <span className="flex h-full w-full items-center justify-center text-[10px] font-bold text-[var(--sx-neutral-900)]">
            {topBarInitials}
          </span>
        </button>

        <ProfileMenu
          open={profileOpen}
          onClose={() => setProfileOpen(false)}
          anchorRef={profileRef}
          items={profileMenuItems}
          keepMenuItems={Boolean(profileSummary)}
          onItemSelect={userRole === 'candidate' && !onItemSelect ? undefined : handleProfileItem}
          onViewProfile={
            onViewProfile ??
            (userRole === 'candidate' && !onItemSelect
              ? () => navigate('/my-profile')
              : undefined)
          }
          candidateSummary={
            profileSummary ?? (onItemSelect ? undefined : candidateSummary)
          }
        />

        <WelcomeCreditsModal
          open={welcomeOpen}
          credits={FREE_CREDITS}
          onClose={() => closeWelcome()}
          onStartHiring={() => closeWelcome('/jobs/new')}
          onShowCosts={() => closeWelcome('/settings/billing-plan-credits')}
        />
        <HelpFeedbackModal
          open={helpOpen}
          onClose={() => setHelpOpen(false)}
          onSubmit={async (payload) => {
            console.info('feedback submit', payload)
          }}
        />
      </div>
    </div>
  )
}
