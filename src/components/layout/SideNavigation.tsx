import type { ReactNode } from 'react'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  type LucideIcon,
  BadgeCheck,
  Briefcase,
  Building2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  FileBarChart2,
  FileSignature,
  Files,
  Folder,
  Headphones,
  LayoutGrid,
  LogOut,
  Phone,
  Search,
  Settings,
  Sparkles,
  SquareUser,
  UserRound,
  UserRoundCog,
  Users,
} from 'lucide-react'
import { Logo } from 'sparxs-ui'
import { getUserRole, setAuthenticated, type UserRole } from '../../lib/auth'
import { clearAuthEmail } from '../../lib/copilot'
import { cn } from '../../lib/cn'
import { Collapse } from '../ui'

export type NavItem = {
  id: string
  label: string
  to: string
  icon: ReactNode
  badge?: string
  children?: NavChild[]
}

/** Submenu link; may hold one more level of links (e.g. Two-Way Interviews) */
export type NavChild = {
  id: string
  label: string
  to: string
  children?: Array<{ id: string; label: string; to: string }>
}

export type NavSection = {
  id: string
  title?: string
  items: NavItem[]
}

export type SideNavigationProps = {
  className?: string
  defaultCollapsed?: boolean
  collapsed?: boolean
  onCollapsedChange?: (collapsed: boolean) => void
  sections?: NavSection[]
  showAiCopilot?: boolean
  onAiCopilotClick?: () => void
  /**
   * Mobile overlay drawer: keep the rail fully expanded and hide the
   * collapse control (open/close is handled by the shell hamburger).
   */
  drawerMode?: boolean
  /** When `drawerMode`, reflects whether the overlay is visible. */
  drawerOpen?: boolean
}

const RECRUITER_NAV_SECTIONS: NavSection[] = [
  {
    id: 'main',
    items: [
      {
        id: 'dashboard',
        label: 'Dashboard',
        to: '/dashboard',
        icon: navIcon(LayoutGrid),
      },
    ],
  },
  {
    id: 'recruitment-hub',
    title: 'Recruitment Hub',
    items: [
      {
        id: 'jobs',
        label: 'Jobs',
        to: '/jobs',
        icon: navIcon(Briefcase),
      },
      {
        id: 'candidates',
        label: 'Candidates',
        to: '/candidates',
        icon: navIcon(Users),
      },
      {
        id: 'candidate-discovery',
        label: 'Candidate Discovery',
        to: '/candidate-discovery',
        icon: navIcon(Search),
      },
      {
        id: 'approvals',
        label: 'Approvals',
        to: '/approvals',
        icon: navIcon(BadgeCheck),
      },
      {
        id: 'client-management',
        label: 'Client Management',
        to: '/client-management',
        icon: navIcon(Building2),
      },
    ],
  },
  {
    id: 'talent',
    title: 'Talent Engagement / Operations',
    items: [
      {
        id: 'talent-crm',
        label: 'Talent CRM',
        to: '/talent-crm',
        icon: navIcon(UserRoundCog),
        children: [
          {
            id: 'talent-pool',
            label: 'Talent Pool',
            to: '/talent-crm/talent-pool',
          },
          {
            id: 'campaigns',
            label: 'Campaigns',
            to: '/talent-crm/campaigns',
          },
        ],
      },
      {
        id: 'jeeves-ai',
        label: 'Jeeves AI',
        to: '/jeeves-ai',
        icon: navIcon(Sparkles),
        badge: 'PRO',
      },
      {
        id: 'telephonic-interview',
        label: 'Telephonic Interview',
        to: '/telephonic-interview',
        icon: navIcon(Phone),
      },
      {
        id: 'e2e-interviews',
        label: 'E2E Interviews',
        to: '/e2e-interviews',
        icon: navIcon(SquareUser),
        children: [
          {
            id: 'one-way',
            label: 'One-Way Interviews',
            to: '/e2e-interviews/one-way',
          },
          {
            id: 'two-way',
            label: 'Two-Way Interviews',
            to: '/e2e-interviews/two-way',
            children: [
              {
                id: 'two-way-interview-sets',
                label: 'Interview Sets',
                to: '/e2e-interviews/two-way/interview-sets',
              },
              {
                id: 'two-way-scheduled',
                label: 'Scheduled Interviews',
                to: '/e2e-interviews/two-way/scheduled',
              },
              {
                id: 'two-way-interviews',
                label: 'Interviews',
                to: '/e2e-interviews/two-way/interviews',
              },
            ],
          },
        ],
      },
      {
        id: 'offer-management',
        label: 'Offer Management',
        to: '/offer-management',
        icon: navIcon(FileSignature),
      },
      {
        id: 'communication-hub',
        label: 'Communication Hub',
        to: '/communication-hub',
        icon: navIcon(Headphones),
      },
    ],
  },
  {
    id: 'admin',
    title: 'Administration / Platform Management',
    items: [
      {
        id: 'reports',
        label: 'Reports',
        to: '/reports',
        icon: navIcon(FileBarChart2),
      },
      {
        id: 'settings',
        label: 'Settings',
        to: '/settings',
        icon: navIcon(Settings),
      },
    ],
  },
]

const CANDIDATE_NAV_SECTIONS: NavSection[] = [
  {
    id: 'main',
    items: [
      {
        id: 'dashboard',
        label: 'Dashboard',
        to: '/dashboard',
        icon: navIcon(LayoutGrid),
      },
      {
        id: 'my-applications',
        label: 'My Applications',
        to: '/my-applications',
        icon: navIcon(ClipboardList),
      },
      {
        id: 'all-jobs',
        label: 'All Jobs',
        to: '/my-jobs',
        icon: navIcon(Folder),
      },
      {
        id: 'my-profile',
        label: 'My Profile',
        to: '/my-profile',
        icon: navIcon(UserRound),
      },
      {
        id: 'my-documents',
        label: 'My Documents',
        to: '/my-documents',
        icon: navIcon(Files),
      },
      {
        id: 'settings',
        label: 'Settings',
        to: '/settings/account-settings',
        icon: navIcon(Settings),
      },
    ],
  },
]

export function SideNavigation({
  className,
  defaultCollapsed = false,
  collapsed: controlledCollapsed,
  onCollapsedChange,
  sections,
  showAiCopilot,
  onAiCopilotClick,
  drawerMode = false,
  drawerOpen = false,
}: SideNavigationProps) {
  const [uncontrolledCollapsed, setUncontrolledCollapsed] =
    useState(defaultCollapsed)
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({})
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const userRole = getUserRole()
  const navSections = sections ?? navSectionsForRole(userRole)
  const aiCopilotVisible = showAiCopilot ?? true
  const collapsed = drawerMode
    ? false
    : (controlledCollapsed ?? uncontrolledCollapsed)

  function setCollapsed(next: boolean) {
    if (controlledCollapsed === undefined) {
      setUncontrolledCollapsed(next)
    }
    onCollapsedChange?.(next)
  }

  useEffect(() => {
    for (const section of navSections) {
      for (const item of section.items) {
        if (!item.children?.length) continue
        if (!isGroupRouteActive(item, pathname)) continue
        setOpenGroups((current) =>
          current[item.id] ? current : { ...current, [item.id]: true },
        )
      }
    }
  }, [pathname, navSections])

  function toggleGroup(id: string) {
    setOpenGroups((current) => ({ ...current, [id]: !current[id] }))
  }

  function handleLogout() {
    setAuthenticated(false)
    clearAuthEmail()
    navigate('/login', { replace: true })
  }

  return (
    <aside
      className={cn(
        'flex h-full flex-col border-r border-line bg-surface-soft',
        drawerMode
          ? 'fixed inset-y-0 left-0 z-[90] w-[17.5rem] max-w-[min(17.5rem,85vw)]'
          : cn(
              'relative z-40 shrink-0 transition-[width] duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]',
              collapsed ? 'w-[4.75rem]' : 'w-[17.5rem]',
            ),
        className,
      )}
      aria-label="Side navigation"
      aria-hidden={drawerMode ? !drawerOpen : undefined}
      inert={drawerMode && !drawerOpen ? true : undefined}
      data-collapsed={collapsed}
      data-drawer={drawerMode || undefined}
    >
      <div
        className={cn(
          'relative flex h-shell-header shrink-0 items-center overflow-visible border-b border-[var(--sx-neutral-200)] px-3',
          collapsed ? 'justify-center' : 'px-4',
        )}
      >
        {/* The SVG has a fixed size of its own, so make it follow `height`. */}
        <Logo
          type={collapsed ? 'mark' : 'full'}
          height={20}
          className="inline-flex shrink-0 [&_svg]:h-full [&_svg]:w-auto"
        />

        {!drawerMode ? (
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? 'Expand navigation' : 'Collapse navigation'}
            className={cn(
              'absolute top-1/2 right-0 z-50 flex size-7 -translate-y-1/2 translate-x-1/2',
              'items-center justify-center rounded-full',
              'border border-line bg-surface text-brand-800 shadow-sm',
              'transition-all duration-300 hover:bg-surface-soft',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-800/20',
            )}
          >
            {collapsed ? (
              <ChevronRight className="size-4" aria-hidden="true" />
            ) : (
              <ChevronLeft className="size-4" aria-hidden="true" />
            )}
          </button>
        ) : null}
      </div>

      <nav className="flex-1 overflow-y-auto overflow-x-hidden px-2.5 py-3">
        {navSections.map((section, sectionIndex) => (
          <div key={section.id}>
            {sectionIndex > 0 ? (
              <SectionDivider collapsed={collapsed} />
            ) : null}

            {section.title && !collapsed ? (
              <p className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-subtle">
                {section.title}
              </p>
            ) : null}

            <ul
              className={cn(
                'flex flex-col',
                collapsed ? 'items-center gap-1' : 'gap-0.5',
              )}
            >
              {section.items.map((item) => (
                <SideNavItem
                  key={item.id}
                  item={item}
                  collapsed={collapsed}
                  pathname={pathname}
                  isGroupOpen={Boolean(openGroups[item.id])}
                  onToggleGroup={toggleGroup}
                />
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div
        className={cn(
          'flex flex-col gap-2 p-2.5',
          collapsed && 'items-center px-0 pb-3',
        )}
      >
        {collapsed ? (
          <div className="mb-0.5 h-px w-8 bg-[var(--sx-neutral-300)]" aria-hidden="true" />
        ) : null}
        {aiCopilotVisible ? (
          <button
            type="button"
            onClick={onAiCopilotClick}
            title={collapsed ? 'AI Copilot' : undefined}
            className={cn(
              'inline-flex items-center text-sm font-semibold text-white shadow-sm',
              'rounded-lg bg-[image:var(--sx-gradient-brand)]',
              'transition-all duration-300 hover:brightness-105',
              collapsed
                ? 'size-10 justify-center gap-0 p-0'
                : 'h-11 w-full justify-center gap-2.5 px-3',
            )}
          >
            <span
              className={cn(
                'inline-flex shrink-0 items-center justify-center rounded-full bg-white/20 text-[10px] font-bold tracking-wide',
                'size-5',
              )}
            >
              AI
            </span>
            {!collapsed ? <span className="truncate">AI Copilot</span> : null}
          </button>
        ) : null}

        <button
          type="button"
          onClick={handleLogout}
          title={collapsed ? 'Logout' : undefined}
          className={cn(
            'inline-flex items-center text-sm font-semibold text-white',
            'rounded-lg transition-all duration-300',
            logoutToneClass(userRole),
            collapsed
              ? 'size-10 justify-center gap-0 p-0'
              : 'h-11 w-full justify-center gap-2.5 px-3',
          )}
        >
          <LogOut
            className={cn(
              'shrink-0',
              'size-4',
            )}
            strokeWidth={1.75}
            aria-hidden="true"
          />
          {!collapsed ? <span className="truncate">Logout</span> : null}
        </button>
      </div>
    </aside>
  )
}

function navIcon(Icon: LucideIcon): ReactNode {
  return <Icon className="size-4" strokeWidth={1.75} />
}

function navSectionsForRole(role: UserRole): NavSection[] {
  switch (role) {
    case 'candidate':
      return CANDIDATE_NAV_SECTIONS
    case 'recruiter':
      return RECRUITER_NAV_SECTIONS
    default: {
      const _exhaustive: never = role
      return _exhaustive
    }
  }
}

function logoutToneClass(role: UserRole): string {
  switch (role) {
    case 'candidate':
      return 'bg-[var(--sx-neutral-900)] hover:bg-[var(--sx-neutral-800)]'
    case 'recruiter':
      return 'bg-[var(--sx-neutral-900)] hover:bg-[var(--sx-neutral-800)]'
    default: {
      const _exhaustive: never = role
      return _exhaustive
    }
  }
}

function isGroupRouteActive(item: NavItem, pathname: string): boolean {
  if (item.children?.some((child) => pathname.startsWith(child.to))) {
    return true
  }
  return pathname === item.to || pathname.startsWith(`${item.to}/`)
}

function navItemBaseClass(collapsed: boolean): string {
  return cn(
    'group flex items-center text-[14px] font-medium text-[var(--sx-neutral-900)]',
    'transition-colors duration-200',
    'rounded-lg',
    'hover:bg-[var(--sx-bg-hover)]',
    collapsed
      ? 'size-10 justify-center gap-0 p-0'
      : 'w-full min-h-10 gap-2.5 px-2.5 py-2',
  )
}

function navItemActiveClass(collapsed: boolean): string {
  return cn(
    '!bg-[var(--sx-nav-selected)] font-semibold !text-[var(--sx-text-brand)] shadow-none',
    collapsed && 'size-10',
  )
}

function groupTriggerClass(selected: boolean, open: boolean): string {
  if (selected) {
    return cn(
      'bg-[var(--sx-nav-selected)] !font-semibold text-[var(--sx-text-brand)]',
      open ? 'rounded-t-lg rounded-b-none' : 'rounded-lg',
    )
  }
  return cn('rounded-lg text-ink', 'hover:bg-[var(--sx-bg-hover)]')
}

function NavItemGlyph({ icon }: { icon: ReactNode }) {
  return (
    <span className="inline-flex size-4 shrink-0 items-center justify-center">
      {icon}
    </span>
  )
}

function SectionDivider({ collapsed }: { collapsed: boolean }) {
  if (collapsed) {
    return (
      <div
        className="mx-auto my-2.5 h-px w-8 bg-[var(--sx-neutral-300)]"
        aria-hidden="true"
      />
    )
  }
  return <div className="mt-3" />
}

type SideNavItemProps = {
  item: NavItem
  collapsed: boolean
  pathname: string
  isGroupOpen: boolean
  onToggleGroup: (id: string) => void
}

function SideNavItem({
  item,
  collapsed,
  pathname,
  isGroupOpen,
  onToggleGroup,
}: SideNavItemProps) {
  const hasChildren = Boolean(item.children?.length)
  const groupSelected = isGroupOpen || isGroupRouteActive(item, pathname)

  return (
    <li className={cn(collapsed && 'flex w-full justify-center')}>
      {hasChildren ? (
        <NavGroupItem
          item={item}
          collapsed={collapsed}
          isGroupOpen={isGroupOpen}
          groupSelected={groupSelected}
          onToggleGroup={onToggleGroup}
        />
      ) : (
        <NavLeafLink item={item} collapsed={collapsed} pathname={pathname} />
      )}
    </li>
  )
}

type NavGroupItemProps = {
  item: NavItem
  collapsed: boolean
  isGroupOpen: boolean
  groupSelected: boolean
  onToggleGroup: (id: string) => void
}

function NavGroupItem({
  item,
  collapsed,
  isGroupOpen,
  groupSelected,
  onToggleGroup,
}: NavGroupItemProps) {
  if (collapsed) {
    return <CollapsedGroupFlyout item={item} groupSelected={groupSelected} />
  }

  return (
    <div className="overflow-hidden rounded-lg">
      <button
        type="button"
        aria-expanded={isGroupOpen}
        onClick={() => onToggleGroup(item.id)}
        className={cn(
          'flex w-full min-h-10 items-center gap-2.5 px-2.5 py-2 text-[14px] font-medium transition-colors duration-200',
          groupTriggerClass(groupSelected, isGroupOpen),
        )}
      >
        <NavItemGlyph icon={item.icon} />
        <span className="min-w-0 flex-1 truncate text-left">{item.label}</span>
        <ChevronDown
          className={cn(
            'size-3.5 shrink-0 transition-transform duration-300',
            isGroupOpen && 'rotate-180',
          )}
          aria-hidden="true"
        />
      </button>

      <div
        className={cn(
          'grid transition-all duration-300 ease-out',
          isGroupOpen
            ? 'grid-rows-[1fr] opacity-100'
            : 'grid-rows-[0fr] opacity-0',
        )}
        aria-hidden={!isGroupOpen}
      >
        <div
          className={cn(
            'min-h-0 overflow-hidden',
            !isGroupOpen && 'pointer-events-none',
          )}
        >
          <ul className="rounded-b-lg bg-white pb-1.5 pt-0.5">
            {item.children?.map((child) =>
              child.children?.length ? (
                <NavSubGroup key={child.id} child={child} />
              ) : (
                <li key={child.id}>
                  <NavLink
                    to={child.to}
                    title={child.label}
                    tabIndex={isGroupOpen ? undefined : -1}
                    className={({ isActive }) =>
                      cn(
                        'flex min-h-9 items-center truncate py-2 pl-9 pr-3 text-[14px] transition-colors',
                        isActive
                          ? 'font-semibold text-[var(--sx-text-brand)]'
                          : 'font-medium text-[var(--sx-neutral-600)] hover:text-[var(--sx-neutral-900)]',
                      )
                    }
                  >
                    <span className="truncate">{child.label}</span>
                  </NavLink>
                </li>
              ),
            )}
          </ul>
        </div>
      </div>
    </div>
  )
}

/**
 * Collapsed sidebar: a group icon opens a flyout with its submenus (hover,
 * click or keyboard focus). Rendered in a portal so the scrolling nav can't
 * clip it.
 */
function CollapsedGroupFlyout({
  item,
  groupSelected,
}: {
  item: NavItem
  groupSelected: boolean
}) {
  const { pathname } = useLocation()
  const triggerRef = useRef<HTMLButtonElement>(null)
  const closeTimer = useRef<number | undefined>(undefined)
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState({ top: 0, left: 0 })

  function show() {
    window.clearTimeout(closeTimer.current)
    const rect = triggerRef.current?.getBoundingClientRect()
    if (rect) setPos({ top: rect.top, left: rect.right + 10 })
    setOpen(true)
  }

  function hideSoon() {
    window.clearTimeout(closeTimer.current)
    closeTimer.current = window.setTimeout(() => setOpen(false), 150)
  }

  // Close after navigating, on Escape, or when the page scrolls / resizes
  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    if (!open) return
    const close = () => setOpen(false)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        triggerRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('resize', close)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', close)
    }
  }, [open])
  useEffect(() => () => window.clearTimeout(closeTimer.current), [])

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'flex min-h-8 items-center rounded-md px-2.5 py-1.5 text-[14px] transition-colors',
      isActive
        ? 'bg-[var(--sx-neutral-100)] font-semibold text-[var(--sx-neutral-900)]'
        : 'font-medium text-[var(--sx-neutral-700)] hover:bg-[var(--sx-neutral-50)] hover:text-[var(--sx-neutral-900)]',
    )

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label={item.label}
        aria-haspopup="menu"
        aria-expanded={open}
        onMouseEnter={show}
        onMouseLeave={hideSoon}
        onFocus={show}
        onBlur={hideSoon}
        onClick={() => (open ? setOpen(false) : show())}
        className={cn(navItemBaseClass(true), groupSelected && navItemActiveClass(true))}
      >
        <NavItemGlyph icon={item.icon} />
      </button>

      {open && typeof document !== 'undefined'
        ? createPortal(
            <div
              role="menu"
              aria-label={item.label}
              onMouseEnter={show}
              onMouseLeave={hideSoon}
              onFocus={show}
              onBlur={hideSoon}
              style={{ top: pos.top, left: pos.left }}
              className="fixed z-[90] w-60 origin-left animate-scale-in rounded-xl bg-white p-2 shadow-[0_10px_32px_rgba(22,22,22,0.16)] ring-1 ring-black/5"
            >
              <p className="px-2.5 pb-1.5 pt-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--sx-neutral-600)]">
                {item.label}
              </p>
              <ul className="flex flex-col gap-0.5">
                {item.children?.map((child) =>
                  child.children?.length ? (
                    <li key={child.id}>
                      <p className="px-2.5 pb-1 pt-2 text-[14px] font-semibold text-[var(--sx-neutral-900)]">
                        {child.label}
                      </p>
                      <ul className="ml-3.5 border-l border-[var(--sx-neutral-300)] pl-2">
                        {child.children.map((grandchild) => (
                          <li key={grandchild.id}>
                            <NavLink to={grandchild.to} role="menuitem" className={linkClass}>
                              {grandchild.label}
                            </NavLink>
                          </li>
                        ))}
                      </ul>
                    </li>
                  ) : (
                    <li key={child.id}>
                      <NavLink to={child.to} role="menuitem" className={linkClass}>
                        {child.label}
                      </NavLink>
                    </li>
                  ),
                )}
              </ul>
            </div>,
            document.body,
          )
        : null}
    </>
  )
}

/** Second-level submenu (e.g. Two-Way Interviews → Interview Sets…) */
function NavSubGroup({ child }: { child: NavChild }) {
  const { pathname } = useLocation()
  const routeActive = pathname === child.to || pathname.startsWith(`${child.to}/`)
  const [open, setOpen] = useState(routeActive)

  // Open automatically when navigating into this group
  useEffect(() => {
    if (routeActive) setOpen(true)
  }, [routeActive])

  return (
    <li>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          'flex min-h-9 w-full items-center gap-2 py-2 pl-9 pr-3 text-left text-[14px] transition-colors',
          routeActive
            ? 'font-semibold text-[var(--sx-text-brand)]'
            : 'font-medium text-[var(--sx-neutral-600)] hover:text-[var(--sx-neutral-900)]',
        )}
      >
        <span className="min-w-0 flex-1 truncate">{child.label}</span>
        <ChevronDown
          className={cn('size-3.5 shrink-0 transition-transform duration-200', open && 'rotate-180')}
          aria-hidden="true"
        />
      </button>
      <Collapse open={open}>
        {/* Tree: a vertical guide with an elbow connector into each item */}
        <ul className="pb-1 pl-[2.75rem]">
          {child.children?.map((grandchild, index, list) => {
            const last = index === list.length - 1
            return (
              <li key={grandchild.id} className="relative">
                {/* vertical guide — stops at the last item's elbow */}
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute left-0 top-0 w-px bg-[var(--sx-neutral-300)]',
                    last ? 'h-1/2' : 'h-full',
                  )}
                />
                <NavLink
                  to={grandchild.to}
                  title={grandchild.label}
                  className={({ isActive }) =>
                    cn(
                      'group/tree relative flex min-h-8 items-center gap-2 truncate py-1.5 pl-3 pr-3 text-[14px] transition-colors',
                      isActive
                        ? 'font-semibold text-[var(--sx-text-brand)]'
                        : 'font-medium text-[var(--sx-neutral-600)] hover:text-[var(--sx-neutral-900)]',
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      {/* elbow connector */}
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-1/2 h-px w-2 bg-[var(--sx-neutral-300)]"
                      />
                      <span
                        aria-hidden="true"
                        className={cn(
                          'size-1.5 shrink-0 rounded-full transition-colors',
                          isActive
                            ? 'bg-[var(--sx-neutral-900)]'
                            : 'bg-[var(--sx-neutral-300)] group-hover/tree:bg-[var(--sx-neutral-900)]',
                        )}
                      />
                      <span className="truncate">{grandchild.label}</span>
                    </>
                  )}
                </NavLink>
              </li>
            )
          })}
        </ul>
      </Collapse>
    </li>
  )
}

function NavLeafLink({
  item,
  collapsed,
  pathname,
}: {
  item: NavItem
  collapsed: boolean
  pathname: string
}) {
  return (
    <NavLink
      to={item.to}
      title={collapsed ? item.label : undefined}
      className={({ isActive }) => {
        const settingsActive =
          item.id === 'settings' && pathname.startsWith('/settings')
        return cn(
          navItemBaseClass(collapsed),
          (isActive || settingsActive) && navItemActiveClass(collapsed),
        )
      }}
    >
      <NavItemGlyph icon={item.icon} />
      {!collapsed ? (
        <>
          <span className="min-w-0 flex-1 truncate">{item.label}</span>
          {item.badge ? (
            <span className="rounded bg-peach px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-primary-800">
              {item.badge}
            </span>
          ) : null}
        </>
      ) : null}
    </NavLink>
  )
}
