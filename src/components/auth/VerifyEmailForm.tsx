import { useEffect, useState, type FormEvent } from 'react'
import { Button, Input } from '../ui'

const RESEND_SECONDS = 60

export type VerifyEmailFormProps = {
  email: string
  onVerify: (code: string) => void | Promise<void>
  onResend?: () => void | Promise<void>
  onChangeEmail: () => void
  isSubmitting?: boolean
  /** Shown under the field, e.g. "That code is not right." */
  error?: string | null
  className?: string
}

/** "Check your email" step: enter the 6-digit code sent to the sign-up email. */
export function VerifyEmailForm({
  email,
  onVerify,
  onResend,
  onChangeEmail,
  isSubmitting = false,
  error = null,
  className,
}: VerifyEmailFormProps) {
  const [code, setCode] = useState('')
  const [fieldError, setFieldError] = useState<string | null>(null)
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS)
  const [resentNotice, setResentNotice] = useState(false)

  useEffect(() => {
    if (secondsLeft <= 0) return
    const timer = window.setTimeout(() => setSecondsLeft((s) => s - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [secondsLeft])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (code.length !== 6) {
      setFieldError('Enter the 6-digit code from the email.')
      return
    }
    await onVerify(code)
  }

  async function handleResend() {
    await onResend?.()
    setSecondsLeft(RESEND_SECONDS)
    setResentNotice(true)
    setCode('')
  }

  const shownError = fieldError ?? error ?? undefined

  return (
    <form onSubmit={handleSubmit} className={className} noValidate aria-label="Verify your email">
      <div className="mb-8 text-center">
        <h1 className="text-[2rem] font-bold tracking-tight text-brand-800">Check your email</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          We sent a 6-digit code to
          <br />
          <span className="break-all font-medium text-ink">{email}</span>.
        </p>
      </div>

      <div className="flex flex-col gap-5">
        <div>
          <Input
            name="verificationCode"
            label="Verification code"
            requiredMark
            placeholder="6-digit code"
            inputMode="numeric"
            autoComplete="one-time-code"
            autoFocus
            value={code}
            error={shownError}
            className="tracking-[0.3em] placeholder:tracking-normal"
            onChange={(event) => {
              setCode(event.target.value.replace(/\D/g, '').slice(0, 6))
              setFieldError(null)
              setResentNotice(false)
            }}
          />
          <p className="mt-2 text-center text-xs leading-relaxed text-muted">
            {resentNotice
              ? 'We sent a new code. Codes from earlier emails no longer work.'
              : 'The code expires in 15 minutes. Check your spam folder if it hasn’t arrived.'}
          </p>
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          disabled={isSubmitting || code.length !== 6}
        >
          {isSubmitting ? 'Verifying…' : 'Verify & Sign Up'}
        </Button>

        <p className="text-center text-sm text-muted">
          {secondsLeft > 0 ? (
            <span aria-live="polite">Resend code in {secondsLeft}s</span>
          ) : (
            <button
              type="button"
              onClick={() => void handleResend()}
              className="font-medium text-accent-500 underline underline-offset-2 transition-colors hover:text-accent-400"
            >
              Resend code
            </button>
          )}
          {' · '}
          <button
            type="button"
            onClick={onChangeEmail}
            className="font-medium text-accent-500 underline underline-offset-2 transition-colors hover:text-accent-400"
          >
            Change email
          </button>
        </p>
      </div>
    </form>
  )
}
