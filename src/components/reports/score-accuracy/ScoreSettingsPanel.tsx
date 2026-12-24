import { useEffect, useState } from 'react'
import { cn } from '../../../lib/cn'
import { Button, SidePanel, Switch } from '../../ui'
import {
  BLIND_SHARES,
  DECISIONS_NEEDED,
  ORDER_DROP_RANGE,
  SCORED_SHARE_RANGE,
  getYesterdayCoverage,
  percent,
  type ScoreReportSettings,
} from '../../../data/scoreAccuracy'
import {
  NOTE_CLASS,
  OUTLINE_BUTTON_CLASS,
  PRIMARY_BUTTON_CLASS,
  usePanelFocus,
} from './parts'

/** Number fields stay as text while people type. */
type Draft = Omit<ScoreReportSettings, 'scoredShare' | 'orderDrop'> & {
  scoredShare: string
  orderDrop: string
}

const toDraft = (settings: ScoreReportSettings): Draft => ({
  ...settings,
  scoredShare: String(settings.scoredShare),
  orderDrop: String(settings.orderDrop),
})

function inRange(text: string, range: { min: number; max: number }): boolean {
  const value = Number(text)
  return text.trim() !== '' && Number.isInteger(value) && value >= range.min && value <= range.max
}

export type ScoreSettingsPanelProps = {
  open: boolean
  settings: ScoreReportSettings
  onClose: () => void
  onSave: (settings: ScoreReportSettings) => void
}

export function ScoreSettingsPanel({ open, settings, onClose, onSave }: ScoreSettingsPanelProps) {
  const contentRef = usePanelFocus(open)
  const [draft, setDraft] = useState<Draft>(() => toDraft(settings))
  const [checkResult, setCheckResult] = useState('')

  useEffect(() => {
    if (!open) return
    setDraft(toDraft(settings))
    setCheckResult('')
  }, [open, settings])

  function patch(change: Partial<Draft>) {
    setDraft((current) => ({ ...current, ...change }))
    setCheckResult('')
  }

  const shareError = draft.alertsOn && !inRange(draft.scoredShare, SCORED_SHARE_RANGE)
  const dropError = draft.alertsOn && !inRange(draft.orderDrop, ORDER_DROP_RANGE)
  const changed = JSON.stringify(draft) !== JSON.stringify(toDraft(settings))
  const canSave = changed && !shareError && !dropError

  function checkNow() {
    const { scored, total } = getYesterdayCoverage()
    const order = `“Right order” can’t be checked until ${DECISIONS_NEEDED} applications are decided.`
    if (total === 0) {
      setCheckResult(`No applications arrived yesterday. ${order}`)
      return
    }
    const low = (scored / total) * 100 < Number(draft.scoredShare)
    setCheckResult(
      `${scored} of yesterday’s ${total} applications have a score (${percent(scored, total)}). ${
        low ? `That’s under ${draft.scoredShare}%, so it would send an alert.` : 'No alert needed.'
      } ${order}`,
    )
  }

  function save() {
    // With alerts off the number fields are locked, so fall back to the saved values
    onSave({
      blindShare: draft.blindShare,
      alertsOn: draft.alertsOn,
      scoredShare: inRange(draft.scoredShare, SCORED_SHARE_RANGE)
        ? Number(draft.scoredShare)
        : settings.scoredShare,
      orderDrop: inRange(draft.orderDrop, ORDER_DROP_RANGE)
        ? Number(draft.orderDrop)
        : settings.orderDrop,
    })
  }

  return (
    <SidePanel
      open={open}
      onClose={onClose}
      title="Report settings"
      footer={
        <>
          <span role="status" className={`flex-1 self-center ${NOTE_CLASS}`}>
            {changed ? 'Not saved yet' : 'No changes'}
          </span>
          <Button type="button" variant="outline" onClick={onClose} className={OUTLINE_BUTTON_CLASS}>
            Cancel
          </Button>
          <Button type="button" onClick={save} disabled={!canSave} className={PRIMARY_BUTTON_CLASS}>
            Save settings
          </Button>
        </>
      }
    >
      <div ref={contentRef} className="flex flex-col gap-7">
        <section>
          <h3 className="text-[15px] font-bold text-[#2D2061]">
            Hide the score on some applications
          </h3>
          <p className={`mt-1 ${NOTE_CLASS}`}>
            A fairer test: some recruiters decide without seeing the score. Also called a blind
            sample.
          </p>
          <fieldset className="mt-3.5">
            <legend className="sr-only">Share of new applications</legend>
            <div className="grid grid-cols-5 gap-2">
              {BLIND_SHARES.map((share) => (
                <label
                  key={share}
                  className={cn(
                    'flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border-2 px-1 py-2.5 text-sm font-semibold text-[#1A1A2E]',
                    draft.blindShare === share
                      ? 'border-[#2D2061] bg-[#F3F0FB]'
                      : 'border-[#D5D2E2] bg-white',
                  )}
                >
                  <input
                    type="radio"
                    name="blind-share"
                    checked={draft.blindShare === share}
                    onChange={() => patch({ blindShare: share })}
                    className="size-4 accent-[#2D2061]"
                  />
                  {share === 0 ? 'Off' : `${share}%`}
                </label>
              ))}
            </div>
          </fieldset>
          <div aria-live="polite" className="mt-3 rounded-xl bg-[#F7F6FA] px-3.5 py-3">
            <p className="text-sm font-semibold text-[#1A1A2E]">
              {draft.blindShare === 0
                ? 'Recruiters always see the score'
                : `The score is hidden on about ${draft.blindShare} in every 100 new applications`}
            </p>
            <p className={`mt-0.5 ${NOTE_CLASS}`}>
              {draft.blindShare === 0
                ? 'This can make the AI look better than it is, because people see the score before they decide.'
                : 'They won’t see it in lists, on the application, in exports or in AI assistants. It still shows here in Reports.'}
            </p>
          </div>
        </section>

        <section>
          <div className="mb-3.5 flex items-start justify-between gap-4">
            <div>
              <h3 className="text-[15px] font-bold text-[#2D2061]">Alerts</h3>
              <p className={`mt-1 ${NOTE_CLASS}`}>
                A bell notification for Admins and Super Users, once a day at most.
              </p>
            </div>
            <Switch
              aria-label="Alerts"
              checked={draft.alertsOn}
              onCheckedChange={(alertsOn) => patch({ alertsOn })}
            />
          </div>
          <NumberRow
            id="alert-scored-share"
            label="When fewer than this share of yesterday’s applications have a score"
            range={SCORED_SHARE_RANGE}
            unit="%"
            value={draft.scoredShare}
            disabled={!draft.alertsOn}
            invalid={shareError}
            onChange={(scoredShare) => patch({ scoredShare })}
          />
          <NumberRow
            id="alert-order-drop"
            label="When “right order” falls by at least"
            range={ORDER_DROP_RANGE}
            unit="points"
            value={draft.orderDrop}
            disabled={!draft.alertsOn}
            invalid={dropError}
            onChange={(orderDrop) => patch({ orderDrop })}
          />
          <div className="border-t border-[#ECEAF3] pt-3.5">
            <Button
              type="button"
              variant="outline"
              onClick={checkNow}
              disabled={!draft.alertsOn || shareError || dropError}
              className={OUTLINE_BUTTON_CLASS}
            >
              Check for alerts now
            </Button>
            <p role="status" className="mt-2.5 text-sm leading-relaxed text-[#1A1A2E]">
              {checkResult}
            </p>
          </div>
        </section>
      </div>
    </SidePanel>
  )
}

function NumberRow({
  id,
  label,
  range,
  unit,
  value,
  disabled,
  invalid,
  onChange,
}: {
  id: string
  label: string
  range: { min: number; max: number }
  unit: string
  value: string
  disabled: boolean
  invalid: boolean
  onChange: (value: string) => void
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#ECEAF3] py-3.5">
      <label htmlFor={id} className="min-w-[12rem] flex-1 text-sm font-semibold text-[#1A1A2E]">
        {label}
        <span className="block text-[13px] font-normal text-[#5C5878]">
          From {range.min} to {range.max}
        </span>
      </label>
      <span className="inline-flex w-32 items-center gap-2 text-sm text-[#1A1A2E]">
        <input
          id={id}
          type="number"
          min={range.min}
          max={range.max}
          value={value}
          disabled={disabled}
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? `${id}-error` : undefined}
          onChange={(event) => onChange(event.target.value)}
          className={cn(
            'h-10 w-20 rounded-md border bg-white px-3 text-sm outline-none focus:border-[#2D2061] focus:ring-2 focus:ring-[#2D2061]/10 disabled:bg-[#F7F6FA] disabled:text-[#5C5878]',
            invalid ? 'border-[#A3261C]' : 'border-[#D5D2E2]',
          )}
        />
        {unit}
      </span>
      {invalid ? (
        <p id={`${id}-error`} role="alert" className="w-full text-[13px] font-semibold text-[#A3261C]">
          Enter a whole number from {range.min} to {range.max}.
        </p>
      ) : null}
    </div>
  )
}
