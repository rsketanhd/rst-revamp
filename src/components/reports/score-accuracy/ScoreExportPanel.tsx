import { useEffect, useState } from 'react'
import { AlertTriangle, CheckCircle2, Download } from 'lucide-react'
import { cn } from '../../../lib/cn'
import { downloadCsv } from '../../../lib/downloadCsv'
import { Button, SidePanel } from '../../ui'
import {
  describeResult,
  plural,
  type ScoreAccuracyReport,
  type SuccessLevel,
} from '../../../data/scoreAccuracy'
import { DISAGREEMENT_META } from './disagreementMeta'
import {
  NOTE_CLASS,
  OUTLINE_BUTTON_CLASS,
  PRIMARY_BUTTON_CLASS,
  usePanelFocus,
} from './parts'

type ExportKind = 'disagreements' | 'decided'

export type ScoreExportPanelProps = {
  open: boolean
  report: ScoreAccuracyReport
  success: SuccessLevel
  /** The filters in words */
  filterSummary: string
  onClose: () => void
}

export function ScoreExportPanel({
  open,
  report,
  success,
  filterSummary,
  onClose,
}: ScoreExportPanelProps) {
  const contentRef = usePanelFocus(open)
  const [kind, setKind] = useState<ExportKind>('disagreements')
  const [done, setDone] = useState(false)

  useEffect(() => {
    if (open) setDone(false)
  }, [open])

  const counts: Record<ExportKind, number> = {
    disagreements: report.disagreements.length,
    decided: report.decisions.length,
  }
  const options: Array<{ value: ExportKind; label: string; detail: string }> = [
    {
      value: 'disagreements',
      label: 'Disagreements, for your team',
      detail: 'Has candidate names, job, score, rating and outcome.',
    },
    {
      value: 'decided',
      label: 'All decided applications, for the AI team',
      detail:
        'Has job and candidate numbers, score, rating and outcome. No names or contact details.',
    },
  ]

  function download() {
    switch (kind) {
      case 'disagreements':
        downloadCsv(
          'score-accuracy-disagreements.csv',
          ['Candidate', 'Job number', 'Job', 'Score', 'Why it’s here', 'CV rating', 'Outcome', 'Decided'],
          report.disagreements.map((item) => [
            item.candidateName,
            item.job.code,
            item.job.title,
            item.score,
            item.disagreement ? DISAGREEMENT_META[item.disagreement].label : '',
            item.stars || 'Not rated',
            describeResult(item, success),
            item.date,
          ]),
        )
        break
      case 'decided':
        downloadCsv(
          'score-accuracy-decided.csv',
          ['Candidate number', 'Job number', 'Score', 'CV rating', 'Succeeded', 'Outcome', 'Reject reason', 'Decided'],
          report.decisions.map((item) => [
            item.candidateId,
            item.job.code,
            item.score,
            item.stars || '',
            item.succeeded ? 'Yes' : 'No',
            describeResult(item, success),
            item.fitReason ?? '',
            item.date,
          ]),
        )
        break
      default: {
        const _exhaustive: never = kind
        return _exhaustive
      }
    }
    setDone(true)
  }

  return (
    <SidePanel
      open={open}
      onClose={onClose}
      title="Export"
      footer={
        <>
          <Button type="button" variant="outline" onClick={onClose} className={OUTLINE_BUTTON_CLASS}>
            {done ? 'Close' : 'Cancel'}
          </Button>
          <Button
            type="button"
            onClick={download}
            disabled={counts[kind] === 0}
            className={PRIMARY_BUTTON_CLASS}
          >
            <Download className="size-4" aria-hidden="true" />
            Download {plural(counts[kind], 'row')}
          </Button>
        </>
      }
    >
      <div ref={contentRef} className="flex flex-col gap-6">
        <fieldset>
          <legend className="text-[15px] font-bold text-[#2D2061]">What do you need?</legend>
          <div className="mt-2.5 flex flex-col gap-2.5">
            {options.map((option) => (
              <label
                key={option.value}
                className={cn(
                  'flex cursor-pointer items-start gap-3 rounded-xl border-2 p-3.5',
                  kind === option.value
                    ? 'border-[#2D2061] bg-[#F3F0FB]'
                    : 'border-[#D5D2E2] bg-white',
                )}
              >
                <input
                  type="radio"
                  name="score-export"
                  checked={kind === option.value}
                  onChange={() => {
                    setKind(option.value)
                    setDone(false)
                  }}
                  className="mt-0.5 size-4 shrink-0 accent-[#2D2061]"
                />
                <span className="min-w-0 text-sm font-semibold text-[#1A1A2E]">
                  {option.label}
                  <span className="mt-0.5 block text-[13px] font-normal leading-snug text-[#5C5878]">
                    {plural(counts[option.value], 'row')}. {option.detail}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        {kind === 'disagreements' ? (
          <div className="flex gap-3 rounded-xl border border-[#F1DC9A] bg-[#FDEFC3] p-3.5 text-sm leading-relaxed text-[#1A1A2E]">
            <AlertTriangle className="mt-0.5 size-5 shrink-0 text-[#7A4B00]" aria-hidden="true" />
            This file has candidate names. Share it only with people who need it.
          </div>
        ) : null}
        <div>
          <h3 className="text-[15px] font-bold text-[#2D2061]">Uses your current filters</h3>
          <p className={`mt-1 ${NOTE_CLASS}`}>{filterSummary}</p>
        </div>
        <p role="status" className="flex items-center gap-2 text-sm font-semibold text-[#0B6B3A]">
          {done ? (
            <>
              <CheckCircle2 className="size-5" aria-hidden="true" />
              Download started
            </>
          ) : null}
        </p>
      </div>
    </SidePanel>
  )
}
