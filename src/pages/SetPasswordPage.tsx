import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { AuthLayout, BrandLogo, MarketingPanel, SetPasswordForm } from '../components/auth'
import { HelpButton, HelpFeedbackModal, toast } from '../components/ui'
import { setNewAccountPassword } from '../lib/newAccount'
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

/** Reset Password after sign up, then go straight to the product sign-in page. */
export function SetPasswordPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const email = params.get('email') ?? undefined
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isHelpOpen, setIsHelpOpen] = useState(false)

  usePageTitle('Reset password')

  async function handleSetPassword(password: string) {
    setIsSubmitting(true)
    try {
      await new Promise((resolve) => window.setTimeout(resolve, 450))
      if (email) setNewAccountPassword(email, password)
      toast.success('Password set', { description: 'Sign in with your email and new password.' })
      navigate('/login', { replace: true })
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
