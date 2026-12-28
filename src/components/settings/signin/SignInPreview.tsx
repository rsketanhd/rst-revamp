import { useState } from 'react'
import { PROVIDER_TYPES, type IdentityProvider, type SsoSettings } from '../../../data/signIn'
import { cn } from '../../../lib/cn'
import { Section } from '../billing/shared'
import { PreviewButton, PreviewField, PreviewFrame } from './shared'

type Persona = 'domain' | 'keeps' | 'other' | 'new'

const PERSONAS: Array<{ value: Persona; label: string }> = [
  { value: 'domain', label: 'On your domain' },
  { value: 'keeps', label: 'Keeps a password' },
  { value: 'other', label: 'Other domain' },
  { value: 'new', label: 'New person' },
]

type Screen = { title: string; text: string; password: boolean; sso: boolean }

const PASSWORD_ONLY = { password: true, sso: false }

function screenFor(persona: Persona, settings: SsoSettings, name: string | undefined): Screen {
  const ssoOn = settings.mode !== 'password' && name !== undefined
  if (persona === 'new') {
    return ssoOn && settings.createUsers
      ? {
          title: 'They get an account',
          text: `The first time they sign in with ${name}, their account is created.`,
          password: false,
          sso: true,
        }
      : {
          title: 'They need an invite first',
          text: 'Add them in User Management. Signing in doesn’t create an account.',
          password: false,
          sso: false,
        }
  }
  if (!ssoOn) return { title: 'They use a password', text: 'Single sign-on is off.', ...PASSWORD_ONLY }
  if (persona === 'other') {
    return { title: 'They use a password', text: 'Their domain has no provider.', ...PASSWORD_ONLY }
  }
  if (settings.mode === 'either') {
    return {
      title: 'They choose',
      text:
        persona === 'domain'
          ? `${name} or a password, whichever they prefer.`
          : `${name} or a password. The exception only matters when SSO is required.`,
      password: true,
      sso: true,
    }
  }
  return persona === 'domain'
    ? { title: `They use ${name}`, text: 'The password field is gone.', password: false, sso: true }
    : { title: 'They use a password', text: 'You allowed them to keep it.', ...PASSWORD_ONLY }
}

/** The sign-in screen for each kind of person, with the option chosen above. */
export function SignInPreview({ settings, provider }: { settings: SsoSettings; provider?: IdentityProvider }) {
  const [persona, setPersona] = useState<Persona>('domain')
  const name = provider ? PROVIDER_TYPES[provider.type].short : undefined
  const screen = screenFor(persona, settings, name)
  const domain = provider?.domain ?? 'company.com'
  const email = persona === 'other' ? 'sam@example.org' : persona === 'new' ? `alex@${domain}` : `sam@${domain}`

  return (
    <Section title="What people see when they sign in" description="Follows the option you chose above.">
      <div className="mt-4 grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="min-w-0">
          <div role="group" aria-label="Show the screen for" className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {PERSONAS.map((item) => (
              <button
                key={item.value}
                type="button"
                aria-pressed={persona === item.value}
                onClick={() => setPersona(item.value)}
                className={cn(
                  'h-10 rounded-md border px-3 text-sm font-semibold text-[var(--sx-neutral-900)] transition-colors',
                  persona === item.value
                    ? 'border-[var(--sx-neutral-900)] bg-[var(--sx-neutral-50)]'
                    : 'border-[var(--sx-neutral-300)] bg-white hover:bg-[var(--sx-neutral-50)]',
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="mt-4 text-sm" aria-live="polite">
            <p className="font-semibold text-[var(--sx-neutral-900)]">{screen.title}</p>
            <p className="mt-0.5 text-[var(--sx-neutral-600)]">{screen.text}</p>
          </div>
        </div>

        <PreviewFrame title="Sign in">
          <PreviewField>{email}</PreviewField>
          {screen.password ? (
            <>
              <PreviewField>Password</PreviewField>
              <PreviewButton>Sign in</PreviewButton>
            </>
          ) : null}
          {screen.password && screen.sso ? <p className="text-center text-[var(--sx-neutral-600)]">or</p> : null}
          {screen.sso ? <PreviewButton outline={screen.password}>Sign in with {name}</PreviewButton> : null}
          {!screen.password && !screen.sso ? (
            <p className="rounded-md bg-[var(--sx-warning-50)] px-3 py-2.5 text-[var(--sx-warning-700)]">
              There is no account for this email. Ask your admin for an invite.
            </p>
          ) : null}
        </PreviewFrame>
      </div>
    </Section>
  )
}
