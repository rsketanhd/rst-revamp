/**
 * Single sign-on and candidate sign-in (Settings → Platform Administration).
 * Demo data in a small in-memory store. Edits collect in a draft until saved,
 * so they survive a visit to another page. Everything resets on page reload.
 */
import { useSyncExternalStore } from 'react'

export type SsoMode = 'password' | 'either' | 'required'
export type ProviderTypeId = 'microsoft' | 'google' | 'okta' | 'onelogin' | 'saml'
export type SsoProtocol = 'OpenID Connect' | 'SAML 2.0'

export const PROVIDER_TYPES: Record<ProviderTypeId, { label: string; short: string; protocol: SsoProtocol }> = {
  microsoft: { label: 'Microsoft Entra ID', short: 'Microsoft', protocol: 'OpenID Connect' },
  google: { label: 'Google Workspace', short: 'Google', protocol: 'OpenID Connect' },
  okta: { label: 'Okta', short: 'Okta', protocol: 'OpenID Connect' },
  onelogin: { label: 'OneLogin', short: 'OneLogin', protocol: 'OpenID Connect' },
  saml: { label: 'Other (SAML)', short: 'SAML', protocol: 'SAML 2.0' },
}

export const MAX_PROVIDERS = 5

export type IdentityProvider = {
  id: string
  type: ProviderTypeId
  domain: string
  /** Until the domain is verified nobody is sent to this provider */
  verified: boolean
  /** OpenID Connect only */
  clientId: string
  /** Issuer URL, or the metadata URL for SAML */
  url: string
  lastSignIn: string
}

export type ProviderValues = Pick<IdentityProvider, 'type' | 'domain' | 'clientId' | 'url'>

export type SsoPerson = { name: string; email: string; role: string }

const person = (name: string, role: string, domain = 'recruitmentsmart.com'): SsoPerson => ({
  name,
  role,
  email: `${name.toLowerCase().replace(' ', '.')}@${domain}`,
})

export const SSO_PEOPLE: SsoPerson[] = [
  person('Maya Rao', 'Super User'),
  person('Leah Stone', 'Recruiter', 'example.com'),
  person('Arjun Shah', 'Admin'),
  person('Omar Haddad', 'Collaborator', 'example.com'),
  person('Nina Costa', 'Admin'),
  person('Tom Becker', 'Recruiter', 'example.com'),
  person('Priya Nair', 'Admin'),
  person('Ivy Chen', 'Super User', 'example.com'),
  person('Mia Lopez', 'Recruiter'),
  person('Paul Weber', 'Recruiter'),
  person('Sofia Marin', 'Hiring Manager'),
  person('Daniel Okafor', 'Recruiter'),
  person('Grace Lin', 'Recruiter'),
  person('Hugo Martin', 'Hiring Manager'),
  person('Zara Ahmed', 'Collaborator', 'example.com'),
  person('Kiran Desai', 'Recruiter'),
  person('Elena Petrova', 'Hiring Manager'),
  person('Noah Fischer', 'Recruiter'),
  person('Aisha Khan', 'Collaborator'),
  person('Lucas Moreau', 'Recruiter'),
  person('Emma Clarke', 'Collaborator'),
  person('Ravi Menon', 'Recruiter'),
]

/** Sign-ins per day of December 2026. */
export const SIGN_INS_BY_DAY = [
  { day: 8, sso: 0, password: 15 },
  { day: 9, sso: 0, password: 18 },
  { day: 10, sso: 0, password: 57 },
  { day: 11, sso: 0, password: 9 },
  { day: 12, sso: 0, password: 2 },
  { day: 13, sso: 0, password: 2 },
  { day: 14, sso: 0, password: 14 },
  { day: 15, sso: 1, password: 11 },
  { day: 16, sso: 3, password: 9 },
  { day: 17, sso: 2, password: 4 },
  { day: 18, sso: 1, password: 13 },
  { day: 19, sso: 0, password: 3 },
  { day: 20, sso: 1, password: 3 },
  { day: 21, sso: 0, password: 12 },
]

export const RECENT_SSO_SIGN_INS = [
  { when: '20 Dec, 20:30', name: 'Nina Costa' },
  { when: '18 Dec, 11:34', name: 'Mia Lopez' },
  { when: '17 Dec, 18:05', name: 'Priya Nair' },
  { when: '17 Dec, 15:16', name: 'Arjun Shah' },
  { when: '16 Dec, 15:29', name: 'Mia Lopez' },
  { when: '16 Dec, 13:08', name: 'Priya Nair' },
  { when: '16 Dec, 12:33', name: 'Paul Weber' },
  { when: '15 Dec, 11:53', name: 'Paul Weber' },
]

export type SessionLength = '8h' | '24h' | '7d' | '30d'

export type SsoSettings = {
  mode: SsoMode
  /** Emails that keep a password when SSO is required */
  passwordAllowed: string[]
  createUsers: boolean
  session: SessionLength
}

export type TwoStepMode = 'nobody' | 'optional' | 'every'

export type CandidateSettings = {
  google: boolean
  twoStep: TwoStepMode
  textMessage: boolean
  codeMinutes: string
  lockTries: string
  unlockMinutes: string
  resendSeconds: string
  /** '0' means every sign-in needs a code */
  rememberDays: string
}

export const CODE_DEFAULTS = {
  codeMinutes: '10',
  lockTries: '5',
  unlockMinutes: '15',
  resendSeconds: '30',
  rememberDays: '30',
} satisfies Partial<CandidateSettings>

type SignInState = {
  providers: IdentityProvider[]
  sso: SsoSettings
  ssoDraft: SsoSettings
  candidate: CandidateSettings
  candidateDraft: CandidateSettings
  candidateChanged: { at: string; by: string }
}

const initialSso: SsoSettings = { mode: 'either', passwordAllowed: [], createUsers: false, session: '24h' }
const initialCandidate: CandidateSettings = { google: true, twoStep: 'every', textMessage: true, ...CODE_DEFAULTS }

let state: SignInState = {
  providers: [
    {
      id: 'p1',
      type: 'microsoft',
      domain: 'recruitmentsmart.com',
      verified: true,
      clientId: '00000000-0000-0000-0000-000000000000',
      url: 'https://login.microsoftonline.com/recruitmentsmart.com/v2.0',
      lastSignIn: 'None since you reconnected on 21 Dec',
    },
  ],
  sso: initialSso,
  ssoDraft: initialSso,
  candidate: initialCandidate,
  candidateDraft: initialCandidate,
  candidateChanged: { at: '21 Dec 2026 at 11:31', by: 'Arjun Shah' },
}

const listeners = new Set<() => void>()

function update(patch: Partial<SignInState>) {
  state = { ...state, ...patch }
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const useSignIn = () => useSyncExternalStore(subscribe, () => state)

let nextProvider = 2

function patchProvider(id: string, patch: (provider: IdentityProvider) => Partial<IdentityProvider>) {
  update({
    providers: state.providers.map((provider) =>
      provider.id === id ? { ...provider, ...patch(provider) } : provider,
    ),
  })
}

export const signInActions = {
  editSso: (patch: Partial<SsoSettings>) => update({ ssoDraft: { ...state.ssoDraft, ...patch } }),
  discardSso: () => update({ ssoDraft: state.sso }),
  saveSso: () => update({ sso: state.ssoDraft }),

  editCandidate: (patch: Partial<CandidateSettings>) =>
    update({ candidateDraft: { ...state.candidateDraft, ...patch } }),
  discardCandidate: () => update({ candidateDraft: state.candidate }),
  saveCandidate() {
    const now = new Date()
    const date = now.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
    const time = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
    update({ candidate: state.candidateDraft, candidateChanged: { at: `${date} at ${time}`, by: 'you' } })
  },

  addProvider: (values: ProviderValues) =>
    update({
      providers: [
        ...state.providers,
        { ...values, id: `p${nextProvider++}`, verified: false, lastSignIn: 'None yet' },
      ],
    }),
  /** A changed domain has to be verified again. */
  editProvider: (id: string, values: ProviderValues) =>
    patchProvider(id, (provider) => ({
      ...values,
      verified: provider.verified && provider.domain === values.domain,
    })),
  verifyProvider: (id: string) => patchProvider(id, () => ({ verified: true })),
  removeProvider: (id: string) => update({ providers: state.providers.filter((provider) => provider.id !== id) }),
}

export function isSameSettings<T extends SsoSettings | CandidateSettings>(a: T, b: T) {
  return (Object.keys(a) as Array<keyof T>).every((key) => String(a[key]) === String(b[key]))
}

const domainOf = (email: string) => email.slice(email.indexOf('@') + 1)

/** The verified provider a person is sent to, if their domain has one. */
export function providerFor(email: string, providers: IdentityProvider[]) {
  return providers.find((provider) => provider.verified && provider.domain === domainOf(email))
}

export const peopleOnDomain = (domain: string) =>
  SSO_PEOPLE.filter((item) => domainOf(item.email) === domain).length

export type SignInMethod = 'either' | 'sso' | 'password'

export function signInMethod(email: string, settings: SsoSettings, providers: IdentityProvider[]): SignInMethod {
  if (settings.mode === 'password' || !providerFor(email, providers)) return 'password'
  if (settings.mode === 'either') return 'either'
  return settings.passwordAllowed.includes(email) ? 'password' : 'sso'
}
