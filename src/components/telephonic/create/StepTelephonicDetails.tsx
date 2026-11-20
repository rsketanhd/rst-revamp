import { Checkbox, Select } from '../../ui'
import { FieldInput, StepHeader } from '../../jobs/create/StepChrome'
import { cn } from '../../../lib/cn'
import {
  TELEPHONIC_KIND_OPTIONS,
  TELEPHONIC_LANGUAGE_OPTIONS,
  type CreateTelephonicSetForm,
  type TelephonicSetLanguage,
} from './types'

type Props = {
  value: CreateTelephonicSetForm
  onChange: (patch: Partial<CreateTelephonicSetForm>) => void
  /** Name of the set that is currently the Default, if any. */
  currentDefaultName?: string
  nameError?: string
}

/**
 * Step 01 — Details (Create Telephonic Interview Set).
 */
export function StepTelephonicDetails({
  value,
  onChange,
  currentDefaultName,
  nameError,
}: Props) {
  return (
    <div>
      <StepHeader
        title="Details"
        description="Name the set, pick the language the agent speaks and choose its type. Sets aren't tied to a job; a recruiter picks one when calling, or a trigger picks it."
      />

      <div className="mb-5 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="min-w-0">
          <FieldInput
            id="telephonic-set-name"
            label="Set Name"
            requiredMark
            placeholder="Enter set name"
            value={value.name}
            onChange={(e) => onChange({ name: e.target.value })}
            aria-invalid={nameError ? true : undefined}
            className={cn(
              nameError &&
                'border-[#E53935] focus:border-[#E53935] focus:ring-[#E53935]/15',
            )}
            helperText={
              nameError
                ? undefined
                : 'Recruiters see this name when they call or set up a trigger.'
            }
          />
          {nameError ? (
            <p className="mt-1.5 text-xs text-[#E53935]">{nameError}</p>
          ) : null}
        </div>

        <Select
          id="telephonic-language"
          label="Language"
          options={TELEPHONIC_LANGUAGE_OPTIONS}
          placeholder="Company Language"
          value={value.language}
          onChange={(e) =>
            onChange({ language: e.target.value as TelephonicSetLanguage })
          }
          helperText="The language the agent speaks. 'Company language' follows the company setting (English, Hindi or Arabic; others fall back to English)."
        />
      </div>

      <fieldset className="mb-5 min-w-0">
        <legend className="mb-2 text-xs font-medium text-[#2D2061]">
          Set Type
        </legend>
        <div
          role="radiogroup"
          aria-label="Set Type"
          className="grid grid-cols-1 gap-3 md:grid-cols-2"
        >
          {TELEPHONIC_KIND_OPTIONS.map((option) => {
            const checked = value.kind === option.value
            return (
              <label
                key={option.value}
                className={cn(
                  'flex cursor-pointer items-start gap-3 rounded-lg border bg-white px-4 py-3.5 transition-colors',
                  checked
                    ? 'border-[#2D2061] ring-1 ring-[#2D2061]'
                    : 'border-[#ddd9e8] hover:border-[#2D2061]/40',
                )}
              >
                <input
                  type="radio"
                  name="telephonic-set-kind"
                  value={option.value}
                  checked={checked}
                  onChange={() => onChange({ kind: option.value })}
                  className="mt-0.5 size-4 shrink-0 accent-[#2D2061]"
                />
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-[#2D2061]">
                    {option.label}
                  </span>
                  <span className="mt-0.5 block text-xs leading-snug text-[#6B6B80]">
                    {option.description}
                  </span>
                </span>
              </label>
            )
          })}
        </div>
      </fieldset>

      <Checkbox
        id="telephonic-default-set"
        checked={value.isDefault}
        onChange={(e) => onChange({ isDefault: e.target.checked })}
        label={
          <span className="block">
            <span className="block text-sm font-medium text-[#2D2061]">
              Make this the Default set
            </span>
            <span className="mt-0.5 block text-xs text-[#8B8B9E]">
              The Default set is used when none is chosen.
              {currentDefaultName
                ? ` Currently "${currentDefaultName}".`
                : ' No Default set yet.'}{' '}
              Same as Make default in the set's ⋮ menu.
            </span>
          </span>
        }
      />
    </div>
  )
}
