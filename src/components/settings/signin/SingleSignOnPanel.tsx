import { useState, type ReactNode } from 'react'
import { ChevronDown, ChevronRight, Plus, Search } from 'lucide-react'
import {
  Collapse,
  DataTable,
  DataTableBody,
  DataTableEmpty,
  DataTableHead,
  DataTableRow,
  DataTableTd,
  DataTableTh,
  Pagination,
  SegmentedControl,
  Switch,
  toast,
  MetricCard,
} from '../../ui'
import {
  MAX_PROVIDERS,
  PROVIDER_TYPES,
  RECENT_SSO_SIGN_INS,
  SSO_PEOPLE,
  isSameSettings,
  peopleOnDomain,
  providerFor,
  signInActions,
  signInMethod,
  useSignIn,
  type IdentityProvider,
  type SessionLength,
  type SignInMethod,
  type SsoMode,
} from '../../../data/signIn'
import { cn } from '../../../lib/cn'
import { SettingsPanel } from '../SettingsPanel'
import { BillingLink, OutlineButton, Section, Tag, peopleLabel } from '../billing/shared'
import { ConfirmModal } from '../billing/ConfirmModal'
import { ProviderPanel } from './ProviderPanel'
import { SignInActivity } from './SignInActivity'
import { SignInPreview } from './SignInPreview'
import { OptionCard, ResultNote, SaveBar, SettingRow } from './shared'

const PAGE_SIZE = 8

const MODE_STATUS: Record<SsoMode, string> = {
  password: 'Off: password only',
  either: 'On: SSO or password',
  required: 'On: SSO required',
}

const METHOD_TAG: Record<SignInMethod, { label: string; tone: 'purple' | 'green' | 'amber' }> = {
  either: { label: 'Password or SSO', tone: 'purple' },
  sso: { label: 'SSO only', tone: 'green' },
  password: { label: 'Password', tone: 'amber' },
}

const CHANGES: Record<`${SignInMethod}-${SignInMethod}`, string> = {
  'either-either': 'No change',
  'sso-sso': 'No change',
  'password-password': 'No change',
  'either-sso': 'Can’t use a password anymore',
  'either-password': 'Can’t use SSO anymore',
  'password-either': 'Can also use SSO',
  'password-sso': 'Has to use SSO',
  'sso-either': 'Can use a password again',
  'sso-password': 'Goes back to a password',
}

const SESSION_OPTIONS: Array<{ value: SessionLength; label: string }> = [
  { value: '8h', label: '8 hours' },
  { value: '24h', label: '24 hours' },
  { value: '7d', label: '7 days' },
  { value: '30d', label: '30 days' },
]

type DomainFilter = 'all' | 'mine' | 'other'

/** Platform Administration → Single Sign-On. */
export function SingleSignOnPanel() {
  const { providers, sso: saved, ssoDraft: draft } = useSignIn()
  const [panel, setPanel] = useState<{ open: boolean; provider: IdentityProvider | null; key: number }>({
    open: false,
    provider: null,
    key: 0,
  })
  const [confirming, setConfirming] = useState(false)

  const verified = providers.filter((provider) => provider.verified)
  const unverified = providers.length - verified.length
  const onDomain = SSO_PEOPLE.filter((item) => providerFor(item.email, providers)).length
  const others = SSO_PEOPLE.length - onDomain
  // With several providers the name differs per domain
  const providerName = verified.length === 1 ? PROVIDER_TYPES[verified[0].type].short : 'SSO'

  // What "SSO required" means, also while another option is chosen
  const mustUseSso = SSO_PEOPLE.filter(
    (item) => signInMethod(item.email, { ...draft, mode: 'required' }, providers) === 'sso',
  ).length
  const keepPassword = SSO_PEOPLE.length - mustUseSso
  const keepLabel = `${keepPassword} ${keepPassword === 1 ? 'keeps' : 'keep'}`

  const openPanel = (provider: IdentityProvider | null) =>
    setPanel((current) => ({ open: true, provider, key: current.key + 1 }))

  function save() {
    signInActions.saveSso()
    setConfirming(false)
    toast.success('Sign-in settings saved.', { title: 'Single sign-on' })
  }

  const isLastVerified = panel.provider?.verified === true && verified.length === 1
  const removeBlocked =
    isLastVerified && (saved.mode !== 'password' || draft.mode !== 'password')
      ? 'This is your only working provider. Save “Password only” first, then remove it.'
      : undefined

  const canUseSso =
    saved.mode === 'password'
      ? 'SSO is off'
      : saved.mode === 'either'
        ? 'They can also use a password'
        : 'They must use SSO, except people you allow'

  const result =
    draft.mode === 'password'
      ? `All ${SSO_PEOPLE.length} people use a password. Single sign-on is off.`
      : draft.mode === 'either'
        ? `${peopleLabel(onDomain)} can use ${providerName} or a password.${
            others > 0 ? ` ${others} use a password only, because their domain has no provider.` : ''
          }`
        : `${peopleLabel(mustUseSso)} must use ${providerName}. ${
            keepPassword === 0
              ? 'Nobody keeps a password.'
              : `${keepLabel} a password, because their domain has no provider or you allowed it.`
          }`

  const sameAccess =
    draft.mode === saved.mode && String(draft.passwordAllowed) === String(saved.passwordAllowed)

  return (
    <SettingsPanel
      title="Single sign-on"
      description="Let your team sign in with their work account."
      actions={<Tag tone={saved.mode === 'password' ? 'grey' : 'green'}>{MODE_STATUS[saved.mode]}</Tag>}
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="SSO sign-ins" value={RECENT_SSO_SIGN_INS.length}>
          In the last 30 days
        </Stat>
        <Stat label="People who can use SSO" value={saved.mode === 'password' ? 0 : onDomain} of={SSO_PEOPLE.length}>
          {canUseSso}
        </Stat>
        <Stat label="Providers" value={providers.length} of={MAX_PROVIDERS}>
          {providers.length === 0 ? 'None connected' : unverified > 0 ? `${unverified} to verify` : 'All working'}
        </Stat>
        <Stat label="Blocked sign-ins" value={0}>
          Nothing blocked
        </Stat>
      </div>

      <Section
        title="Identity provider"
        description="Your team signs in with their work account. Connect Microsoft, Google, Okta, SAML and more."
        aside={
          <OutlineButton disabled={providers.length >= MAX_PROVIDERS} onClick={() => openPanel(null)}>
            <Plus className="size-4" aria-hidden="true" />
            Add provider
          </OutlineButton>
        }
      >
        <ul className="mt-4 flex flex-col gap-3">
          {providers.map((provider) => (
            <ProviderCard key={provider.id} provider={provider} onEdit={() => openPanel(provider)} />
          ))}
          {providers.length === 0 ? (
            <li className="rounded-xl border border-dashed border-[var(--sx-neutral-300)] p-6 text-center text-sm text-[var(--sx-neutral-600)]">
              No provider connected. Add one to turn on single sign-on.
            </li>
          ) : null}
        </ul>
        <SeveralProviders />
      </Section>

      <Section
        title="How your team signs in"
        description="Applies to everyone in your company. Candidates aren’t affected."
      >
        <fieldset className="mt-4 min-w-0">
          <legend className="sr-only">How your team signs in</legend>
          <div className="grid grid-cols-1 gap-3 xl:grid-cols-3">
            <OptionCard
              name="sso-mode"
              title="Password only"
              tag={<Tag>Default</Tag>}
              text="Single sign-on is off."
              strong={`All ${SSO_PEOPLE.length} use a password`}
              checked={draft.mode === 'password'}
              onSelect={() => signInActions.editSso({ mode: 'password' })}
            />
            <OptionCard
              name="sso-mode"
              title="SSO or password"
              text="People choose. Good while you roll it out."
              strong={`${onDomain} can use SSO`}
              checked={draft.mode === 'either'}
              disabled={verified.length === 0 && draft.mode !== 'either'}
              onSelect={() => signInActions.editSso({ mode: 'either' })}
            />
            <OptionCard
              name="sso-mode"
              title="SSO required"
              text="Password is off, except for people you allow."
              strong={`${mustUseSso} must use SSO, ${keepLabel} a password`}
              checked={draft.mode === 'required'}
              disabled={verified.length === 0 && draft.mode !== 'required'}
              onSelect={() => signInActions.editSso({ mode: 'required' })}
            />
          </div>
        </fieldset>
        <div className="mt-4">
          <ResultNote title={sameAccess ? 'This is your setting today' : 'When you save this'}>{result}</ResultNote>
        </div>

        <p className="mb-2.5 mt-5 text-sm font-semibold text-[var(--sx-neutral-900)]">Where each email address goes</p>
        <ul className="grid grid-cols-1 gap-3 xl:grid-cols-2">
          {draft.mode === 'password'
            ? null
            : verified.map((provider) => (
                <Route
                  key={provider.id}
                  from={`@${provider.domain}`}
                  to={`${PROVIDER_TYPES[provider.type].short}${draft.mode === 'either' ? ' or password' : ''}`}
                />
              ))}
          <Route
            from={draft.mode === 'password' || verified.length === 0 ? 'Every domain' : 'Any other domain'}
            to="Password"
          />
        </ul>
      </Section>

      <WhoSignsIn onDomain={onDomain} others={others} />

      <Section title="New people and sessions">
        <SettingRow
          title="Matched by email address"
          text="Role and permissions always come from User Management, never from your provider. Inactive people stay blocked."
        >
          <BillingLink underline to="user-management">
            Open User Management
          </BillingLink>
        </SettingRow>
        <SettingRow
          title="Create users automatically"
          text="When on, anyone on your domain gets an account the first time they sign in. New accounts could use up paid seats."
        >
          <Switch
            aria-label="Create users automatically"
            checked={draft.createUsers}
            onCheckedChange={(createUsers) => signInActions.editSso({ createUsers })}
          />
        </SettingRow>
        <SettingRow
          title="Stay signed in for"
          text={`After this, people sign in again. Signing out here doesn’t sign them out of ${
            providerName === 'SSO' ? 'their provider' : providerName
          }.`}
        >
          <SegmentedControl
            aria-label="Stay signed in for"
            value={draft.session}
            options={SESSION_OPTIONS}
            onChange={(session) => signInActions.editSso({ session })}
          />
        </SettingRow>
      </Section>

      <SaveBar
        changed={!isSameSettings(saved, draft)}
        saveLabel="Save sign-in settings"
        onDiscard={signInActions.discardSso}
        onSave={() => (draft.mode === 'required' && saved.mode !== 'required' ? setConfirming(true) : save())}
      />

      <SignInPreview settings={draft} provider={verified[0]} />

      <SignInActivity />

      <ProviderPanel
        key={panel.key}
        open={panel.open}
        provider={panel.provider}
        providers={providers}
        removeBlocked={removeBlocked}
        onClose={() => setPanel((current) => ({ ...current, open: false }))}
      />
      <ConfirmModal
        open={confirming}
        title="Require SSO?"
        confirmLabel="Require SSO"
        onClose={() => setConfirming(false)}
        onConfirm={save}
      >
        <p className="text-sm leading-relaxed text-[var(--sx-neutral-600)]">
          {peopleLabel(mustUseSso)} won’t be able to sign in with a password anymore.{' '}
          {keepPassword > 0
            ? `${keepPassword} will keep one, so someone can still get in if your provider is down.`
            : 'Nobody will keep one, so no one can get in if your provider is down. Consider letting an admin keep a password.'}
        </p>
      </ConfirmModal>
    </SettingsPanel>
  )
}

function Stat({ label, value, of, children }: { label: string; value: number; of?: number; children: ReactNode }) {
  return (
    <MetricCard
      label={label}
      value={value}
      suffix={of === undefined ? undefined : `of ${of}`}
      hint={children}
    />
  )
}

function ProviderCard({ provider, onEdit }: { provider: IdentityProvider; onEdit: () => void }) {
  const type = PROVIDER_TYPES[provider.type]
  return (
    <li className="rounded-xl border border-[var(--sx-neutral-200)] p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3.5">
          <span
            className="grid size-10 shrink-0 place-items-center rounded-lg bg-[var(--sx-neutral-900)] text-sm font-bold text-white"
            aria-hidden="true"
          >
            {type.label.charAt(0)}
          </span>
          <div className="min-w-0 text-sm">
            <p className="flex flex-wrap items-center gap-2 font-semibold text-[var(--sx-neutral-900)]">
              {type.label} {provider.verified ? <Tag tone="green">Working</Tag> : <Tag tone="amber">Not in use yet</Tag>}
            </p>
            <p className="mt-0.5 text-[var(--sx-neutral-600)]">{type.protocol}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {provider.verified ? (
            <OutlineButton
              className="!border-[var(--sx-neutral-300)]"
              aria-label={`Test ${type.label}`}
              onClick={() => toast.success('The connection works.', { title: type.label })}
            >
              Test
            </OutlineButton>
          ) : (
            <OutlineButton
              aria-label={`Verify ${provider.domain}`}
              onClick={() => {
                signInActions.verifyProvider(provider.id)
                toast.success(`${provider.domain} is verified.`, { title: type.label })
              }}
            >
              Verify domain
            </OutlineButton>
          )}
          <OutlineButton className="!border-[var(--sx-neutral-300)]" aria-label={`Edit connection to ${type.label}`} onClick={onEdit}>
            Edit connection
          </OutlineButton>
        </div>
      </div>
      <dl className="mt-4 grid grid-cols-1 gap-4 border-t border-[var(--sx-neutral-100)] pt-4 text-sm sm:grid-cols-3">
        <div className="min-w-0">
          <dt className="text-[13px] text-[var(--sx-neutral-600)]">Domain</dt>
          <dd className="mt-1 flex flex-wrap items-center gap-2 font-semibold text-[var(--sx-neutral-900)] [overflow-wrap:anywhere]">
            {provider.domain}{' '}
            {provider.verified ? <Tag tone="green">Verified</Tag> : <Tag tone="amber">Not verified</Tag>}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="text-[13px] text-[var(--sx-neutral-600)]">People on this domain</dt>
          <dd className="mt-1 font-semibold tabular-nums text-[var(--sx-neutral-900)]">{peopleOnDomain(provider.domain)}</dd>
        </div>
        <div className="min-w-0">
          <dt className="text-[13px] text-[var(--sx-neutral-600)]">Last sign-in</dt>
          <dd className="mt-1 font-semibold text-[var(--sx-neutral-900)]">{provider.lastSignIn}</dd>
        </div>
      </dl>
    </li>
  )
}

function SeveralProviders() {
  const [open, setOpen] = useState(false)
  return (
    <div className="mt-3 rounded-xl border border-[var(--sx-neutral-200)]">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className="flex w-full items-center justify-between gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold text-[var(--sx-neutral-900)] hover:bg-[var(--sx-neutral-50)]"
      >
        How do several providers work together?
        <ChevronDown className={cn('size-4 shrink-0 transition-transform', open && 'rotate-180')} aria-hidden="true" />
      </button>
      <Collapse open={open}>
        <ul className="list-disc space-y-1.5 pb-4 pl-9 pr-4 text-sm text-[var(--sx-neutral-600)]">
          <li>Each email domain goes to one provider, so people never have to pick.</li>
          <li>A provider is used only after you verify its domain.</li>
          <li>People on any other domain sign in with a password.</li>
          <li>You can connect up to {MAX_PROVIDERS} providers.</li>
        </ul>
      </Collapse>
    </div>
  )
}

function Route({ from, to }: { from: string; to: string }) {
  return (
    <li className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1 rounded-lg border border-[var(--sx-neutral-200)] px-4 py-3 text-sm">
      <span className="min-w-0 text-[var(--sx-neutral-900)] [overflow-wrap:anywhere]">{from}</span>
      <ChevronRight className="size-4 shrink-0 text-[var(--sx-neutral-600)]" role="img" aria-label="goes to" />
      <span className="font-semibold text-[var(--sx-neutral-900)]">{to}</span>
    </li>
  )
}

/** Everyone's sign-in method with the option chosen above, saved or not. */
function WhoSignsIn({ onDomain, others }: { onDomain: number; others: number }) {
  const { providers, sso: saved, ssoDraft: draft } = useSignIn()
  const [filter, setFilter] = useState<DomainFilter>('all')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)

  const people = SSO_PEOPLE.map((item) => {
    const method = signInMethod(item.email, draft, providers)
    return {
      ...item,
      method,
      hasProvider: Boolean(providerFor(item.email, providers)),
      change: CHANGES[`${signInMethod(item.email, saved, providers)}-${method}`],
    }
  })
  const count = (method: SignInMethod) => people.filter((item) => item.method === method).length
  const query = search.trim().toLowerCase()
  const rows = people.filter(
    (item) =>
      (filter === 'all' || (filter === 'mine') === item.hasProvider) &&
      `${item.name} ${item.email} ${item.role}`.toLowerCase().includes(query),
  )
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE))
  const current = Math.min(page, pages)
  const start = (current - 1) * PAGE_SIZE

  function toggleAllowed(email: string) {
    const allowed = draft.passwordAllowed
    signInActions.editSso({
      // Sorted, so allowing the same people in another order is not a change
      passwordAllowed: allowed.includes(email) ? allowed.filter((item) => item !== email) : [...allowed, email].sort(),
    })
  }

  return (
    <Section
      title="Who signs in how"
      description="Updates as you choose an option above."
      aside={
        <BillingLink underline to="user-management">
          Manage in User Management
        </BillingLink>
      }
    >
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          { label: 'Password or SSO', value: count('either') },
          { label: 'SSO only', value: count('sso') },
          { label: 'Password only', value: count('password') },
        ].map((item) => (
          <MetricCard key={item.label} label={item.label} value={item.value} />
        ))}
      </div>

      <div className="my-4 flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl
          aria-label="Filter people by domain"
          value={filter}
          options={[
            { value: 'all', label: `All ${SSO_PEOPLE.length}` },
            { value: 'mine', label: `On your domain ${onDomain}` },
            { value: 'other', label: `Other domains ${others}` },
          ]}
          onChange={(value) => {
            setFilter(value)
            setPage(1)
          }}
        />
        <div className="relative w-full sm:w-60">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--sx-neutral-600)]"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Find a person"
            placeholder="Find a person"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPage(1)
            }}
            className="h-10 w-full rounded-md border border-[var(--sx-neutral-300)] bg-white pl-9 pr-3 text-sm text-[var(--sx-neutral-900)] outline-none transition-colors placeholder:text-[var(--sx-neutral-600)] focus:border-[var(--sx-neutral-900)] focus:ring-2 focus:ring-[var(--sx-neutral-900)]/10"
          />
        </div>
      </div>

      <DataTable
        minWidthClassName="min-w-[46rem]"
        footer={
          <>
            <p className="text-sm text-[var(--sx-neutral-600)]" aria-live="polite">
              {rows.length === 0
                ? '0 people'
                : `${start + 1} to ${Math.min(start + PAGE_SIZE, rows.length)} of ${peopleLabel(rows.length)}`}
            </p>
            {pages > 1 ? <Pagination page={current} totalPages={pages} onPageChange={setPage} /> : null}
          </>
        }
      >
        <DataTableHead className="bg-[var(--sx-neutral-50)]">
          <DataTableTh className="w-[36%] !py-2.5">Person</DataTableTh>
          <DataTableTh className="w-[16%] !py-2.5">Role</DataTableTh>
          <DataTableTh className="w-[18%] !py-2.5">Signs in with</DataTableTh>
          <DataTableTh className="!py-2.5">What changes</DataTableTh>
        </DataTableHead>
        <DataTableBody>
          {rows.length === 0 ? (
            <DataTableEmpty colSpan={4}>No people match your search.</DataTableEmpty>
          ) : (
            rows.slice(start, start + PAGE_SIZE).map((item) => (
              <DataTableRow key={item.email} className="border-b border-[var(--sx-neutral-100)] last:border-b-0">
                <DataTableTd className="!py-3">
                  <span className="block font-semibold text-[var(--sx-neutral-900)]">{item.name}</span>
                  <span className="block text-xs text-[var(--sx-neutral-600)]">{item.email}</span>
                </DataTableTd>
                <DataTableTd className="!py-3">{item.role}</DataTableTd>
                <DataTableTd className="!py-3">
                  <Tag tone={METHOD_TAG[item.method].tone}>{METHOD_TAG[item.method].label}</Tag>
                </DataTableTd>
                <DataTableTd className="!py-3 !text-[var(--sx-neutral-600)]">
                  {item.change}
                  {draft.mode === 'required' && item.hasProvider ? (
                    <button
                      type="button"
                      aria-label={
                        item.method === 'sso' ? `Let ${item.name} keep a password` : `Require SSO for ${item.name}`
                      }
                      onClick={() => toggleAllowed(item.email)}
                      className="block text-[13px] font-semibold text-[var(--sx-neutral-900)] underline underline-offset-2"
                    >
                      {item.method === 'sso' ? 'Let them keep a password' : 'Require SSO'}
                    </button>
                  ) : null}
                </DataTableTd>
              </DataTableRow>
            ))
          )}
        </DataTableBody>
      </DataTable>
    </Section>
  )
}
