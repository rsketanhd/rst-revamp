import type { FormEvent } from 'react'
import { useState } from 'react'
import { Button, PasswordInput } from '../ui'

export type SetPasswordFormProps = {
  /** Shown under the heading so the person knows which account they are setting up. */
  email?: string
  onSubmit?: (password: string) => void | Promise<void>
  onSignIn?: () => void
  isSubmitting?: boolean
  /** Shown after the password is saved, while redirecting to sign in. */
  successMessage?: string | null
  className?: string
}

type FieldErrors = { password?: string; confirm?: string }

function validate(password: string, confirm: string): FieldErrors {
  const errors: FieldErrors = {}
  if (!password) errors.password = 'Password is required.'
  else if (password.length < 8) errors.password = 'Password must be at least 8 characters.'
  else if (password.length > 128 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    errors.password = 'Use 8–128 characters with at least one letter and one number.'
  }
  if (!confirm) errors.confirm = 'Please confirm your password.'
  else if (!errors.password && confirm !== password) errors.confirm = 'Passwords do not match'
  return errors
}

/** Set a new password (copy from the SparXs set-password page). */
export function SetPasswordForm({
  email,
  onSubmit,
  onSignIn,
  isSubmitting = false,
  successMessage = null,
  className,
}: SetPasswordFormProps) {
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState<FieldErrors>({})

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validate(password, confirm)
    setErrors(nextErrors)
    if (nextErrors.password || nextErrors.confirm) {
      const field = nextErrors.password ? 'password' : 'confirmPassword'
      event.currentTarget.querySelector<HTMLInputElement>(`[name="${field}"]`)?.focus()
      return
    }
    await onSubmit?.(password)
  }

  const done = Boolean(successMessage)

  return (
    <form onSubmit={handleSubmit} className={className} noValidate aria-label="Set a new password">
      <div className="mb-8 text-center">
        <h1 className="text-[2rem] font-bold tracking-tight text-brand-800">Set a new password</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Choose a new password for your account.
          {email ? (
            <>
              <br />
              <span className="font-medium text-ink">{email}</span>
            </>
          ) : null}
        </p>
      </div>

      {done ? (
        <div
          role="status"
          className="mb-5 rounded-control border border-[var(--sx-success-200)] bg-[var(--sx-success-50)] px-3.5 py-3 text-sm text-[var(--sx-success-700)]"
        >
          {successMessage}
        </div>
      ) : null}

      <div className="flex flex-col gap-5">
        <PasswordInput
          name="password"
          autoComplete="new-password"
          label="New Password"
          placeholder="New Password"
          requiredMark
          value={password}
          error={errors.password}
          disabled={done}
          onChange={(event) => {
            setPassword(event.target.value)
            if (errors.password) setErrors((current) => ({ ...current, password: undefined }))
          }}
        />
        <p className="-mt-3 text-xs text-muted">
          8–128 characters, with at least one letter and one number.
        </p>

        <PasswordInput
          name="confirmPassword"
          autoComplete="new-password"
          label="Confirm Password"
          placeholder="Confirm Password"
          requiredMark
          value={confirm}
          error={errors.confirm}
          disabled={done}
          onChange={(event) => {
            setConfirm(event.target.value)
            if (errors.confirm) setErrors((current) => ({ ...current, confirm: undefined }))
          }}
        />

        <Button type="submit" variant="primary" size="lg" fullWidth disabled={isSubmitting || done} className="mt-1">
          {isSubmitting ? 'Updating…' : 'Update Password'}
        </Button>

        <p className="text-center text-sm text-ink">
          Remembered it?{' '}
          <button
            type="button"
            onClick={onSignIn}
            className="font-medium text-accent-500 underline underline-offset-2 transition-colors hover:text-accent-400"
          >
            Sign In
          </button>
        </p>
      </div>
    </form>
  )
}
