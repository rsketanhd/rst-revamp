import type { ReactNode } from 'react'
import {
  Briefcase,
  Check,
  IdCard,
  Lock,
  Mail,
  MapPin,
  Plus,
  Timer,
} from 'lucide-react'
import { cn } from '../../lib/cn'
import {
  AVATAR_TONES,
  candidateInitials,
  splitMatchedSkills,
  type DiscoveryCandidate,
} from '../../data/discovery'

export type DiscoveryCandidateCardProps = {
  candidate: DiscoveryCandidate
  /** Search words; matching skills are shown first and highlighted */
  searchText?: string
  selected: boolean
  onSelectChange: (checked: boolean) => void
  onViewProfile?: () => void
  onMessage?: () => void
  onAdd?: () => void
}

/**
 * Discovery results — single candidate card matching the design layout.
 */
export function DiscoveryCandidateCard({
  candidate,
  searchText = '',
  selected,
  onSelectChange,
  onViewProfile,
  onMessage,
  onAdd,
}: DiscoveryCandidateCardProps) {
  const { matched, others } = splitMatchedSkills(candidate.skills, searchText)
  const visibleSkills = [
    ...matched,
    ...others.slice(0, Math.max(0, 2 - matched.length)),
  ]
  const extraSkills = candidate.skills.length - visibleSkills.length
  const avatarClass = AVATAR_TONES[candidate.avatarTone % AVATAR_TONES.length]

  return (
    <article
      role={onViewProfile ? 'link' : undefined}
      tabIndex={onViewProfile ? 0 : undefined}
      onClick={onViewProfile}
      onKeyDown={(event) => {
        if (!onViewProfile) return
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onViewProfile()
        }
      }}
      className={cn(
        'rounded-xl border border-[var(--sx-neutral-200)] bg-white p-4 transition-shadow sm:p-5',
        onViewProfile && 'cursor-pointer hover:border-[var(--sx-neutral-300)] hover:shadow-[0_2px_8px_rgba(22,22,22,0.06)]',
        selected && 'border-[var(--sx-neutral-300)] shadow-[0_2px_8px_rgba(22,22,22,0.06)]',
      )}
    >
      <div className="flex gap-3">
        <label
          className="mt-1 shrink-0 cursor-pointer"
          onClick={(event) => event.stopPropagation()}
          onKeyDown={(event) => event.stopPropagation()}
        >
          <input
            type="checkbox"
            checked={selected}
            onChange={(e) => onSelectChange(e.target.checked)}
            aria-label={`Select ${candidate.name}`}
            className="size-4 rounded border-[var(--sx-neutral-300)] accent-[var(--sx-neutral-900)]"
          />
        </label>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start gap-3">
            <span
              className={cn(
                'inline-flex size-12 shrink-0 items-center justify-center rounded-full text-sm font-bold',
                avatarClass,
              )}
              aria-hidden="true"
            >
              {candidateInitials(candidate.name)}
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-[var(--sx-neutral-900)]">
                    {candidate.name}
                  </h3>
                  <p className="mt-0.5 text-sm text-[var(--sx-neutral-600)]">
                    {candidate.title} at {candidate.company}
                  </p>
                </div>

                <div
                  className="flex shrink-0 items-center gap-1.5"
                  onClick={(event) => event.stopPropagation()}
                  onKeyDown={(event) => event.stopPropagation()}
                >
                  <IconAction
                    label={`View profile of ${candidate.name}`}
                    onClick={onViewProfile}
                  >
                    <IdCard className="size-4" strokeWidth={1.75} />
                  </IconAction>
                  <IconAction
                    label={`Message ${candidate.name}`}
                    onClick={onMessage}
                  >
                    <Mail className="size-4" strokeWidth={1.75} />
                  </IconAction>
                  <IconAction
                    label={`Add ${candidate.name}`}
                    onClick={onAdd}
                    solid
                  >
                    <Plus className="size-4" strokeWidth={2.25} />
                  </IconAction>
                </div>
              </div>

              <ul className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[var(--sx-neutral-600)]">
                <li className="inline-flex items-center gap-1.5">
                  <MapPin className="size-3.5 text-[var(--sx-neutral-600)]" aria-hidden="true" />
                  {candidate.location}
                </li>
                <li className="inline-flex items-center gap-1.5">
                  <Timer className="size-3.5 text-[var(--sx-neutral-600)]" aria-hidden="true" />
                  {candidate.noticePeriod}
                </li>
                <li className="inline-flex items-center gap-1.5">
                  <Briefcase
                    className="size-3.5 text-[var(--sx-neutral-600)]"
                    aria-hidden="true"
                  />
                  {candidate.experienceYears}+ Years of Experience
                </li>
                <li className="inline-flex max-w-full items-center gap-1.5">
                  <Mail className="size-3.5 shrink-0 text-[var(--sx-neutral-600)]" aria-hidden="true" />
                  <span className="truncate">{candidate.email}</span>
                  {candidate.emailLocked ? (
                    <Lock
                      className="size-3 shrink-0 text-[var(--sx-neutral-600)]"
                      aria-label="Email locked"
                    />
                  ) : null}
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 border-t border-[var(--sx-neutral-100)] pt-3.5 sm:grid-cols-3">
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.04em] text-[var(--sx-neutral-600)]">
                Experience
              </p>
              <p className="mt-1 text-sm leading-snug text-[var(--sx-neutral-900)]">
                {candidate.latestRole}
              </p>
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.04em] text-[var(--sx-neutral-600)]">
                Education
              </p>
              <p className="mt-1 text-sm leading-snug text-[var(--sx-neutral-900)]">
                {candidate.education}
              </p>
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.04em] text-[var(--sx-neutral-600)]">
                Skills
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {visibleSkills.map((skill) => (
                  <span
                    key={skill}
                    className={cn(
                      'inline-flex h-6 items-center gap-1 rounded-full border px-2.5 text-xs font-medium',
                      matched.includes(skill)
                        ? 'border-[var(--sx-success-200)] bg-[var(--sx-success-50)] text-[var(--sx-success-600)]'
                        : 'border-[var(--sx-neutral-200)] bg-[var(--sx-neutral-50)] text-[var(--sx-neutral-900)]',
                    )}
                  >
                    {matched.includes(skill) ? (
                      <Check
                        className="size-3"
                        strokeWidth={2.5}
                        aria-label="Matches your search:"
                      />
                    ) : null}
                    {skill}
                  </span>
                ))}
                {extraSkills > 0 ? (
                  <span className="inline-flex h-6 items-center rounded-full border border-[var(--sx-neutral-200)] bg-white px-2.5 text-xs font-semibold text-[var(--sx-neutral-600)]">
                    +{extraSkills}
                  </span>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  )
}

function IconAction({
  label,
  onClick,
  solid,
  children,
}: {
  label: string
  onClick?: () => void
  solid?: boolean
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={cn(
        'inline-flex size-9 items-center justify-center rounded-md border transition-colors',
        solid
          ? 'border-[var(--sx-neutral-900)] bg-[var(--sx-action)] text-white hover:bg-[var(--sx-action-hover)]'
          : 'border-[var(--sx-neutral-200)] bg-white text-[var(--sx-neutral-900)] hover:bg-[var(--sx-neutral-50)]',
      )}
    >
      {children}
    </button>
  )
}
