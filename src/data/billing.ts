/**
 * Billing & Payments (Settings → Platform Administration). Demo account data in
 * a small in-memory store, so a purchase made on one subpage shows on the
 * others. It resets on page reload.
 */
import { useSyncExternalStore } from 'react'
import { getPlatformUsers } from './users'

/** Demo "today"; keeps the credit ledger and invoices in step. */
export const BILLING_TODAY = '2026-12-18'
export const BILLING_CONTRACT = { start: '2026-10-01', end: '2027-09-30' }

export const CREDIT_CAP_RESET_DATE = '2027-01-01'
export const ALLOWANCE_RESET_DATE = '2027-01-10'
/** People who can comment and review without a paid seat */
export const COLLABORATORS = { used: 1, included: 15 }
export const MAX_CARDS = 5

export type BillingPlanId = 'flex' | 'starter' | 'team'
export type BillingCycle = 'monthly' | 'annual'

export type BillingPlan = {
  id: BillingPlanId
  name: string
  tagline: string
  /** Per seat a month; 0 = pay as you go with credits */
  pricePerSeat: number
  minSeats: number
  maxSeats: number
  included: Array<{ label: string; value: string }>
  note?: string
}

export const BILLING_PLANS: BillingPlan[] = [
  {
    id: 'flex',
    name: 'Flex',
    tagline: 'Try everything and pay only for what you use.',
    pricePerSeat: 0,
    minSeats: 1,
    maxSeats: 1,
    included: [
      { label: 'Recruiter seats', value: '1' },
      { label: 'Texts (SMS)', value: 'Credits' },
      { label: 'Email unlocks', value: 'Credits' },
      { label: 'Chatbot screenings', value: 'Credits' },
      { label: 'Offers', value: 'Credits' },
    ],
  },
  {
    id: 'starter',
    name: 'Starter',
    tagline: 'For small teams hiring every month.',
    pricePerSeat: 179,
    minSeats: 1,
    maxSeats: 5,
    included: [
      { label: 'Recruiter seats', value: '1 to 5' },
      { label: 'Texts (SMS)', value: '25 shared' },
      { label: 'Email unlocks', value: '75 a seat' },
      { label: 'Chatbot screenings', value: '20 a seat' },
      { label: 'Offers', value: '25 shared' },
    ],
  },
  {
    id: 'team',
    name: 'Team',
    tagline: 'For growing teams with steady hiring.',
    pricePerSeat: 299,
    minSeats: 3,
    maxSeats: 25,
    included: [
      { label: 'Recruiter seats', value: '3 to 25' },
      { label: 'Texts (SMS)', value: '50 shared' },
      { label: 'Email unlocks', value: '100 a seat' },
      { label: 'Chatbot screenings', value: '50 a seat' },
      { label: 'Offers', value: '50 shared' },
    ],
    note: '8 more modules included',
  },
]

/** An annual payment costs ten months, which saves about 17%. */
export function planPrice(plan: BillingPlan, seats: number, cycle: BillingCycle): number {
  return plan.pricePerSeat * seats * (cycle === 'annual' ? 10 : 1)
}

/* ------------------------------- Allowances ------------------------------- */

export type AllowanceGroup = 'interviews' | 'sourcing' | 'crm'

export const ALLOWANCE_GROUPS: Array<{ id: AllowanceGroup; title: string }> = [
  { id: 'interviews', title: 'AI and interviews' },
  { id: 'sourcing', title: 'Discovery and sourcing' },
  { id: 'crm', title: 'Talent CRM and offers' },
]

export type Allowance = {
  id: string
  group: AllowanceGroup
  label: string
  /** What counts towards the allowance */
  hint: string
  used: number
  /** null = unlimited */
  limit: number | null
  /** The limit is for each paid seat */
  perSeat?: boolean
  /** What happens once the allowance is used up */
  beyond: string
  /** Shown under "Allowances to watch" on the Overview */
  watch?: boolean
  /** What one extra unit is called and costs, for the Overview note */
  extra?: { unit: string; credits: number }
}

const ALLOWANCES: Allowance[] = [
  { id: 'avatar-interviews', group: 'interviews', label: '1-way interviews with avatar', hint: 'One per invite sent', used: 4, limit: 2, beyond: '8 credits each', watch: true, extra: { unit: 'interviews', credits: 8 } },
  { id: 'telephonic', group: 'interviews', label: 'Telephonic interview calls', hint: 'One per call', used: 48, limit: 300, beyond: '3 credits a call', watch: true },
  { id: 'one-way', group: 'interviews', label: '1-way interviews, no avatar', hint: 'One per invite sent', used: 7, limit: 50, beyond: '5 credits each' },
  { id: 'two-way', group: 'interviews', label: '2-way interviews', hint: 'One per room', used: 0, limit: 10, beyond: '10 credits each' },
  { id: 'chatbot', group: 'interviews', label: 'Chatbot screenings', hint: 'One per interview', used: 0, limit: 50, beyond: 'Stops at the limit', perSeat: true },
  { id: 'scheduling', group: 'interviews', label: 'Interview scheduling', hint: 'Booking links and calendar sync', used: 0, limit: null, beyond: 'Included' },
  { id: 'rs-plus', group: 'sourcing', label: 'RS Plus recommendations', hint: 'AI matches in Candidate Discovery', used: 420, limit: 1200, beyond: '1 credit a profile', watch: true },
  { id: 'email-unlocks', group: 'sourcing', label: 'Email unlocks', hint: 'Verified email addresses', used: 0, limit: 100, beyond: '2 credits each', perSeat: true },
  { id: 'phone-unlocks', group: 'sourcing', label: 'Phone unlocks', hint: 'Direct phone numbers', used: 0, limit: 90, beyond: '2 credits each' },
  { id: 'candidates', group: 'sourcing', label: 'Candidate database', hint: 'Total records, doesn’t reset', used: 960, limit: 60000, beyond: 'Stops at the limit' },
  { id: 'jobs', group: 'sourcing', label: 'Job activations', hint: 'Each time a job goes active', used: 2, limit: null, beyond: 'Included' },
  { id: 'talent-pools', group: 'crm', label: 'Talent pools', hint: 'Total pools, doesn’t reset', used: 20, limit: 50, beyond: 'Stops at the limit', watch: true },
  { id: 'pool-candidates', group: 'crm', label: 'Candidates in a pool', hint: 'Your largest pool', used: 86, limit: 5000, beyond: 'Stops at the limit' },
  { id: 'sms', group: 'crm', label: 'Texts (SMS)', hint: 'Alerts and reminders', used: 0, limit: 50, beyond: '1 credit a text' },
  { id: 'campaign-emails', group: 'crm', label: 'Campaign emails', hint: 'Resets every day', used: 0, limit: 400, beyond: 'Stops at the limit' },
  { id: 'campaign-texts', group: 'crm', label: 'Campaign texts', hint: 'Resets every day', used: 0, limit: 200, beyond: 'Stops at the limit' },
  { id: 'emails', group: 'crm', label: 'Emails', hint: 'Outreach and notifications', used: 0, limit: null, beyond: 'Included' },
  { id: 'offers', group: 'crm', label: 'Offers', hint: 'Drafts count, revisions don’t', used: 0, limit: 50, beyond: 'Stops at the limit' },
]

export function getAllowances(seats: number): Allowance[] {
  return ALLOWANCES.map((item) => (item.perSeat && item.limit != null ? { ...item, limit: item.limit * seats } : item))
}

export type CreditPack = { credits: number; price: number }

export const CREDIT_PACKS: CreditPack[] = [
  { credits: 100, price: 100 },
  { credits: 275, price: 250 },
  { credits: 550, price: 500 },
  { credits: 1100, price: 1000 },
]

export const CREDIT_COSTS: Array<{ action: string; credits: number; chargedWhen: string }> = [
  { action: 'Parse a CV', credits: 1, chargedWhen: 'CV is parsed' },
  { action: 'Score an application', credits: 1, chargedWhen: 'Score is returned' },
  { action: 'Create a job', credits: 1, chargedWhen: 'Job is created' },
  { action: 'Fetch an external profile', credits: 1, chargedWhen: 'Profile is returned' },
  { action: 'Send an email or text', credits: 1, chargedWhen: 'Message is sent' },
  { action: 'Reveal an email or phone number', credits: 2, chargedWhen: 'Contact is found' },
  { action: 'Schedule an interview', credits: 2, chargedWhen: 'Interview is booked' },
  { action: 'Telephonic screening', credits: 3, chargedWhen: 'Call is placed' },
  { action: '1-way interview, no avatar', credits: 5, chargedWhen: 'Interview is completed' },
  { action: '1-way interview with avatar', credits: 8, chargedWhen: 'Interview is completed' },
  { action: '2-way interview', credits: 10, chargedWhen: 'Room is generated' },
]

/** Promotional credits held on 1 Oct 2026. They expire first, so they are spent first. */
const PROMOTIONAL_CREDITS = { credits: 10300, expires: '2027-03-31' }

/* ------------------------------ Credit ledger ----------------------------- */

export type CreditFeatureId = 'scoring' | 'avatar' | 'cv-parsing'

export const CREDIT_FEATURES: Record<CreditFeatureId, { label: string; describe: (count: number) => string; verb: string }> = {
  scoring: {
    label: 'Application scoring',
    describe: (count) => `Scored ${count} ${count === 1 ? 'application' : 'applications'}`,
    verb: 'scored applications',
  },
  avatar: {
    label: '1-way interviews with avatar',
    describe: (count) => `${count} ${count === 1 ? 'interview' : 'interviews'} with avatar`,
    verb: 'ran interviews with avatar',
  },
  'cv-parsing': {
    label: 'CV parsing',
    describe: (count) => `Parsed ${count} ${count === 1 ? 'CV' : 'CVs'}`,
    verb: 'parsed CVs',
  },
}

/** One person's use of one feature on one day. */
export type CreditUsageEntry = {
  id: string
  /** YYYY-MM-DD */
  date: string
  person: string
  feature: CreditFeatureId
  /** Applications, interviews or CVs */
  count: number
  /** Times the feature was run; one run can cover several applications */
  actions: number
  credits: number
}

type LedgerRow = [date: string, person: string, feature: CreditFeatureId, count: number, actions: number]

const DECEMBER_ROWS: LedgerRow[] = [
  ['2026-12-18', 'Hana S.', 'scoring', 3, 3],
  ['2026-12-18', 'Chris P.', 'scoring', 2, 2],
  ['2026-12-15', 'Hana S.', 'scoring', 2, 2],
  ['2026-12-11', 'Hana S.', 'avatar', 1, 1],
  ['2026-12-11', 'Sam K.', 'avatar', 1, 1],
  ['2026-12-11', 'Sam K.', 'scoring', 1, 1],
  ['2026-12-10', 'Arjun S.', 'scoring', 36, 3],
  ['2026-12-10', 'Sam K.', 'avatar', 2, 2],
  ['2026-12-10', 'Sam K.', 'scoring', 2, 2],
  ['2026-12-10', 'Hana S.', 'cv-parsing', 1, 1],
  ['2026-12-09', 'Hana S.', 'scoring', 4, 3],
  ['2026-12-09', 'Maya R.', 'scoring', 2, 2],
  ['2026-12-09', 'Chris P.', 'scoring', 1, 1],
  ['2026-12-09', 'Arjun S.', 'cv-parsing', 1, 1],
  ['2026-12-07', 'Hana S.', 'cv-parsing', 1, 1],
  ['2026-12-06', 'Sam K.', 'scoring', 1, 1],
  ['2026-12-06', 'Sam K.', 'cv-parsing', 1, 1],
  ['2026-12-04', 'Priya N.', 'scoring', 2, 2],
  ['2026-12-02', 'Leo T.', 'scoring', 3, 2],
  ['2026-12-02', 'Maya R.', 'cv-parsing', 1, 1],
]

/** Earlier months: one row each weekday, adding up to the month's total. */
function buildMonth(month: string, lastDay: number, total: number): LedgerRow[] {
  const people = ['Arjun S.', 'Hana S.', 'Sam K.', 'Maya R.']
  const days: number[] = []
  for (let day = lastDay; day >= 1; day -= 1) {
    const weekday = new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5)) - 1, day)).getUTCDay()
    if (weekday !== 0 && weekday !== 6) days.push(day)
  }
  const weights = days.map((day) => 2 + ((day * 5) % 9))
  const totalWeight = weights.reduce((sum, weight) => sum + weight, 0)
  const counts = weights.map((weight) => Math.floor((total * weight) / totalWeight))
  let rest = total - counts.reduce((sum, count) => sum + count, 0)
  for (let i = 0; rest > 0; i += 1, rest -= 1) counts[i % counts.length] += 1
  return days.map((day, index) => [
    `${month}-${String(day).padStart(2, '0')}`,
    people[Math.min(day % 4, (day * 3) % 5)],
    day % 4 === 0 ? 'cv-parsing' : 'scoring',
    counts[index],
    Math.ceil(counts[index] / 3),
  ])
}

/** Newest first */
export const CREDIT_LEDGER: CreditUsageEntry[] = [
  ...DECEMBER_ROWS,
  ...buildMonth('2026-11', 30, 140),
  ...buildMonth('2026-10', 31, 186),
].map(([date, person, feature, count, actions]) => ({
  id: `${date}-${person}-${feature}`,
  date,
  person,
  feature,
  count,
  actions,
  credits: count * (feature === 'avatar' ? 8 : 1),
}))

/** Oldest first */
export const CREDIT_MONTHS = ['2026-10', '2026-11', '2026-12']

const MONTH_USAGE = CREDIT_MONTHS.map((month) => ({
  month,
  used: CREDIT_LEDGER.reduce((sum, entry) => (entry.date.startsWith(month) ? sum + entry.credits : sum), 0),
}))

/* ---------------------------------- Store --------------------------------- */

export type InvoiceStatus = 'paid' | 'due'

export type InvoiceLine = {
  title: string
  hint: string
  quantity: number
  /** Negative for a deduction */
  unitPrice: number
}

export type Invoice = {
  id: string
  date: string
  description: string
  /** Second line, such as how the amount was worked out */
  detail?: string
  /** Billing details when the invoice was made; null if none were saved */
  billTo: BillingDetails | null
  /** Rows on the PDF; they add up to `amount` */
  lines: InvoiceLine[]
  amount: number
  status: InvoiceStatus
}

export type BillingActivity = {
  id: string
  date: string
  title: string
  detail?: string
  amount?: number
  by: string
}

export type PaymentCard = {
  id: string
  brand: string
  last4: string
  /** YYYY-MM */
  expires: string
  /** Name shown under the card, such as the name on it */
  nickname: string
}

export type BillingDetails = {
  company: string
  email: string
  country: string
  address: string
  address2: string
  city: string
  region: string
  postcode: string
  taxType: string
  taxId: string
}

/** Entered in the form but not saved yet, so invoices have no address. */
export const DRAFT_BILLING_DETAILS: BillingDetails = {
  company: 'Example Recruiting Ltd',
  email: 'accounts@example.com',
  country: 'GB',
  address: '10 Example Street',
  address2: '',
  city: 'London',
  region: '',
  postcode: 'EC1A 1BB',
  taxType: 'gb-vat',
  taxId: 'GB123456789',
}

export type PendingChange =
  | { type: 'plan'; planId: BillingPlanId; seats: number }
  | { type: 'seats'; seats: number }
  | { type: 'cancel' }

export type BillingState = {
  planId: BillingPlanId
  cycle: BillingCycle
  periodStart: string
  renewsOn: string
  /** Change that takes effect on the renewal date */
  pending: PendingChange | null
  seatsTotal: number
  creditPurchases: Array<{ date: string; credits: number; by: string }>
  /** Most credits the account can use in a month */
  creditCap: number
  /** Newest first */
  activity: BillingActivity[]
  invoices: Invoice[]
  cards: PaymentCard[]
  defaultCardId: string
  /** null until billing details are saved */
  details: BillingDetails | null
  /** The Overview shows a banner when the balance drops below this */
  lowBalanceWarning: number
  /** Buys `credits` when the balance drops below `threshold` */
  autoTopUp: { enabled: boolean; threshold: number; credits: number }
}

export function planById(id: BillingPlanId): BillingPlan {
  return BILLING_PLANS.find((plan) => plan.id === id)!
}

const INVOICE_PREFIX = 'ED764C75'

const toCents = (amount: number) => Math.round(amount * 100) / 100

const creditLine = (credits: number, price: number): InvoiceLine => ({
  title: `SniperAI – ${formatNumber(credits)} credits`,
  hint: 'Credit pack',
  quantity: 1,
  unitPrice: price,
})

const planLine = (planId: BillingPlanId, seats: number, cycle: BillingCycle): InvoiceLine => ({
  title: `SniperAI – ${planById(planId).name} plan`,
  hint: `Recruiter seats, billed ${cycle === 'annual' ? 'annually' : 'monthly'}`,
  quantity: seats,
  unitPrice: planPrice(planById(planId), 1, cycle),
})

const deductionLine = (title: string, hint: string, amount: number): InvoiceLine => ({
  title,
  hint,
  quantity: 1,
  unitPrice: -toCents(amount),
})

function paidInvoice(number: number, date: string, description: string, lines: InvoiceLine[], detail?: string): Invoice {
  return {
    id: `${INVOICE_PREFIX}-${String(number).padStart(4, '0')}`,
    date,
    description,
    detail,
    lines,
    amount: toCents(lines.reduce((sum, line) => sum + line.quantity * line.unitPrice, 0)),
    status: 'paid',
    billTo: null,
  }
}

let state: BillingState = {
  planId: 'team',
  cycle: 'monthly',
  periodStart: '2026-12-10',
  renewsOn: '2027-01-10',
  pending: null,
  seatsTotal: 3,
  creditPurchases: [
    { date: '2026-12-01', credits: 100, by: 'Arjun S.' },
    { date: '2026-12-01', credits: 100, by: 'Arjun S.' },
    { date: '2026-12-11', credits: 100, by: 'Arjun S.' },
  ],
  creditCap: 300,
  activity: [
    { id: 'a5', date: '2026-12-14', title: 'Auto top-up turned off', detail: 'Changed 4 times that day', by: 'Maya R.' },
    { id: 'a4', date: '2026-12-11', title: 'Bought 100 credits', amount: 100, by: 'Arjun S.' },
    {
      id: 'a3',
      date: '2026-12-10',
      title: 'Changed plan from Starter to Team',
      detail: '3 seats, billed monthly',
      amount: 777.61,
      by: 'Maya R.',
    },
    {
      id: 'a2',
      date: '2026-12-10',
      title: '1-way interviews with avatar went over allowance',
      detail: '4 of 2 used (200%)',
      by: 'System',
    },
    { id: 'a1', date: '2026-12-09', title: 'Monthly credit cap set to 300', by: 'Arjun S.' },
  ],
  invoices: [
    paidInvoice(49, '2026-12-11', '100 credits', [creditLine(100, 100)]),
    paidInvoice(
      48,
      '2026-12-10',
      'Team plan, 3 seats, monthly',
      [planLine('team', 3, 'monthly'), deductionLine('Unused time', 'Starter plan', 119.39)],
      '$897.00 less $119.39 for unused time',
    ),
    paidInvoice(28, '2026-12-01', '100 credits', [creditLine(100, 100)]),
    paidInvoice(27, '2026-12-01', '100 credits', [creditLine(100, 100)]),
    paidInvoice(26, '2026-11-30', 'Starter plan, 1 seat, monthly', [planLine('starter', 1, 'monthly')]),
  ],
  cards: [
    { id: 'card-1', brand: 'Mastercard', last4: '4444', expires: '2030-12', nickname: 'Finance card' },
    { id: 'card-2', brand: 'Visa', last4: '4242', expires: '2030-01', nickname: 'Backup card' },
  ],
  defaultCardId: 'card-1',
  details: null,
  lowBalanceWarning: 10,
  autoTopUp: { enabled: false, threshold: 100, credits: 275 },
}

const listeners = new Set<() => void>()

function update(patch: Partial<BillingState>) {
  state = { ...state, ...patch }
  listeners.forEach((listener) => listener())
}

/** Activity list with a new entry for today on top. */
function withActivity(entry: Pick<BillingActivity, 'title' | 'detail' | 'amount'>): BillingActivity[] {
  return [
    { ...entry, id: `a${state.activity.length + 1}`, date: BILLING_TODAY, by: 'You' },
    ...state.activity,
  ]
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useBilling(): BillingState {
  return useSyncExternalStore(subscribe, () => state)
}

/** Invoice list with a new paid invoice for today on top. */
function withInvoice(description: string, lines: InvoiceLine[], detail?: string): Invoice[] {
  const last = Number(state.invoices[0].id.split('-')[1])
  return [
    { ...paidInvoice(last + 1, BILLING_TODAY, description, lines, detail), billTo: state.details },
    ...state.invoices,
  ]
}

export const billingActions = {
  /** Charges the default card and adds a paid invoice. */
  buyCredits(pack: CreditPack) {
    const invoices = withInvoice(`${formatNumber(pack.credits)} credits`, [creditLine(pack.credits, pack.price)])
    update({
      creditPurchases: [...state.creditPurchases, { date: BILLING_TODAY, credits: pack.credits, by: 'You' }],
      invoices,
      activity: withActivity({ title: `Bought ${pack.credits} credits`, amount: pack.price }),
    })
    return invoices[0].id
  },
  /** More seats start today and are charged now; fewer seats start on the renewal date. */
  changeSeats(seats: number) {
    const from = state.seatsTotal
    if (seats > from) {
      const amount = getSeatIncreaseCost(state, seats)
      const added = planLine(state.planId, seats - from, state.cycle)
      const passed = toCents(added.quantity * added.unitPrice - amount)
      update({
        seatsTotal: seats,
        pending: state.pending?.type === 'cancel' ? state.pending : null,
        invoices: withInvoice(
          `${planById(state.planId).name} plan, ${seats - from} added ${seats - from === 1 ? 'seat' : 'seats'}`,
          [
            added,
            ...(passed > 0 ? [deductionLine('Time already passed', 'Current billing period', passed)] : []),
          ],
          `Until ${formatBillingDate(state.renewsOn)}`,
        ),
        activity: withActivity({ title: `Changed seats from ${from} to ${seats}`, amount }),
      })
      return
    }
    update({
      pending: { type: 'seats', seats },
      activity: withActivity({
        title: `Change from ${from} to ${seats} seats scheduled`,
        detail: `Starts ${formatBillingDate(state.renewsOn)}`,
      }),
    })
  },
  /** Moving to a smaller plan starts on the renewal date. */
  schedulePlan(planId: BillingPlanId) {
    const plan = planById(planId)
    update({
      pending: { type: 'plan', planId, seats: Math.min(state.seatsTotal, plan.maxSeats) },
      activity: withActivity({
        title: `Change to ${plan.name} scheduled`,
        detail: `Starts ${formatBillingDate(state.renewsOn)}`,
      }),
    })
  },
  cancelPlan() {
    update({
      pending: { type: 'cancel' },
      activity: withActivity({
        title: `${planById(state.planId).name} plan cancelled`,
        detail: `Ends ${formatBillingDate(state.renewsOn)}`,
      }),
    })
  },
  undoPending() {
    update({
      pending: null,
      activity: withActivity({
        title: state.pending?.type === 'cancel' ? 'Plan cancellation undone' : 'Scheduled change undone',
      }),
    })
  },
  switchToAnnual() {
    const amount = getAnnualSwitchCost(state)
    const yearly = planLine(state.planId, state.seatsTotal, 'annual')
    const renewsOn = `${Number(BILLING_TODAY.slice(0, 4)) + 1}${BILLING_TODAY.slice(4)}`
    const { name } = planById(state.planId)
    update({
      cycle: 'annual',
      periodStart: BILLING_TODAY,
      renewsOn,
      invoices: withInvoice(
        `${name} plan, ${state.seatsTotal} seats, annual`,
        [yearly, deductionLine('Unused time', 'Monthly plan', yearly.quantity * yearly.unitPrice - amount)],
        'Less unused time on the monthly plan',
      ),
      activity: withActivity({
        title: 'Switched to annual billing',
        detail: `Renews ${formatBillingDate(renewsOn)}`,
        amount,
      }),
    })
  },
  saveSpendingControls(next: { autoTopUp: boolean; creditCap: number; lowBalanceWarning: number }) {
    const { autoTopUp, creditCap, lowBalanceWarning } = state
    if (next.autoTopUp !== autoTopUp.enabled) {
      update({
        autoTopUp: { ...autoTopUp, enabled: next.autoTopUp },
        activity: withActivity({ title: `Auto top-up turned ${next.autoTopUp ? 'on' : 'off'}` }),
      })
    }
    if (next.creditCap !== creditCap) {
      update({
        creditCap: next.creditCap,
        activity: withActivity({ title: `Monthly credit cap set to ${formatNumber(next.creditCap)}` }),
      })
    }
    if (next.lowBalanceWarning !== lowBalanceWarning) {
      update({
        lowBalanceWarning: next.lowBalanceWarning,
        activity: withActivity({
          title: `Low balance warning set to ${formatNumber(next.lowBalanceWarning)}`,
        }),
      })
    }
  },
  addCard(card: Omit<PaymentCard, 'id'>, makeDefault: boolean) {
    const id = `card-${Date.now()}`
    update({
      cards: [...state.cards, { ...card, id }],
      defaultCardId: makeDefault ? id : state.defaultCardId,
    })
  },
  setDefaultCard(id: string) {
    update({ defaultCardId: id })
  },
  /** Takes over from the current default card. */
  replaceDefaultCard(card: Omit<PaymentCard, 'id'>) {
    update({
      cards: state.cards.map((item) => (item.id === state.defaultCardId ? { ...card, id: item.id } : item)),
    })
  },
  removeCard(id: string) {
    update({ cards: state.cards.filter((card) => card.id !== id) })
  },
  saveDetails(details: BillingDetails) {
    update({ details })
  },
}

/* --------------------------------- Derived -------------------------------- */

export type CreditMonthSummary = {
  month: string
  opening: number
  purchased: number
  used: number
  left: number
}

export function getCreditMonths(billing: BillingState): CreditMonthSummary[] {
  let opening = PROMOTIONAL_CREDITS.credits
  return MONTH_USAGE.map(({ month, used }) => {
    const purchased = billing.creditPurchases
      .filter((purchase) => purchase.date.startsWith(month))
      .reduce((sum, purchase) => sum + purchase.credits, 0)
    const summary = { month, opening, purchased, used, left: opening + purchased - used }
    opening = summary.left
    return summary
  })
}

export function getCurrentCredits(billing: BillingState): CreditMonthSummary {
  return getCreditMonths(billing).at(-1)!
}

export type CreditBucket = { credits: number; expires: string }

/**
 * Promotional credits are spent first. Every purchase moves the expiry of all
 * bought credits to 12 months after that purchase.
 */
export function getCreditBuckets(billing: BillingState): { promotional: CreditBucket; bought: CreditBucket } {
  const used = MONTH_USAGE.reduce((sum, item) => sum + item.used, 0)
  const lastPurchase = billing.creditPurchases.at(-1)!.date
  return {
    promotional: { credits: PROMOTIONAL_CREDITS.credits - used, expires: PROMOTIONAL_CREDITS.expires },
    bought: {
      credits: billing.creditPurchases.reduce((sum, item) => sum + item.credits, 0),
      expires: `${Number(lastPurchase.slice(0, 4)) + 1}${lastPurchase.slice(4)}`,
    },
  }
}

/** Active users each use a seat; invited users take one when they accept. */
export function getSeatUsage() {
  const users = getPlatformUsers()
  return {
    used: users.filter((user) => user.status === 'active').length,
    invited: users.filter((user) => user.status === 'invited').length,
  }
}

/** Share of the current billing period that is still unused. */
function unusedShare(billing: BillingState): number {
  const day = (iso: string) => Date.parse(`${iso}T00:00:00Z`)
  return (
    (day(billing.renewsOn) - day(BILLING_TODAY)) / (day(billing.renewsOn) - day(billing.periodStart))
  )
}

/** Charge today for going up to `seats`, for the rest of the current period. */
export function getSeatIncreaseCost(billing: BillingState, seats: number): number {
  const plan = planById(billing.planId)
  return toCents(planPrice(plan, seats - billing.seatsTotal, billing.cycle) * unusedShare(billing))
}

/** Charge today for a year, less the unused time on the monthly payment. */
export function getAnnualSwitchCost(billing: BillingState): number {
  const plan = planById(billing.planId)
  return toCents(
    planPrice(plan, billing.seatsTotal, 'annual') -
      planPrice(plan, billing.seatsTotal, 'monthly') * unusedShare(billing),
  )
}

/** Charge on the renewal date, with any scheduled change applied. */
export function getRenewalAmount(billing: BillingState): number {
  const { pending } = billing
  if (pending?.type === 'cancel') return 0
  return planPrice(
    planById(pending?.type === 'plan' ? pending.planId : billing.planId),
    pending ? pending.seats : billing.seatsTotal,
    billing.cycle,
  )
}

export function describePending(billing: BillingState): string {
  const { pending } = billing
  if (!pending) return ''
  const date = formatBillingDate(billing.renewsOn)
  if (pending.type === 'cancel') return `Ends on ${date}`
  if (pending.type === 'seats') return `Changes to ${pending.seats} seats on ${date}`
  return `Changes to ${planById(pending.planId).name} on ${date}`
}

export function isCardExpiringSoon(card: PaymentCard): boolean {
  const [year, month] = card.expires.split('-').map(Number)
  const [nowYear, nowMonth] = BILLING_TODAY.split('-').map(Number)
  return (year - nowYear) * 12 + (month - nowMonth) <= 2
}

/* ------------------------------- Formatting ------------------------------- */

export const formatMoney = (amount: number) =>
  amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' })

export function formatNumber(value: number): string {
  return value.toLocaleString('en-US')
}

export function formatBillingDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

/** e.g. "10 Dec" */
export const formatBillingDay = (iso: string) => formatBillingDate(iso).replace(/ \d{4}$/, '')

export function formatBillingMonth(month: string): string {
  return new Date(`${month}-01T00:00:00Z`).toLocaleDateString('en-GB', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

export function formatCardExpiry(expires: string): string {
  return new Date(`${expires}-01T00:00:00Z`).toLocaleDateString('en-GB', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
}
