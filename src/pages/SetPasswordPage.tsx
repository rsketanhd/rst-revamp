import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { AuthLayout, BrandLogo, MarketingPanel, SetPasswordForm } from '../components/auth'
import { HelpButton, HelpFeedbackModal } from '../components/ui'
import { usePageTitle } from '../lib/usePageTitle'

const SET_PASSWORD_HELP = [
  {
    question: 'What makes a valid password?',
    answer: '8–128 characters, with at least one letter and one number.',
  },
  {
    question: 'I already set my password',
    answer: 'Select “Sign In” under the form and sign in with your email and password.',
  },
]

/** Set a password after sign up, then go to the product sign-in page. */
export function SetPasswordPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const email = params.get('email') ?? undefined
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isHelpOpen, setIsHelpOpen] = useState(false)
  const [saved, setSaved] = useState(false)

  usePageTitle('Set a new password')

  useEffect(() => {
    if (!saved) return
    const timer = window.setTimeout(() => navigate('/login', { replace: true }), 1800)
    return () => window.clearTimeout(timer)
  }, [saved, navigate])

  async function handleSetPassword(password: string) {
    setIsSubmitting(true)
    try {
      await new Promise((resolve) => window.setTimeout(resolve, 450))
      console.info('password set', { email, length: password.length })
      setSaved(true)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <AuthLayout marketing={<MarketingPanel />}>
        <div className="flex min-h-full flex-col px-6 py-5 sm:px-10 lg:px-16">
          <div className="flex items-center justify-between gap-4">
            <BrandLogo className="justify-start" />
            <HelpButton onClick={() => setIsHelpOpen(true)} />
          </div>

          <div className="mx-auto flex w-full max-w-[22.5rem] flex-1 flex-col justify-center py-8">
            <SetPasswordForm
              email={email}
              onSubmit={handleSetPassword}
              onSignIn={() => navigate('/login')}
              isSubmitting={isSubmitting}
              successMessage={saved ? 'Password updated — redirecting to sign in…' : null}
            />
          </div>
        </div>
      </AuthLayout>

      <HelpFeedbackModal
        open={isHelpOpen}
        topics={SET_PASSWORD_HELP}
        topicsTitle="Common password questions"
        onClose={() => setIsHelpOpen(false)}
        onSubmit={async (payload) => {
          console.info('feedback submit', payload)
        }}
      />
    </>
  )
}
