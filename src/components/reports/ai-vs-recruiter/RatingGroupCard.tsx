import { useState } from 'react'
import {
  DataTable,
  DataTableBody,
  DataTableHead,
  DataTableRow,
  DataTableSortHeader,
  DataTableTd,
  DataTableTh,
} from '../../ui'
import { ReportChartPanel } from '../ReportChartPanel'
import { ReportDateRangeField } from '../ReportDateRangeField'
import {
  describeAverageGap,
  describeLink,
  describePairs,
  isHintOnly,
  oneDecimal,
  type RatingGroup,
} from '../../../data/aiVsRecruiter'
import { plural } from '../../../data/scoreAccuracy'
import { LINK_CLASS, NOTE_CLASS, ViewToggle, useCardView } from '../score-accuracy/parts'
import { StarAxis, StarLane, StarLegend } from './starParts'

type GroupSort = 'count' | 'gap' | 'disagreements' | 'name'

const SORT_OPTIONS: Array<{ value: GroupSort; label: string }> = [
  { value: 'count', label: 'Most ratings' },
  { value: 'gap', label: 'Biggest difference' },
  { value: 'disagreements', label: 'Most disagreements' },
  { value: 'name', label: 'Name' },
]

const gapSize = (group: RatingGroup) => Math.abs(group.averageStars - group.averageAiStars)

function sortGroups(groups: RatingGroup[], sort: GroupSort): RatingGroup[] {
  const byName = (a: RatingGroup, b: RatingGroup) => a.name.localeCompare(b.name)
  const byCount = (a: RatingGroup, b: RatingGroup) => b.ratings.length - a.ratings.length
  return [...groups].sort((a, b) => {
    switch (sort) {
      case 'count':
        return byCount(a, b) || byName(a, b)
      case 'gap':
        return gapSize(b) - gapSize(a) || byCount(a, b) || byName(a, b)
      case 'disagreements':
        return b.disagreements - a.disagreements || byCount(a, b) || byName(a, b)
      case 'name':
        return byName(a, b)
      default: {
        const _exhaustive: never = sort
        return _exhaustive
      }
    }
  })
}

const ROW_CLASS =
  'grid gap-x-5 gap-y-1.5 md:grid-cols-[13rem_minmax(0,1fr)_12.5rem] md:items-center'

export type RatingGroupCardProps = {
  kind: 'recruiter' | 'category'
  groups: RatingGroup[]
  onOpenDisagreements: (name: string) => void
}

/** "By recruiter" and "By job category" work the same way. */
export function RatingGroupCard({ kind, groups, onOpenDisagreements }: RatingGroupCardProps) {
  const [view, setView] = useCardView(kind)
  const [sort, setSort] = useState<GroupSort>('count')
  const byRecruiter = kind === 'recruiter'
  const sorted = sortGroups(groups, sort)

  const summary = byRecruiter
    ? plural(groups.length, 'recruiter has rated CVs', 'recruiters have rated CVs')
    : plural(groups.length, 'job category has ratings', 'job categories have ratings')
  const caution = !groups.every(isHintOnly)
    ? 'Fewer than 10 ratings is only a hint.'
    : byRecruiter
      ? `${groups.length === 1 ? 'They have' : 'Everyone has'} fewer than 10 ratings, so don’t draw conclusions yet.`
      : `${groups.length === 1 ? 'It has' : 'Each one has'} fewer than 10 ratings, so treat these as hints.`

  const disagreements = (group: RatingGroup, label: string) =>
    group.disagreements > 0 ? (
      <button
        type="button"
        aria-label={`See ${plural(group.disagreements, 'disagreement')} for ${group.name}`}
        onClick={() => onOpenDisagreements(group.name)}
        className={`min-h-8 text-left text-sm ${LINK_CLASS}`}
      >
        {label}
      </button>
    ) : null

  const sortHeader = (label: string, value: GroupSort) => (
    <DataTableSortHeader
      label={label}
      direction={sort === value ? (value === 'name' ? 'asc' : 'desc') : null}
      onSort={() => setSort(value)}
    />
  )

  return (
    <ReportChartPanel
      title={byRecruiter ? 'By recruiter' : 'By job category'}
      description={`${summary}. ${caution}`}
      headerActions={
        <ViewToggle
          view={view}
          onChange={setView}
          subject={byRecruiter ? 'recruiters' : 'job categories'}
        />
      }
    >
      {view === 'chart' ? (
        <div>
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <StarLegend />
            <ReportDateRangeField
              id={`rating-${kind}-sort`}
              label="Sort by"
              value={sort}
              options={SORT_OPTIONS}
              onChange={(value) => setSort(value as GroupSort)}
              className="w-full sm:w-56"
            />
          </div>
          <ul className="flex flex-col gap-5 md:gap-3.5">
            {sorted.map((group) => (
              <li key={group.name} className={ROW_CLASS}>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#1A1A2E]">{group.name}</p>
                  <p className={NOTE_CLASS}>
                    {plural(group.ratings.length, 'rating')}, {group.agree} of{' '}
                    {group.ratings.length} agree
                  </p>
                </div>
                <StarLane
                  aiStars={group.averageAiStars}
                  teamStars={group.averageStars}
                  label={`AI: ${oneDecimal(group.averageAiStars)} stars (${oneDecimal(group.averageScore)}%). Your team: ${oneDecimal(group.averageStars)} stars.`}
                />
                <div className="flex flex-wrap items-center justify-between gap-x-4 text-sm text-[#1A1A2E] md:block">
                  <p>{describeAverageGap(group)}</p>
                  {disagreements(group, plural(group.disagreements, 'disagreement')) ?? (
                    <p className="text-[#5C5878]">No disagreements</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
          <div className={`mt-1.5 ${ROW_CLASS}`}>
            <span className="hidden md:block" />
            <StarAxis />
          </div>
          <p className={`mt-3 ${NOTE_CLASS}`}>
            Averages for each {kind}. Below 40 counts as 1 star, 40 to 59 as 2, 60 to 74 as 3, 75
            to 89 as 4, and 90 or more as 5.
          </p>
        </div>
      ) : (
        <>
          <DataTable minWidthClassName="min-w-[56rem]">
            <DataTableHead>
              {sortHeader(byRecruiter ? 'Recruiter' : 'Category', 'name')}
              {sortHeader('Ratings', 'count')}
              <DataTableTh>Agree with the AI</DataTableTh>
              {byRecruiter ? (
                <>
                  <DataTableTh>Average stars</DataTableTh>
                  <DataTableTh>Average AI score</DataTableTh>
                  <DataTableTh>Their ratings in right order</DataTableTh>
                </>
              ) : (
                <>
                  <DataTableTh>Do stars rise with the score?</DataTableTh>
                  <DataTableTh>AI in right order</DataTableTh>
                  <DataTableTh>Team in right order</DataTableTh>
                </>
              )}
              {sortHeader('Disagreements', 'disagreements')}
            </DataTableHead>
            <DataTableBody>
              {sorted.map((group) => (
                <DataTableRow key={group.name}>
                  <DataTableTd strong>{group.name}</DataTableTd>
                  <DataTableTd className="tabular-nums">{group.ratings.length}</DataTableTd>
                  <DataTableTd className="tabular-nums">
                    {group.agree} of {group.ratings.length}
                  </DataTableTd>
                  {byRecruiter ? (
                    <>
                      <DataTableTd className="tabular-nums">
                        {oneDecimal(group.averageStars)}
                      </DataTableTd>
                      <DataTableTd className="tabular-nums">
                        {oneDecimal(group.averageScore)}%
                      </DataTableTd>
                    </>
                  ) : (
                    <>
                      <DataTableTd className="tabular-nums">{describeLink(group.link)}</DataTableTd>
                      <DataTableTd className="tabular-nums">
                        {describePairs(group.aiPairs)}
                      </DataTableTd>
                    </>
                  )}
                  <DataTableTd className="tabular-nums">{describePairs(group.teamPairs)}</DataTableTd>
                  <DataTableTd className="tabular-nums">
                    {disagreements(group, String(group.disagreements)) ?? 'None'}
                  </DataTableTd>
                </DataTableRow>
              ))}
            </DataTableBody>
          </DataTable>
          <p className={NOTE_CLASS}>
            “Right order” counts pairs on the same job where the successful person came out higher.
            It needs at least one success and one rejection for fit.
            {byRecruiter
              ? null
              : ' “Do stars rise with the score?” runs from −1 to 1 and needs 3 different ratings.'}
          </p>
        </>
      )}
    </ReportChartPanel>
  )
}
