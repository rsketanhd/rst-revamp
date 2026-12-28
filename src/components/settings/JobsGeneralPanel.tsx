import { useState } from 'react'
import { Button, Checkbox, toast } from '../ui'
import { cn } from '../../lib/cn'
import { SettingsPanel } from './SettingsPanel'

const DEFAULT_CHECK_SIMILAR = true
const DEFAULT_DUPLICATE_THRESHOLD = 40

/**
 * Settings → Module Configuration → Jobs → General.
 */
export function JobsGeneralPanel() {
  const [checkSimilar, setCheckSimilar] = useState(DEFAULT_CHECK_SIMILAR)
  const [duplicateFrom, setDuplicateFrom] = useState(
    String(DEFAULT_DUPLICATE_THRESHOLD),
  )

  function handleSave() {
    toast.success('General settings saved.', { title: 'Jobs' })
  }

  function handleReset() {
    setCheckSimilar(DEFAULT_CHECK_SIMILAR)
    setDuplicateFrom(String(DEFAULT_DUPLICATE_THRESHOLD))
    toast.success('Settings reset to default.', { title: 'Jobs' })
  }

  return (
    <SettingsPanel
      eyebrow="JOBS"
      title="General"
      description="Configure how new jobs are checked for possible duplicates."
    >
      <div className="rounded-[8px] bg-white px-5 py-4 sm:px-6 sm:py-5 border border-line">
        <Checkbox
          id="jobs-check-similar"
          checked={checkSimilar}
          onChange={(event) => setCheckSimilar(event.target.checked)}
          label={
            <span className="font-semibold text-[var(--sx-neutral-900)]">
              Check for similar jobs when a job is created
            </span>
          }
        />
        <p className="mt-1.5 max-w-3xl pl-[1.625rem] text-xs leading-relaxed text-[var(--sx-neutral-500)]">
          The AI finds the 3 existing jobs closest to the new description and
          each is rated as a possible duplicate from 0 to 100%. Matching jobs
          are shown as &apos;Similar Jobs Detected&apos; cards.
        </p>

        <div
          className={cn(
            'mt-4 flex flex-wrap items-center gap-2 pl-[1.625rem]',
            !checkSimilar && 'pointer-events-none opacity-50',
          )}
          aria-disabled={!checkSimilar}
        >
          <label
            htmlFor="jobs-duplicate-from"
            className="text-sm font-semibold text-[var(--sx-neutral-900)]"
          >
            Show as a duplicate from
          </label>
          <input
            id="jobs-duplicate-from"
            type="number"
            min={0}
            max={100}
            value={duplicateFrom}
            disabled={!checkSimilar}
            onChange={(event) => setDuplicateFrom(event.target.value)}
            className={cn(
              'h-9 w-16 rounded-md border border-[var(--sx-neutral-300)] bg-white px-2.5 text-center text-sm text-[var(--sx-neutral-900)]',
              'outline-none transition-colors focus:border-[var(--sx-neutral-900)] focus:ring-2 focus:ring-[var(--sx-neutral-900)]/10',
              'disabled:cursor-not-allowed',
            )}
            aria-label="Duplicate threshold percentage"
          />
          <span className="text-sm text-[var(--sx-neutral-500)]">
            % upwards (default {DEFAULT_DUPLICATE_THRESHOLD}%)
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={handleReset}
          className="!h-10 !rounded-md !border-[var(--sx-neutral-900)] !px-5 !text-[var(--sx-neutral-900)] hover:!bg-[var(--sx-neutral-50)]"
        >
          Reset to Default
        </Button>
        <Button
          type="button"
          onClick={handleSave}
          className="!h-10 !rounded-md !bg-[var(--sx-action)] !px-5 text-sm font-semibold text-white hover:!bg-[var(--sx-action-hover)]"
        >
          Save
        </Button>
      </div>
    </SettingsPanel>
  )
}
