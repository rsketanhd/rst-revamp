import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import {
  AppTopBar,
  Button,
  StepsWizard,
  SuccessMessage,
} from '../components/ui'
import { PageHeader } from '../components/layout'
import { getTelephonicSets } from '../data/telephonicInterviews'
import {
  CREATE_TELEPHONIC_STEPS,
  defaultCreateTelephonicForm,
  type CreateTelephonicSetForm,
} from '../components/telephonic/create/types'
import { StepTelephonicDetails } from '../components/telephonic/create/StepTelephonicDetails'
import { StepTelephonicQuestions } from '../components/telephonic/create/StepTelephonicQuestions'
import { StepTelephonicReview } from '../components/telephonic/create/StepTelephonicReview'

const LAST_STEP = CREATE_TELEPHONIC_STEPS.length - 1
const LIST_PATH = '/telephonic-interview'

/**
 * Create Telephonic Interview Set wizard — Details → Questions → Review.
 * Layout mirrors the One-Way interview create flow.
 */
export function CreateTelephonicInterviewSetPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [maxReached, setMaxReached] = useState(0)
  const [form, setForm] = useState<CreateTelephonicSetForm>(
    defaultCreateTelephonicForm,
  )
  /** Step index whose validation errors are visible (-1 = none) */
  const [errorStep, setErrorStep] = useState(-1)
  const [success, setSuccess] = useState(false)

  const currentDefaultName = useMemo(
    () => getTelephonicSets().find((set) => set.isDefault)?.name,
    [],
  )

  const nameError =
    errorStep === 0 && !form.name.trim() ? 'Set name is required.' : undefined

  function isStepValid(index: number) {
    if (index === 0) return Boolean(form.name.trim())
    if (index === 1)
      return (
        form.questions.length > 0 &&
        form.questions.every((q) => q.text.trim())
      )
    return true
  }

  function patchForm(patch: Partial<CreateTelephonicSetForm>) {
    setForm((current) => ({ ...current, ...patch }))
  }

  function goTo(next: number) {
    setStep(next)
    setMaxReached((max) => Math.max(max, next))
  }

  function handleContinue() {
    if (!isStepValid(step)) {
      setErrorStep(step)
      return
    }
    setErrorStep(-1)
    if (step >= LAST_STEP) {
      const invalid = [0, 1].find((index) => !isStepValid(index))
      if (invalid !== undefined) {
        setStep(invalid)
        setErrorStep(invalid)
        return
      }
      setSuccess(true)
      return
    }
    goTo(step + 1)
  }

  function handlePrevious() {
    if (step === 0) {
      navigate(LIST_PATH)
      return
    }
    setStep((s) => Math.max(0, s - 1))
  }

  function resetWizard() {
    setForm(defaultCreateTelephonicForm)
    setStep(0)
    setMaxReached(0)
    setErrorStep(-1)
    setSuccess(false)
  }

  return (
    <div className="flex h-full min-h-0 w-full min-w-0 flex-col bg-page">
      <AppTopBar />

      {success ? (
        <div className="flex min-h-0 flex-1 items-center justify-center bg-white p-8">
          <SuccessMessage
            title="Interview Set Created Successfully!"
            primaryAction={{
              label: 'View All Sets',
              onClick: () => navigate(LIST_PATH),
            }}
            secondaryAction={{ label: 'Create Another', onClick: resetWizard }}
          />
        </div>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col bg-page">
          <div className="flex min-h-0 flex-1 flex-col px-4 pt-4 sm:px-6 sm:pt-6 lg:px-8 lg:pt-8">
            <header className="shrink-0 border-b border-[var(--sx-neutral-100)] bg-page pb-3">
              <button
                type="button"
                onClick={() => navigate(LIST_PATH)}
                className="inline-flex items-center gap-1 text-[13px] font-medium text-[var(--sx-neutral-600)] transition-colors hover:text-[var(--sx-neutral-900)]"
              >
                <ArrowLeft
                  className="size-3.5 shrink-0"
                  strokeWidth={2}
                  aria-hidden="true"
                />
                Go Back
              </button>

              <PageHeader
                className="mt-1"
                title="Create Telephonic Interview Set"
                subtitle={null}
              />
            </header>

            <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden lg:flex-row">
              <aside className="relative z-20 w-full shrink-0 overflow-visible border-b border-[var(--sx-neutral-100)] bg-white pt-3 pb-2 lg:w-[15rem] lg:border-b-0 lg:border-r lg:border-[var(--sx-neutral-200)] lg:pt-3 xl:w-[15.75rem]">
                <StepsWizard
                  steps={[...CREATE_TELEPHONIC_STEPS]}
                  currentStep={step}
                  completedThrough={maxReached}
                  onStepClick={(index) => {
                    if (index <= maxReached) goTo(index)
                  }}
                />
              </aside>

              <div className="relative z-0 min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto bg-white px-4 py-3 sm:pl-6 sm:pr-0 scrollbar-none">
                {step === 0 ? (
                  <StepTelephonicDetails
                    value={form}
                    onChange={patchForm}
                    currentDefaultName={currentDefaultName}
                    nameError={nameError}
                  />
                ) : null}
                {step === 1 ? (
                  <StepTelephonicQuestions
                    value={form}
                    onChange={patchForm}
                    showErrors={errorStep === 1}
                  />
                ) : null}
                {step === 2 ? (
                  <StepTelephonicReview
                    value={form}
                    onEditDetails={() => goTo(0)}
                    onEditQuestions={() => goTo(1)}
                  />
                ) : null}
              </div>
            </div>
          </div>

          <footer className="z-30 shrink-0 border-t border-[var(--sx-neutral-100)] bg-white px-4 py-3 sm:px-6 sm:py-4 lg:px-8">
            <div className="flex w-full flex-col-reverse gap-2 sm:w-auto sm:flex-row sm:items-center sm:justify-end sm:gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={handlePrevious}
                className="w-full min-w-0 sm:w-auto sm:min-w-[6.5rem] border-[var(--sx-neutral-900)]/40 text-[var(--sx-neutral-900)] hover:bg-[var(--sx-neutral-50)]"
              >
                Previous
              </Button>
              <Button
                type="button"
                onClick={handleContinue}
                className="w-full min-w-0 sm:w-auto sm:min-w-[6.5rem] !bg-[var(--sx-action)] hover:!bg-[var(--sx-action-hover)]"
              >
                {step >= LAST_STEP ? 'Create' : 'Continue'}
              </Button>
            </div>
          </footer>
        </div>
      )}
    </div>
  )
}
