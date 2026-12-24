import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  DataTable,
  DataTableBody,
  DataTableHead,
  DataTableRow,
  DataTableTd,
  DataTableTh,
} from '../../ui'
import { ReportChartPanel } from '../ReportChartPanel'
import {
  percent,
  plural,
  type JobGap,
  type ScoreAccuracyReport,
} from '../../../data/scoreAccuracy'
import {
  LINK_CLASS,
  NAVY,
  NOTE_CLASS,
  Pill,
  Track,
  ViewToggle,
  useCardView,
  type PillTone,
} from './parts'

/** Kept apart from the succeeded / rejected colours, which mean something else. */
const COUNTS_COLOR = '#2F6FB5'
const OPEN_COLOR = '#A9A5BD'
const LEFT_OUT_COLOR = '#B83280'

export function DataQualityTab({ report }: { report: ScoreAccuracyReport }) {
  return (
    <div className="grid shrink-0 items-start gap-5 xl:grid-cols-2">
      <div className="flex min-w-0 flex-col gap-5">
        <ApplicationsCard report={report} />
        <ReasonsCard report={report} />
      </div>
      <ImproveCard report={report} />
    </div>
  )
}

/* ------------------------------------------------------------------ what happened to everyone */

function ApplicationsCard({ report }: { report: ScoreAccuracyReport }) {
  const [view, setView] = useCardView('applications')
  const { total, decisions, open, beforeScore, noReason, otherReason } = report
  const groups = [
    { label: 'Counts', count: decisions.length, color: COUNTS_COLOR },
    { label: 'Not decided yet', count: open, color: OPEN_COLOR },
    { label: 'Left out', count: beforeScore + noReason + otherReason, color: LEFT_OUT_COLOR },
  ]
  const rows: Array<{
    label: string
    detail: string
    count: number
    status: string
    tone: PillTone
    color: string
  }> = [
    {
      label: 'Used in this report',
      detail: 'Decided, with a score',
      count: decisions.length,
      status: 'Counts',
      tone: 'good',
      color: COUNTS_COLOR,
    },
    {
      label: 'Still open',
      detail: 'They’ll count once your team decides',
      count: open,
      status: 'Not yet',
      tone: 'neutral',
      color: OPEN_COLOR,
    },
    {
      label: 'Decided before a score existed',
      detail: 'Nothing to compare the decision with',
      count: beforeScore,
      status: 'Left out',
      tone: 'warn',
      color: LEFT_OUT_COLOR,
    },
    {
      label: 'Rejected without a reason',
      detail: 'Add a reason and these can count',
      count: noReason,
      status: 'You can fix',
      tone: 'warn',
      color: LEFT_OUT_COLOR,
    },
    {
      label: 'Rejected for another reason',
      detail: 'Salary, notice period, withdrew and similar',
      count: otherReason,
      status: 'Left out',
      tone: 'neutral',
      color: LEFT_OUT_COLOR,
    },
  ]

  return (
    <ReportChartPanel
      title={`What happened to ${plural(total, 'application')}`}
      description="Only decisions about fit, with a score, can test the AI."
      headerActions={<ViewToggle view={view} onChange={setView} subject="applications" />}
    >
      {view === 'chart' ? (
        <>
          <div className="flex flex-wrap items-center gap-x-7 gap-y-5">
            <ApplicationsDonut total={total} groups={groups} />
            <ul className="flex min-w-[11rem] flex-1 flex-col gap-2.5">
              {groups.map((group) => (
                <li key={group.label} className="flex items-center gap-2.5 text-sm text-[#1A1A2E]">
                  <span
                    className="size-3 shrink-0 rounded-[3px]"
                    style={{ backgroundColor: group.color }}
                    aria-hidden="true"
                  />
                  <span className="flex-1">{group.label}</span>
                  <span className="font-bold tabular-nums">{group.count}</span>
                  <span className="w-10 text-right tabular-nums text-[#5C5878]">
                    {percent(group.count, total)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <ul>
            {rows.map((row) => (
              <li key={row.label} className="border-t border-[#ECEAF3] py-3 last:pb-0">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="min-w-[11rem] flex-1 text-sm font-semibold text-[#1A1A2E]">
                    {row.label}
                    <span className="block text-[13px] font-normal text-[#5C5878]">
                      {row.detail}
                    </span>
                  </span>
                  <Pill tone={row.tone}>{row.status}</Pill>
                  <span className="w-8 text-right text-lg font-bold tabular-nums text-[#1A1A2E]">
                    {row.count}
                  </span>
                </div>
                <Track part={row.count} whole={total} color={row.color} className="mt-2 h-1.5" />
              </li>
            ))}
          </ul>
        </>
      ) : (
        <DataTable minWidthClassName="min-w-[32rem]">
          <DataTableHead>
            <DataTableTh>What happened</DataTableTh>
            <DataTableTh className="text-right">People</DataTableTh>
            <DataTableTh className="text-right">Share</DataTableTh>
            <DataTableTh>In this report</DataTableTh>
          </DataTableHead>
          <DataTableBody>
            {rows.map((row) => (
              <DataTableRow key={row.label}>
                <DataTableTd strong>
                  {row.label}
                  <span className="block text-[13px] font-normal text-[#5C5878]">{row.detail}</span>
                </DataTableTd>
                <DataTableTd className="text-right tabular-nums">{row.count}</DataTableTd>
                <DataTableTd className="text-right tabular-nums">
                  {percent(row.count, total)}
                </DataTableTd>
                <DataTableTd>
                  <Pill tone={row.tone}>{row.status}</Pill>
                </DataTableTd>
              </DataTableRow>
            ))}
          </DataTableBody>
        </DataTable>
      )}
    </ReportChartPanel>
  )
}

function ApplicationsDonut({
  total,
  groups,
}: {
  total: number
  groups: Array<{ label: string; count: number; color: string }>
}) {
  let start = 0
  const arcs = groups
    .filter((group) => group.count > 0)
    .map((group) => {
      const share = (group.count / total) * 100
      const arc = {
        ...group,
        // Leave a small gap between parts, unless one part is the whole ring
        length: Math.max(share - (share < 100 ? 1 : 0), 0.8),
        offset: -start,
      }
      start += share
      return arc
    })

  return (
    <div className="relative size-[10.5rem] shrink-0">
      <svg
        viewBox="0 0 100 100"
        className="size-full -rotate-90"
        role="img"
        aria-label={`${plural(total, 'application')}: ${groups
          .map((group) => `${group.count} ${group.label.toLowerCase()}`)
          .join(', ')}`}
      >
        <circle cx="50" cy="50" r="40" fill="none" stroke="#EFEEF4" strokeWidth="15" />
        {arcs.map((arc) => (
          <circle
            key={arc.label}
            cx="50"
            cy="50"
            r="40"
            fill="none"
            stroke={arc.color}
            strokeWidth="15"
            pathLength={100}
            strokeDasharray={`${arc.length} 100`}
            strokeDashoffset={arc.offset}
          />
        ))}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center" aria-hidden="true">
        <span className="text-[1.75rem] font-bold leading-8 text-[#2D2061]">{total}</span>
        <span className="text-[13px] leading-4 text-[#5C5878]">applications</span>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ why people were rejected */

function ReasonsCard({ report }: { report: ScoreAccuracyReport }) {
  const [view, setView] = useCardView('reasons')
  const reasons: Array<{ label: string; count: number; status: string; tone: PillTone }> = [
    {
      label: 'No reason given',
      count: report.noReason,
      status: 'Can’t be used',
      tone: 'warn' as const,
    },
    ...report.fitReasons.map((item) => ({
      label: item.reason,
      count: item.count,
      status: 'About fit, counts',
      tone: 'good' as const,
    })),
    {
      label: 'Salary, notice period and similar',
      count: report.otherReason,
      status: 'Not about fit, left out',
      tone: 'neutral' as const,
    },
  ].filter((item) => item.count > 0)
  const largest = Math.max(1, ...reasons.map((item) => item.count))

  if (reasons.length === 0) {
    return (
      <ReportChartPanel title="Why people were rejected">
        <p className={NOTE_CLASS}>No rejections match these filters.</p>
      </ReportChartPanel>
    )
  }

  return (
    <ReportChartPanel
      title="Why people were rejected"
      headerActions={<ViewToggle view={view} onChange={setView} subject="rejection reasons" />}
    >
      {view === 'chart' ? (
        <ul className="flex flex-col gap-4">
          {reasons.map((item) => (
            <li key={item.label}>
              <div className="mb-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="min-w-[11rem] flex-1 text-sm font-semibold text-[#1A1A2E]">
                  {item.label}
                </span>
                <Pill tone={item.tone}>{item.status}</Pill>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="flex-1" aria-hidden="true">
                  <div
                    className="h-[18px] rounded"
                    style={{ width: `${(item.count / largest) * 100}%`, backgroundColor: NAVY }}
                  />
                </div>
                <span className="w-6 text-right text-sm font-bold tabular-nums text-[#1A1A2E]">
                  {item.count}
                </span>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <DataTable minWidthClassName="min-w-[28rem]">
          <DataTableHead>
            <DataTableTh>Reason</DataTableTh>
            <DataTableTh className="text-right">People</DataTableTh>
            <DataTableTh>In this report</DataTableTh>
          </DataTableHead>
          <DataTableBody>
            {reasons.map((item) => (
              <DataTableRow key={item.label}>
                <DataTableTd strong>{item.label}</DataTableTd>
                <DataTableTd className="text-right tabular-nums">{item.count}</DataTableTd>
                <DataTableTd>
                  <Pill tone={item.tone}>{item.status}</Pill>
                </DataTableTd>
              </DataTableRow>
            ))}
          </DataTableBody>
        </DataTable>
      )}
    </ReportChartPanel>
  )
}

/* ------------------------------------------------------------------ three ways to improve */

function ImproveCard({ report }: { report: ScoreAccuracyReport }) {
  const { rejections, noReason, rated, decisions, withScore, total, scoredWithinHour } = report
  const waiting = total - withScore
  return (
    <ReportChartPanel title="Three ways to make this report better">
      <div className="-my-4">
        <ImproveStep
          title="Give a reason when you reject someone"
          detail="Without one, we can’t tell if it was about fit."
          progress={
            rejections
              ? `${rejections - noReason} of ${plural(rejections, 'rejection')} have a reason`
              : 'No rejections yet'
          }
          part={rejections - noReason}
          whole={rejections}
        >
          <JobList title={`See ${noReason} without a reason, by job`} jobs={report.jobsWithoutReason} />
        </ImproveStep>
        <ImproveStep
          title="Rate the CV"
          detail="Your stars show where you and the AI differ, even before a decision."
          progress={`${rated} of ${plural(decisions.length, 'decided application')} are rated`}
          part={rated}
          whole={decisions.length}
        />
        <ImproveStep
          title="Look into missing scores"
          detail="Scores usually arrive within a minute. These have waited over an hour."
          progress={`${withScore} of ${plural(total, 'application')} have a score`}
          part={withScore}
          whole={total}
        >
          <p className={NOTE_CLASS}>
            Scored within an hour: {scoredWithinHour} of {total}.
          </p>
          <JobList title={`See ${waiting} without a score, by job`} jobs={report.jobsWithoutScore} />
        </ImproveStep>
      </div>
    </ReportChartPanel>
  )
}

function ImproveStep({
  title,
  detail,
  progress,
  part,
  whole,
  children,
}: {
  title: string
  detail: string
  progress: string
  part: number
  whole: number
  children?: ReactNode
}) {
  return (
    <div className="border-b border-[#ECEAF3] py-4 last:border-b-0">
      <h3 className="text-sm font-semibold text-[#1A1A2E]">{title}</h3>
      <p className={`mt-0.5 ${NOTE_CLASS}`}>{detail}</p>
      <p className="mb-1.5 mt-2.5 text-sm font-semibold text-[#1A1A2E]">{progress}</p>
      <Track part={part} whole={whole} />
      {children ? <div className="mt-2.5 flex flex-col gap-2">{children}</div> : null}
    </div>
  )
}

/** Jobs to open to fix a gap, with how many applications each one has. */
function JobList({ title, jobs }: { title: string; jobs: JobGap[] }) {
  if (jobs.length === 0) return null
  return (
    <details>
      <summary className={`w-fit cursor-pointer py-1 text-sm ${LINK_CLASS}`}>{title}</summary>
      <ul className="mt-1.5 rounded-xl bg-[#F7F6FA] px-3.5 py-1">
        {jobs.map(({ job, count }) => (
          <li
            key={job.code}
            className="flex items-center justify-between gap-3 border-b border-[#E4E1EE] py-2 text-sm last:border-b-0"
          >
            <span className="min-w-0">
              <Link to={`/jobs/${job.code}/applications`} className={LINK_CLASS}>
                {job.title}
              </Link>
              <span className="ml-2 text-[13px] text-[#5C5878]">{job.code}</span>
            </span>
            <span className="font-semibold tabular-nums text-[#1A1A2E]">{count}</span>
          </li>
        ))}
      </ul>
    </details>
  )
}
