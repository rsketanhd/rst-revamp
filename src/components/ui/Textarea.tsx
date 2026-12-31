import {
  useId,
  type ReactNode,
  type Ref,
  type TextareaHTMLAttributes,
} from 'react'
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

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label?: string
  requiredMark?: boolean
  error?: string
  /** Optional action rendered opposite the label (e.g. AI generate link) */
  labelAction?: ReactNode
  helperText?: string
  ref?: Ref<HTMLTextAreaElement>
}

/**
 * Labeled multi-line text field.
 */
export function Textarea({
  id,
  label,
  requiredMark = false,
  error,
  labelAction,
  helperText,
  className,
  rows = 6,
  ...props
}: TextareaProps) {
  const fallbackId = useId()
  const fieldId = id ?? props.name ?? fallbackId

  return (
    <div className="flex flex-col gap-2">
      {label || labelAction ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          {label ? (
            <label
              htmlFor={fieldId}
              className={fieldLabelClass}
            >
              {label}
              {requiredMark ? <RequiredMark /> : null}
            </label>
          ) : (
            <span />
          )}
          {labelAction}
        </div>
      ) : null}

      <textarea
        id={fieldId}
        rows={rows}
        className={cn(
          'max-h-60 resize-y px-3.5 py-2.5',
          fieldControlBase,
          fieldReadOnly,
          error && fieldErrorControl,
          className,
        )}
        aria-invalid={error ? true : undefined}
        aria-describedby={
          error
            ? `${fieldId}-error`
            : helperText
              ? `${fieldId}-help`
              : undefined
        }
        {...props}
      />

      {helperText && !error ? (
        <FieldHelp id={`${fieldId}-help`}>{helperText}</FieldHelp>
      ) : null}
      {error ? <FieldError id={`${fieldId}-error`}>{error}</FieldError> : null}
    </div>
  )
}
