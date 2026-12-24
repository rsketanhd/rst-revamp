/**
 * Recruitment Partners: clients and agencies. Demo data in a small in-memory
 * store, so a change made on one page shows on the others. It resets on reload.
 */
import { useSyncExternalStore } from 'react'

export const PARTNERS_TODAY = '2026-12-24'

export type PartnerStatus = 'active' | 'inactive'

export type Contact = { name: string; email: string; phone: string }

/** Your own users. Only some may be a client or agency POC. */
export const TEAM_USERS = [
  'Arjun Shah',
  'Priya Nair',
  'Maya Rao',
  'Nina Costa',
  'Rajeshwar Parihar',
  'Mia Lopez',
  'Paul Weber',
]

export const INDUSTRIES = [
  'Agriculture & Food Production',
  'Financial Services',
  'Healthcare',
  'Information Technology & Software',
  'Manufacturing',
  'Professional Services (Consulting, Legal, Accounting)',
  'Retail & E-commerce',
]

export const CURRENCIES = [
  { value: 'INR', label: 'INR — Indian Rupee' },
  { value: 'GBP', label: 'GBP — British Pound' },
  { value: 'USD', label: 'USD — US Dollar' },
  { value: 'EUR', label: 'EUR — Euro' },
]

export const PAYMENT_TERMS = [
  { value: '15', label: '15 days after joining' },
  { value: '30', label: '30 days after joining' },
  { value: '45', label: '45 days after joining' },
  { value: '60', label: '60 days after joining' },
]

export const AGENCY_TYPES = ['Contingency', 'Retained', 'Staffing', 'Executive search']

export const COUNTRIES = ['India', 'United Kingdom', 'United States', 'United Arab Emirates', 'Singapore', 'Germany']

export type EndClient = { id: string; name: string; industry: string }

export type FeeModel = 'fixed' | 'variable' | 'both'

export type Client = {
  id: string
  name: string
  industry: string
  status: PartnerStatus
  contacts: Contact[]
  domains: [string, string]
  locations: [string, string]
  website: string
  poc: string
  leadRecruiter: string
  extraPocs: string[]
  endClients: EndClient[]
  agreementStart: string
  agreementEnd: string
  feeModel: FeeModel
  fixedFee: string
  variablePct: string
  currency: string
  paymentTerms: string
  replacementDays: string
  subVendors: boolean
  login: boolean
  addedOn: string
}

export type Tier = {
  id: string
  name: string
  commissionPct: number
  paymentDays: number
  replacementDays: number
  releaseDay: number
}

export type Agency = {
  id: string
  name: string
  website: string
  phone: string
  type: string
  country: string
  city: string
  taxNo: string
  status: PartnerStatus
  specialisation: string[]
  poc: string
  extraPocs: string[]
  contacts: Contact[]
  login: boolean
  tierId: string
  currency: string
  /** Empty means "use the tier" */
  commissionPct: string
  paymentDays: string
  replacementDays: string
  ownershipDays: string
  agreementStart: string
  agreementEnd: string
  agreementNotes: string
  partnerSince: string
}

export type PartnerUser = {
  id: string
  partnerId: string
  name: string
  email: string
  role: string
  /** Client users only */
  jobAccess?: string
  lastSeen: string
  status: 'contact' | 'invited' | 'active'
  inviteUntil?: string
}

export type PartnerJob = {
  id: string
  code: string
  title: string
  clientId: string | null
  endClient: string
  recruiter: string
  hiringManager: string
  status: 'Open' | 'Closed' | 'Draft'
  openings: number
}

export type Assignment = {
  id: string
  jobId: string
  agencyId: string
  deadline: string
  /** 0 means no limit */
  limit: number
}

export type Submission = {
  id: string
  candidate: string
  jobId: string
  agencyId: string
  submittedOn: string
  by: string
  score: number | null
  verdict: string
  consent: 'Given' | 'Consent Pending' | ''
  ownership: string
  stage: string
  flag: '' | 'Duplicate blocked' | 'Disputed'
  needsReview: boolean
  viaEmail: boolean
}

export type Placement = {
  id: string
  candidate: string
  jobId: string
  agencyId: string | null
  hiredOn: string
  joinedOn: string
  clientFee: number
  agencyCommission: number
  currency: string
  status: 'To confirm' | 'Confirmed'
}

export type PartnerDocument = {
  id: string
  partnerId: string
  name: string
  category: string
  validFrom: string
  validUntil: string
  addedBy: string
}

export type ActivityEntry = { id: string; partnerId: string; when: string; who: string; what: string }

type PartnersState = {
  clients: Client[]
  agencies: Agency[]
  tiers: Tier[]
  users: PartnerUser[]
  jobs: PartnerJob[]
  assignments: Assignment[]
  submissions: Submission[]
  placements: Placement[]
  documents: PartnerDocument[]
  activity: ActivityEntry[]
}

const contact = (name: string, email: string, phone = ''): Contact => ({ name, email, phone })

const baseClient = {
  extraPocs: [],
  endClients: [],
  agreementStart: '',
  agreementEnd: '',
  feeModel: 'variable' as FeeModel,
  fixedFee: '',
  variablePct: '15',
  currency: 'INR',
  paymentTerms: '',
  replacementDays: '90',
  subVendors: true,
  login: true,
}

let state: PartnersState = {
  clients: [
    {
      ...baseClient,
      id: 'c1',
      name: 'Brightline Advisory',
      industry: 'Professional Services (Consulting, Legal, Accounting)',
      status: 'active',
      contacts: [
        contact('Anita Mehta', 'anita.mehta@brightline.example', '+91 98765 43210'),
        contact('Rohan Gupta', 'rohan.gupta@brightline.example'),
      ],
      domains: ['brightline.example', ''],
      locations: ['Ahmedabad, India', ''],
      website: 'https://brightline.example',
      poc: 'Priya Nair',
      leadRecruiter: 'Arjun Shah',
      endClients: [{ id: 'e1', name: 'Brightline Tax Services', industry: '' }],
      addedOn: '2026-12-23',
    },
    {
      ...baseClient,
      id: 'c2',
      name: 'FitnessPlus',
      industry: 'Agriculture & Food Production',
      status: 'active',
      contacts: [contact('Hannah Shaw', 'hannah.shaw@fitnessplus.example', '+44 20 7946 0958')],
      domains: ['fitnessplus.example', ''],
      locations: ['London, UK', ''],
      website: 'https://fitnessplus.example',
      poc: 'Priya Nair',
      leadRecruiter: 'Maya Rao',
      feeModel: 'both',
      fixedFee: '3000',
      variablePct: '10',
      currency: 'GBP',
      paymentTerms: '30',
      agreementStart: '2026-04-01',
      agreementEnd: '2027-01-15',
      addedOn: '2026-11-02',
    },
    {
      ...baseClient,
      id: 'c3',
      name: 'Northwind Systems',
      industry: 'Information Technology & Software',
      status: 'inactive',
      contacts: [contact('Kavya Iyer', 'kavya.iyer@northwind.example')],
      domains: ['northwind.example', ''],
      locations: ['Pune, India', ''],
      website: 'https://northwind.example',
      poc: 'Priya Nair',
      leadRecruiter: 'Arjun Shah',
      login: false,
      subVendors: false,
      addedOn: '2026-12-10',
    },
  ],
  tiers: [
    { id: 't1', name: 'Tier 1', commissionPct: 18, paymentDays: 45, replacementDays: 90, releaseDay: 0 },
    { id: 't2', name: 'Tier 2', commissionPct: 15, paymentDays: 30, replacementDays: 60, releaseDay: 3 },
    { id: 't3', name: 'Tier 3', commissionPct: 12, paymentDays: 60, replacementDays: 90, releaseDay: 7 },
  ],
  agencies: [
    {
      id: 'a1',
      name: 'Talentbridge Partners',
      website: 'https://talentbridge.example',
      phone: '',
      type: 'Contingency',
      country: 'India',
      city: 'Pune',
      taxNo: '',
      status: 'inactive',
      specialisation: ['Information Technology & Software'],
      poc: 'Rajeshwar Parihar',
      extraPocs: [],
      contacts: [contact('Vikram Rao', 'vikram.rao@talentbridge.example')],
      login: false,
      tierId: 't2',
      currency: 'INR',
      commissionPct: '',
      paymentDays: '',
      replacementDays: '',
      ownershipDays: '',
      agreementStart: '',
      agreementEnd: '',
      agreementNotes: '',
      partnerSince: '2026-12-23',
    },
  ],
  users: [
    {
      id: 'u1',
      partnerId: 'c1',
      name: 'Anita Mehta',
      email: 'anita.mehta@brightline.example',
      role: '',
      lastSeen: '',
      status: 'contact',
    },
    {
      id: 'u2',
      partnerId: 'c1',
      name: 'Rohan Gupta',
      email: 'rohan.gupta@brightline.example',
      role: 'Hiring Manager',
      jobAccess: 'No jobs chosen',
      lastSeen: '',
      status: 'invited',
      inviteUntil: '26 Dec 2026, 17:33',
    },
    {
      id: 'u3',
      partnerId: 'c2',
      name: 'Hannah Shaw',
      email: 'hannah.shaw@fitnessplus.example',
      role: 'Client Admin',
      jobAccess: 'All jobs',
      lastSeen: '22 Dec 2026',
      status: 'active',
    },
    {
      id: 'u4',
      partnerId: 'a1',
      name: 'Vikram Rao',
      email: 'vikram.rao@talentbridge.example',
      role: '',
      lastSeen: '',
      status: 'contact',
    },
  ],
  jobs: [
    { id: 'j1', code: '1267-0050', title: 'Manual QA Engineer', clientId: 'c2', endClient: '', recruiter: 'Maya Rao', hiringManager: 'Hannah Shaw', status: 'Open', openings: 2 },
    { id: 'j2', code: '1267-0049', title: 'HR Manager', clientId: 'c2', endClient: '', recruiter: 'Maya Rao', hiringManager: 'Hannah Shaw', status: 'Open', openings: 1 },
    { id: 'j3', code: '1267-0047', title: 'Data Scientist', clientId: null, endClient: '', recruiter: 'Arjun Shah', hiringManager: '', status: 'Open', openings: 1 },
    { id: 'j4', code: '1267-0046', title: 'Java Developer', clientId: null, endClient: '', recruiter: 'Arjun Shah', hiringManager: '', status: 'Open', openings: 3 },
    { id: 'j5', code: '1267-0044', title: 'Senior PHP Developer', clientId: null, endClient: '', recruiter: 'Nina Costa', hiringManager: '', status: 'Open', openings: 1 },
    { id: 'j6', code: '1267-0051', title: 'QA Test Job - Partners', clientId: 'c3', endClient: '', recruiter: 'Arjun Shah', hiringManager: '', status: 'Closed', openings: 1 },
  ],
  assignments: [{ id: 'as1', jobId: 'j6', agencyId: 'a1', deadline: '', limit: 0 }],
  submissions: [
    {
      id: 's1',
      candidate: 'Sneha Kulkarni',
      jobId: 'j6',
      agencyId: 'a1',
      submittedOn: '2026-12-23',
      by: 'Rajeshwar Parihar',
      score: null,
      verdict: '',
      consent: 'Consent Pending',
      ownership: '',
      stage: '',
      flag: '',
      needsReview: false,
      viaEmail: true,
    },
    {
      id: 's2',
      candidate: 'Amit Joshi',
      jobId: 'j6',
      agencyId: 'a1',
      submittedOn: '2026-12-23',
      by: 'Rajeshwar Parihar',
      score: null,
      verdict: '',
      consent: '',
      ownership: '',
      stage: '',
      flag: 'Duplicate blocked',
      needsReview: false,
      viaEmail: true,
    },
  ],
  placements: [],
  documents: [],
  activity: [
    { id: 'ac1', partnerId: 'c1', when: '23 Dec 2026, 17:36', who: 'Rajeshwar Parihar', what: 'Activated the client' },
    { id: 'ac2', partnerId: 'c1', when: '23 Dec 2026, 17:35', who: 'Rajeshwar Parihar', what: 'Deactivated the client' },
    { id: 'ac3', partnerId: 'c1', when: '23 Dec 2026, 17:34', who: 'Rajeshwar Parihar', what: 'Changed: end clients' },
    { id: 'ac4', partnerId: 'c1', when: '23 Dec 2026, 17:33', who: 'Rajeshwar Parihar', what: 'Invited Rohan Gupta as Hiring Manager' },
    { id: 'ac5', partnerId: 'c1', when: '23 Dec 2026, 17:32', who: 'Rajeshwar Parihar', what: 'Sign-in switched on' },
    { id: 'ac6', partnerId: 'c1', when: '23 Dec 2026, 17:28', who: 'Rajeshwar Parihar', what: 'Added the client Brightline Advisory' },
    { id: 'ac7', partnerId: 'a1', when: '23 Dec 2026, 13:48', who: 'Rajeshwar Parihar', what: 'Deactivated the agency' },
    { id: 'ac8', partnerId: 'a1', when: '23 Dec 2026, 13:43', who: 'Rajeshwar Parihar', what: 'Submitted a candidate for 1267-0051 on behalf of the agency' },
    { id: 'ac9', partnerId: 'a1', when: '23 Dec 2026, 13:43', who: 'Rajeshwar Parihar', what: 'Refused a duplicate candidate for 1267-0051 (same email)' },
    { id: 'ac10', partnerId: 'a1', when: '23 Dec 2026, 13:41', who: 'Rajeshwar Parihar', what: 'Assigned 1267-0051' },
    { id: 'ac11', partnerId: 'a1', when: '23 Dec 2026, 13:39', who: 'Rajeshwar Parihar', what: 'Added the agency Talentbridge Partners' },
  ],
}

const listeners = new Set<() => void>()

function update(patch: Partial<PartnersState>) {
  state = { ...state, ...patch }
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const usePartners = () => useSyncExternalStore(subscribe, () => state)

let counter = 100
const nextId = (prefix: string) => `${prefix}${counter++}`

/** "24 Dec 2026, 13:05" for now. */
function stamp() {
  const now = new Date()
  const date = now.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
  const time = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
  return `${date}, ${time}`
}

function log(partnerId: string, what: string): ActivityEntry[] {
  return [{ id: nextId('ac'), partnerId, when: stamp(), who: 'You', what }, ...state.activity]
}

export type ClientValues = Omit<Client, 'id' | 'addedOn'>
export type AgencyValues = Omit<Agency, 'id' | 'partnerSince'>

export const partnerActions = {
  addClient(values: ClientValues) {
    const id = nextId('c')
    update({
      clients: [...state.clients, { ...values, id, addedOn: PARTNERS_TODAY }],
      users: [
        ...state.users,
        ...values.contacts
          .filter((item) => item.email)
          .map((item) => ({ id: nextId('u'), partnerId: id, name: item.name, email: item.email, role: '', lastSeen: '', status: 'contact' as const })),
      ],
      activity: log(id, `Added the client ${values.name}`),
    })
    return id
  },
  updateClient(id: string, values: ClientValues) {
    update({
      clients: state.clients.map((item) => (item.id === id ? { ...item, ...values } : item)),
      activity: log(id, 'Changed the client details'),
    })
  },
  setClientStatus(id: string, status: PartnerStatus) {
    update({
      clients: state.clients.map((item) => (item.id === id ? { ...item, status } : item)),
      activity: log(id, status === 'active' ? 'Activated the client' : 'Deactivated the client'),
    })
  },
  setClientLogin(id: string, login: boolean) {
    update({
      clients: state.clients.map((item) => (item.id === id ? { ...item, login } : item)),
      activity: log(id, login ? 'Turned client login on' : 'Turned client login off'),
    })
  },
  setClientAgreement(id: string, agreementStart: string, agreementEnd: string) {
    update({
      clients: state.clients.map((item) => (item.id === id ? { ...item, agreementStart, agreementEnd } : item)),
      activity: log(id, 'Changed: agreement dates'),
    })
  },
  linkJobs(clientId: string, jobIds: string[]) {
    update({
      jobs: state.jobs.map((job) => (jobIds.includes(job.id) ? { ...job, clientId } : job)),
      activity: log(clientId, `Linked ${jobIds.length} ${jobIds.length === 1 ? 'job' : 'jobs'}`),
    })
  },

  addAgency(values: AgencyValues) {
    const id = nextId('a')
    update({
      agencies: [...state.agencies, { ...values, id, partnerSince: PARTNERS_TODAY }],
      users: [
        ...state.users,
        ...values.contacts
          .filter((item) => item.email)
          .map((item) => ({ id: nextId('u'), partnerId: id, name: item.name, email: item.email, role: '', lastSeen: '', status: 'contact' as const })),
      ],
      activity: log(id, `Added the agency ${values.name}`),
    })
    return id
  },
  updateAgency(id: string, values: AgencyValues) {
    update({
      agencies: state.agencies.map((item) => (item.id === id ? { ...item, ...values } : item)),
      activity: log(id, 'Changed the agency details'),
    })
  },
  setAgencyStatus(id: string, status: PartnerStatus) {
    update({
      agencies: state.agencies.map((item) => (item.id === id ? { ...item, status } : item)),
      activity: log(id, status === 'active' ? 'Activated the agency' : 'Deactivated the agency'),
    })
  },
  setAgencyAgreement(id: string, agreementStart: string, agreementEnd: string) {
    update({
      agencies: state.agencies.map((item) => (item.id === id ? { ...item, agreementStart, agreementEnd } : item)),
      activity: log(id, 'Changed: agreement dates'),
    })
  },
  /** Every job goes to every agency; pairs that exist already are skipped. */
  assignJobs(jobIds: string[], agencyIds: string[]) {
    const pairs = jobIds.flatMap((jobId) => agencyIds.map((agencyId) => ({ jobId, agencyId })))
    const fresh = pairs.filter(
      (pair) => !state.assignments.some((item) => item.jobId === pair.jobId && item.agencyId === pair.agencyId),
    )
    let activity = state.activity
    for (const pair of fresh) {
      const code = state.jobs.find((job) => job.id === pair.jobId)?.code ?? ''
      activity = [{ id: nextId('ac'), partnerId: pair.agencyId, when: stamp(), who: 'You', what: `Assigned ${code}` }, ...activity]
    }
    update({
      assignments: [...state.assignments, ...fresh.map((pair) => ({ ...pair, id: nextId('as'), deadline: '', limit: 0 }))],
      activity,
    })
    return fresh.length
  },
  saveTier(tier: Omit<Tier, 'id'> & { id?: string }) {
    update({
      tiers: tier.id
        ? state.tiers.map((item) => (item.id === tier.id ? { ...item, ...tier, id: item.id } : item))
        : [...state.tiers, { ...tier, id: nextId('t') }],
    })
  },

  inviteUser(partnerId: string, values: { name: string; email: string; role: string }, kind: 'client' | 'agency') {
    const existing = state.users.find((item) => item.partnerId === partnerId && item.email === values.email)
    const invited: Partial<PartnerUser> = {
      role: values.role,
      status: 'invited',
      inviteUntil: '27 Dec 2026, 23:59',
      ...(kind === 'client' ? { jobAccess: 'No jobs chosen' } : {}),
    }
    update({
      users: existing
        ? state.users.map((item) => (item.id === existing.id ? { ...item, ...invited } : item))
        : [...state.users, { id: nextId('u'), partnerId, name: values.name, email: values.email, lastSeen: '', status: 'contact', ...invited } as PartnerUser],
      activity: log(partnerId, `Invited ${values.name} as ${values.role}`),
    })
  },
  addDocument(partnerId: string, values: Omit<PartnerDocument, 'id' | 'partnerId' | 'addedBy'>) {
    update({
      documents: [...state.documents, { ...values, id: nextId('d'), partnerId, addedBy: 'You' }],
      activity: log(partnerId, `Added the document ${values.name}`),
    })
  },
}

/** "23 Dec 2026"; empty becomes "Not set". */
export function formatPartnerDate(value: string, empty = 'Not set') {
  if (!value) return empty
  return new Date(`${value}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

export function daysUntil(value: string) {
  return Math.round((Date.parse(`${value}T00:00:00Z`) - Date.parse(`${PARTNERS_TODAY}T00:00:00Z`)) / 86_400_000)
}

export function clientFeeLabel(client: Pick<Client, 'feeModel' | 'fixedFee' | 'variablePct' | 'currency'>) {
  const fixed = client.fixedFee ? `${client.currency} ${Number(client.fixedFee).toLocaleString('en-GB')}` : ''
  const variable = client.variablePct ? `${client.variablePct}% of CTC` : ''
  if (client.feeModel === 'fixed') return fixed || 'Not set'
  if (client.feeModel === 'variable') return variable || 'Not set'
  return [fixed, variable].filter(Boolean).join(' + ') || 'Not set'
}

export const tierOf = (agency: Agency, tiers: Tier[]) => tiers.find((tier) => tier.id === agency.tierId) ?? tiers[0]

/** The agency's own value, or its tier's. */
export function agencyTerms(agency: Agency, tiers: Tier[]) {
  const tier = tierOf(agency, tiers)
  return {
    tier,
    commissionPct: agency.commissionPct ? Number(agency.commissionPct) : tier.commissionPct,
    paymentDays: agency.paymentDays ? Number(agency.paymentDays) : tier.paymentDays,
    replacementDays: agency.replacementDays ? Number(agency.replacementDays) : tier.replacementDays,
  }
}

export const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]!.toUpperCase())
    .join('')
