import type { SettingsSectionId } from '../components/settings/settingsNavConfig'
import { dayAgo, formatReportDate } from './scoreAccuracy'

/** Shown wherever the vendor's own staff made the change. */
export const VENDOR_TEAM = 'Recruitment Smart team'
/** The log shows every time in this zone. */
export const LOG_TIME_ZONE = 'IST'

const HIDDEN = 'Hidden'
const NOT_SET = 'Not set'

export type ChangeKind = 'changed' | 'added' | 'removed' | 'tested'

export type ChangedField = {
  name: string
  /** Only for settings that had a value before */
  before?: string
  value: string
}

export type AuditChange = {
  /** Reference number. Newer changes have higher numbers. */
  id: number
  date: string
  time: string
  who: string
  area: string
  kind: ChangeKind
  title: string
  fields: ChangedField[]
  /** Empty when the log did not record it */
  ip: string
}

type Template = Pick<AuditChange, 'kind' | 'title' | 'fields'>

const changed = (title: string, ...fields: Array<[string, string, string]>): Template => ({
  kind: 'changed',
  title,
  fields: fields.map(([name, before, value]) => ({ name, before, value })),
})

const withValues =
  (kind: ChangeKind) =>
  (title: string, ...fields: Array<[string, string]>): Template => ({
    kind,
    title,
    fields: fields.map(([name, value]) => ({ name, value })),
  })
const added = withValues('added')
const removed = withValues('removed')
const tested = withValues('tested')

export type AreaGroupId = 'sign-in' | 'hiring' | 'interviews' | 'messaging' | 'company'

export const AREA_GROUPS: Array<{ id: AreaGroupId; label: string }> = [
  { id: 'sign-in', label: 'Sign-in and access' },
  { id: 'hiring', label: 'Hiring' },
  { id: 'interviews', label: 'Interviews' },
  { id: 'messaging', label: 'Messaging' },
  { id: 'company', label: 'Company and account' },
]

type AuditArea = {
  name: string
  group: AreaGroupId
  /** How many sample changes to make */
  count: number
  /** Where these settings live in this app, if they have a page */
  section?: SettingsSectionId
  /** {person} and {job} are filled in with sample names */
  samples: Template[]
}

const AUDIT_AREAS: AuditArea[] = [
  {
    name: 'User Management',
    group: 'sign-in',
    count: 34,
    section: 'user-management',
    samples: [
      added('Added user “{person}”', ['Role', 'Recruiter'], ['Licence', 'Licensed'], ['Status', 'Invited']),
      changed('Changed the role of “{person}”', ['Role', 'Recruiter', 'Hiring Manager']),
      removed('Removed user “{person}”', ['Role', 'Recruiter'], ['Licence', 'Licensed'], ['Status', 'Active']),
    ],
  },
  {
    name: 'Role Management',
    group: 'sign-in',
    count: 22,
    section: 'role-management',
    samples: [
      changed('Changed role “Recruiter”', ['Export candidates', 'No', 'Yes'], ['Delete jobs', 'Yes', 'No']),
      added('Added role “Interview Coordinator”', ['Based on', 'Recruiter'], ['People', '0']),
      removed('Removed role “Test role”', ['People', '0']),
    ],
  },
  {
    name: 'Single Sign-On',
    group: 'sign-in',
    count: 64,
    section: 'single-sign-on',
    samples: [
      changed('Changed how people can sign in', ['Allowed sign-in', 'Password only', 'Password or single sign-on']),
      tested('Tested the Microsoft Entra ID connection', ['Result', 'Failed: the client secret has expired']),
      added('Added single sign-on domain', ['Domain', 'example.com'], ['Status', 'Verified']),
      removed('Removed single sign-on connection', ['Provider', 'Microsoft Entra ID'], ['Status', 'Draft']),
    ],
  },
  {
    name: 'Candidate Sign-in',
    group: 'sign-in',
    count: 7,
    section: 'candidate-sign-in',
    samples: [changed('Changed candidate sign-in', ['Sign in with Google', 'Off', 'On'])],
  },
  {
    name: 'Admin Panel',
    group: 'company',
    count: 74,
    section: 'admin-panel',
    samples: [
      changed('Switched on “Two-Way Interviews”', ['Two-Way Interviews', 'Off', 'On']),
      changed('Switched off “Avatar videos”', ['Avatar videos', 'On', 'Off']),
      changed('Changed limits for “Candidate Discovery”', ['Searches each month', '200', '500']),
    ],
  },
  {
    name: 'Approvals',
    group: 'hiring',
    count: 67,
    section: 'approvals-general',
    samples: [
      changed('Changed approval rule “Senior hires”', ['Approver', 'Ana Costa', 'Omar Haddad'], ['Salary from', '€60,000', '€75,000']),
      added('Added approval rule “{job}”', ['Approver', 'Grace Kim'], ['Applies to', 'Jobs']),
      removed('Removed approval rule “Old rule”', ['Approver', 'Tom Baker']),
    ],
  },
  {
    name: 'Offer Settings',
    group: 'hiring',
    count: 39,
    section: 'offer-management-stages-status',
    samples: [
      changed('Changed offer rule “Standard offer”', ['Minimum amount', '€30,000', '€35,000']),
      changed('Changed offer expiry', ['Offers expire after', '7 days', '10 days']),
    ],
  },
  {
    name: 'Careers Page',
    group: 'hiring',
    count: 15,
    section: 'jobs-career-page',
    samples: [changed('Changed careers page', ['Heading', 'Join us', 'Work with us'], ['Show salary', 'Off', 'On'])],
  },
  {
    name: 'Job Categories',
    group: 'hiring',
    count: 8,
    section: 'jobs-job-categories',
    samples: [added('Added job category “Data & Analytics”', ['Jobs', '0'])],
  },
  {
    name: 'Industries',
    group: 'hiring',
    count: 7,
    section: 'jobs-industries',
    samples: [added('Added industry “Clinical Research”', ['Jobs', '0'])],
  },
  {
    name: 'Job Settings',
    group: 'hiring',
    count: 1,
    section: 'jobs-general',
    samples: [changed('Changed job settings', ['Default job length', '30 days', '45 days'])],
  },
  {
    name: 'Pipeline Workflow',
    group: 'hiring',
    count: 7,
    section: 'jobs-pipeline',
    samples: [changed('Changed pipeline stage “Assessment”', ['Send reminder after', '3 days', '2 days'])],
  },
  {
    name: 'Documents',
    group: 'hiring',
    count: 6,
    section: 'candidates-documents',
    samples: [added('Added document “Proof of address”', ['Required', 'Yes'], ['Asked at', 'Offer'])],
  },
  {
    name: 'Tag Library',
    group: 'hiring',
    count: 3,
    samples: [added('Added tag “Urgent”', ['Colour', 'Purple'])],
  },
  {
    name: 'Candidate Masking',
    group: 'hiring',
    count: 4,
    section: 'candidates-masking',
    samples: [changed('Changed what is hidden on CVs', ['Hide photo', 'Off', 'On'])],
  },
  {
    name: 'Candidate Settings',
    group: 'hiring',
    count: 1,
    section: 'candidates-general',
    samples: [changed('Changed candidate settings', ['Keep profiles for', '12 months', '24 months'])],
  },
  {
    name: 'Blocked Candidates',
    group: 'hiring',
    count: 15,
    samples: [
      added('Blocked candidate “{person}”', ['Reason', 'Duplicate profile']),
      removed('Unblocked candidate “{person}”', ['Reason', 'Duplicate profile']),
    ],
  },
  {
    name: 'Candidate Discovery',
    group: 'hiring',
    count: 14,
    section: 'candidate-discovery-general',
    samples: [
      changed('Changed Candidate Discovery settings', ['Daily search limit', '20', '50']),
      added('Saved search “{job}”', ['Shared with', 'Everyone']),
    ],
  },
  {
    name: 'Talent CRM',
    group: 'hiring',
    count: 12,
    section: 'talent-crm-talent-pool',
    samples: [
      added('Added a rule to talent pool “{job}”', ['Runs when', 'A candidate applies']),
      changed('Changed talent pool “{job}”', ['Update automatically', 'Off', 'On']),
    ],
  },
  {
    name: 'Interview Scheduler',
    group: 'interviews',
    count: 81,
    section: 'two-way-interview-rounds',
    samples: [
      changed('Changed interview round “Technical”', ['Length', '30 minutes', '45 minutes']),
      changed('Switched on “Second interview”', ['Second interview', 'Off', 'On']),
      removed('Removed interview round “Test round”', ['Length', '30 minutes']),
      changed('Changed the order of interview rounds', ['Order', 'HR, Technical, Final', 'Technical, HR, Final']),
    ],
  },
  {
    name: 'One-Way Interviews',
    group: 'interviews',
    count: 33,
    section: 'one-way-interview-default',
    samples: [
      changed('Changed One-Way Interview settings', ['Time to answer', '60 seconds', '90 seconds'], ['Retakes', '1', '2']),
      added('Made avatar videos', ['Videos', '4']),
    ],
  },
  {
    name: 'Telephonic Interview',
    group: 'interviews',
    count: 18,
    samples: [changed('Changed call hours', ['Calls start', '09:00', '10:00'], ['Calls end', '18:00', '19:00'])],
  },
  {
    name: 'Screening Chatbot',
    group: 'interviews',
    count: 29,
    section: 'jeeves-ai-general',
    samples: [
      changed('Changed the chatbot greeting', ['Greeting', 'Hello', 'Hi, how can I help?']),
      added('Added question set “{job}”', ['Questions', '5']),
    ],
  },
  {
    name: 'Email Sender',
    group: 'messaging',
    count: 7,
    samples: [
      changed('Changed email sender', ['Sender name', 'Hiring team', 'Talent team']),
      changed('Changed the mail server password', ['Password', HIDDEN, 'Changed']),
    ],
  },
  {
    name: 'SMS',
    group: 'messaging',
    count: 7,
    samples: [changed('Changed SMS sender name', ['Sender name', 'HIRING', 'TALENT'])],
  },
  {
    name: 'Unsubscribes',
    group: 'messaging',
    count: 2,
    samples: [removed('Removed a person from Unsubscribes', ['Person', '{person}'])],
  },
  {
    name: 'Billing & Payments',
    group: 'company',
    count: 25,
    section: 'billing-overview',
    samples: [
      changed('Changed automatic top-up', ['Automatic top-up', 'Off', 'On'], ['Top up when below', NOT_SET, '500 credits']),
      added('Bought credits', ['Pack', '1,000 credits']),
    ],
  },
  {
    name: 'License & Limits',
    group: 'company',
    count: 14,
    section: 'license-limits',
    samples: [changed('Changed number of licences', ['Licences', '50', '53'])],
  },
  {
    name: 'Company & Branding',
    group: 'company',
    count: 13,
    section: 'company-branding',
    samples: [
      changed('Changed company time zone', ['Time zone', 'London', 'Mumbai']),
      changed('Changed brand colour', ['Main colour', '#4A3A8A', '#2D2061']),
    ],
  },
  {
    name: 'MCP (AI Assistant)',
    group: 'company',
    count: 22,
    samples: [
      changed('Changed AI assistant access', ['Can read applications', 'Off', 'On']),
      changed('Changed the AI assistant key', ['Access key', HIDDEN, 'Changed']),
    ],
  },
  {
    name: 'My Profile & Notifications',
    group: 'company',
    count: 7,
    section: 'recruiter-profile',
    samples: [changed('Changed out of office', ['Out of office', 'Off', 'On'], ['Back on', NOT_SET, '2 Nov 2026'])],
  },
  {
    name: 'General Settings',
    group: 'company',
    count: 16,
    samples: [changed('Changed date format', ['Date format', 'MM/DD/YYYY', 'DD MMM YYYY'])],
  },
]

const PEOPLE = [
  'Ana Costa', 'Omar Haddad', 'Elif Kaya', 'Jonas Weber', 'Chloe Martin', 'Nina Petrova', 'Leo Rossi',
  'Mateo Cruz', 'Daniel Novak', 'Grace Kim', 'Tom Baker', 'Yara Nasser', 'Ivan Horvat', 'Sofia Lind',
  'Raj Patel', 'Emma Clark', 'Luis Ortega', 'Hana Sato', 'Ben Carter',
]
const SAMPLE_PEOPLE = ['Noah Berg', 'Aisha Bello', 'Petra Holm', 'Karim Aziz', 'Meera Joshi', 'Lucas Meyer', 'Zoe Hall']
const SAMPLE_JOBS = ['Java Developer', 'Data Analyst', 'Project Manager', 'Brand Manager', 'QA Manager']

/** The newest changes, all made yesterday, newest first. */
const LATEST: Array<{ time: string; who: string; area: string } & Template> = [
  { time: '16:17', who: 'Ana Costa', area: 'SMS', ...removed('Removed SMS number', ['Number', '+44 20 7946 0123'], ['Country', 'United Kingdom']) },
  { time: '15:52', who: 'Omar Haddad', area: 'Admin Panel', ...changed('Switched on “Interview Scheduler”', ['Interview Scheduler', 'Off', 'On']) },
  { time: '15:51', who: 'Omar Haddad', area: 'Admin Panel', ...changed('Switched off “Interview Scheduler”', ['Interview Scheduler', 'On', 'Off']) },
  { time: '15:50', who: 'Omar Haddad', area: 'Admin Panel', ...changed('Switched on “Two-Way Interviews”', ['Two-Way Interviews', 'Off', 'On']) },
  { time: '14:32', who: 'Ana Costa', area: 'Role Management', ...changed('Changed role “Hiring Manager”', ['View salaries', 'No', 'Yes'], ['Approve offers', 'No', 'Yes'], ['Export candidates', 'Yes', 'No'], ['Delete jobs', 'Yes', 'No']) },
  { time: '14:08', who: 'Ana Costa', area: 'User Management', ...removed('Removed user “Noah Berg”', ['Role', 'Super User'], ['Job title', 'Test QA'], ['Licence', 'Licensed'], ['Status', 'Active']) },
  { time: '13:49', who: 'Elif Kaya', area: 'Blocked Candidates', ...added('Blocked candidate “Aisha Bello”', ['Reason', 'Other'], ['Note', 'For a moment']) },
  { time: '13:03', who: 'Jonas Weber', area: 'Billing & Payments', ...changed('Added payment card', ['Default card', 'Mastercard •••• 4444', 'Visa •••• 4242'], ['Saved cards', '1', '2']) },
  { time: '13:01', who: 'Jonas Weber', area: 'Billing & Payments', ...added('Bought credits', ['Pack', '1,000 credits']) },
  { time: '13:00', who: 'Jonas Weber', area: 'Billing & Payments', ...changed('Changed billing details', ['Legal company name', NOT_SET, 'Example Ltd'], ['Billing email', NOT_SET, 'billing@example.com'], ['Address', NOT_SET, '1 Sample Street'], ['City', NOT_SET, 'Pune'], ['State', NOT_SET, 'Maharashtra'], ['Postcode', NOT_SET, '411000'], ['Country', NOT_SET, 'India']) },
  { time: '12:25', who: 'Chloe Martin', area: 'Single Sign-On', ...changed('Changed how people can sign in', ['Allowed sign-in', 'Password only', 'Password or single sign-on']) },
  { time: '12:21', who: 'Chloe Martin', area: 'Single Sign-On', ...changed('Switched on the Microsoft Entra ID connection', ['Status', 'Draft', 'Active']) },
  { time: '12:20', who: 'Chloe Martin', area: 'Single Sign-On', ...tested('Tested the Microsoft Entra ID connection', ['Result', 'Passed']) },
  { time: '12:16', who: 'Chloe Martin', area: 'Single Sign-On', ...changed('Changed connection details for Microsoft Entra ID', ['Application ID', NOT_SET, 'Added'], ['Directory ID', NOT_SET, 'Added'], ['Client secret', HIDDEN, 'Changed']) },
]

/** How the older changes spread out: a number of changes over a run of days. */
const SPREAD = [
  { count: 172, firstDay: 2, days: 20 },
  { count: 222, firstDay: 22, days: 30 },
  { count: 266, firstDay: 52, days: 22 },
]
const NEWEST_ID = 756
/** Only the newest changes have an IP address, as on the live log. */
const CHANGES_WITH_IP = 98
const VENDOR_CHANGES = 47
const VENDOR_AREAS = ['Admin Panel', 'One-Way Interviews']

const toClock = (minutes: number) =>
  [Math.floor(minutes / 60), minutes % 60].map((part) => String(part).padStart(2, '0')).join(':')

/** Days ago and time for the older changes, from 18:40 back to 09:00 each day. */
function spreadMoments(): Array<{ date: string; time: string }> {
  return SPREAD.flatMap(({ count, firstDay, days }) =>
    Array.from({ length: count }, (_, index) => {
      const position = (index / count) * days
      const day = Math.floor(position)
      return {
        date: dayAgo(firstDay + day),
        time: toClock(18 * 60 + 40 - Math.floor((position - day) * 580)),
      }
    }),
  )
}

/** Sample log, newest first. */
function getAuditLog(): AuditChange[] {
  const yesterday = dayAgo(1)
  const rows: Array<Omit<AuditChange, 'id' | 'ip'>> = LATEST.map((item) => ({
    ...item,
    date: yesterday,
  }))
  const pool = AUDIT_AREAS.flatMap((area) => {
    const used = LATEST.filter((item) => item.area === area.name).length
    return Array.from({ length: area.count - used }, (_, turn) => ({ area, turn }))
  })
  let vendorCount = 0
  spreadMoments().forEach((moment, index) => {
    // 211 has no factor in common with the pool size, so every entry is used once
    const { area, turn } = pool[(index * 211 + 97) % pool.length]
    const { kind, title, fields } = area.samples[turn % area.samples.length]
    const byVendor =
      area.name === 'License & Limits' ||
      (vendorCount < VENDOR_CHANGES && VENDOR_AREAS.includes(area.name) && turn % 3 === 0)
    if (byVendor) vendorCount += 1
    const fill = (text: string) =>
      text
        .replace('{person}', SAMPLE_PEOPLE[(index + turn) % SAMPLE_PEOPLE.length])
        .replace('{job}', SAMPLE_JOBS[(index + turn) % SAMPLE_JOBS.length])
    rows.push({
      ...moment,
      who: byVendor ? VENDOR_TEAM : PEOPLE[(index * 5 + turn) % PEOPLE.length],
      area: area.name,
      kind,
      title: fill(title),
      fields: fields.map((field) => ({ ...field, value: fill(field.value) })),
    })
  })
  return rows.map((row, index) => ({
    ...row,
    id: NEWEST_ID - index,
    ip:
      index >= CHANGES_WITH_IP || row.kind === 'tested'
        ? ''
        : row.who === VENDOR_TEAM
          ? '198.51.100.24'
          : `203.0.113.${10 + PEOPLE.indexOf(row.who)}`,
  }))
}

/* ---- Filters */

export type AuditPeriod = 'any' | 'today' | '7' | '30' | 'custom'
export type AuditTeam = '' | 'own' | 'vendor'

export const AUDIT_PERIOD_LABELS: Record<AuditPeriod, string> = {
  any: 'Any time',
  today: 'Today',
  '7': 'Last 7 days',
  '30': 'Last 30 days',
  custom: 'Choose dates',
}

export const AUDIT_TEAM_LABELS: Record<AuditTeam, string> = {
  '': 'All teams',
  own: 'Your team',
  vendor: 'Recruitment Smart',
}

export type AuditFilters = {
  search: string
  /** An area's name, or a whole group such as "all:hiring" */
  area: string
  who: string
  team: AuditTeam
  period: AuditPeriod
  from: string
  to: string
}

export const DEFAULT_AUDIT_FILTERS: AuditFilters = {
  search: '',
  area: '',
  who: '',
  team: '',
  period: 'any',
  from: '',
  to: '',
}

export const toGroupValue = (group: AreaGroupId) => `all:${group}`

export function getAreasInGroup(group: AreaGroupId): string[] {
  return AUDIT_AREAS.filter((area) => area.group === group)
    .map((area) => area.name)
    .sort((a, b) => a.localeCompare(b))
}

export function getAuditPeople(): string[] {
  return [...[...PEOPLE].sort((a, b) => a.localeCompare(b)), VENDOR_TEAM]
}

export function getAreaSection(name: string): SettingsSectionId | undefined {
  return AUDIT_AREAS.find((area) => area.name === name)?.section
}

export const isInTeam = (who: string, team: AuditTeam) =>
  team === '' || (who === VENDOR_TEAM) === (team === 'vendor')

export const hasWrongAuditDates = ({ period, from, to }: AuditFilters) =>
  period === 'custom' && Boolean(from && to) && from > to

export function countAuditFilters({ search, area, who, team, period }: AuditFilters): number {
  return [search.trim(), area, who, team, period !== 'any'].filter(Boolean).length
}

function isInAuditPeriod(date: string, filters: AuditFilters): boolean {
  switch (filters.period) {
    case 'any':
      return true
    case 'today':
      return date === dayAgo(0)
    case '7':
    case '30':
      return date >= dayAgo(Number(filters.period))
    case 'custom':
      if (hasWrongAuditDates(filters)) return true
      return (!filters.from || date >= filters.from) && (!filters.to || date <= filters.to)
    default: {
      const _exhaustive: never = filters.period
      return _exhaustive
    }
  }
}

/** Everything a person can see about a change, so search finds what is on screen. */
function toSearchText({ title, area, who, ip, date, fields }: AuditChange): string {
  const values = fields.flatMap(({ name, before = '', value }) => [name, before, value])
  return [title, area, who, ip, formatReportDate(date), ...values].join(' ').toLowerCase()
}

/* ---- Report */

export type AuditLogReport = {
  /** Newest first */
  changes: AuditChange[]
  /** Changes in each month, oldest first */
  months: Array<{ key: string; count: number }>
  /** People in your own team, most changes first */
  people: Array<{ name: string; count: number }>
  signInChanges: number
  vendorChanges: number
}

const countBy = (values: string[]) =>
  [
    ...values.reduce(
      (counts, value) => counts.set(value, (counts.get(value) ?? 0) + 1),
      new Map<string, number>(),
    ),
  ]

export function buildAuditLogReport(filters: AuditFilters): AuditLogReport {
  const search = filters.search.trim().toLowerCase()
  const signInAreas = getAreasInGroup('sign-in')
  const group = AREA_GROUPS.find(({ id }) => toGroupValue(id) === filters.area)
  const areas = group ? getAreasInGroup(group.id) : [filters.area]

  const changes = getAuditLog().filter(
    (change) =>
      (!filters.area || areas.includes(change.area)) &&
      (!filters.who || change.who === filters.who) &&
      isInTeam(change.who, filters.team) &&
      isInAuditPeriod(change.date, filters) &&
      (!search || toSearchText(change).includes(search)),
  )
  return {
    changes,
    months: countBy(changes.map((change) => change.date.slice(0, 7)))
      .map(([key, count]) => ({ key, count }))
      .sort((a, b) => a.key.localeCompare(b.key)),
    people: countBy(
      changes.filter((change) => change.who !== VENDOR_TEAM).map((change) => change.who),
    )
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
    signInChanges: changes.filter((change) => signInAreas.includes(change.area)).length,
    vendorChanges: changes.filter((change) => change.who === VENDOR_TEAM).length,
  }
}

/* ---- Words */

export const isSecret = (field: ChangedField) => field.before === HIDDEN

/** "Role: Recruiter → Hiring Manager, and 2 more" */
export function summariseFields([first, ...rest]: ChangedField[]): string {
  const main = isSecret(first)
    ? `${first.name}: changed, value hidden`
    : first.before === undefined
      ? `${first.name}: ${first.value}`
      : `${first.name}: ${first.before} → ${first.value}`
  return rest.length > 0 ? `${main}, and ${rest.length} more` : main
}
