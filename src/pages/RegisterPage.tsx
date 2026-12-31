import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CircleCheck } from 'lucide-react'
import {
  AuthLayout,
  BrandLogo,
  MarketingPanel,
  RecruiterSignUpForm,
  type RecruiterSignUpValues,
} from '../components/auth'
import { Button, HelpButton, HelpFeedbackModal } from '../components/ui'
import { usePageTitle } from '../lib/usePageTitle'

/** Seconds the thank-you message shows before moving on to set a password. */
const REDIRECT_SECONDS = 5

const SIGN_UP_HELP = [
  {
    question: 'Which email should I use?',
    answer: 'Use your work email. We send the link to set your password there.',
  },
  {
    question: 'I already have an account',
    answer: 'Select “Sign In” under the form and sign in with your email and password.',
  },
  {
    question: 'I did not get an email',
    answer: 'Check your spam folder, or contact sales@recruitmentsmart.com.',
  },
]

/**
 * Recruiter sign-up, opened from the website's “Sign up” link.
 * Flow: sign up → thank-you message → set password → sign in.
 */
export function RegisterPage() {
  const navigate = useNavigate()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isHelpOpen, setIsHelpOpen] = useState(false)
  const [submitted, setSubmitted] = useState<RecruiterSignUpValues | null>(null)
  const [secondsLeft, setSecondsLeft] = useState(REDIRECT_SECONDS)

  usePageTitle(submitted ? 'Thank you' : 'Sign up')

  const setPasswordUrl = submitted
    ? `/set-password?email=${encodeURIComponent(submitted.email)}`
    : '/set-password'

  useEffect(() => {
    if (!submitted) return
    if (secondsLeft <= 0) {
      navigate(setPasswordUrl, { replace: true })
      return
    }
    const timer = window.setTimeout(() => setSecondsLeft((s) => s - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [submitted, secondsLeft, navigate, setPasswordUrl])

  async function handleSignUp(values: RecruiterSignUpValues) {
    setIsSubmitting(true)
    try {
      await new Promise((resolve) => window.setTimeout(resolve, 450))
      console.info('recruiter sign up', values)
      setSecondsLeft(REDIRECT_SECONDS)
      setSubmitted(values)
    } finally {
      setIsSubmitting(false)
    }
  }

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
            {submitted ? (
              <div className="flex flex-col items-center text-center" role="status" aria-live="polite">
                <div className="mb-8 flex size-[5.5rem] items-center justify-center rounded-2xl bg-surface-soft ring-1 ring-line">
                  <CircleCheck className="size-12 text-[var(--sx-action)]" strokeWidth={1.75} aria-hidden="true" />
                </div>
                <h1 className="text-[1.75rem] font-bold leading-tight tracking-tight text-ink sm:text-[2rem]">
                  Thank you, {submitted.companyName}.
                </h1>
                <p className="mt-3 max-w-[21rem] text-sm leading-relaxed text-muted">
                  Your sign up request has been received. Next, set a password for{' '}
                  <span className="font-medium text-ink">{submitted.email}</span> to finish creating your
                  Recruiter account.
                </p>
                <p className="mt-6 text-sm text-muted">
                  Taking you to set your password in {secondsLeft}s…
                </p>
                <Button
                  type="button"
                  variant="primary"
                  size="lg"
                  fullWidth
                  className="mt-4"
                  onClick={() => navigate(setPasswordUrl, { replace: true })}
                >
                  Set password now
                </Button>
              </div>
            ) : (
              <RecruiterSignUpForm
                onSubmit={handleSignUp}
                onSignIn={() => navigate('/login')}
                isSubmitting={isSubmitting}
              />
            )}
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
