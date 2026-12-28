import { useEffect, useRef, useState } from 'react'
import { Check, Clock3, Printer, X } from 'lucide-react'
import type {
  AssessmentRoundStatus,
  AssessmentRoundTab,
  OneWayAssessment,
} from '../../../data/oneWayAssessment'
import { cn } from '../../../lib/cn'
import { Button, toast } from '../../ui'

const STATUS_BADGE: Record<
  AssessmentRoundStatus,
  { icon: typeof Check; className: string }
> = {
  Completed: { icon: Check, className: 'bg-[var(--sx-success-500)] text-white' },
  Pending: { icon: Clock3, className: 'bg-[var(--sx-warning-500)] text-white' },
  Expired: { icon: X, className: 'bg-[var(--sx-danger-500)] text-white' },
}

export type PrintRoundsMenuProps = {
  assessment: OneWayAssessment
  /** Round pre-selected when the menu opens. */
  activeRoundId: string
  interviewTypeLabel: string
  /** Classes for the Print trigger button. */
  triggerClassName?: string
}

/**
 * Print button with an attached round picker (same overlay style as the
 * three-dots menu). The recruiter picks one, several or all rounds and the
 * report prints in place through a hidden frame — no new window or dialog.
 */
export function PrintRoundsMenu({
  assessment,
  activeRoundId,
  interviewTypeLabel,
  triggerClassName,
}: PrintRoundsMenuProps) {
  const rounds = assessment.rounds
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState<Set<string>>(
    () => new Set([activeRoundId]),
  )
  const rootRef = useRef<HTMLDivElement>(null)
  const allRef = useRef<HTMLInputElement>(null)

  const allSelected = rounds.length > 0 && selected.size === rounds.length
  const someSelected = selected.size > 0 && !allSelected

  useEffect(() => {
    if (allRef.current) allRef.current.indeterminate = someSelected
  }, [someSelected, open])

  // Close on outside click / Escape, like the three-dots menu
  useEffect(() => {
    if (!open) return
    function handlePointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', handlePointerDown)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  function toggleOpen() {
    // Start from the round being viewed each time the menu opens
    if (!open) setSelected(new Set([activeRoundId]))
    setOpen(!open)
  }

  function toggleAll() {
    setSelected(allSelected ? new Set() : new Set(rounds.map((r) => r.id)))
  }

  function toggle(roundId: string) {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(roundId)) next.delete(roundId)
      else next.add(roundId)
      return next
    })
  }

  function handlePrint() {
    const chosen = rounds.filter((round) => selected.has(round.id))
    if (chosen.length === 0) return
    printInHiddenFrame(
      buildPrintDocument(assessment, chosen, interviewTypeLabel),
    )
    setOpen(false)
  }

  return (
    <div ref={rootRef} className="relative inline-flex">
      <Button
        type="button"
        variant="outline"
        aria-haspopup="true"
        aria-expanded={open}
        onClick={toggleOpen}
        className={triggerClassName}
      >
        <Printer className="size-4" strokeWidth={1.75} />
        Print
      </Button>

      {open ? (
        <div
          role="dialog"
          aria-label="Select rounds to print"
          className="absolute right-0 top-full z-50 mt-3 w-[19rem] animate-scale-in rounded-xl bg-white py-2 shadow-[0_10px_32px_rgba(22,22,22,0.16)] ring-1 ring-black/5"
        >
          {/* Caret pointing up at the Print button */}
          <span
            aria-hidden
            className="pointer-events-none absolute -top-[7px] right-6 border-x-[7px] border-b-[8px] border-x-transparent border-b-white drop-shadow-sm"
          />

          <p className="px-4 pb-1.5 pt-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--sx-neutral-500)]">
            Select rounds to print
          </p>

          <label className="flex cursor-pointer items-center gap-3 border-b border-[var(--sx-neutral-100)] px-4 py-2.5 hover:bg-[var(--sx-neutral-50)]">
            <input
              ref={allRef}
              type="checkbox"
              checked={allSelected}
              onChange={toggleAll}
              className="size-4 shrink-0 accent-[var(--sx-neutral-900)]"
            />
            <span className="text-sm font-semibold text-[var(--sx-neutral-900)]">
              All Rounds
            </span>
            <span className="ml-auto text-[12px] text-[var(--sx-neutral-500)]">
              {selected.size}/{rounds.length}
            </span>
          </label>

          <ul className="max-h-64 overflow-y-auto py-1">
            {rounds.map((round) => {
              const badge = STATUS_BADGE[round.status]
              const BadgeIcon = badge.icon
              return (
                <li key={round.id}>
                  <label className="flex cursor-pointer items-center gap-3 px-4 py-2 hover:bg-[var(--sx-neutral-50)]">
                    <input
                      type="checkbox"
                      checked={selected.has(round.id)}
                      onChange={() => toggle(round.id)}
                      className="size-4 shrink-0 accent-[var(--sx-neutral-900)]"
                    />
                    <span
                      className={cn(
                        'grid size-4 shrink-0 place-items-center rounded-full',
                        badge.className,
                      )}
                    >
                      <BadgeIcon className="size-2.5" strokeWidth={3} />
                    </span>
                    <span className="min-w-0 truncate text-sm text-[var(--sx-neutral-700)]">
                      <span className="font-medium">{round.label}</span>
                      <span className="text-[var(--sx-neutral-500)]"> · {round.name}</span>
                    </span>
                  </label>
                </li>
              )
            })}
          </ul>

          <div className="flex items-center justify-end gap-2 border-t border-[var(--sx-neutral-100)] px-4 pb-1 pt-2.5">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="h-8 rounded-md px-3 text-[13px] font-medium text-[var(--sx-neutral-700)] hover:bg-[var(--sx-neutral-50)]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handlePrint}
              disabled={selected.size === 0}
              className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[var(--sx-action)] px-3 text-[13px] font-semibold text-white hover:bg-[var(--sx-action-hover)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Printer className="size-3.5" strokeWidth={1.75} />
              Print{selected.size > 0 ? ` (${selected.size})` : ''}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}

/** Prints an HTML document through an off-screen iframe, then removes it. */
function printInHiddenFrame(html: string) {
  const frame = document.createElement('iframe')
  frame.setAttribute('aria-hidden', 'true')
  frame.style.cssText =
    'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden'
  document.body.appendChild(frame)
  const frameWindow = frame.contentWindow
  const frameDoc = frameWindow?.document
  if (!frameWindow || !frameDoc) {
    frame.remove()
    toast.error('Printing is not available in this browser.', {
      title: 'Print',
    })
    return
  }
  frameDoc.open()
  frameDoc.write(html)
  frameDoc.close()
  const cleanup = () => window.setTimeout(() => frame.remove(), 500)
  frameWindow.addEventListener('afterprint', cleanup, { once: true })
  // Let the frame lay out before opening the print dialog
  window.setTimeout(() => {
    frameWindow.focus()
    frameWindow.print()
  }, 150)
}

/* ------------------------------------------------------- print document */

function esc(value: string | number): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function stars(value: number): string {
  const n = Math.max(0, Math.min(5, Math.round(value)))
  return `${'★'.repeat(n)}${'☆'.repeat(5 - n)} ${n}/5`
}

function field(label: string, value: string): string {
  return `<div class="field"><div class="label">${esc(label)}</div><div class="value">${esc(value)}</div></div>`
}

function roundSection(round: AssessmentRoundTab, typeLabel: string): string {
  const dates =
    round.status === 'Completed'
      ? field('Completed On', round.completedOn) +
        field('Time', round.result.interviewDuration)
      : round.status === 'Expired'
        ? field('Expired On', round.expiredOn)
        : field('Due By', round.dueOn)

  const header = `
    <h2>${esc(round.label)} · ${esc(round.name)}
      <span class="status status-${round.status.toLowerCase()}">${esc(round.status)}</span>
    </h2>
    <div class="grid">
      ${field('Interview Type', typeLabel)}
      ${field('Template', round.templateName)}
      ${field('Invited On', round.invitedOn)}
      ${dates}
      ${field('Current Status', round.currentStatus)}
    </div>`

  if (round.status !== 'Completed') {
    return `<section class="round">${header}
      <p class="muted">No responses, proctoring data or ratings recorded for this round.</p>
    </section>`
  }

  const r = round.result
  const skills = r.skillGroups
    .map(
      (group) => `
      <div class="skill">
        <div class="skill-head"><strong>${esc(group.title)}</strong><span>${group.percent}%</span></div>
        <div class="tags">${group.tags
          .map((tag) => `<span class="tag tag-${tag.tone}">${esc(tag.label)}</span>`)
          .join('')}</div>
      </div>`,
    )
    .join('')

  const evaluations = new Map(
    r.aiAssessment.evaluations.map((e) => [e.number, e]),
  )
  const questions = r.questions
    .map((q) => {
      const ev = evaluations.get(q.number)
      return `
      <div class="question">
        <p><strong>Q${q.number}. ${esc(q.question)}</strong></p>
        <p class="meta">${esc(q.skillTag)} · ${esc(q.duration)} · ${q.retakes} retake${q.retakes === 1 ? '' : 's'}</p>
        <p><span class="label-inline">Answer:</span> ${esc(q.answer)}</p>
        ${
          ev
            ? `<p><span class="label-inline">AI evaluation (${ev.scorePercent}%):</span> ${esc(ev.aiEvaluation)}</p>`
            : ''
        }
      </div>`
    })
    .join('')

  const categories = r.aiAssessment.categories
    .map(
      (c) =>
        `<tr><td>${esc(c.title)}</td><td class="nowrap">${stars(c.stars)}</td><td>${esc(c.feedback)}</td></tr>`,
    )
    .join('')

  const proctoring = r.proctoring
    .map((p) => `<td><div class="p-value">${esc(p.value)}</div><div class="p-label">${esc(p.label)}</div></td>`)
    .join('')

  return `<section class="round">${header}
    <h3>Role-Based Assessment <span class="muted">· AI Score ${r.aiScore}% · Must have ${esc(r.mustHaveMatched)} · Good to have ${esc(r.goodToHaveMatched)}</span></h3>
    <div class="skills">${skills}</div>

    <h3>Interview Responses</h3>
    ${questions}

    <h3>AI Assessment <span class="muted">· ${stars(r.aiAssessment.overallStars)} · ${r.aiAssessment.summaryPercent}%</span></h3>
    <p>${esc(r.aiAssessment.overallSummary)}</p>
    <table class="table"><thead><tr><th>Category</th><th>Rating</th><th>Feedback</th></tr></thead><tbody>${categories}</tbody></table>

    <h3>Proctoring Details</h3>
    <table class="proctor"><tr>${proctoring}</tr></table>

    <h3>Review &amp; Rating</h3>
    <div class="grid">
      ${field('Recruiter Rating', stars(r.recruiterRating))}
      ${field('Hiring Manager Rating', stars(r.hmRating))}
      ${field('Hiring Manager Decision', r.hmDecision)}
      ${field('Hiring Manager Notes', r.hmNotes || '—')}
    </div>
  </section>`
}

function buildPrintDocument(
  assessment: OneWayAssessment,
  rounds: AssessmentRoundTab[],
  typeLabel: string,
): string {
  const title = `${assessment.invite.name} — Assessment`
  const printedOn = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${esc(title)}</title>
<style>
  * { box-sizing: border-box; }
  body { font-family: system-ui, -apple-system, "Segoe UI", sans-serif; color: #161616; margin: 0; padding: 32px; font-size: 12px; line-height: 1.5; }
  h1 { font-size: 20px; margin: 0; color: #161616; }
  h2 { font-size: 16px; margin: 0 0 12px; color: #161616; display: flex; align-items: center; gap: 8px; }
  h3 { font-size: 13px; margin: 18px 0 8px; color: #161616; }
  p { margin: 4px 0; }
  .muted { color: #756d64; font-weight: 400; }
  .doc-head { border-bottom: 2px solid #161616; padding-bottom: 12px; margin-bottom: 20px; }
  .doc-head .grid { margin-top: 10px; }
  .grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px 20px; }
  .field .label { font-size: 10px; font-weight: 600; text-transform: uppercase; letter-spacing: .06em; color: #756d64; }
  .field .value { font-weight: 500; }
  .round { border: 1px solid #ede4d3; border-radius: 10px; padding: 18px; margin-bottom: 20px; break-inside: auto; }
  .round + .round { break-before: page; }
  .status { font-size: 11px; font-weight: 600; border-radius: 999px; padding: 2px 8px; }
  .status-completed { background: #e6f4ec; color: #2e9e6b; }
  .status-pending { background: #fdf3dc; color: #8f5d00; }
  .status-expired { background: #fcebee; color: #b42341; }
  .skills { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
  .skill { border: 1px solid #ede4d3; border-radius: 8px; padding: 8px; }
  .skill-head { display: flex; justify-content: space-between; margin-bottom: 6px; }
  .tags { display: flex; flex-wrap: wrap; gap: 4px; }
  .tag { font-size: 10px; border-radius: 999px; padding: 1px 6px; }
  .tag-match { background: #e6f4ec; color: #2e9e6b; }
  .tag-partial { background: #fbf8f2; color: #8f5d00; }
  .tag-miss { background: #fcebee; color: #e4472b; }
  .question { border-left: 3px solid #ede4d3; padding: 4px 0 4px 10px; margin-bottom: 10px; break-inside: avoid; }
  .meta { color: #756d64; font-size: 11px; }
  .label-inline { font-weight: 600; color: #45403a; }
  .table { width: 100%; border-collapse: collapse; margin-top: 8px; }
  .table th, .table td { border: 1px solid #ede4d3; padding: 6px 8px; text-align: left; vertical-align: top; }
  .table th { background: #fbf8f2; font-size: 11px; }
  .nowrap { white-space: nowrap; }
  .proctor { width: 100%; border-collapse: collapse; }
  .proctor td { border: 1px solid #ede4d3; padding: 6px; text-align: center; }
  .p-value { font-size: 16px; font-weight: 700; }
  .p-label { font-size: 10px; color: #5e5850; }
  @page { margin: 14mm; }
  @media print { body { padding: 0; } }
</style>
</head>
<body>
  <header class="doc-head">
    <h1>${esc(assessment.invite.name)}</h1>
    <p class="muted">${esc(assessment.invite.email)}</p>
    <div class="grid">
      ${field('Job', assessment.jobLabel)}
      ${field('Recruiter', `${assessment.recruiterName} (${assessment.recruiterEmail})`)}
      ${field('Rounds Included', rounds.map((r) => r.label).join(', '))}
      ${field('Candidate Status', assessment.recruiterStatus)}
      ${field('Resume Match', `${assessment.resumeMatchPercent}%`)}
      ${field('Printed On', printedOn)}
    </div>
  </header>
  ${rounds.map((round) => roundSection(round, typeLabel)).join('')}
</body>
</html>`
}
