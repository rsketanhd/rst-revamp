import { Info, Mail, MessageSquare } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Select, Switch, toast } from '../../ui'
import {
  CODE_DEFAULTS,
  isSameSettings,
  signInActions,
  useSignIn,
  type CandidateSettings,
  type TwoStepMode,
} from '../../../data/signIn'
import { SettingsPanel } from '../SettingsPanel'
import { getSettingsSectionPath } from '../settingsNavConfig'
import { BillingLink, OutlineButton, Section, Tag } from '../billing/shared'
import { OptionCard, PreviewButton, PreviewField, PreviewFrame, ResultNote, SaveBar, SettingRow } from './shared'

const TWO_STEP: Record<
  TwoStepMode,
  { title: string; text: string; today: string; result: string; preview: string }
> = {
  nobody: {
    title: 'Nobody',
    text: 'Candidates only use their password.',
    today: 'Today: Off',
    result: 'Candidates sign in with their password and are never asked for a code.',
    preview: 'Candidates see only this. No code is needed.',
  },
  optional: {
    title: 'Candidates who want it',
    text: 'They can turn it on themselves.',
    today: 'Today: Optional',
    result: 'Only candidates who turned it on in their account are asked for a code.',
    preview: 'Candidates who turned it on see this after their password.',
  },
  every: {
    title: 'Every candidate',
    text: 'They set it up at their next sign-in.',
    today: 'Today: Required',
    result: 'Candidates who haven’t set it up yet will be asked at their next sign-in.',
    preview: 'Every candidate sees this after their password.',
  },
}

const CODE_RULES: Array<{
  field: keyof typeof CODE_DEFAULTS
  title: string
  text: string
  options: Array<{ value: string; label: string }>
}> = [
  {
    field: 'codeMinutes',
    title: 'A code works for',
    text: 'Longer is easier, shorter is safer',
    options: ['5', '10', '15', '30'].map((value) => ({ value, label: `${value} minutes` })),
  },
  {
    field: 'lockTries',
    title: 'Lock the account after',
    text: 'Wrong codes in a row',
    options: ['3', '5', '10'].map((value) => ({ value, label: `${value} tries` })),
  },
  {
    field: 'unlockMinutes',
    title: 'Unlock it after',
    text: 'The candidate can then try again',
    options: [
      { value: '15', label: '15 minutes' },
      { value: '30', label: '30 minutes' },
      { value: '60', label: '1 hour' },
    ],
  },
  {
    field: 'resendSeconds',
    title: 'Allow a new code after',
    text: 'How long candidates wait before they can resend',
    options: ['30', '60', '90'].map((value) => ({ value, label: `${value} seconds` })),
  },
  {
    field: 'rememberDays',
    title: 'Remember a device for',
    text: 'No code needed on that device until then',
    options: [
      { value: '0', label: 'Never' },
      { value: '7', label: '7 days' },
      { value: '30', label: '30 days' },
      { value: '90', label: '90 days' },
    ],
  },
]

const SUBHEAD = 'mb-2.5 text-sm font-semibold text-[var(--sx-neutral-900)]'

/** Platform Administration → Candidate Sign-in. */
export function CandidateSignInPanel() {
  const { candidate: saved, candidateDraft: draft, candidateChanged } = useSignIn()
  const navigate = useNavigate()
  const edit = signInActions.editCandidate
  const twoStepOff = draft.twoStep === 'nobody'
  const atDefaults = CODE_RULES.every((rule) => draft[rule.field] === CODE_DEFAULTS[rule.field])

  return (
    <SettingsPanel title="Candidate sign-in" description="How candidates sign in to your careers portal.">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--sx-neutral-300)] bg-white px-4 py-3.5">
        <div className="flex min-w-0 flex-1 basis-60 items-center gap-3.5 text-sm">
          <Info className="size-5 shrink-0 text-[var(--sx-neutral-900)]" strokeWidth={1.75} aria-hidden="true" />
          <div className="min-w-0">
            <p className="font-semibold text-[var(--sx-neutral-900)]">This is only for candidates</p>
            <p className="mt-0.5 text-[var(--sx-neutral-900)]">Your own team’s sign-in is in Single Sign-On.</p>
          </div>
        </div>
        <OutlineButton
          className="!border-[var(--sx-neutral-300)] !bg-white"
          onClick={() => navigate(getSettingsSectionPath('single-sign-on'))}
        >
          Go to Single Sign-On
        </OutlineButton>
      </div>

      <Section title="Ways to sign in">
        <SettingRow title="Email and password" text="Always available.">
          <Tag>Always on</Tag>
        </SettingRow>
        <SettingRow
          title="Google"
          text="Adds “Continue with Google”. If you turn it off, those candidates use a password instead."
        >
          <Switch
            aria-label="Candidates can sign in with Google"
            checked={draft.google}
            onCheckedChange={(google) => edit({ google })}
          />
        </SettingRow>
      </Section>

      <Section
        title="Two-step sign-in (2FA)"
        description="After their password, candidates enter a code we send them."
        aside={<Tag tone={saved.twoStep === 'nobody' ? 'grey' : 'green'}>{TWO_STEP[saved.twoStep].today}</Tag>}
      >
        <div className="my-5 grid grid-cols-1 gap-6 xl:grid-cols-2">
          <div className="flex min-w-0 flex-col gap-6">
            <fieldset className="min-w-0">
              <legend className={SUBHEAD}>Who needs a code</legend>
              <div className="flex flex-col gap-2.5">
                {(Object.keys(TWO_STEP) as TwoStepMode[]).map((mode) => (
                  <OptionCard
                    key={mode}
                    name="two-step"
                    title={TWO_STEP[mode].title}
                    text={TWO_STEP[mode].text}
                    checked={draft.twoStep === mode}
                    onSelect={() => edit({ twoStep: mode })}
                  />
                ))}
              </div>
            </fieldset>

            <div>
              <p className={SUBHEAD}>How we send the code</p>
              <ul className="divide-y divide-[var(--sx-neutral-100)] rounded-xl border border-[var(--sx-neutral-200)]">
                <li className="flex items-center gap-3 p-4 text-sm">
                  <Mail className="size-5 shrink-0 text-[var(--sx-neutral-600)]" strokeWidth={1.75} aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-[var(--sx-neutral-900)]">Email</p>
                    <p className="text-[13px] text-[var(--sx-neutral-600)]">To the address they sign in with</p>
                  </div>
                  <Tag>Always on</Tag>
                </li>
                <li className="flex items-center gap-3 p-4 text-sm">
                  <MessageSquare className="size-5 shrink-0 text-[var(--sx-neutral-600)]" strokeWidth={1.75} aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-[var(--sx-neutral-900)]">Text message</p>
                    <p className="text-[13px] text-[var(--sx-neutral-600)]">Candidates can choose this instead</p>
                  </div>
                  <Switch
                    aria-label="Candidates can get the code by text message"
                    checked={draft.textMessage}
                    disabled={twoStepOff}
                    onCheckedChange={(textMessage) => edit({ textMessage })}
                  />
                </li>
              </ul>
              <p className="mt-3 text-sm text-[var(--sx-neutral-600)]">
                Each text uses 1 message credit.{' '}
                <BillingLink underline to="talent-crm-campaign">
                  Open SMS Sender
                </BillingLink>
              </p>
            </div>
          </div>

          <div className="min-w-0">
            <p className={SUBHEAD}>What candidates see</p>
            <CandidatePreview settings={draft} />
            <p className="mt-3 text-sm text-[var(--sx-neutral-600)]" aria-live="polite">
              {TWO_STEP[draft.twoStep].preview}
            </p>
          </div>
        </div>
        <ResultNote title={draft.twoStep === saved.twoStep ? 'This is your setting today' : 'When you save this'}>
          {TWO_STEP[draft.twoStep].result}
        </ResultNote>
      </Section>

      <Section
        title="Codes and lockout"
        description={twoStepOff ? 'Not in use while nobody needs a code.' : undefined}
        aside={
          <OutlineButton
            className="!border-[var(--sx-neutral-300)]"
            disabled={twoStepOff || atDefaults}
            onClick={() => edit(CODE_DEFAULTS)}
          >
            Reset to default
          </OutlineButton>
        }
      >
        {CODE_RULES.map((rule) => (
          <SettingRow key={rule.field} title={rule.title} text={rule.text}>
            <div className="w-40">
              <Select
                aria-label={rule.title}
                className="!h-10 disabled:cursor-not-allowed disabled:opacity-60"
                placeholder={null}
                disabled={twoStepOff}
                value={draft[rule.field]}
                options={rule.options}
                onChange={(event) => edit({ [rule.field]: event.target.value })}
              />
            </div>
          </SettingRow>
        ))}
      </Section>

      <SaveBar
        changed={!isSameSettings(saved, draft)}
        saveLabel="Save candidate sign-in"
        onDiscard={signInActions.discardCandidate}
        onSave={() => {
          signInActions.saveCandidate()
          toast.success('Candidate sign-in settings saved.', { title: 'Candidate sign-in' })
        }}
      />
      <p className="text-sm text-[var(--sx-neutral-600)]">
        Last changed on {candidateChanged.at} by {candidateChanged.by}.
      </p>
    </SettingsPanel>
  )
}

function CandidatePreview({ settings }: { settings: CandidateSettings }) {
  if (settings.twoStep === 'nobody') {
    return (
      <PreviewFrame title="Sign in">
        <PreviewField>ella@example.com</PreviewField>
        <PreviewField>Password</PreviewField>
        <PreviewButton>Sign in</PreviewButton>
        {settings.google ? <PreviewButton outline>Continue with Google</PreviewButton> : null}
      </PreviewFrame>
    )
  }
  return (
    <PreviewFrame title="Enter your code">
      <p className="text-[var(--sx-neutral-600)]">
        We sent a code to ella@example.com. It works for {settings.codeMinutes} minutes.
      </p>
      <PreviewField>Your code</PreviewField>
      {settings.rememberDays === '0' ? null : (
        <p className="flex items-center gap-2 text-[13px] text-[var(--sx-neutral-900)]">
          <span className="size-4 shrink-0 rounded border border-[var(--sx-neutral-400)]" aria-hidden="true" />
          Don’t ask on this device for {settings.rememberDays} days
        </p>
      )}
      <PreviewButton>Continue</PreviewButton>
      {settings.textMessage ? (
        <p className="pt-1 text-center font-semibold text-[var(--sx-neutral-900)]">Send it by text instead</p>
      ) : null}
    </PreviewFrame>
  )
}
