import { useId, type InputHTMLAttributes, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import {
  FieldError,
  FieldHelp,
  RequiredMark,
  fieldControlBase,
  fieldErrorControl,
  fieldLabelClass,
  fieldReadOnly,
} from './fieldStyles'

export type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  requiredMark?: boolean
  error?: string
  /** Hint under the field, hidden while there is an error */
  helperText?: ReactNode
}

export function Input({
  id,
  label,
  requiredMark = false,
  error,
  helperText,
  className,
  ...props
}: InputProps) {
  const fallbackId = useId()
  const inputId = id ?? props.name ?? fallbackId

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={inputId} className={fieldLabelClass}>
        {label}
        {requiredMark ? <RequiredMark /> : null}
      </label>
      <input
        id={inputId}
        className={cn(
          'h-11 px-3.5',
          fieldControlBase,
          fieldReadOnly,
          error && fieldErrorControl,
          className,
        )}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${inputId}-error` : helperText ? `${inputId}-help` : undefined}
        {...props}
      />
      {error ? (
        <FieldError id={`${inputId}-error`}>{error}</FieldError>
      ) : helperText ? (
        <FieldHelp id={`${inputId}-help`}>{helperText}</FieldHelp>
      ) : null}
    </div>
  )
}
