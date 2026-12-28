const JOB_STATUSES = ['active', 'draft', 'closed', 'expired'] as const
const JOB_STATUS_FILTERS = ['all', ...JOB_STATUSES] as const

export type JobStatus = (typeof JOB_STATUSES)[number]
export type JobStatusFilter = (typeof JOB_STATUS_FILTERS)[number]

type JobStatusMeta = {
  label: string
  className: string
  dotClassName: string
}

const DEMO_JOB_STATUSES: JobStatus[] = [
  'active',
  'draft',
  'active',
  'closed',
  'expired',
  'active',
]

/** Open the Jobs page with the Draft tab selected. */
export const JOBS_DRAFT_NAV_STATE = { status: 'draft' } as const

const JOB_STATUS_META: Record<JobStatus, JobStatusMeta> = {
  active: {
    label: 'Active',
    className: 'bg-[var(--sx-success-50)] text-[var(--sx-success-600)]',
    dotClassName: 'bg-[var(--sx-success-600)]',
  },
  draft: {
    label: 'Draft',
    className: 'bg-[var(--sx-neutral-100)] text-[var(--sx-neutral-600)]',
    dotClassName: 'bg-[var(--sx-neutral-500)]',
  },
  closed: {
    label: 'Closed',
    className: 'bg-[var(--sx-danger-50)] text-[var(--sx-danger-500)]',
    dotClassName: 'bg-[var(--sx-danger-500)]',
  },
  expired: {
    label: 'Expired',
    className: 'bg-[var(--sx-warning-50)] text-[var(--sx-warning-500)]',
    dotClassName: 'bg-[var(--sx-warning-500)]',
  },
}

export const JOB_STATUS_FILTER_OPTIONS: Array<{
  value: JobStatusFilter
  label: string
}> = [
  { value: 'all', label: 'All' },
  ...JOB_STATUSES.map((status) => ({
    value: status,
    label: JOB_STATUS_META[status].label,
  })),
]

export type JobMetric = {
  label: string
  value: number
}

export type JobListing = {
  id: string
  code: string
  title: string
  location: string
  department: string
  postedAgo: string
  /** YYYY-MM-DD — used by Posted On filter */
  createdAt: string
  /** YYYY-MM-DD — used by Updated On filter */
  updatedAt: string
  recruiter: string
  openings: string
  lastActivity: string
  status: JobStatus
  /** true = appears under My Jobs */
  isMine: boolean
  client: string
  jobType: string
  jobCategory: string
  jobSubCategory: string
  brand: string
  project: string
  metrics: JobMetric[]
}

const TITLES = [
  'UI/UX Designer',
  'Frontend Developer',
  'Product Manager',
  'Data Analyst',
  'Backend Engineer',
  'HR Specialist',
  'DevOps Engineer',
  'QA Engineer',
  'Sales Executive',
  'Marketing Manager',
  'Mobile Developer',
  'Business Analyst',
]

const LOCATIONS = [
  'San Francisco, CA',
  'New York, NY',
  'Austin, TX',
  'Remote',
  'London, UK',
  'Bangalore, IN',
  'Chicago, IL',
  'Seattle, WA',
]

const DEPARTMENTS = [
  'Design',
  'Engineering',
  'Product',
  'Analytics',
  'People Ops',
  'Sales',
  'Marketing',
]

const RECRUITERS = [
  'Sarah Johnson',
  'Michael Chen',
  'Priya Shah',
  'David Park',
  'Aisha Khan',
  'James Wilson',
  'Elena Rossi',
]

const CLIENTS = [
  'Acme Corp',
  'Globex',
  'Initech',
  'Umbrella Health',
  'Stark Industries',
  'Wayne Enterprises',
]

const JOB_TYPES = ['Full-time', 'Part-time', 'Contract', 'Internship']
const CATEGORIES = ['Engineering', 'Design', 'Product', 'Sales', 'Marketing']
const SUB_CATEGORIES = ['Frontend', 'Backend', 'UI/UX', 'Research']
const BRANDS = ['Recruitment SMART', 'RS Talent', 'RS Plus']
const PROJECTS = ['Project Alpha', 'Project Beta', 'Project Gamma']

const RELATIVE_TIMES = [
  '2 mins ago',
  '15 mins ago',
  '30 mins ago',
  '1 hour ago',
  '3 hours ago',
  '1 day ago',
  '2 days ago',
  '1 week ago',
]

function pad2(n: number) {
  return String(n).padStart(2, '0')
}

function buildMetrics(seed: number): JobMetric[] {
  const applications = 12 + ((seed * 17) % 90)
  const recommendations = 2 + ((seed * 7) % 28)
  const views = 30 + ((seed * 23) % 160)
  const interviews = 1 + ((seed * 5) % 18)
  const offered = (seed * 3) % 6
  return [
    { label: 'Applications', value: applications },
    { label: 'Recommendations', value: recommendations },
    { label: 'Total Views', value: views },
    { label: 'Interviews', value: interviews },
    { label: 'Offered', value: offered },
  ]
}

/** Demo catalog — large enough to exercise lazy loading + filters. */
export const JOBS: JobListing[] = Array.from({ length: 36 }, (_, index) => {
  const n = index + 1
  const title = TITLES[index % TITLES.length]
  const day = pad2(1 + (index % 28))
  const month = pad2(1 + (index % 8))
  const createdAt = `2024-${month}-${day}`
  const updatedDay = pad2(1 + ((index + 3) % 28))
  const updatedAt = `2024-${pad2(1 + ((index + 1) % 8))}-${updatedDay}`
  const status = DEMO_JOB_STATUSES[index % DEMO_JOB_STATUSES.length]
  const isMine = index % 3 !== 2

  return {
    id: String(n),
    code: `RST${1340 + n}`,
    title,
    location: LOCATIONS[index % LOCATIONS.length],
    department: DEPARTMENTS[index % DEPARTMENTS.length],
    postedAgo: RELATIVE_TIMES[index % RELATIVE_TIMES.length],
    createdAt,
    updatedAt,
    recruiter: RECRUITERS[index % RECRUITERS.length],
    openings: pad2(1 + (index % 6)),
    lastActivity: RELATIVE_TIMES[(index + 2) % RELATIVE_TIMES.length],
    status,
    isMine,
    client: CLIENTS[index % CLIENTS.length],
    jobType: JOB_TYPES[index % JOB_TYPES.length],
    jobCategory: CATEGORIES[index % CATEGORIES.length],
    jobSubCategory: SUB_CATEGORIES[index % SUB_CATEGORIES.length],
    brand: BRANDS[index % BRANDS.length],
    project: PROJECTS[index % PROJECTS.length],
    metrics: buildMetrics(n),
  }
})

export type JobStats = {
  activeJobs: number
  totalApplicants: number
  totalRecommendations: number
  totalOffers: number
}

function metricTotal(jobs: JobListing[], label: string): number {
  return jobs.reduce((sum, job) => {
    const metric = job.metrics.find((item) => item.label === label)
    return sum + (metric?.value ?? 0)
  }, 0)
}

/** KPI totals for a job list (Jobs matrix uses all jobs + my-jobs subset). */
export function computeJobStats(jobs: JobListing[]): JobStats {
  return {
    activeJobs: jobs.filter((job) => job.status === 'active').length,
    totalApplicants: metricTotal(jobs, 'Applications'),
    totalRecommendations: metricTotal(jobs, 'Recommendations'),
    totalOffers: metricTotal(jobs, 'Offered'),
  }
}

export type JobListFilters = {
  status: JobStatusFilter
  scope: 'my' | 'all'
  /** Free-text search across title, req id, recruiter, location, client */
  searchQuery: string
  jobReqIds: string[]
  jobTitles: string[]
  leadRecruiters: string[]
  locations: string[]
  clients: string[]
  jobType: string
  jobCategory: string
  jobSubCategory: string
  brand: string
  project: string
}

function matchesSelected(selected: string[], value: string): boolean {
  return selected.length === 0 || selected.includes(value)
}

function matchesOptional(filter: string, value: string): boolean {
  return !filter || filter === value
}

export function filterJobs(
  jobs: JobListing[],
  filters: JobListFilters,
): JobListing[] {
  const searchQ = filters.searchQuery.trim().toLowerCase()

  return jobs.filter((job) => {
    if (filters.status !== 'all' && job.status !== filters.status) return false
    if (filters.scope === 'my' && !job.isMine) return false
    if (
      searchQ &&
      ![
        job.title,
        job.code,
        job.recruiter,
        job.location,
        job.client,
        job.department,
      ]
        .join(' ')
        .toLowerCase()
        .includes(searchQ)
    ) {
      return false
    }

    return (
      matchesSelected(filters.jobReqIds, job.code) &&
      matchesSelected(filters.jobTitles, job.title) &&
      matchesSelected(filters.leadRecruiters, job.recruiter) &&
      matchesSelected(filters.locations, job.location) &&
      matchesSelected(filters.clients, job.client) &&
      matchesOptional(filters.jobType, job.jobType) &&
      matchesOptional(filters.jobCategory, job.jobCategory) &&
      matchesOptional(filters.jobSubCategory, job.jobSubCategory) &&
      matchesOptional(filters.brand, job.brand) &&
      matchesOptional(filters.project, job.project)
    )
  })
}

export function formatStat(value: number): string {
  return String(value)
}

export function isJobStatus(value: unknown): value is JobStatus {
  return JOB_STATUSES.some((status) => status === value)
}

export function isJobStatusFilter(value: unknown): value is JobStatusFilter {
  return JOB_STATUS_FILTERS.some((status) => status === value)
}

export function jobStatusPillOption(
  status: JobStatus,
): JobStatusMeta & { value: JobStatus } {
  return { value: status, ...JOB_STATUS_META[status] }
}

/** Map stored/legacy listing statuses onto the current union. */
export function coerceJobStatus(value: unknown): JobStatus {
  if (isJobStatus(value)) return value
  if (value === 'inactive') return 'closed'
  return 'active'
}
