import { JobViewEditPanel } from '../components/jobs/JobViewEditPanel'
import { getJobByCode } from '../data/applications'
import { ResumePreview } from '../components/candidate-profile/ResumePreview'
import { ScoreSummaryPanel } from '../components/candidate-profile/ScoreSummaryPanel'
import {
  Fragment,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  BellRing,
  CalendarCheck,
  CalendarClock,
  CalendarX,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Clock3,
  FileText,
  Hourglass,
  Info,
  Layers,
  Search,
  Send,
  Share2,
  Sparkles,
  X,
  type LucideIcon,
} from 'lucide-react'
import { AiAssessmentSection } from '../components/interviews/assessment/AiAssessmentSection'
import { AiRecommendationSection } from '../components/interviews/assessment/AiRecommendationSection'
import { PrintRoundsMenu } from '../components/interviews/assessment/PrintRoundsMenu'
import { VideoResponsesSection } from '../components/interviews/assessment/VideoResponsesSection'
import { PageContainer } from '../components/layout'
import {
  Button,
  Select,
  SidePanel,
  StarRating,
  Textarea,
  toast,
  MetricCard,
} from '../components/ui'
import {
  MATCH_BAR_CLASS,
  SKILL_BAR_CLASS,
  SKILL_GROUP_PROMPT,
  SKILL_PERCENT_CLASS,
  getOneWayAssessment,
  type AssessmentMatchRow,
  type AssessmentProctorId,
  type AssessmentProctorMetric,
  type AssessmentRoundResult,
  type AssessmentRoundStatus,
  type AssessmentRoundTab,
  type AssessmentSkillGroup,
  type OneWayAssessment,
} from '../data/oneWayAssessment'
import { ONE_WAY_TYPE_META, getOneWayInvites } from '../data/oneWayInterviews'
import { cn } from '../lib/cn'

const DECISION_OPTIONS = [
  'Short List',
  'On Hold',
  'Reject',
  'Hire',
] as const

type DecisionOption = (typeof DECISION_OPTIONS)[number]

const CONTENT_TABS = [
  { id: 'video', label: 'Video Interview' },
  { id: 'ai', label: 'AI Assessment' },
] as const

type ContentTab = (typeof CONTENT_TABS)[number]['id']

const SKILL_SORT_OPTIONS = [
  'Relevance',
  'Match % High-Low',
  'Name A-Z',
] as const

type SkillSortOption = (typeof SKILL_SORT_OPTIONS)[number]

const PROCTOR_HELP: Record<AssessmentProctorId, string> = {
  copy: 'Times the candidate used copy/paste during the interview.',
  refresh: 'Times the candidate refreshed the interview page.',
  edit: 'Times browser or device settings were changed mid-interview.',
  focus: 'Times the interview window lost focus.',
  eyes: 'Times eye-tracking detected the candidate looking away.',
  phone: 'Times a phone was detected in the camera frame.',
  ai: 'Times AI-assisted answering patterns were flagged.',
}

async function copyText(value: string, successMessage: string, title: string) {
  try {
    await navigator.clipboard.writeText(value)
    toast.success(successMessage, { title })
  } catch {
    toast.error('Could not copy to clipboard.', { title })
  }
}

const CARD_ACTION_CLASS =
  'mt-4 inline-flex h-10 w-full items-center justify-center rounded-lg border border-[var(--sx-neutral-300)] text-[13px] font-semibold text-[var(--sx-neutral-900)] hover:bg-[var(--sx-neutral-50)]'

const CHIP_CLASS =
  'rounded-full bg-[var(--sx-neutral-50)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--sx-neutral-700)]'

/** Collapsed Role-Based Assessment cards show this many tags before Show All. */

/**
 * One-Way Interview → Completed → View Assessment.
 * Full assessment view in the main (right) content area.
 */
export function OneWayViewAssessmentPage() {
  const navigate = useNavigate()
  const { interviewId = '', inviteId = '' } = useParams()
  const assessment = getOneWayAssessment(interviewId, inviteId)

  const completedInvites = useMemo(
    () =>
      getOneWayInvites(interviewId).filter(
        (invite) => invite.status === 'completed',
      ),
    [interviewId],
  )
  const currentInviteIndex = completedInvites.findIndex(
    (invite) => invite.id === inviteId,
  )

  const [contentTab, setContentTab] = useState<ContentTab>('video')
  const [skillQuery, setSkillQuery] = useState('')
  const [skillSort, setSkillSort] = useState<SkillSortOption>('Relevance')
  // Hiring-manager form shows the active round; saved values live per round.
  const firstResult = assessment?.rounds.find(
    (r) => r.status === 'Completed',
  )
  const firstForm =
    firstResult?.status === 'Completed' ? firstResult.result : undefined
  const [activeRound, setActiveRound] = useState(
    firstResult?.id ?? assessment?.rounds[0]?.id ?? 'r1',
  )
  const [hmRating, setHmRating] = useState(firstForm?.hmRating ?? 3)
  const [hmNotes, setHmNotes] = useState(firstForm?.hmNotes ?? '')
  const [hmDecision, setHmDecision] = useState(
    firstForm?.hmDecision ?? 'Short List',
  )
  const [savedHm, setSavedHm] = useState<
    Record<string, { hmRating: number; hmNotes: string; hmDecision: string }>
  >({})
  const [recruiterStatus, setRecruiterStatus] = useState(
    assessment?.recruiterStatus ?? 'Short List',
  )
  const [detailPanel, setDetailPanel] = useState<'score' | 'cv' | 'job' | null>(null)

  const backPath = `/e2e-interviews/one-way/${interviewId}`

  if (!assessment) {
    return (
      <PageContainer contentClassName="gap-4">
        <BackLink onClick={() => navigate(backPath)} />
        <div className="rounded-xl border border-dashed border-[var(--sx-neutral-200)] bg-white px-6 py-12 text-center">
          <p className="text-sm font-semibold text-[var(--sx-neutral-900)]">
            Assessment not found
          </p>
          <p className="mt-1 text-sm text-[var(--sx-neutral-500)]">
            This invite may not be completed yet.
          </p>
        </div>
      </PageContainer>
    )
  }

  /** The job this interview is for, opened read-only from "View Job in SAI" */
  const assessmentJob = getJobByCode(assessment.interview.jobReqId)

  const rounds = assessment.rounds
  const activeRoundIndex = Math.max(
    0,
    rounds.findIndex((round) => round.id === activeRound),
  )
  const round = rounds[activeRoundIndex] ?? rounds[0]!
  const activeRoundStatus: AssessmentRoundStatus = round.status
  /** Results exist only for completed rounds. */
  const result = round.status === 'Completed' ? round.result : null

  function savedHmFor(
    roundId: string,
    source: AssessmentRoundResult,
  ): { hmRating: number; hmNotes: string; hmDecision: string } {
    return (
      savedHm[roundId] ?? {
        hmRating: source.hmRating,
        hmNotes: source.hmNotes,
        hmDecision: source.hmDecision,
      }
    )
  }

  function selectRound(roundId: string) {
    const next = rounds.find((r) => r.id === roundId)
    if (!next || next.id === round.id) return
    setActiveRound(next.id)
    if (next.status === 'Completed') {
      const form = savedHmFor(next.id, next.result)
      setHmRating(form.hmRating)
      setHmNotes(form.hmNotes)
      setHmDecision(form.hmDecision)
    }
    setSkillQuery('')
  }

  const skillQueryNormalized = skillQuery.trim().toLowerCase()
  const filteredGroups = (result?.skillGroups ?? [])
    // Search matches the area name, the AI explanation or any skill in it
    .filter(
      (group) =>
        !skillQueryNormalized ||
        [group.title, group.aiExplanation, ...group.tags.map((t) => t.label)]
          .join(' ')
          .toLowerCase()
          .includes(skillQueryNormalized),
    )
    .slice()
    .sort((a, b) => {
      switch (skillSort) {
        case 'Match % High-Low':
          return b.percent - a.percent
        case 'Name A-Z':
          return a.title.localeCompare(b.title)
        case 'Relevance':
          return 0
        default: {
          const _exhaustive: never = skillSort
          return _exhaustive
        }
      }
    })


  function resetHiringManagerForm() {
    if (!result) return
    const form = savedHmFor(round.id, result)
    setHmRating(form.hmRating)
    setHmNotes(form.hmNotes)
    setHmDecision(form.hmDecision as DecisionOption)
    toast.success('Hiring manager form reset.', { title: 'Assessment' })
  }

  function goToCompletedInvite(offset: number) {
    if (completedInvites.length === 0 || currentInviteIndex < 0) {
      toast.error('No other completed candidates available.', {
        title: 'Assessment',
      })
      return
    }
    const nextIndex =
      (currentInviteIndex + offset + completedInvites.length) %
      completedInvites.length
    const nextInvite = completedInvites[nextIndex]
    if (!nextInvite) return
    navigate(`/e2e-interviews/one-way/${interviewId}/assessment/${nextInvite.id}`)
    toast.success(`Opened ${nextInvite.name}.`, { title: 'Assessment' })
  }



  function cycleSkillSort() {
    const index = SKILL_SORT_OPTIONS.indexOf(skillSort)
    const next =
      SKILL_SORT_OPTIONS[(index + 1) % SKILL_SORT_OPTIONS.length] ?? 'Relevance'
    setSkillSort(next)
    toast.success(`Sorted by ${next}.`, { title: 'Role-Based Assessment' })
  }

  return (
    <PageContainer contentClassName="gap-4 !bg-page sm:gap-5">
      {/* Top bar: back · candidate · round + status | candidate nav + actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--sx-neutral-200)] bg-white px-4 py-2.5 sm:px-5">
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <BackLink onClick={() => navigate(backPath)} />
          <span aria-hidden className="h-6 w-px bg-[var(--sx-neutral-200)]" />
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[var(--sx-primary-50)] text-[13px] font-semibold text-[var(--sx-neutral-900)]">
              {assessment.invite.name.charAt(0).toUpperCase()}
            </span>
            <p className="truncate text-[15px] font-bold text-[var(--sx-neutral-900)]">
              {assessment.invite.name}
            </p>
            <span className="shrink-0 text-[13px] text-[var(--sx-neutral-500)]">
              · {round.label}
            </span>
            <span
              className={cn(
                'shrink-0 rounded-full px-2.5 py-0.5 text-[12px] font-semibold',
                ROUND_STATUS_BADGE_CLASS[activeRoundStatus],
              )}
            >
              {activeRoundStatus}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <IconNavButton
            label="Previous candidate"
            onClick={() => goToCompletedInvite(-1)}
          >
            <ChevronLeft className="size-4" strokeWidth={2} />
          </IconNavButton>
          <IconNavButton
            label="Next candidate"
            onClick={() => goToCompletedInvite(1)}
          >
            <ChevronRight className="size-4" strokeWidth={2} />
          </IconNavButton>
        </div>
      </div>

      {/* Candidate card: identity, job, recruiter, round stepper */}
      <header className="rounded-xl border border-[var(--sx-neutral-200)] bg-white px-4 py-4 sm:px-5">
        <div className="flex flex-wrap items-start gap-x-10 gap-y-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-lg font-bold text-[var(--sx-neutral-900)]">
                {assessment.invite.name}
              </p>
              <span className="rounded-full bg-[var(--sx-primary-50)] px-2.5 py-0.5 text-[12px] font-semibold text-[var(--sx-primary-600)]">
                {recruiterStatus}
              </span>
            </div>
            <a
              href={`mailto:${assessment.invite.email}`}
              className="mt-0.5 block truncate text-[13px] text-[var(--sx-neutral-700)] hover:text-[var(--sx-neutral-900)] hover:underline"
            >
              {assessment.invite.email}
            </a>
          </div>

          <HeaderField label="Job">{assessment.jobLabel}</HeaderField>
          <HeaderField label="Recruiter">
            {assessment.recruiterName}{' '}
            <span className="text-[var(--sx-neutral-600)]">
              ({assessment.recruiterEmail})
            </span>
          </HeaderField>

          <div className="flex w-full flex-wrap items-center gap-2 lg:ml-auto lg:w-auto lg:self-center">
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                void copyText(
                  window.location.href,
                  'Assessment link copied.',
                  'Share',
                )
              }
              className="!h-10 gap-2 !rounded-lg border-[var(--sx-neutral-300)] !bg-white px-4 text-sm font-medium text-[var(--sx-neutral-900)] hover:!bg-[var(--sx-neutral-50)]"
            >
              <Share2 className="size-4" strokeWidth={1.75} />
              Share
            </Button>
            <PrintRoundsMenu
              assessment={assessment}
              activeRoundId={round.id}
              interviewTypeLabel={
                ONE_WAY_TYPE_META[assessment.interview.type]?.label ??
                'One-way'
              }
              triggerClassName="!h-10 gap-2 !rounded-lg border-[var(--sx-neutral-300)] !bg-white px-4 text-sm font-medium text-[var(--sx-neutral-900)] hover:!bg-[var(--sx-neutral-50)]"
            />
          </div>
        </div>
      </header>

      {/* Round body: round details + stepper, then every round section */}
      <div className="grid items-start gap-4 sm:gap-5 md:grid-cols-[minmax(0,4fr)_minmax(0,1fr)]">
      <div className="min-w-0">
        <RoundStepper
          rounds={rounds}
          activeId={activeRound}
          onSelect={selectRound}
        />

        <div
          id="round-panel"
          role="tabpanel"
          aria-labelledby={`round-tab-${activeRound}`}
          className="flex flex-col gap-4 rounded-b-xl border border-t-0 border-[var(--sx-neutral-200)] bg-white p-4 sm:gap-5 sm:p-5"
        >
        {/* Round overview: what this round is + where the candidate stands */}
        <section className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 rounded-xl border border-[var(--sx-neutral-200)] bg-white px-4 py-4 sm:px-5">
          <dl className="flex min-w-0 flex-wrap gap-x-8 gap-y-3 text-[13px]">
            {ONE_WAY_TYPE_META[assessment.interview.type]?.label ? (
              <RoundMetaField icon={Layers} label="Interview Type">
                {ONE_WAY_TYPE_META[assessment.interview.type]?.label}
              </RoundMetaField>
            ) : null}
            <RoundMetaField icon={FileText} label="Template">
              {round.templateName}
            </RoundMetaField>
            <RoundMetaField icon={Send} label="Invited On">
              {round.invitedOn}
            </RoundMetaField>
            {round.status === 'Completed' ? (
              <>
                <RoundMetaField icon={Clock3} label="Time">
                  {round.result.interviewDuration}
                </RoundMetaField>
                <RoundMetaField icon={CalendarCheck} label="Completed On">
                  {round.completedOn}
                </RoundMetaField>
              </>
            ) : round.status === 'Expired' ? (
              <RoundMetaField icon={CalendarX} label="Expired On">
                {round.expiredOn}
              </RoundMetaField>
            ) : (
              <RoundMetaField icon={CalendarClock} label="Due By">
                {round.dueOn}
              </RoundMetaField>
            )}
          </dl>

          <dl className="flex flex-wrap items-stretch gap-x-5 gap-y-3">
            <div>
              <dt className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--sx-neutral-500)]">
                Round Status
              </dt>
              <dd
                className={cn(
                  'mt-1.5 inline-flex items-center gap-1.5 text-sm font-semibold',
                  ROUND_STATUS_TEXT[activeRoundStatus].className,
                )}
              >
                {(() => {
                  const StatusIcon = ROUND_STATUS_TEXT[activeRoundStatus].icon
                  return <StatusIcon className="size-4" strokeWidth={2} />
                })()}
                {activeRoundStatus}
              </dd>
            </div>
            <span aria-hidden className="w-px bg-[var(--sx-neutral-200)]" />
            <div>
              <dt className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--sx-neutral-500)]">
                Current Status
              </dt>
              <dd className="mt-1.5">
                <span
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] font-semibold',
                    CURRENT_STATUS_TAG_CLASS[activeRoundStatus],
                  )}
                >
                  <span className="size-1.5 rounded-full bg-current" aria-hidden />
                  {round.currentStatus}
                </span>
              </dd>
            </div>
          </dl>
        </section>

        {round.status !== 'Completed' ? (
          <RoundNotCompletedState
            round={round}
            candidateName={assessment.invite.name}
          />
        ) : null}

        {result ? (
        <>
        <AiRecommendationSection
          key={round.id}
          result={result}
          onViewAllQuestions={() => {
            setContentTab('video')
            document
              .getElementById('interview-responses')
              ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
          }}
        />

        <section className="rounded-xl border border-[var(--sx-neutral-200)] bg-white p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-base font-bold text-[var(--sx-neutral-900)]">
                Role-Based Assessment
              </h2>
              <p className="mt-1 text-xs text-[var(--sx-neutral-500)]">
                Must have skills : {result.mustHaveMatched} · Good to have
                skills : {result.goodToHaveMatched}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex h-9 items-center gap-2 rounded-md border border-[var(--sx-neutral-200)] bg-white px-2.5">
                <Search className="size-3.5 text-[var(--sx-neutral-500)]" strokeWidth={1.75} />
                <input
                  value={skillQuery}
                  onChange={(e) => setSkillQuery(e.target.value)}
                  placeholder="Search"
                  className="w-32 border-0 bg-transparent text-sm text-[var(--sx-neutral-900)] outline-none placeholder:text-[var(--sx-neutral-500)] sm:w-40"
                />
              </label>
              <button
                type="button"
                onClick={cycleSkillSort}
                className="inline-flex h-9 items-center gap-1 rounded-md border border-[var(--sx-neutral-200)] bg-white px-3 text-[12px] font-semibold text-[var(--sx-neutral-700)]"
              >
                Sort By : {skillSort}
                <ChevronDown className="size-3.5" strokeWidth={2} />
              </button>
            </div>
          </div>

          <div className="mt-4 grid gap-3 lg:grid-cols-3">
            {filteredGroups.map((group) => (
              <SkillGroupCard key={group.id} group={group} />
            ))}
          </div>
          {filteredGroups.length === 0 ? (
            <p className="py-6 text-center text-sm text-[var(--sx-neutral-500)]">
              No assessment areas match “{skillQuery}”.
            </p>
          ) : null}
        </section>

        {/* Interview Responses: recorded answers and the AI's read of them */}
        <section
          id="interview-responses"
          className="scroll-mt-4 rounded-xl border border-[var(--sx-neutral-200)] bg-white p-4 sm:p-5"
        >
          <h2 className="text-base font-bold text-[var(--sx-neutral-900)]">
            Interview Responses
          </h2>
          <p className="mt-1 text-xs text-[var(--sx-neutral-500)]">
            {result.questions.length} questions · {result.interviewDuration} ·
            Watch the recorded answers or review the AI evaluation
          </p>

          <div
            role="tablist"
            aria-label="Interview responses view"
            className="mt-4 flex gap-5 border-b border-[var(--sx-neutral-200)]"
          >
            {CONTENT_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={contentTab === tab.id}
                onClick={() => setContentTab(tab.id)}
                className={cn(
                  '-mb-px border-b-2 px-0.5 pb-2.5 text-sm font-semibold transition-colors',
                  contentTab === tab.id
                    ? 'border-[var(--sx-neutral-900)] text-[var(--sx-neutral-900)]'
                    : 'border-transparent text-[var(--sx-neutral-500)] hover:text-[var(--sx-neutral-900)]',
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="mt-4">
            {contentTab === 'video' ? (
              <div className="rounded-xl border border-[var(--sx-neutral-200)] bg-white p-4 sm:p-5">
                <VideoResponsesSection
                  key={round.id}
                  durationLabel={result.interviewDuration}
                  questions={result.questions}
                  candidateName={assessment.invite.name}
                />
              </div>
            ) : (
              <AiAssessmentSection key={round.id} data={result.aiAssessment} />
            )}
          </div>
        </section>

            <section className="rounded-xl border border-[var(--sx-neutral-200)] bg-white p-4 sm:p-5">
              <ProctoringDetailsSection items={result.proctoring} />
            </section>

            <section className="rounded-xl border border-[var(--sx-neutral-200)] bg-white p-4 sm:p-5">
              <ReviewAndRatingSection
                recruiterRating={result.recruiterRating}
                recruiterStatus={recruiterStatus}
                hmRating={hmRating}
                hmNotes={hmNotes}
                hmDecision={hmDecision}
                onHmRatingChange={setHmRating}
                onHmNotesChange={setHmNotes}
                onHmDecisionChange={setHmDecision}
                onSave={() => {
                  setSavedHm((prev) => ({
                    ...prev,
                    [round.id]: { hmRating, hmNotes, hmDecision },
                  }))
                  setRecruiterStatus(hmDecision)
                  toast.success(
                    `Saved ${round.label} rating ${hmRating}/5 with status “${hmDecision}”.`,
                    { title: 'Assessment' },
                  )
                }}
                onReset={resetHiringManagerForm}
              />
            </section>
        </>
        ) : null}
        </div>
      </div>

        <ResumeJdMatchSection
          assessment={assessment}
          onOpenScore={() => setDetailPanel('score')}
          onOpenCv={() => setDetailPanel('cv')}
          onOpenJob={() => {
            if (assessmentJob) setDetailPanel('job')
            else toast.error('This job could not be found in SAI.', { title: 'Job' })
          }}
        />
      </div>

      <SidePanel
        open={detailPanel === 'score'}
        onClose={() => setDetailPanel(null)}
        title="Score Explanation"
        widthClassName="w-full max-w-[56rem]"
      >
        <ScoreSummaryPanel />
      </SidePanel>

      <SidePanel
        open={detailPanel === 'cv'}
        onClose={() => setDetailPanel(null)}
        title="Full CV"
        widthClassName="w-full max-w-[48rem]"
      >
        <ResumePreview />
      </SidePanel>
      <JobViewEditPanel
        open={detailPanel === 'job'}
        job={assessmentJob ?? null}
        viewFooter="close-only"
        onClose={() => setDetailPanel(null)}
      />
    </PageContainer>
  )
}

function ProctoringDetailsSection({
  items,
}: {
  items: AssessmentProctorMetric[]
}) {
  return (
    <section>
      <h2 className="text-base font-bold text-[var(--sx-neutral-900)]">Proctoring Details</h2>
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
        {items.map((item) => (
          <MetricCard
            key={item.id}
            label={item.label}
            value={item.value}
            action={
              <button
                type="button"
                aria-label={`${item.label} info`}
                onClick={() =>
                  toast.success(PROCTOR_HELP[item.id], {
                    title: item.label,
                  })
                }
                className="shrink-0 rounded p-0.5 text-[var(--sx-neutral-500)] hover:text-[var(--sx-neutral-900)]"
              >
                <Info className="size-3.5" strokeWidth={1.75} />
              </button>
            }
          />
        ))}
      </div>
    </section>
  )
}

function ReviewAndRatingSection({
  recruiterRating,
  recruiterStatus,
  hmRating,
  hmNotes,
  hmDecision,
  onHmRatingChange,
  onHmNotesChange,
  onHmDecisionChange,
  onSave,
  onReset,
}: {
  recruiterRating: number
  recruiterStatus: string
  hmRating: number
  hmNotes: string
  hmDecision: string
  onHmRatingChange: (value: number) => void
  onHmNotesChange: (value: string) => void
  onHmDecisionChange: (value: DecisionOption) => void
  onSave: () => void
  onReset: () => void
}) {
  return (
    <section className="space-y-3">
      <h2 className="text-base font-bold text-[var(--sx-neutral-900)]">Review & Rating</h2>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.55fr)] lg:items-start">
        <div className="rounded-xl border border-[var(--sx-neutral-200)] bg-white p-4 sm:p-5">
          <h3 className="text-sm font-bold text-[var(--sx-neutral-900)]">Recruiter Rating</h3>
          <div className="mt-4">
            <p className="text-[11px] font-semibold text-[var(--sx-neutral-500)]">Rating</p>
            <StarRating
              value={recruiterRating}
              size="md"
              className="mt-1.5"
            />
            <p className="mt-5 text-[11px] font-semibold text-[var(--sx-neutral-500)]">
              Current Status
            </p>
            <p className="mt-1 text-sm font-bold text-[var(--sx-neutral-900)]">
              {recruiterStatus}
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--sx-neutral-200)] bg-white p-4 sm:p-5">
          <h3 className="text-sm font-bold text-[var(--sx-neutral-900)]">
            Hiring Manager Rating
          </h3>
          <div className="mt-4 space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-[12px] font-semibold text-[var(--sx-neutral-500)]">
                Give Rating
              </p>
              <StarRating
                value={hmRating}
                interactive
                size="lg"
                onChange={onHmRatingChange}
                aria-label="Hiring manager rating"
              />
            </div>
            <Textarea
              label="Assessment Notes"
              value={hmNotes}
              onChange={(e) => onHmNotesChange(e.target.value)}
              placeholder="Enter Assessment Notes"
              rows={4}
            />
            <Select
              label="Decision Status"
              options={[...DECISION_OPTIONS]}
              value={hmDecision}
              onChange={(e) =>
                onHmDecisionChange(e.target.value as DecisionOption)
              }
              className="bg-white"
            />
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                onClick={onSave}
                className="!h-10 !rounded-md !bg-[var(--sx-action)] px-5 text-white hover:!bg-[var(--sx-action-hover)]"
              >
                Save
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={onReset}
                className="!h-10 !rounded-md border-[var(--sx-neutral-900)] px-5 text-[var(--sx-neutral-900)]"
              >
                Reset
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function ResumeJdMatchSection({
  assessment,
  onOpenScore,
  onOpenCv,
  onOpenJob,
}: {
  assessment: OneWayAssessment
  onOpenScore: () => void
  onOpenCv: () => void
  onOpenJob: () => void
}) {
  return (
    <aside className="grid min-w-0 gap-4 sm:grid-cols-2 sm:gap-5 md:grid-cols-1">
      <article className="flex min-w-0 flex-col rounded-xl border border-[var(--sx-neutral-200)] bg-white p-4 sm:p-5">
        <div className="flex items-start justify-between gap-2">
          <h2 className="text-base font-bold text-[var(--sx-neutral-900)]">
            Resume & JD Match
          </h2>
          <span className="text-xl font-bold tabular-nums text-[var(--sx-success-500)]">
            {assessment.resumeMatchPercent}%
          </span>
        </div>
        <ul className="mt-4 flex flex-1 flex-col gap-3">
          {assessment.matchRows.map((row) => (
            <MatchBarRow key={row.id} row={row} />
          ))}
        </ul>
        <button
          type="button"
          onClick={onOpenScore}
          className={CARD_ACTION_CLASS}
        >
          View Score Explanation
        </button>
      </article>

      <article className="flex min-w-0 flex-col rounded-xl border border-[var(--sx-neutral-200)] bg-white p-4 sm:p-5">
        <h2 className="text-base font-bold text-[var(--sx-neutral-900)]">CV Summary</h2>
        <dl className="mt-4 flex-1 space-y-3 text-[13px]">
          <SummaryField
            label="Current Role"
            value={assessment.cvSummary.currentRole}
          />
          <SummaryField
            label="Experience"
            value={assessment.cvSummary.experience}
          />
          <SummaryField
            label="Education"
            value={assessment.cvSummary.education}
          />
          <SummaryField label="Top Skills">
            <ChipList items={assessment.cvSummary.skills} />
          </SummaryField>
        </dl>
        <button type="button" onClick={onOpenCv} className={CARD_ACTION_CLASS}>
          View Full CV
        </button>
      </article>

      <article className="flex min-w-0 flex-col rounded-xl border border-[var(--sx-neutral-200)] bg-white p-4 sm:p-5">
        <h2 className="text-base font-bold text-[var(--sx-neutral-900)]">Job Description</h2>
        <dl className="mt-4 flex-1 space-y-3 text-[13px]">
          <SummaryField
            label="Job Title"
            value={assessment.jobDescription.title}
          />
          <SummaryField
            label="Department"
            value={assessment.jobDescription.department}
          />
          <SummaryField
            label="Location"
            value={assessment.jobDescription.location}
          />
          <SummaryField label="Key Requirements">
            <ChipList items={assessment.jobDescription.requirements} />
          </SummaryField>
        </dl>
        <button
          type="button"
          onClick={onOpenJob}
          className={CARD_ACTION_CLASS}
        >
          View Job in SAI
        </button>
      </article>
    </aside>
  )
}

function BackLink({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--sx-neutral-900)] hover:underline"
    >
      <ArrowLeft className="size-4" strokeWidth={2} />
      Go Back
    </button>
  )
}

const ROUND_STATUS_BADGE_CLASS: Record<AssessmentRoundStatus, string> = {
  Completed: 'bg-[var(--sx-success-50)] text-[var(--sx-success-500)]',
  Pending: 'bg-[var(--sx-warning-50)] text-[var(--sx-warning-600)]',
  Expired: 'bg-[var(--sx-danger-50)] text-[var(--sx-danger-600)]',
}

const ROUND_STATUS_TEXT: Record<
  AssessmentRoundStatus,
  { icon: LucideIcon; className: string }
> = {
  Completed: { icon: CheckCircle2, className: 'text-[var(--sx-success-600)]' },
  Pending: { icon: Clock3, className: 'text-[var(--sx-warning-600)]' },
  Expired: { icon: CircleAlert, className: 'text-[var(--sx-danger-600)]' },
}

const CURRENT_STATUS_TAG_CLASS: Record<AssessmentRoundStatus, string> = {
  Completed: 'border-[var(--sx-neutral-300)] bg-[var(--sx-primary-50)] text-[var(--sx-primary-600)]',
  Pending: 'border-[var(--sx-warning-200)] bg-[var(--sx-warning-50)] text-[var(--sx-warning-600)]',
  Expired: 'border-[var(--sx-danger-200)] bg-[var(--sx-danger-50)] text-[var(--sx-danger-600)]',
}

/** Filled badge + colour per status so a tab reads its state at a glance. */
const ROUND_TAB_STATUS: Record<
  AssessmentRoundStatus,
  { icon: LucideIcon; badgeClass: string; textClass: string }
> = {
  Completed: {
    icon: Check,
    badgeClass: 'bg-[var(--sx-success-500)] text-white',
    textClass: 'text-[var(--sx-success-600)]',
  },
  Pending: {
    icon: Clock3,
    badgeClass: 'bg-[var(--sx-warning-500)] text-white',
    textClass: 'text-[var(--sx-warning-600)]',
  },
  Expired: {
    icon: X,
    badgeClass: 'bg-[var(--sx-danger-500)] text-white',
    textClass: 'text-[var(--sx-danger-600)]',
  },
}

/** Short date for tab sub-lines: "19 Nov, 2025" → "19 Nov". */
function shortDate(value: string) {
  return value.replace(/,\s*\d{4}$/, '')
}

/** Second line of a round tab: status + the date that matters for it. */
function roundTabMeta(round: AssessmentRoundTab): string {
  switch (round.status) {
    case 'Completed':
      return `Completed · ${shortDate(round.completedOn)}`
    case 'Expired':
      return `Expired · ${shortDate(round.expiredOn)}`
    case 'Pending':
      return `Pending · Due ${shortDate(round.dueOn)}`
    default: {
      const _exhaustive: never = round
      return _exhaustive
    }
  }
}

/**
 * Shown in place of results for a round the candidate has not completed:
 * explains why there is no data and offers the next recruiter action.
 */
function RoundNotCompletedState({
  round,
  candidateName,
}: {
  round: Extract<AssessmentRoundTab, { status: 'Pending' | 'Expired' }>
  candidateName: string
}) {
  const expired = round.status === 'Expired'
  const Icon = expired ? CalendarX : Hourglass
  return (
    <section
      className={cn(
        'rounded-xl border border-dashed px-4 py-8 text-center sm:px-6',
        expired
          ? 'border-[var(--sx-danger-200)] bg-[var(--sx-neutral-50)]'
          : 'border-[var(--sx-warning-200)] bg-[var(--sx-neutral-50)]',
      )}
    >
      <span
        className={cn(
          'mx-auto grid size-12 place-items-center rounded-full',
          expired ? 'bg-[var(--sx-danger-50)] text-[var(--sx-danger-600)]' : 'bg-[var(--sx-warning-50)] text-[var(--sx-warning-600)]',
        )}
      >
        <Icon className="size-6" strokeWidth={1.75} />
      </span>
      <h2 className="mt-3 text-base font-bold text-[var(--sx-neutral-900)]">
        {expired
          ? `${round.label} expired before ${candidateName} completed it`
          : `Waiting for ${candidateName} to complete ${round.label}`}
      </h2>
      <p className="mx-auto mt-1 max-w-md text-[13px] text-[var(--sx-neutral-600)]">
        {expired
          ? `The invite sent on ${round.invitedOn} expired on ${round.expiredOn}. No responses, proctoring data or ratings were recorded.`
          : `Invite sent on ${round.invitedOn} and due by ${round.dueOn}. Results will appear here once the candidate submits.`}
      </p>

      <div className="mt-5 flex flex-wrap justify-center gap-2">
        {expired ? (
          <>
            <Button
              type="button"
              onClick={() =>
                toast.success(`${round.label} invite re-sent to ${candidateName}.`, {
                  title: 'Invite',
                })
              }
              className="!h-10 gap-2 !rounded-lg !bg-[var(--sx-action)] px-4 text-sm font-semibold text-white hover:!bg-[var(--sx-action-hover)]"
            >
              <Send className="size-4" strokeWidth={1.75} />
              Re-send Invite
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                toast.success(`${round.label} deadline extended by 3 days.`, {
                  title: 'Invite',
                })
              }
              className="!h-10 gap-2 !rounded-lg border-[var(--sx-neutral-300)] !bg-white px-4 text-sm font-medium text-[var(--sx-neutral-900)] hover:!bg-[var(--sx-neutral-50)]"
            >
              <CalendarClock className="size-4" strokeWidth={1.75} />
              Extend Deadline
            </Button>
          </>
        ) : (
          <>
            <Button
              type="button"
              onClick={() =>
                toast.success(`Reminder sent to ${candidateName}.`, {
                  title: 'Invite',
                })
              }
              className="!h-10 gap-2 !rounded-lg !bg-[var(--sx-action)] px-4 text-sm font-semibold text-white hover:!bg-[var(--sx-action-hover)]"
            >
              <BellRing className="size-4" strokeWidth={1.75} />
              Send Reminder
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                toast.success(`${round.label} deadline extended by 3 days.`, {
                  title: 'Invite',
                })
              }
              className="!h-10 gap-2 !rounded-lg border-[var(--sx-neutral-300)] !bg-white px-4 text-sm font-medium text-[var(--sx-neutral-900)] hover:!bg-[var(--sx-neutral-50)]"
            >
              <CalendarClock className="size-4" strokeWidth={1.75} />
              Extend Deadline
            </Button>
          </>
        )}
      </div>

      <div className="mx-auto mt-6 max-w-xl border-t border-[var(--sx-neutral-200)] pt-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--sx-neutral-500)]">
          {expired ? 'Not recorded for this round' : 'Available after completion'}
        </p>
        <ul className="mt-2 flex flex-wrap justify-center gap-1.5">
          {[
            'Role-Based Assessment',
            'Video Responses',
            'AI Assessment',
            'Proctoring Details',
            'Review & Rating',
          ].map((item) => (
            <li
              key={item}
              className="rounded-full border border-[var(--sx-neutral-200)] bg-white px-2.5 py-1 text-[12px] font-medium text-[var(--sx-neutral-500)]"
            >
              {item}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function RoundStepper({
  rounds,
  activeId,
  onSelect,
  className,
}: {
  rounds: AssessmentRoundTab[]
  activeId: string
  onSelect: (roundId: string) => void
  className?: string
}) {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const [scroll, setScroll] = useState({
    overflow: false,
    left: false,
    right: false,
  })

  useEffect(() => {
    const el = scrollerRef.current
    if (!el) return
    const update = () => {
      const max = el.scrollWidth - el.clientWidth
      setScroll({
        overflow: max > 1,
        left: el.scrollLeft > 0,
        right: el.scrollLeft < max - 1,
      })
    }
    update()
    el.addEventListener('scroll', update, { passive: true })
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => {
      el.removeEventListener('scroll', update)
      observer.disconnect()
    }
  }, [rounds.length])

  // Keep the selected round visible when it changes
  useEffect(() => {
    scrollerRef.current
      ?.querySelector<HTMLElement>('[aria-selected="true"]')
      ?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' })
  }, [activeId])

  function scrollByPage(direction: -1 | 1) {
    const el = scrollerRef.current
    el?.scrollBy({ left: direction * el.clientWidth * 0.75, behavior: 'smooth' })
  }

  const activeIndex = rounds.findIndex((round) => round.id === activeId)

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const step =
      event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
    if (!step || rounds.length === 0) return
    event.preventDefault()
    const next = rounds[(activeIndex + step + rounds.length) % rounds.length]
    if (!next) return
    onSelect(next.id)
    scrollerRef.current
      ?.querySelector<HTMLElement>(`#round-tab-${next.id}`)
      ?.focus()
  }

  // Folder-style tabs: every piece of the strip draws the card's top border
  // except the active tab, which opens into the card below it.
  return (
    <div className={cn('flex items-stretch', className)}>
      {scroll.overflow ? (
        <RoundScrollArrow
          direction="left"
          visible={scroll.left}
          onClick={() => scrollByPage(-1)}
        />
      ) : null}

      <div className="relative flex min-w-0 flex-1">
      <div
        ref={scrollerRef}
        role="tablist"
        aria-label="Interview rounds"
        onKeyDown={handleKeyDown}
        className="flex min-w-0 snap-x items-stretch overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {rounds.map((round, index) => {
          const active = round.id === activeId
          const status = ROUND_TAB_STATUS[round.status]
          const StatusIcon = status.icon
          return (
            <Fragment key={round.id}>
              {index > 0 ? (
                <span
                  aria-hidden
                  className="w-1.5 shrink-0 border-b border-[var(--sx-neutral-200)]"
                />
              ) : null}
              <button
                type="button"
                role="tab"
                id={`round-tab-${round.id}`}
                aria-selected={active}
                aria-controls="round-panel"
                tabIndex={active ? 0 : -1}
                onClick={() => onSelect(round.id)}
                className={cn(
                  'flex min-w-[11rem] shrink-0 snap-start items-start gap-2.5 rounded-t-xl border border-[var(--sx-neutral-200)] px-3.5 pb-2.5 pt-2.5 text-left transition-colors',
                  active
                    ? 'border-b-transparent bg-white shadow-[inset_0_3px_0_#161616]'
                    : 'bg-[var(--sx-neutral-50)] hover:bg-[var(--sx-neutral-100)]',
                )}
              >
                {/* Status badge: a filled check reads as "done" at a glance */}
                <span
                  className={cn(
                    'mt-0.5 grid size-5 shrink-0 place-items-center rounded-full',
                    status.badgeClass,
                  )}
                >
                  <StatusIcon className="size-3" strokeWidth={3} />
                </span>
                <span className="min-w-0">
                  <span className="block whitespace-nowrap text-sm leading-5">
                    <span
                      className={cn(
                        'font-bold',
                        active ? 'text-[var(--sx-neutral-900)]' : 'text-[var(--sx-neutral-700)]',
                      )}
                    >
                      {round.label}
                    </span>
                    <span className="font-medium text-[var(--sx-neutral-500)]">
                      {' '}
                      · {round.name}
                    </span>
                  </span>
                  <span className="mt-0.5 flex items-center gap-1.5 whitespace-nowrap text-[12px] leading-4">
                    <span className={cn('font-semibold', status.textClass)}>
                      {roundTabMeta(round)}
                    </span>
                    {round.status === 'Completed' ? (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-[var(--sx-primary-50)] px-1.5 py-px text-[11px] font-semibold text-[var(--sx-primary-600)]">
                        <Sparkles className="size-3" strokeWidth={1.75} />
                        {round.result.aiScore}%
                      </span>
                    ) : null}
                  </span>
                </span>
              </button>
            </Fragment>
          )
        })}
      </div>

      {/* Fills the rest of the row with the card's top border */}
      <span aria-hidden className="min-w-0 flex-1 border-b border-[var(--sx-neutral-200)]" />

      {/* Edge fades hint that more rounds are hidden on that side */}
      <span
        aria-hidden
        className={cn(
          'pointer-events-none absolute top-0 bottom-px left-0 w-10 bg-gradient-to-r from-white to-transparent transition-opacity',
          scroll.left ? 'opacity-100' : 'opacity-0',
        )}
      />
      <span
        aria-hidden
        className={cn(
          'pointer-events-none absolute top-0 bottom-px right-0 w-10 bg-gradient-to-l from-white to-transparent transition-opacity',
          scroll.right ? 'opacity-100' : 'opacity-0',
        )}
      />
      </div>

      {scroll.overflow ? (
        <RoundScrollArrow
          direction="right"
          visible={scroll.right}
          onClick={() => scrollByPage(1)}
        />
      ) : null}
    </div>
  )
}

/**
 * Arrow at either end of the round strip. Its slot stays in place (drawing
 * the strip's bottom border) so tabs don't shift when it hides at an end.
 */
function RoundScrollArrow({
  direction,
  visible,
  onClick,
}: {
  direction: 'left' | 'right'
  visible: boolean
  onClick: () => void
}) {
  const Icon = direction === 'left' ? ChevronLeft : ChevronRight
  return (
    <div
      className={cn(
        'flex shrink-0 items-center border-b border-[var(--sx-neutral-200)]',
        direction === 'left' ? 'pr-1.5' : 'pl-1.5',
      )}
    >
      <button
        type="button"
        aria-label={`Scroll rounds ${direction}`}
        onClick={onClick}
        tabIndex={visible ? 0 : -1}
        aria-hidden={!visible}
        className={cn(
          'grid size-8 place-items-center rounded-full border border-[var(--sx-neutral-200)] bg-white text-[var(--sx-neutral-900)] shadow-sm transition-[opacity,background-color] hover:bg-[var(--sx-neutral-50)]',
          visible ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
      >
        <Icon className="size-4" strokeWidth={2} />
      </button>
    </div>
  )
}

function HeaderField({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <div className="min-w-0">
      <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--sx-neutral-600)]">
        {label}
      </p>
      <p className="mt-0.5 truncate text-sm text-[var(--sx-neutral-900)]">{children}</p>
    </div>
  )
}

function IconNavButton({
  label,
  onClick,
  tone = 'outline',
  disabled = false,
  children,
}: {
  label: string
  onClick: () => void
  tone?: 'outline' | 'solid'
  disabled?: boolean
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'grid size-8 shrink-0 place-items-center rounded-md disabled:cursor-not-allowed disabled:opacity-40',
        tone === 'solid'
          ? 'border border-[var(--sx-neutral-900)] bg-[var(--sx-action)] text-white hover:bg-[var(--sx-action-hover)]'
          : 'border border-[var(--sx-neutral-200)] bg-white text-[var(--sx-neutral-900)] hover:bg-[var(--sx-neutral-100)] disabled:hover:bg-white',
      )}
    >
      {children}
    </button>
  )
}

function SkillGroupCard({ group }: { group: AssessmentSkillGroup }) {
  return (
    <article className="flex flex-col rounded-xl border border-[var(--sx-neutral-200)] bg-white p-4">
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-[15px] font-semibold text-[var(--sx-neutral-900)]">
          {group.title}
        </h3>
        <p
          className={cn(
            'shrink-0 text-[15px] font-bold tabular-nums',
            SKILL_PERCENT_CLASS[group.tone],
          )}
        >
          {group.percent}%
        </p>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--sx-neutral-100)]">
        <div
          className={cn('h-full rounded-full', SKILL_BAR_CLASS[group.tone])}
          style={{ width: `${group.percent}%` }}
        />
      </div>
      <p className="mt-2.5 text-[12px] leading-snug text-[var(--sx-neutral-500)]">
        {SKILL_GROUP_PROMPT[group.id]}
      </p>

      <p className="mt-2.5 text-[12px] font-semibold text-[var(--sx-neutral-900)]">
        AI Explanation
      </p>
      <div className="mt-1.5 flex flex-1 gap-2.5 rounded-lg bg-white px-3 py-2.5 border border-line">
        <Sparkles
          className="mt-0.5 size-4 shrink-0 text-[var(--sx-primary-600)]"
          strokeWidth={1.75}
          aria-hidden
        />
        <p className="text-[13px] leading-relaxed text-[var(--sx-neutral-700)]">
          {group.aiExplanation}
        </p>
      </div>
    </article>
  )
}

function MatchBarRow({ row }: { row: AssessmentMatchRow }) {
  return (
    <li>
      <p className="mb-1.5 text-[12px] font-semibold text-[var(--sx-neutral-700)]">
        {row.label}
      </p>
      <div className="flex items-center gap-2.5">
        <div className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-[var(--sx-neutral-100)]">
          <div
            className={cn('h-full rounded-full', MATCH_BAR_CLASS[row.tone])}
            style={{ width: `${row.percent}%` }}
          />
        </div>
        <span className="w-9 shrink-0 text-right text-[12px] font-bold tabular-nums text-[var(--sx-neutral-900)]">
          {row.percent}%
        </span>
      </div>
    </li>
  )
}

/** Labelled round detail, styled like SummaryField with a leading icon. */
function RoundMetaField({
  icon: Icon,
  label,
  children,
}: {
  icon: LucideIcon
  label: string
  children: ReactNode
}) {
  return (
    <div>
      <dt className="text-[12px] font-semibold text-[var(--sx-neutral-500)]">{label}</dt>
      <dd className="mt-0.5 inline-flex items-center gap-1.5 font-medium text-[var(--sx-neutral-900)]">
        <Icon className="size-3.5 text-[var(--sx-neutral-500)]" strokeWidth={1.75} />
        {children}
      </dd>
    </div>
  )
}

function SummaryField({
  label,
  value,
  children,
}: {
  label: string
  value?: string
  children?: ReactNode
}) {
  return (
    <div>
      <dt className="text-[12px] font-semibold text-[var(--sx-neutral-500)]">{label}</dt>
      {children ? (
        <dd className="mt-1.5">{children}</dd>
      ) : (
        <dd className="mt-0.5 font-medium text-[var(--sx-neutral-900)]">{value}</dd>
      )}
    </div>
  )
}

function ChipList({ items }: { items: string[] }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((item) => (
        <span key={item} className={CHIP_CLASS}>
          {item}
        </span>
      ))}
    </div>
  )
}
