import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { PartyPopper } from 'lucide-react'
import {
  AuthLayout,
  BrandLogo,
  MarketingPanel,
  RecruiterSignUpForm,
  VerifyEmailForm,
  type RecruiterSignUpValues,
} from '../components/auth'
import { Button, HelpButton, HelpFeedbackModal } from '../components/ui'
import { FREE_CREDITS, createNewAccount, workspaceLoginUrl } from '../lib/newAccount'
import { usePageTitle } from '../lib/usePageTitle'

type Step = 'form' | 'verify' | 'ready'

const SIGN_UP_HELP = [
  {
    question: 'Which email should I use?',
    answer: 'Use your work email. We send a 6-digit code there to check it is yours.',
  },
  {
    question: 'I did not get the code',
    answer: 'Check your spam folder. After 60 seconds you can ask for a new code, or change the email.',
  },
  {
    question: 'I already have an account',
    answer: 'Select “Sign In” under the form and sign in with your email and password.',
  },
]

const PAGE_TITLES: Record<Step, string> = {
  form: 'Sign up',
  verify: 'Check your email',
  ready: 'Your workspace is ready',
}

/**
 * Recruiter sign-up, opened from the website's “Sign up” link.
 * Flow: sign up → check your email (6-digit code) → workspace ready →
 * set password (/set-password) → sign in → welcome credits popup.
 */
export function RegisterPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState<Step>('form')
  const [values, setValues] = useState<RecruiterSignUpValues | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isHelpOpen, setIsHelpOpen] = useState(false)

  usePageTitle(PAGE_TITLES[step])

  async function handleSignUp(next: RecruiterSignUpValues) {
    setIsSubmitting(true)
    try {
      await new Promise((resolve) => window.setTimeout(resolve, 450))
      console.info('recruiter sign up — verification code sent', { email: next.email })
      setValues(next)
      setStep('verify')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleVerify(code: string) {
    if (!values) return
    setIsSubmitting(true)
    try {
      await new Promise((resolve) => window.setTimeout(resolve, 500))
      console.info('email verified', { email: values.email, codeLength: code.length })
      createNewAccount({ email: values.email, fullName: values.fullName, companyName: values.companyName })
      setStep('ready')
    } finally {
      setIsSubmitting(false)
    }
  }

  const loginUrl = values ? workspaceLoginUrl(values.companyName) : ''

  return (
    <>
      <AuthLayout marketing={<MarketingPanel />}>
        <div className="flex min-h-full flex-col px-6 py-5 sm:px-10 lg:px-16">
          <div className="flex items-center justify-between gap-4">
            <a href="/website/index.html" aria-label="SparXs website">
              <BrandLogo className="justify-start" />
            </a>
            <HelpButton onClick={() => setIsHelpOpen(true)} />
          </div>

          <div className="mx-auto flex w-full max-w-[22.5rem] flex-1 flex-col justify-center py-8">
            {step === 'form' ? (
              <RecruiterSignUpForm
                initialValues={values ?? undefined}
                onSubmit={handleSignUp}
                onSignIn={() => navigate('/login')}
                isSubmitting={isSubmitting}
              />
            ) : null}

            {step === 'verify' && values ? (
              <VerifyEmailForm
                email={values.email}
                onVerify={handleVerify}
                onResend={() => console.info('verification code re-sent', { email: values.email })}
                onChangeEmail={() => setStep('form')}
                isSubmitting={isSubmitting}
              />
            ) : null}

            {step === 'ready' && values ? (
              <div className="flex flex-col items-center text-center" role="status" aria-live="polite">
                <div className="mb-6 flex size-16 items-center justify-center rounded-2xl bg-surface-soft ring-1 ring-line">
                  <PartyPopper className="size-8 text-[var(--sx-action)]" strokeWidth={1.75} aria-hidden="true" />
                </div>
                <h1 className="text-[2rem] font-bold leading-tight tracking-tight text-brand-800">
                  Your workspace is ready!
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  Welcome, {values.companyName}.
                </p>
                <p className="mt-4 text-sm leading-relaxed text-muted">
                  We have put {FREE_CREDITS} free credits in your workspace to get you started. No card
                  needed.
                </p>

                <Button
                  type="button"
                  variant="primary"
                  size="lg"
                  fullWidth
                  className="mt-7"
                  onClick={() => navigate(`/set-password?email=${encodeURIComponent(values.email)}`)}
                >
                  Set your password and sign in
                </Button>

                <p className="mt-6 text-sm leading-relaxed text-muted">
                  Your sign-in address:{' '}
                  <Link
                    to="/login"
                    className="break-all font-medium text-accent-500 underline underline-offset-2 transition-colors hover:text-accent-400"
                  >
                    {loginUrl}
                  </Link>
                </p>
                <p className="mt-4 text-xs leading-relaxed text-muted">
                  We also emailed the link to <span className="break-all">{values.email}</span>. It works for
                  7 days. A new address can take a few minutes to open.
                </p>
              </div>
            ) : null}
          </div>
        </div>
      </AuthLayout>

      <HelpFeedbackModal
        open={isHelpOpen}
        topics={SIGN_UP_HELP}
        topicsTitle="Common sign-up questions"
        onClose={() => setIsHelpOpen(false)}
        onSubmit={async (payload) => {
          console.info('feedback submit', payload)
        }}
      />
    </>
  )
}
