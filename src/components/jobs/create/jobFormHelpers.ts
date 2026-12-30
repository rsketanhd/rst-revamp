import { JOBS } from '../../../data/jobs'
import { getExtraJobs } from '../../../data/jobStore'
import {
  AI_PROMPT_MAX_CHARS,
  JD_MAX_CHARS,
  JD_MIN_WORDS,
  defaultCreateJobForm,
  jobTitleAnalyzerTags,
  type CreateJobFormState,
  type CreateStepErrors,
  type DetailsStepErrors,
} from './types'

/* ------------------------------------------------------------------ */
/* Options                                                             */
/* ------------------------------------------------------------------ */

export const LOCATIONS: Record<string, Record<string, string[]>> = {
  India: {
    Gujarat: ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot'],
    Maharashtra: ['Mumbai', 'Pune', 'Nagpur'],
    Karnataka: ['Bengaluru', 'Mysuru'],
    Rajasthan: ['Jaipur', 'Udaipur', 'Jodhpur'],
    Delhi: ['New Delhi'],
  },
  'United Kingdom': {
    England: ['London', 'Manchester', 'Birmingham', 'Leeds'],
    Scotland: ['Edinburgh', 'Glasgow'],
    Wales: ['Cardiff'],
  },
  'United States': {
    California: ['San Francisco', 'Los Angeles', 'San Diego'],
    'New York': ['New York City', 'Buffalo'],
    Texas: ['Austin', 'Dallas', 'Houston'],
  },
  'United Arab Emirates': {
    Dubai: ['Dubai'],
    'Abu Dhabi': ['Abu Dhabi'],
  },
  'Saudi Arabia': {
    Riyadh: ['Riyadh'],
    Makkah: ['Jeddah', 'Mecca'],
  },
}

export const COUNTRIES = Object.keys(LOCATIONS)
export const statesOf = (country: string) => Object.keys(LOCATIONS[country] ?? {})
export const citiesOf = (country: string, state: string) => LOCATIONS[country]?.[state] ?? []

export const JOB_RADII = ['10 km', '25 km', '50 km', '100 km', '150 km', '200 km', '500 km']

/** Team members who can be hiring managers or recruiters. */
export const TEAM_MEMBERS = [
  { value: 'Ashik Patel', label: 'Ashik Patel · Admin' },
  { value: 'Heli Shah', label: 'Heli Shah · Super User' },
  { value: 'Maya Rao', label: 'Maya Rao · Recruiter' },
  { value: 'Arjun Shah', label: 'Arjun Shah · Recruiter' },
  { value: 'Priya Nair', label: 'Priya Nair · Admin' },
  { value: 'Rajeshwar Parihar', label: 'Rajeshwar Parihar · Admin' },
  { value: 'Nina Costa', label: 'Nina Costa · Collaborator' },
]

/** The signed-in user, who becomes the lead recruiter. */
export const LEAD_RECRUITER = 'You'

export const JOB_INDUSTRIES = [
  'Aerospace & Defense',
  'Agriculture & Food Production',
  'Construction & Infrastructure',
  'Consumer Goods & FMCG',
  'Education & Training',
  'Financial Services & Banking',
  'Healthcare & Life Sciences',
  'Human Resources & Staffing',
  'Information Technology & Software',
  'Manufacturing & Industrial',
  'Professional Services (Consulting, Legal, Accounting)',
  'Retail & E-commerce',
  'Telecommunications',
]

export const JOB_CATEGORIES: Record<string, string[]> = {
  Engineering: ['Software Engineering', 'Quality Assurance', 'DevOps', 'Aerospace Engineering'],
  'Data & Analytics': ['Data Science', 'Data Engineering', 'Business Intelligence'],
  Design: ['UI/UX', 'Product Design', 'Graphic Design'],
  'Human Resources': ['Talent Acquisition', 'HR Operations', 'Learning & Development'],
  Sales: ['Account Management', 'Business Development'],
}

export const DEPARTMENTS = ['IT', 'Engineering', 'Data / Analytics', 'Design', 'HR', 'Sales', 'Marketing', 'Finance']
export const JOB_TYPES = ['Full time', 'Part time', 'Contract', 'Temporary', 'Internship', 'Freelance']
export const WORK_LOCATION_TYPES = ['On-site', 'Hybrid', 'Remote']

/** Approved tags from Settings → Tag Library. */
export const APPROVED_JOB_TAGS = ['Urgent', 'Graduate', 'Leadership', 'Remote friendly', 'Visa sponsorship', 'Diversity hire', 'Campus', 'Niche skills']
export const MAX_JOB_TAGS = 25
export const MAX_TAG_LENGTH = 30
export const JOB_NOTE_MAX = 2000

/** Company-defined “Additional Details” fields. */
export const EXTRA_CLIENT_OPTIONS = ['Direct', 'Referral', 'Partner']

/** Suggested prompts from the company’s recent jobs. */
export const AI_PROMPT_SUGGESTIONS = [
  { title: 'Manual QA Engineer', text: 'Manual QA Engineer in Ahmedabad, India, 1–5 years.' },
  { title: 'HR Manager', text: 'HR Manager in Saudi Arabia, 0–10 years.' },
  { title: 'Data scientist', text: 'Data scientist in Jaipur, India.' },
]

/* ------------------------------------------------------------------ */
/* Rich text                                                           */
/* ------------------------------------------------------------------ */

const ALLOWED_TAGS = new Set(['B', 'STRONG', 'I', 'EM', 'H2', 'H3', 'UL', 'OL', 'LI', 'P', 'BR', 'A', 'DIV'])

/** Keep only simple formatting tags; drop scripts, styles and attributes. */
export function sanitizeHtml(html: string): string {
  if (typeof DOMParser === 'undefined') return html
  const doc = new DOMParser().parseFromString(`<div>${html}</div>`, 'text/html')
  const root = doc.body.firstElementChild
  if (!root) return ''
  const clean = (node: Element) => {
    for (const child of [...node.children]) {
      if (!ALLOWED_TAGS.has(child.tagName)) {
        if (['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED'].includes(child.tagName)) {
          child.remove()
          continue
        }
        clean(child)
        child.replaceWith(...child.childNodes)
        continue
      }
      const href = child.tagName === 'A' ? child.getAttribute('href') ?? '' : ''
      for (const attr of [...child.attributes]) child.removeAttribute(attr.name)
      if (child.tagName === 'A' && /^(https?:|mailto:)/i.test(href)) {
        child.setAttribute('href', href)
        child.setAttribute('target', '_blank')
        child.setAttribute('rel', 'noopener noreferrer')
      }
      clean(child)
    }
  }
  clean(root)
  return root.innerHTML
}

const escapeHtml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** Older demo data is plain text: turn its lines into paragraphs. */
export function toEditorHtml(value: string): string {
  if (!value) return ''
  if (/<\/?(p|div|br|ul|ol|li|h2|h3|b|strong|i|em|a)\b/i.test(value)) return sanitizeHtml(value)
  return value
    .split(/\n{2,}/)
    .map((block) => `<p>${escapeHtml(block).replace(/\n/g, '<br>')}</p>`)
    .join('')
}

export function htmlToText(html: string): string {
  if (!html) return ''
  if (typeof DOMParser === 'undefined') return html.replace(/<[^>]+>/g, ' ')
  const doc = new DOMParser().parseFromString(
    html.replace(/<(br|\/p|\/div|\/li|\/h2|\/h3)>/gi, '\n$&'),
    'text/html',
  )
  return (doc.body.textContent ?? '').replace(/\n{3,}/g, '\n\n').trim()
}

export const countWords = (html: string) => {
  const text = htmlToText(html).trim()
  return text ? text.split(/\s+/).length : 0
}

/* ------------------------------------------------------------------ */
/* New form                                                            */
/* ------------------------------------------------------------------ */

/** Next requisition ID, following the format of the existing jobs. */
export function nextJobReqId(): string {
  const codes = [...getExtraJobs(), ...JOBS].map((job) => job.code)
  let prefix = 'RST'
  let width = 4
  let max = 0
  for (const code of codes) {
    const match = /^(.*?)(\d+)$/.exec(code)
    if (!match) continue
    const number = Number(match[2])
    if (number > max) {
      max = number
      prefix = match[1]
      width = match[2].length
    }
  }
  return `${prefix}${String(max + 1).padStart(width, '0')}`
}

/** Empty form for a new job (Create From Scratch selected, like the live app). */
export function newJobForm(): CreateJobFormState {
  return {
    ...defaultCreateJobForm,
    method: 'scratch',
    jobReqId: nextJobReqId(),
    jobTitle: '',
    jobDescription: '',
    primaryCity: '',
    primaryState: '',
    primaryCountry: '',
    experienceMin: 0,
    experienceMax: 10,
    industry: '',
    jobType: '',
    locationRequirement: '',
    department: '',
    criteria: [],
    penaltyCriteria: [],
    locations: [],
  }
}

/* ------------------------------------------------------------------ */
/* AI prompt (demo)                                                    */
/* ------------------------------------------------------------------ */

export type PromptDetails = {
  location?: string
  experience?: string
  workType?: string
  openings?: string
}

/** Details the prompt already covers, shown under the prompt box. */
export function detectPromptDetails(prompt: string): PromptDetails {
  const details: PromptDetails = {}
  const city = Object.values(LOCATIONS)
    .flatMap((states) => Object.values(states).flat())
    .find((name) => new RegExp(`\\b${name}\\b`, 'i').test(prompt))
  const country = COUNTRIES.find((name) => new RegExp(`\\b${name}\\b`, 'i').test(prompt))
  if (city || country) details.location = [city, country].filter(Boolean).join(', ')
  const years = /(\d+)\s*(?:[–-]|to)\s*(\d+)\s*(?:\+\s*)?years?/i.exec(prompt) ?? /(\d+)\+?\s*years?/i.exec(prompt)
  if (years) details.experience = years[2] ? `${years[1]}–${years[2]} years` : `${years[1]}+ years`
  const work = /\b(remote|hybrid|on-?site)\b/i.exec(prompt)
  if (work) details.workType = work[1][0].toUpperCase() + work[1].slice(1).toLowerCase()
  const openings = /(\d+)\s*(?:openings?|positions?|roles?|hires?)/i.exec(prompt)
  if (openings) details.openings = openings[1]
  return details
}

function locate(text: string) {
  for (const [country, states] of Object.entries(LOCATIONS)) {
    for (const [state, cities] of Object.entries(states)) {
      const city = cities.find((name) => new RegExp(`\\b${name}\\b`, 'i').test(text))
      if (city) return { country, state, city }
    }
  }
  const country = COUNTRIES.find((name) => new RegExp(`\\b${name}\\b`, 'i').test(text))
  return country ? { country, state: '', city: '' } : null
}

/**
 * Demo of “Generate with AI”: builds a first draft from the prompt.
 * The live app calls the JD service; here the draft is assembled locally.
 */
export function draftFromPrompt(prompt: string): Partial<CreateJobFormState> {
  const clean = prompt.trim().slice(0, AI_PROMPT_MAX_CHARS)
  const title =
    clean
      .split(/\b(?:in|at|for|based|with)\b|[,.]/i)[0]
      ?.replace(/^(create|hire|hiring|we need|looking for)\s+(a|an)?\s*/i, '')
      .trim()
      .replace(/^\w/, (c) => c.toUpperCase()) || 'New role'
  const details = detectPromptDetails(clean)
  const place = locate(clean)
  const years = /(\d+)\s*(?:[–-]|to)\s*(\d+)/.exec(clean)
  const html = [
    `<h2>${escapeHtml(title)}</h2>`,
    `<p>We are looking for a ${escapeHtml(title)}${details.location ? ` to join our team in ${escapeHtml(details.location)}` : ''}. ${escapeHtml(clean)}</p>`,
    '<h3>Responsibilities</h3>',
    '<ul><li>Own the day-to-day work of the role and deliver to agreed timelines.</li><li>Work closely with colleagues across teams to plan, build and improve our services.</li><li>Keep clear records of your work and share progress with your manager each week.</li><li>Spot problems early, suggest fixes and help the team learn from them.</li></ul>',
    '<h3>Requirements</h3>',
    `<ul><li>${details.experience ? `${escapeHtml(details.experience)} of relevant experience.` : 'Relevant experience in a similar role.'}</li><li>Strong written and spoken communication skills.</li><li>Comfortable working with modern tools and learning new ones quickly.</li><li>A degree or equivalent practical experience.</li></ul>`,
  ].join('')
  return {
    jobTitle: title.slice(0, 120),
    jobDescription: html,
    ...(place
      ? { primaryCountry: place.country, primaryState: place.state, primaryCity: place.city }
      : {}),
    ...(years ? { experienceMin: Number(years[1]), experienceMax: Number(years[2]) } : {}),
    ...(details.workType
      ? { locationRequirement: details.workType === 'Onsite' || details.workType === 'On-site' ? 'On-site' : details.workType }
      : {}),
    ...(details.openings ? { openings: Number(details.openings) } : {}),
  }
}

/** Analyzer criteria drafted from step 1 and 2, used when the analyzer is still empty. */
export function draftCriteria(form: CreateJobFormState): CreateJobFormState['criteria'] {
  const location = [form.primaryCity, form.primaryCountry].filter(Boolean)
  const rows = defaultCreateJobForm.criteria.filter(
    (row) => !(row.id === 'industry' && !form.industry) && !(row.id === 'location' && location.length === 0),
  )
  return rows.map((row) => {
    if (row.id === 'jobTitle')
      return { ...row, value: form.jobTitle, tags: jobTitleAnalyzerTags(form.jobTitle).slice(0, 1) }
    if (row.id === 'industry')
      return { ...row, value: form.industry, tags: form.industry ? [form.industry] : [] }
    if (row.id === 'location') return { ...row, value: location.join(', '), tags: location }
    if (row.id === 'duties') return { ...row, value: htmlToText(form.jobDescription).slice(0, 220) }
    return row
  })
}

/* ------------------------------------------------------------------ */
/* Validation                                                          */
/* ------------------------------------------------------------------ */

export function validateJobInformation(form: CreateJobFormState): CreateStepErrors {
  const errors: CreateStepErrors = {}
  if (form.method === 'copy' && !form.sourceJobId) errors.sourceJobId = 'Choose the job to copy.'
  if (!form.jobReqId.trim()) errors.jobReqId = 'Enter the Job Req ID.'
  if (!form.jobTitle.trim()) errors.jobTitle = 'Enter the job title.'
  const words = countWords(form.jobDescription)
  if (words === 0) errors.jobDescription = 'Enter the job description.'
  else if (words < JD_MIN_WORDS)
    errors.jobDescription = `Add more detail: the job description has ${words} ${words === 1 ? 'word' : 'words'}, at least ${JD_MIN_WORDS} are needed.`
  else if (htmlToText(form.jobDescription).length > JD_MAX_CHARS)
    errors.jobDescription = `Keep the job description under ${JD_MAX_CHARS.toLocaleString('en-GB')} characters.`
  return errors
}

export function validateJobDetails(form: CreateJobFormState, today = new Date()): DetailsStepErrors {
  const errors: DetailsStepErrors = {}
  if (!form.primaryCountry) errors.primaryCountry = 'Select a country.'
  else if (statesOf(form.primaryCountry).length && !form.primaryState) errors.primaryState = 'Select a state.'
  else if (citiesOf(form.primaryCountry, form.primaryState).length && !form.primaryCity) errors.primaryCity = 'Select a city.'
  if (!form.jobRadius) errors.jobRadius = 'Select a job radius.'
  const todayIso = today.toISOString().slice(0, 10)
  if (!form.jobExpiryDate) errors.jobExpiryDate = 'Select the job expiry date.'
  else if (form.jobExpiryDate < todayIso) errors.jobExpiryDate = 'The expiry date can’t be in the past.'
  if (!form.jobCategory) errors.jobCategory = 'Select a job category.'
  if (!form.jobType) errors.jobType = 'Select a job type.'
  if (!Number.isInteger(form.openings) || form.openings < 1) errors.openings = 'Enter at least 1 opening.'
  else if (form.openings > 999) errors.openings = 'Enter 999 or fewer openings.'
  return errors
}
