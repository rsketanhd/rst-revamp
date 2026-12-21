/** Feature quotas shared by License & Limit Management and Billing → Seats & Limits. */
export type FeatureQuota = {
  id: string
  label: string
  /** Sub-allowance of the row above (rendered indented with ↳) */
  child?: boolean
  quota: number
  unit: string
  consumed: number
  monthlyCap: number
  perUser: number
}

export const FEATURE_QUOTAS: FeatureQuota[] = [
  { id: 'jobs', label: 'Create Jobs', quota: 4000, unit: 'jobs', consumed: 1240, monthlyCap: 333, perUser: 10 },
  { id: 'candidates', label: 'Candidate Database Limit', quota: 100000, unit: 'candidates', consumed: 41200, monthlyCap: 8333, perUser: 250 },
  { id: 'rs-plus', label: 'RS Plus Recommendations', quota: 50000, unit: 'recommendations', consumed: 23100, monthlyCap: 4167, perUser: 125 },
  { id: 'email-unlocks', label: 'Email Unlocks allowed', child: true, quota: 5000, unit: 'unlocks', consumed: 1980, monthlyCap: 417, perUser: 13 },
  { id: 'phone-unlocks', label: 'Phone Unlocks allowed', child: true, quota: 2500, unit: 'unlocks', consumed: 840, monthlyCap: 208, perUser: 6 },
  { id: 'jeeves', label: 'Jeeves AI Interview Limit', quota: 6000, unit: 'interviews', consumed: 2100, monthlyCap: 500, perUser: 15 },
  { id: 'one-way', label: '1-Way Interview Generations', quota: 3000, unit: 'interviews', consumed: 980, monthlyCap: 250, perUser: 8 },
  { id: 'two-way', label: '2-Way Interview Generations', quota: 1500, unit: 'interviews', consumed: 410, monthlyCap: 125, perUser: 4 },
  { id: 'scheduler', label: 'Interview Scheduler Generations', quota: 12000, unit: 'slots', consumed: 4890, monthlyCap: 1000, perUser: 30 },
  { id: 'email', label: 'Email Limit', quota: 250000, unit: 'emails', consumed: 78000, monthlyCap: 20833, perUser: 625 },
  { id: 'sms', label: 'SMS Limit', quota: 10000, unit: 'sms', consumed: 2900, monthlyCap: 833, perUser: 255 },
]
