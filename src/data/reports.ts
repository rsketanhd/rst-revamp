export type ReportCategoryId =
  | 'job-reports'
  | 'candidate-reports'
  | 'leadership-reports'
  | 'feature-reports'
  | 'module-reports'

export type ReportItem = {
  id: string
  title: string
  description: string
}

export type ReportCategory = {
  id: ReportCategoryId
  /** Left nav label */
  navLabel: string
  /** Section heading in the catalog */
  title: string
  description: string
  reports: ReportItem[]
}

export const REPORT_CATEGORIES: ReportCategory[] = [
  {
    id: 'job-reports',
    navLabel: 'Job Reports',
    title: 'Jobs Reports',
    description:
      'Track job performance, hiring efficiency, and recruitment trends.',
    reports: [
      {
        id: 'job-statistics-overview',
        title: 'Job Statistics Overview',
        description:
          'View key job metrics, application activity, and source performance.',
      },
      {
        id: 'hiring-stage-timing',
        title: 'Hiring Stage Timing Analytics',
        description:
          'Analyze time spent at each hiring stage and identify bottlenecks.',
      },
      {
        id: 'offer-to-offer-conversion',
        title: 'Offer & Hired Distribution',
        description:
          'Track offer acceptance, conversion rates, and hiring outcomes.',
      },
    ],
  },
  {
    id: 'candidate-reports',
    navLabel: 'Candidate Reports',
    title: 'Candidate Reports',
    description:
      'Analyze candidate movement, pipeline health, and hiring outcomes.',
    reports: [
      {
        id: 'candidates-by-pipeline-stage',
        title: 'Candidates by Pipeline Stage',
        description:
          'View candidate distribution and movement across hiring stages.',
      },
    ],
  },
  {
    id: 'leadership-reports',
    navLabel: 'Leadership Reports',
    title: 'Leadership Reports',
    description:
      'Monitor workforce activity, hiring performance, and key business metrics.',
    reports: [
      {
        id: 'users-and-license',
        title: 'Users and License',
        description:
          'Track user activity, license usage, and account utilization.',
      },
      {
        id: 'usage-report',
        title: 'Usage Report',
        description:
          'Review feature consumption against plan limits and who opened sensitive data.',
      },
      {
        id: 'audit-log',
        title: 'Audit Log',
        description:
          'See every settings change, who made it, and what the values were before and after.',
      },
    ],
  },
  {
    id: 'feature-reports',
    navLabel: 'Feature Reports',
    title: 'Feature Reports',
    description:
      'Measure adoption and performance across key recruitment features.',
    reports: [
      {
        id: 'end-to-end-interview',
        title: 'End to End Interview',
        description:
          'Analyze interview activity, completion rates, and candidate performance.',
      },
      {
        id: 'job-board',
        title: 'Job Board',
        description:
          'Track job board activity, postings, applications, and source performance.',
      },
      {
        id: 'score-accuracy',
        title: 'Score Accuracy',
        description:
          'Check whether the AI’s Suitability score matches what your team decides.',
      },
      {
        id: 'ai-vs-recruiter',
        title: 'AI vs Recruiter',
        description:
          'Compare the AI’s score with your team’s star ratings and see who predicts success better.',
      },
      {
        id: 'score-trends',
        title: 'Score Trends',
        description:
          'See if the AI’s score is getting better or worse each month and with each AI model.',
      },
      {
        id: 'pipeline-funnel',
        title: 'Pipeline funnel',
        description:
          'See how far applications get, and where they wait or stop, by stage and by job.',
      },
      {
        id: 'source-effectiveness',
        title: 'Source effectiveness',
        description: 'See which sources bring people who move forward and get hired.',
      },
    ],
  },
  {
    id: 'module-reports',
    navLabel: 'Module Reports',
    title: 'Module Reports',
    description:
      'Review usage and outcomes for each recruitment module in one place.',
    reports: [
      {
        id: 'offer-management',
        title: 'Offer Management',
        description:
          'Track offers created, approved, accepted, and declined by job and recruiter.',
      },
      {
        id: 'talent-crm',
        title: 'Talent CRM',
        description:
          'Monitor talent pools, campaigns, and candidate engagement over time.',
      },
    ],
  },
]

export const DEFAULT_REPORT_CATEGORY: ReportCategoryId = 'job-reports'

/** Section element id / URL hash fragment for a report category. */
export function getReportSectionHash(id: ReportCategoryId | string): string {
  return id
}

export function getReportSectionPath(id: ReportCategoryId | string): string {
  return `/reports#${getReportSectionHash(id)}`
}

/** Detail route for a catalog report, when implemented. */
export function getReportDetailPath(reportId: string): string | null {
  switch (reportId) {
    case 'job-statistics-overview':
      return '/reports/job-statistics-overview'
    case 'hiring-stage-timing':
      return '/reports/hiring-stage-time-analytics'
    case 'offer-to-offer-conversion':
      return '/reports/offer-hired-distribution'
    case 'offer-management':
      return '/reports/offer-management'
    case 'talent-crm':
      return '/reports/talent-crm'
    case 'usage-report':
      return '/reports/usage-report'
    case 'score-accuracy':
      return '/reports/score-accuracy'
    case 'ai-vs-recruiter':
      return '/reports/ai-vs-recruiter'
    case 'score-trends':
      return '/reports/score-trends'
    case 'pipeline-funnel':
      return '/reports/pipeline-funnel'
    case 'audit-log':
      return '/reports/audit-log'
    case 'source-effectiveness':
      return '/reports/source-effectiveness'
    default:
      return null
  }
}

/** Same shape as Settings left nav — single grouped card of report categories. */
export const REPORT_NAV_GROUPS = [
  {
    id: 'report-categories',
    title: '',
    items: REPORT_CATEGORIES.map((category) => ({
      id: category.id,
      label: category.navLabel,
    })),
  },
]

export function isReportCategoryId(value: string): value is ReportCategoryId {
  return REPORT_CATEGORIES.some((category) => category.id === value)
}
