/**
 * Demo store for a recruiter account created through the website sign-up flow:
 * sign up → verify email code → workspace ready → set password → sign in → welcome credits.
 * Kept in sessionStorage (like the rest of the demo auth); there is no backend.
 */

const ACCOUNT_KEY = 'rst_new_account'
const WELCOME_KEY = 'rst_show_welcome_credits'

/** Free credits put in a new workspace. */
export const FREE_CREDITS = 10

export type NewAccount = {
  email: string
  fullName: string
  companyName: string
  password: string | null
  /** True until the first sign-in has shown the welcome credits popup. */
  welcomePending: boolean
}

function read(): NewAccount | null {
  if (typeof sessionStorage === 'undefined') return null
  try {
    const raw = sessionStorage.getItem(ACCOUNT_KEY)
    return raw ? (JSON.parse(raw) as NewAccount) : null
  } catch {
    return null
  }
}

function write(account: NewAccount) {
  sessionStorage.setItem(ACCOUNT_KEY, JSON.stringify(account))
}

export function getNewAccount() {
  return read()
}

export function createNewAccount(details: { email: string; fullName: string; companyName: string }) {
  write({
    email: details.email.trim().toLowerCase(),
    fullName: details.fullName.trim(),
    companyName: details.companyName.trim(),
    password: null,
    welcomePending: true,
  })
}

export function setNewAccountPassword(email: string, password: string) {
  const account = read()
  if (!account || account.email !== email.trim().toLowerCase()) return false
  write({ ...account, password })
  return true
}

export function isNewAccountEmail(email: string) {
  const account = read()
  return Boolean(account && account.email === email.trim().toLowerCase())
}

/** Checks sign-in details against the new account (if any). */
export function authenticateNewAccount(email: string, password: string) {
  const account = read()
  return Boolean(
    account?.password &&
      account.email === email.trim().toLowerCase() &&
      account.password === password,
  )
}

/** Called after a successful sign-in: queues the welcome popup once. */
export function queueWelcomeIfNew(email: string) {
  const account = read()
  if (!account || account.email !== email.trim().toLowerCase() || !account.welcomePending) return
  write({ ...account, welcomePending: false })
  sessionStorage.setItem(WELCOME_KEY, '1')
}

export function shouldShowWelcome() {
  return typeof sessionStorage !== 'undefined' && sessionStorage.getItem(WELCOME_KEY) === '1'
}

export function dismissWelcome() {
  sessionStorage.removeItem(WELCOME_KEY)
}

/** "SparXs Demo Company" → "sparxs-demo-company". */
export function workspaceSlug(companyName: string) {
  return (
    companyName
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'workspace'
  )
}

export function workspaceLoginUrl(companyName: string) {
  return `https://${workspaceSlug(companyName)}-dev.sparxs.si/login`
}
