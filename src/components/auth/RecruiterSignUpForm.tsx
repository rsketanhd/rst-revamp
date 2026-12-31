import type { FormEvent } from 'react'
import { useState } from 'react'
import { Button, Checkbox, Input, PhoneInput, type CountryOption } from '../ui'

export type RecruiterSignUpValues = {
  fullName: string
  email: string
  companyName: string
  countryCode: string
  phone: string
}

export type RecruiterSignUpFormProps = {
  onSubmit?: (values: RecruiterSignUpValues) => void | Promise<void>
  onSignIn?: () => void
  isSubmitting?: boolean
  formError?: string | null
  /** Pre-fills the form, e.g. after "Change email" on the verify step. */
  initialValues?: RecruiterSignUpValues
  className?: string
}

type FieldErrors = Partial<Record<'fullName' | 'email' | 'companyName' | 'phone' | 'terms', string>>

/** Dial codes offered on the SparXs sign-up page. */
const SIGN_UP_COUNTRIES: CountryOption[] = [
  { code: 'IN', dialCode: '+91', label: 'India', flag: '🇮🇳', phoneLength: 10 },
  { code: 'GB', dialCode: '+44', label: 'United Kingdom', flag: '🇬🇧', phoneLength: 10 },
  { code: 'US', dialCode: '+1', label: 'United States', flag: '🇺🇸', phoneLength: 10 },
  { code: 'AU', dialCode: '+61', label: 'Australia', flag: '🇦🇺', phoneLength: 9 },
  { code: 'AE', dialCode: '+971', label: 'UAE', flag: '🇦🇪', phoneLength: 9 },
  { code: 'SG', dialCode: '+65', label: 'Singapore', flag: '🇸🇬', phoneLength: 8 },
  { code: 'DE', dialCode: '+49', label: 'Germany', flag: '🇩🇪', phoneLength: 11 },
  { code: 'FR', dialCode: '+33', label: 'France', flag: '🇫🇷', phoneLength: 9 },
]

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validate(values: RecruiterSignUpValues, terms: boolean): FieldErrors {
  const errors: FieldErrors = {}
  if (!values.fullName.trim()) errors.fullName = 'Name is required.'
  if (!values.email.trim()) errors.email = 'Business email is required.'
  else if (!EMAIL_PATTERN.test(values.email.trim())) errors.email = 'Please enter a valid email address.'
  if (!values.companyName.trim()) errors.companyName = 'Company name is required.'
  const digits = values.phone.replace(/\D/g, '')
  if (digits.length < 4 || digits.length > 15) errors.phone = 'Please enter a valid phone number.'
  if (!terms) errors.terms = 'Please accept the terms to continue'
  return errors
}

/**
 * Recruiter sign-up (Name, Business Email, Company Name, Phone Number, Terms).
 * Copy follows the SparXs sign-up page; styling follows the product sign-in form.
 */
export function RecruiterSignUpForm({
  onSubmit,
  onSignIn,
  isSubmitting = false,
  formError = null,
  initialValues,
  className,
}: RecruiterSignUpFormProps) {
  const [values, setValues] = useState<RecruiterSignUpValues>(
    () =>
      initialValues ?? {
        fullName: '',
        email: '',
        companyName: '',
        countryCode: '+91',
        phone: '',
      },
  )
  const [terms, setTerms] = useState(Boolean(initialValues))
  const [errors, setErrors] = useState<FieldErrors>({})

  function update<K extends keyof RecruiterSignUpValues>(key: K, value: RecruiterSignUpValues[K]) {
    setValues((current) => ({ ...current, [key]: value }))
    const errorKey = key === 'countryCode' ? 'phone' : key
    if (errors[errorKey as keyof FieldErrors]) {
      setErrors((current) => ({ ...current, [errorKey]: undefined }))
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validate(values, terms)
    setErrors(nextErrors)
    const firstInvalid = (['fullName', 'email', 'companyName', 'phone'] as const).find((key) => nextErrors[key])
    if (firstInvalid) {
      event.currentTarget.querySelector<HTMLInputElement>(`[name="${firstInvalid}"]`)?.focus()
      return
    }
    if (nextErrors.terms) return
    await onSubmit?.({
      fullName: values.fullName.trim(),
      email: values.email.trim(),
      companyName: values.companyName.trim(),
      countryCode: values.countryCode,
      phone: values.phone.replace(/\s+/g, ''),
    })
  }

  return (
    <form onSubmit={handleSubmit} className={className} noValidate aria-label="Sign up">
      <div className="mb-8 text-center">
        <h1 className="text-[2rem] font-bold tracking-tight text-brand-800">Sign Up</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Please signup to continue your Recruiter account.
        </p>
      </div>

      {formError ? (
        <div
          role="alert"
          className="mb-5 rounded-control border border-accent-500/30 bg-accent-500/10 px-3.5 py-3 text-sm text-[var(--sx-danger-500)]"
        >
          {formError}
        </div>
      ) : null}

      <div className="flex flex-col gap-5">
        <Input
          name="fullName"
          type="text"
          autoComplete="name"
          label="Name"
          placeholder="Name"
          requiredMark
          value={values.fullName}
          error={errors.fullName}
          onChange={(event) => update('fullName', event.target.value)}
        />

        <Input
          name="email"
          type="email"
          autoComplete="email"
          label="Business Email"
          placeholder="Business Email"
          requiredMark
          value={values.email}
          error={errors.email}
          onChange={(event) => update('email', event.target.value)}
        />

        <Input
          name="companyName"
          type="text"
          autoComplete="organization"
          label="Company Name"
          placeholder="Company Name"
          requiredMark
          value={values.companyName}
          error={errors.companyName}
          onChange={(event) => update('companyName', event.target.value)}
        />

        <PhoneInput
          name="phone"
          label="Phone Number"
          requiredMark
          countries={SIGN_UP_COUNTRIES}
          countryCode={values.countryCode}
          value={values.phone}
          error={errors.phone}
          onCountryCodeChange={(dialCode) => update('countryCode', dialCode)}
          onValueChange={(next) => update('phone', next)}
        />

        <Checkbox
          name="terms"
          checked={terms}
          error={errors.terms}
          onChange={(event) => {
            setTerms(event.target.checked)
            if (errors.terms) setErrors((current) => ({ ...current, terms: undefined }))
          }}
          label={
            <>
              By signing up, you agree to our{' '}
              <a
                href="/website/terms.html"
                target="_blank"
                rel="noreferrer"
                className="font-medium text-brand-800 underline underline-offset-2 hover:text-brand-900"
                onClick={(event) => event.stopPropagation()}
              >
                Terms
              </a>{' '}
              &amp;{' '}
              <a
                href="/website/privacy-policy.html"
                target="_blank"
                rel="noreferrer"
                className="font-medium text-brand-800 underline underline-offset-2 hover:text-brand-900"
                onClick={(event) => event.stopPropagation()}
              >
                Privacy Policy
              </a>
            </>
          }
        />

        <Button type="submit" variant="primary" size="lg" fullWidth disabled={isSubmitting} className="mt-1">
          {isSubmitting ? 'Signing up…' : 'Sign Up'}
        </Button>

        <p className="text-center text-sm text-ink">
          Already have an account?{' '}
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
