import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, CircleAlert, X } from 'lucide-react'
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
  type CreateJobFormState,
  type CreateStepErrors,
  type DetailsStepErrors,
} from '../components/jobs/create/types'
import {
  draftCriteria,
  newJobForm,
  validateJobDetails,
  validateJobInformation,
} from '../components/jobs/create/jobFormHelpers'
import type { AiCreateJobNavState } from '../components/jobs/create/aiCreateJobData'
import {
  createFormFromAiNavState,
  createListingFromForm,
  persistDraftListing,
} from '../components/jobs/create/jobListingToForm'
import { upsertExtraJob } from '../data/jobStore'
import { StepCreateJob } from '../components/jobs/create/StepCreateJob'
import { StepJobDetails } from '../components/jobs/create/StepJobDetails'
import { StepJobAnalyzer } from '../components/jobs/create/StepJobAnalyzer'
import { StepReview } from '../components/jobs/create/StepReview'
import { JOBS_DRAFT_NAV_STATE } from '../data/jobs'

const LAST_STEP = CREATE_JOB_STEPS.length - 1

/** Field names for the error summary at the top of a step */
const FIELD_NAMES: Record<string, string> = {
  sourceJobId: 'Job to copy',
  aiPrompt: 'Job prompt',
  jobReqId: 'Job Req ID',
  jobTitle: 'Job title',
  jobDescription: 'Job description',
  primaryCountry: 'Country',
  primaryState: 'State',
  primaryCity: 'City',
  jobRadius: 'Job radius',
  jobExpiryDate: 'Job expiry date',
  jobCategory: 'Job category',
  jobType: 'Job type',
  openings: 'Number of openings',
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
  const [detailErrors, setDetailErrors] = useState<DetailsStepErrors>({})
  const [errorTick, setErrorTick] = useState(0)
  const [summaryOpen, setSummaryOpen] = useState(false)
  const formBodyRef = useRef<HTMLDivElement>(null)

  // Take the user to the first field that stopped Continue
  useEffect(() => {
    if (errorTick === 0) return
    formBodyRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [errorTick])

  // Back to the top when the step changes
  useEffect(() => {
    formBodyRef.current?.scrollTo({ top: 0 })
  }, [step])

  // Once messages are showing, clear each one as its field is fixed
  const showingCreateErrors = Object.keys(createErrors).length > 0
  const showingDetailErrors = Object.keys(detailErrors).length > 0
  useEffect(() => {
    if (showingCreateErrors) setCreateErrors(validateJobInformation(form))
    if (showingDetailErrors) setDetailErrors(validateJobDetails(form))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form])

  function patchForm(patch: Partial<CreateJobFormState>) {
    setForm((current) => ({ ...current, ...patch }))
  }

  /** Steps the user may open: each needs the ones before it to be complete. */
  function furthestOpenStep(current: CreateJobFormState) {
    if (Object.keys(validateJobInformation(current)).length) return 0
    if (Object.keys(validateJobDetails(current)).length) return 1
    return LAST_STEP
  }

  function goTo(next: number) {
    if (next >= 2 && form.criteria.length === 0) {
      // Stand-in for the JD analysis: draft criteria from what was entered
      setForm((current) => ({ ...current, criteria: draftCriteria(current) }))
    }
    setStep(next)
    setMaxReached((max) => Math.max(max, next))
  }

  function checkStep(index: number): boolean {
    if (index === 0) {
      const errors = validateJobInformation(form)
      setCreateErrors(errors)
      if (Object.keys(errors).length) {
        setErrorTick((tick) => tick + 1)
        setSummaryOpen(true)
        return false
      }
    }
    if (index === 1) {
      const errors = validateJobDetails(form)
      setDetailErrors(errors)
      if (Object.keys(errors).length) {
        setErrorTick((tick) => tick + 1)
        setSummaryOpen(true)
        return false
      }
    }
    return true
  }

  function handleContinue() {
    if (!checkStep(step)) return
    if (step >= LAST_STEP) {
      const first = [0, 1].find((index) => !checkStep(index))
      if (first !== undefined) {
        setStep(first)
        return
      }
      upsertExtraJob(createListingFromForm(form, 'active'))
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

  // Summary of what still stops Continue on this step; it closes once all are fixed
  const stepErrors = step === 0 ? createErrors : step === 1 ? detailErrors : {}
  const errorNames = Object.keys(stepErrors).map((key) => FIELD_NAMES[key] ?? key)
  const showSummary = summaryOpen && errorNames.length > 0

  function handleSaveDraft() {
    const listing = persistDraftListing(form)
    toast.success(`“${listing.title}” saved as a draft`, {
      title: 'Draft saved',
    })
    navigate('/jobs', { state: JOBS_DRAFT_NAV_STATE })
  }

  function resetWizard() {
    setForm(newJobForm())
    setStep(0)
    setMaxReached(0)
    setCreateErrors({})
    setDetailErrors({})
    setSuccess(false)
  }

  return (
    <div className="flex h-full min-h-0 w-full min-w-0 flex-col bg-page">
      <AppTopBar />

      {success ? (
        <div className="flex min-h-0 flex-1 items-center justify-center bg-white p-8">
          <SuccessMessage
            title="Job created and activated"
            description={
              form.visibleOnCareerPage
                ? 'It is open to candidates and shows on your careers page.'
                : 'It is open to candidates. It does not show on your careers page.'
            }
            primaryAction={{
              label: 'View all jobs',
              onClick: () => navigate('/jobs'),
            }}
            secondaryAction={{
              label: 'Create another job',
              onClick: resetWizard,
            }}
          />
        </div>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col bg-page">
          <div className="flex min-h-0 flex-1 flex-col px-4 pt-4 sm:px-6 sm:pt-6">
            <header className="shrink-0 border-b border-[var(--sx-border)] bg-page pb-4">
              <button
                type="button"
                onClick={() => navigate('/jobs')}
                className="-ml-1 inline-flex items-center gap-1.5 rounded-lg px-1 py-0.5 text-sm font-medium text-[var(--sx-text-secondary)] transition-colors hover:text-[var(--sx-neutral-900)] focus-visible:outline-none focus-visible:shadow-[var(--sx-focus-ring)]"
              >
                <ArrowLeft className="size-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                Back to Jobs
              </button>

              <PageHeader
                className="mt-1"
                title="Create a job"
                subtitle="SniperAI suggests the details and screening criteria as you go."
              />
            </header>

            {/* Steps on the left, the form scrolls on the right */}
            <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden lg:flex-row">
              <aside className="relative z-20 w-full shrink-0 overflow-visible border-b border-[var(--sx-border)] bg-white lg:w-64 lg:border-b-0 lg:border-r">
                <StepsWizard
                  steps={[...CREATE_JOB_STEPS]}
                  currentStep={step}
                  completedThrough={Math.min(maxReached, furthestOpenStep(form))}
                  onStepClick={(index) => {
                    if (index <= step || index <= Math.min(maxReached, furthestOpenStep(form))) goTo(index)
                  }}
                />
              </aside>

              <div
                ref={formBodyRef}
                className="relative z-0 min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto bg-white py-4 sm:py-6 lg:pl-6 scrollbar-none"
              >
                {showSummary ? (
                  <div
                    role="alert"
                    className="mb-6 flex items-start gap-3 rounded-[10px] border border-[var(--sx-danger-600)] bg-[var(--sx-danger-50)] px-4 py-3"
                  >
                    <CircleAlert
                      className="mt-0.5 size-5 shrink-0 text-[var(--sx-danger-600)]"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold leading-5 text-[var(--sx-neutral-900)]">
                        Fix {errorNames.length} {errorNames.length === 1 ? 'field' : 'fields'} to continue
                      </p>
                      <p className="mt-0.5 text-sm leading-5 text-[var(--sx-neutral-900)]">
                        {errorNames.join(', ')}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSummaryOpen(false)}
                      aria-label="Close error summary"
                      className="-mr-1.5 -mt-1 inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-[var(--sx-neutral-900)] hover:bg-[var(--sx-danger-600)]/10 focus-visible:outline-none focus-visible:shadow-[var(--sx-focus-ring)]"
                    >
                      <X className="size-4" strokeWidth={2} aria-hidden="true" />
                    </button>
                  </div>
                ) : null}
                {step === 0 ? (
                  <StepCreateJob value={form} onChange={patchForm} errors={createErrors} />
                ) : null}
                {step === 1 ? (
                  <StepJobDetails value={form} onChange={patchForm} errors={detailErrors} />
                ) : null}
                {step === 2 ? <StepJobAnalyzer value={form} onChange={patchForm} /> : null}
                {step === 3 ? (
                  <StepReview value={form} onChange={patchForm} onEditStep={goTo} />
                ) : null}
              </div>
            </div>
          </div>

          <footer className="z-30 shrink-0 border-t border-[var(--sx-border)] bg-white px-4 py-3 sm:px-6 sm:py-4">
            <div className="flex flex-wrap items-center gap-2 sm:justify-end sm:gap-3">
              {step >= LAST_STEP ? (
                <p className="basis-full text-sm leading-5 text-[var(--sx-text-secondary)] sm:mr-auto sm:max-w-[22rem] sm:basis-auto">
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
                  className="min-w-0 flex-1 sm:flex-none sm:min-w-[6.5rem]"
                >
                  Previous
                </Button>
              ) : null}
              <Button
                type="button"
                variant="outline"
                onClick={handleSaveDraft}
                className="min-w-0 flex-1 sm:flex-none sm:min-w-[7.5rem]"
              >
                Save as draft
              </Button>
              <Button
                type="button"
                onClick={handleContinue}
                className="order-first w-full min-w-0 basis-full sm:order-none sm:w-auto sm:basis-auto sm:min-w-[6.5rem]"
              >
                {step >= LAST_STEP ? 'Create and activate' : 'Continue'}
              </Button>
            </div>
          </footer>
        </div>
      )}
    </div>
  )
}
