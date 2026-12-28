import { useState } from 'react'
import { Check, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import {
  getProfileCompletionPercent,
  type MyProfileState,
} from '../../data/myProfile'
import { cn } from '../../lib/cn'
import { Button } from '../ui'

export type ProfileStrengthCardProps = {
  profile: MyProfileState
}

/**
 * Profile completion card — checklist instead of a full-width banner.
 */
export function ProfileStrengthCard({ profile }: ProfileStrengthCardProps) {
  const navigate = useNavigate()
  const [dismissed, setDismissed] = useState(readStrengthDismissed)
  const percent = getProfileCompletionPercent(profile)
  const rows = profileRows(profile)

  if (dismissed) return null

  return (
    <section className="rounded-xl border border-[var(--sx-neutral-200)] bg-white px-4 py-4">
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-base font-bold text-[var(--sx-neutral-900)]">Profile strength</h2>
        <button
          type="button"
          onClick={() => {
            sessionStorage.setItem(STRENGTH_DISMISS_KEY, '1')
            setDismissed(true)
          }}
          className="text-xs font-medium text-[var(--sx-neutral-500)] hover:text-[var(--sx-neutral-900)]"
        >
          Dismiss
        </button>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <StrengthRing percent={percent} />
        <div className="min-w-0">
          <p className="text-sm font-bold text-[var(--sx-neutral-900)]">{strengthLabel(percent)}</p>
          <p className="mt-0.5 text-xs leading-snug text-[var(--sx-neutral-500)]">
            Add open items so recruiters can see a fuller profile.
          </p>
        </div>
      </div>

      <ul className="mt-4 flex flex-col gap-2.5">
        {rows.map((row) => (
          <li key={row.id} className="flex items-center justify-between gap-3">
            <span className="inline-flex min-w-0 items-center gap-2 text-sm text-[var(--sx-neutral-900)]">
              <span
                className={cn(
                  'grid size-4 shrink-0 place-items-center rounded-full',
                  row.done
                    ? 'bg-[var(--sx-success-50)] text-[var(--sx-success-600)]'
                    : 'bg-[var(--sx-danger-50)] text-[var(--sx-primary-600)]',
                )}
              >
                {row.done ? (
                  <Check className="size-2.5" strokeWidth={3} aria-hidden="true" />
                ) : (
                  <X className="size-2.5" strokeWidth={3} aria-hidden="true" />
                )}
              </span>
              <span className="truncate">{row.label}</span>
            </span>
            {row.done ? null : (
              <button
                type="button"
                onClick={() => navigate('/my-profile')}
                className="shrink-0 text-xs font-semibold text-[var(--sx-neutral-900)] hover:underline"
              >
                Add
              </button>
            )}
          </li>
        ))}
      </ul>

      <Button
        type="button"
        size="sm"
        onClick={() => navigate('/my-profile')}
        className="mt-4 w-full !rounded-md"
      >
        Edit profile
      </Button>
    </section>
  )
}

function StrengthRing({ percent }: { percent: number }) {
  const degrees = Math.max(0, Math.min(100, percent)) * 3.6

  return (
    <div
      className="grid size-16 shrink-0 place-items-center rounded-full"
      style={{
        background: `conic-gradient(#161616 ${degrees}deg, #ede4d3 0deg)`,
      }}
      aria-hidden="true"
    >
      <span className="grid size-[3.15rem] place-items-center rounded-full bg-white text-sm font-bold text-[var(--sx-neutral-900)]">
        {percent}%
      </span>
    </div>
  )
}

const STRENGTH_DISMISS_KEY = 'rst_dismiss_profile_strength'

function readStrengthDismissed(): boolean {
  if (typeof sessionStorage === 'undefined') return false
  return sessionStorage.getItem(STRENGTH_DISMISS_KEY) === '1'
}

function strengthLabel(percent: number): string {
  if (percent >= 80) return 'Almost there'
  if (percent >= 50) return 'Good start'
  return 'Let’s build this'
}

function profileRows(profile: MyProfileState) {
  return [
    {
      id: 'resume',
      label: 'Resume uploaded',
      done: Boolean(profile.resumeFileName),
    },
    {
      id: 'work',
      label: 'Work experience',
      done: profile.jobInformation.length > 0,
    },
    {
      id: 'skills',
      label: 'Skills',
      done: profile.skills.length > 0,
    },
    {
      id: 'education',
      label: 'Education',
      done: profile.education.length > 0,
    },
  ]
}
