import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import {
  AppTopBar,
  Button,
  StepsWizard,
  SuccessMessage,
  toast,
} from '../components/ui'
import { PageHeader } from '../components/layout'
import {
  CREATE_JOB_STEPS,
  defaultCreateJobForm,
  type CreateJobFormState,
  type CreateStepErrors,
} from '../components/jobs/create/types'
import type { AiCreateJobNavState } from '../components/jobs/create/aiCreateJobData'
import {
  createFormFromAiNavState,
  persistDraftListing,
} from '../components/jobs/create/jobListingToForm'
import { StepCreateJob } from '../components/jobs/create/StepCreateJob'
import { StepJobDetails } from '../components/jobs/create/StepJobDetails'
import { StepJobAnalyzer } from '../components/jobs/create/StepJobAnalyzer'
import { StepClientDetails } from '../components/jobs/create/StepClientDetails'
import { StepJobBoards } from '../components/jobs/create/StepJobBoards'
import { StepReview } from '../components/jobs/create/StepReview'
import { JOBS_DRAFT_NAV_STATE } from '../data/jobs'

const LAST_STEP = CREATE_JOB_STEPS.length - 1
const wizardOutlineBtnClass =
  'border-[var(--sx-neutral-900)]/40 text-[var(--sx-neutral-900)] hover:bg-[var(--sx-neutral-50)]'

function validateCreateStep(form: CreateJobFormState): CreateStepErrors {
  switch (form.method) {
    case 'copy':
      return form.sourceJobId
        ? {}
        : { sourceJobId: 'Select an existing job to use as your template.' }
    case 'scratch':
      return form.jobTitle.trim() ? {} : { jobTitle: 'Enter a job title.' }
    case 'upload':
      return form.jobDescription.trim()
        ? {}
        : { jobDescription: 'Upload a job description or paste the text.' }
    default: {
      const exhaustive: never = form.method
      return exhaustive
    }
  }
}

export function CreateJobPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const aiNavState = (location.state as AiCreateJobNavState | null) ?? null

  const [step, setStep] = useState(0)
  const [maxReached, setMaxReached] = useState(0)
  const [form, setForm] = useState<CreateJobFormState>(() =>
    createFormFromAiNavState(aiNavState),
  )
  const [success, setSuccess] = useState(false)
  const [createErrors, setCreateErrors] = useState<CreateStepErrors>({})
  const formBodyRef = useRef<HTMLDivElement>(null)

  // Take the user to the field that stopped Continue
  useEffect(() => {
    if (Object.keys(createErrors).length === 0) return
    formBodyRef.current
      ?.querySelector<HTMLElement>('[aria-invalid="true"]')
      ?.focus()
  }, [createErrors])

  function patchForm(patch: Partial<CreateJobFormState>) {
    setForm((current) => ({ ...current, ...patch }))
    setCreateErrors({})
  }

  function goTo(next: number) {
    setStep(next)
    setMaxReached((max) => Math.max(max, next))
  }

  function handleContinue() {
    if (step === 0) {
      const errors = validateCreateStep(form)
      const message = Object.values(errors)[0]
      if (message) {
        setCreateErrors(errors)
        toast.error(message)
        return
      }
    }
    if (step >= LAST_STEP) {
      setSuccess(true)
      return
    }
    goTo(step + 1)
  }

  function handlePrevious() {
    if (step === 0) {
      navigate('/jobs')
      return
    }
    setStep((s) => Math.max(0, s - 1))
  }

  function handleSaveDraft() {
    const listing = persistDraftListing(form)
    toast.success(`“${listing.title}” saved as draft.`, {
      title: 'Draft saved',
    })
    navigate('/jobs', { state: JOBS_DRAFT_NAV_STATE })
  }

  function resetWizard() {
    setForm(defaultCreateJobForm)
    setStep(0)
    setMaxReached(0)
    setCreateErrors({})
    setSuccess(false)
  }

  return (
    <div className="flex h-full min-h-0 w-full min-w-0 flex-col bg-page">
      <AppTopBar />

      {success ? (
        <div className="flex min-h-0 flex-1 items-center justify-center bg-white p-8">
          <SuccessMessage
            title="Job Created Successfully!"
            primaryAction={{
              label: 'View All Jobs',
              onClick: () => navigate('/jobs'),
            }}
            secondaryAction={{
              label: 'Add New Job',
              onClick: resetWizard,
            }}
          />
        </div>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col bg-page">
          <div className="flex min-h-0 flex-1 flex-col px-4 pt-4 sm:px-6 sm:pt-6 lg:px-8 lg:pt-8">
            <header className="shrink-0 border-b border-[var(--sx-neutral-100)] bg-page pb-3">
              <button
                type="button"
                onClick={() => navigate('/jobs')}
                className="inline-flex items-center gap-1 text-[13px] font-medium text-[var(--sx-neutral-600)] transition-colors hover:text-[var(--sx-neutral-900)]"
              >
                <ArrowLeft className="size-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
                Go Back
              </button>

              <PageHeader
                className="mt-1"
                title="Create New Job"
                subtitle="AI-powered job creation with intelligent suggestions."
              />
            </header>

            {/*
              Rail has no scroll overflow so the active caret can paint past the
              vertical border into the form padding. Form scrolls without a bar.
            */}
            <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden lg:flex-row">
              <aside className="relative z-20 w-full shrink-0 overflow-visible border-b border-[var(--sx-neutral-100)] bg-white pt-3 pb-2 lg:w-[15rem] lg:border-b-0 lg:border-r lg:border-[var(--sx-neutral-200)] lg:pt-3 xl:w-[15.75rem]">
                <StepsWizard
                  steps={[...CREATE_JOB_STEPS]}
                  currentStep={step}
                  completedThrough={maxReached}
                  onStepClick={(index) => {
                    if (index <= maxReached) goTo(index)
                  }}
                />
              </aside>

              <div
                ref={formBodyRef}
                className="relative z-0 min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto bg-white px-4 py-3 sm:pl-6 sm:pr-0 scrollbar-none"
              >
                {step === 0 ? (
                  <StepCreateJob
                    value={form}
                    onChange={patchForm}
                    errors={createErrors}
                  />
                ) : null}
                {step === 1 ? (
                  <StepJobDetails value={form} onChange={patchForm} />
                ) : null}
                {step === 2 ? (
                  <StepJobAnalyzer value={form} onChange={patchForm} />
                ) : null}
                {step === 3 ? (
                  <StepClientDetails value={form} onChange={patchForm} />
                ) : null}
                {step === 4 ? (
                  <StepJobBoards value={form} onChange={patchForm} />
                ) : null}
                {step === 5 ? (
                  <StepReview value={form} onChange={patchForm} />
                ) : null}
              </div>
            </div>
          </div>

          <footer className="z-30 shrink-0 border-t border-[var(--sx-neutral-100)] bg-white px-4 py-3 sm:px-6 sm:py-4 lg:px-8">
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={handleSaveDraft}
                className={`w-full min-w-0 sm:w-auto sm:min-w-[7.5rem] ${wizardOutlineBtnClass}`}
              >
                Save as Draft
              </Button>
              <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center sm:gap-3">
                {step >= LAST_STEP ? (
                  <p className="text-sm text-[var(--sx-neutral-700)] sm:max-w-[18rem] sm:text-right">
                    {form.visibleOnCareerPage
                      ? 'This job will appear on your public careers page.'
                      : 'This job will not appear on your public careers page.'}
                  </p>
                ) : null}
                {step > 0 ? (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handlePrevious}
                    className={`w-full min-w-0 sm:w-auto sm:min-w-[6.5rem] ${wizardOutlineBtnClass}`}
                  >
                    Previous
                  </Button>
                ) : null}
                <Button
                  type="button"
                  onClick={handleContinue}
                  className="w-full min-w-0 sm:w-auto sm:min-w-[6.5rem] !bg-[var(--sx-action)] hover:!bg-[var(--sx-action-hover)]"
                >
                  {step >= LAST_STEP ? 'Create' : 'Continue'}
                </Button>
              </div>
            </div>
          </footer>
        </div>
      )}
    </div>
  )
}
