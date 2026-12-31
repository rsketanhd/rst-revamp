import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AuthLayout,
  BrandLogo,
  CheckYourMail,
  ForgotPasswordForm,
  LoginForm,
  MarketingPanel,
  RoleToggle,
  SignUpForm,
  type LoginFormValues,
  type SignUpFormValues,
  type UserRole,
} from '../components/auth'
import { HelpButton, HelpFeedbackModal } from '../components/ui'
import {
  authenticate,
  INVALID_CREDENTIALS_MESSAGE,
  setAuthenticated,
  validateEmail,
} from '../lib/auth'
import {
  hasCompletedCopilotSetup,
  setAuthEmail,
} from '../lib/copilot'
import { reactivateAccountOnLogin } from '../data/accountSettings'
import { queueWelcomeIfNew } from '../lib/newAccount'
import { usePageTitle } from '../lib/usePageTitle'

type AuthView = 'sign-in' | 'sign-up' | 'forgot-password' | 'check-mail'

const SIGN_IN_HELP = [
  {
    question: 'I forgot my password',
    answer:
      'Select “Forgot password?” on the sign-in form and enter your email to get a reset link.',
  },
  {
    question: 'My email or password is not accepted',
    answer:
      'Check that the right account type, Recruiter or Candidate, is selected at the top. Passwords are case-sensitive.',
  },
  {
    question: 'I don’t have an account',
    answer:
      'Candidates can switch to Candidate and select “Sign Up”. Recruiters should ask their company administrator for access.',
  },
]

function pageTitle(view: AuthView, role: UserRole): string {
  switch (view) {
    case 'sign-in':
      return role === 'candidate' ? 'Candidate sign in' : 'Sign in'
    case 'sign-up':
      return 'Candidate sign up'
    case 'forgot-password':
      return 'Reset password'
    case 'check-mail':
      return 'Check your mail'
    default: {
      const exhaustive: never = view
      return exhaustive
    }
  }
}

export function LoginPage() {
  const navigate = useNavigate()
  const [view, setView] = useState<AuthView>('sign-in')
  const [role, setRole] = useState<UserRole>('recruiter')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isHelpOpen, setIsHelpOpen] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  usePageTitle(pageTitle(view, role))

  const showRoleChrome = view === 'sign-in' || view === 'sign-up'

  async function handleSubmit(values: LoginFormValues) {
    setIsSubmitting(true)
    setFormError(null)

    try {
      await new Promise((resolve) => window.setTimeout(resolve, 350))

      if (!authenticate(values.email, values.password)) {
        setFormError(INVALID_CREDENTIALS_MESSAGE)
        return
      }

      if (values.role === 'candidate') {
        reactivateAccountOnLogin()
      }

      setAuthenticated(true, values.role)
      setAuthEmail(values.email)
      if (values.role === 'recruiter') queueWelcomeIfNew(values.email)

      const needsCopilotSetup =
        values.role === 'candidate' &&
        !hasCompletedCopilotSetup(values.email)
      navigate(needsCopilotSetup ? '/copilot-setup' : '/dashboard', {
        replace: true,
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleSignUp(values: SignUpFormValues) {
    setIsSubmitting(true)
    setFormError(null)

    try {
      await new Promise((resolve) => window.setTimeout(resolve, 350))
      console.info('candidate sign up', values)
      // After successful registration, return to sign-in as candidate
      setView('sign-in')
      setRole('candidate')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleResetPassword(email: string) {
    setIsSubmitting(true)
    setFormError(null)

    try {
      const emailError = validateEmail(email)
      if (emailError) {
        setFormError(emailError)
        return
      }

      await new Promise((resolve) => window.setTimeout(resolve, 350))

      console.info('password reset requested', { email })
      setView('check-mail')
    } finally {
      setIsSubmitting(false)
    }
  }

  function showSignIn() {
    setView('sign-in')
    setFormError(null)
  }

  function showForgotPassword() {
    setView('forgot-password')
    setFormError(null)
  }

  function showSignUp() {
    setRole('candidate')
    setView('sign-up')
    setFormError(null)
  }

  function handleRoleChange(nextRole: UserRole) {
    setRole(nextRole)
    setFormError(null)

    // Sign up is candidate-only; recruiter toggle returns to sign-in
    if (view === 'sign-up' && nextRole === 'recruiter') {
      setView('sign-in')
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
            {showRoleChrome ? (
              <div className="mb-8 flex justify-center">
                <RoleToggle value={role} onChange={handleRoleChange} />
              </div>
            ) : null}

            {view === 'sign-in' ? (
              <LoginForm
                role={role}
                onSubmit={handleSubmit}
                isSubmitting={isSubmitting}
                formError={formError}
                onForgotPassword={showForgotPassword}
                onSignUp={showSignUp}
              />
            ) : null}

            {view === 'sign-up' ? (
              <SignUpForm
                onSubmit={handleSignUp}
                onSignIn={showSignIn}
                isSubmitting={isSubmitting}
                formError={formError}
              />
            ) : null}

            {view === 'forgot-password' ? (
              <ForgotPasswordForm
                onSubmit={handleResetPassword}
                onBackToSignIn={showSignIn}
                isSubmitting={isSubmitting}
                formError={formError}
                onClearMessages={() => setFormError(null)}
              />
            ) : null}

            {view === 'check-mail' ? (
              <CheckYourMail onBackToSignIn={showSignIn} />
            ) : null}
          </div>
        </div>
      </AuthLayout>

      <HelpFeedbackModal
        open={isHelpOpen}
        topics={SIGN_IN_HELP}
        topicsTitle="Common sign-in problems"
        onClose={() => setIsHelpOpen(false)}
        onSubmit={async (payload) => {
          console.info('feedback submit', payload)
        }}
      />
    </>
  )
}
