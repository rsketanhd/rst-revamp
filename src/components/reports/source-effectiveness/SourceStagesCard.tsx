import { useState } from 'react'
import {
  DataTable,
  DataTableBody,
  DataTableHead,
  DataTableRow,
  DataTableSortHeader,
  DataTableTd,
  DataTableTh,
  SegmentedControl,
} from '../../ui'
import { ReportChartPanel } from '../ReportChartPanel'
import { percentNote } from '../../../data/pipelineFunnel'
import { plural } from '../../../data/scoreAccuracy'
import {
  formatDaysToHire,
  hasFewApplications,
  type SourceStats,
} from '../../../data/sourceEffectiveness'
import {
  Legend,
  NAVY,
  NOTE_CLASS,
  SUCCEEDED_COLOR,
  ViewToggle,
  useCardView,
} from '../score-accuracy/parts'
import { CountButton, PartsBar } from '../pipeline-funnel/funnelParts'
import { describeFrom, type OpenSourcePeople } from './sourceParts'

/** One hue from light to dark. `stages` are indexes of FUNNEL_STAGES. */
const STAGE_GROUPS = [
  { label: 'New', color: '#D6CFEC', stages: [0] },
  { label: 'Screening or Assessment', color: '#9A89D2', stages: [1, 2] },
  { label: 'Interview', color: '#7A65C0', stages: [3] },
  { label: 'Offer', color: SUCCEEDED_COLOR, stages: [4] },
  { label: 'Hired', color: NAVY, stages: [5] },
]

type SourceSort = 'applications' | 'movedForward' | 'hired'
type BarScale = 'share' | 'count'

function describeTogether({ applications, movedForward, hired }: SourceStats): string {
  const hires =
    hired > 0
      ? `${plural(hired, 'was', 'were')} hired${percentNote(hired, applications)}`
      : 'no one was hired'
  return `All sources together: ${movedForward} of ${applications} moved forward${percentNote(movedForward, applications)} and ${hires}.`
}

export function SourceStagesCard({
  sources,
  all,
  onOpen,
}: {
  sources: SourceStats[]
  all: SourceStats
  onOpen: OpenSourcePeople
}) {
  const [view, setView] = useCardView('source-stages')
  const [scale, setScale] = useState<BarScale>('share')
  const [sort, setSort] = useState<SourceSort>('applications')

  const sorted = [...sources].sort((a, b) => b[sort] - a[sort] || b.applications - a.applications)
  const largest = Math.max(1, ...sources.map((source) => source.applications))

  return (
    <ReportChartPanel
      title="How far candidates get"
      description={
        view === 'chart'
          ? 'The furthest stage people from each source have reached.'
          : 'How many people from each source reached each stage.'
      }
      headerActions={<ViewToggle view={view} onChange={setView} subject="how far candidates get" />}
    >
      {view === 'chart' ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Legend items={STAGE_GROUPS} />
            <SegmentedControl<BarScale>
              aria-label="Show each bar as"
              value={scale}
              onChange={setScale}
              options={[
                { value: 'share', label: 'Share' },
                { value: 'count', label: 'Count' },
              ]}
            />
          </div>
          <ul className="flex flex-col gap-4 md:gap-3">
            {sorted.map((source) => (
              <SourceRow
                key={source.name}
                source={source}
                share={scale === 'share' ? 1 : source.applications / largest}
                onOpen={onOpen}
              />
            ))}
          </ul>
          {sources.length > 1 ? <p className={NOTE_CLASS}>{describeTogether(all)}</p> : null}
        </>
      ) : (
        <StagesTable
          rows={sources.length > 1 ? [...sorted, all] : sorted}
          sort={sort}
          onSort={setSort}
          onOpen={onOpen}
        />
      )}
      {sources.some(hasFewApplications) ? (
        <p className={NOTE_CLASS}>
          {sources.every(hasFewApplications)
            ? 'No source here has 20 applications yet, so percentages are left out.'
            : 'Percentages show from 20 applications. Below that, one person changes them too much.'}
        </p>
      ) : null}
    </ReportChartPanel>
  )
}

function SourceRow({
  source,
  share,
  onOpen,
}: {
  source: SourceStats
  share: number
  onOpen: OpenSourcePeople
}) {
  const { id, name, applications, byStage, movedForward, hired, daysToHire } = source
  const from = describeFrom(source)
  const parts = STAGE_GROUPS.map(({ label, color, stages }) => ({
    name: label,
    color,
    count: stages.reduce((sum, stage) => sum + byStage[stage], 0),
  }))
  const counts = parts.filter((part) => part.count > 0).map((part) => `${part.count} ${part.name}`)

  return (
    <li className="grid gap-x-5 gap-y-1 md:grid-cols-[11rem_minmax(0,1fr)_14.5rem] md:items-center">
      <div className="flex items-center justify-between gap-3 md:block">
        <p className="text-sm font-semibold text-[#1A1A2E]">{name}</p>
        <CountButton
          count={applications}
          label={plural(applications, 'application')}
          description={from}
          onOpen={() => onOpen({ kind: 'applications', source: id })}
          className="text-[13px]"
        />
      </div>
      <PartsBar
        label={`${name}, furthest stage reached: ${counts.join(', ')}`}
        share={share}
        parts={parts}
        className="h-7"
      />
      <div>
        <p className="text-sm font-semibold text-[#1A1A2E]">
          {movedForward} of {applications} moved forward{percentNote(movedForward, applications)}
        </p>
        <div className="flex flex-wrap items-center gap-x-3 text-[13px]">
          <CountButton
            count={hired}
            label={`${hired} hired`}
            description={`hired ${from}`}
            onOpen={() => onOpen({ kind: 'hired', source: id })}
          />
          {daysToHire === null ? null : (
            <span className="text-[#5C5878]">{formatDaysToHire(daysToHire)} to hire</span>
          )}
        </div>
      </div>
    </li>
  )
}

function StagesTable({
  rows,
  sort,
  onSort,
  onOpen,
}: {
  rows: SourceStats[]
  sort: SourceSort
  onSort: (sort: SourceSort) => void
  onOpen: OpenSourcePeople
}) {
  const sortHeader = (label: string, value: SourceSort) => (
    <DataTableSortHeader
      label={label}
      direction={sort === value ? 'desc' : null}
      onSort={() => onSort(value)}
    />
  )
  return (
    <DataTable minWidthClassName="min-w-[52rem]">
      <DataTableHead>
        <DataTableTh>Source</DataTableTh>
        {sortHeader('Applications', 'applications')}
        {sortHeader('Moved forward', 'movedForward')}
        <DataTableTh>Interview</DataTableTh>
        <DataTableTh>Offer</DataTableTh>
        {sortHeader('Hired', 'hired')}
        <DataTableTh>Typical time to hire</DataTableTh>
      </DataTableHead>
      <DataTableBody>
        {rows.map((source) => {
          const { id, name, applications, movedForward, interview, offer, hired } = source
          return (
            <DataTableRow key={name} className={id === null ? 'bg-[#F7F6FA]!' : undefined}>
              <DataTableTd strong>{name}</DataTableTd>
              <DataTableTd className="tabular-nums">
                <CountButton
                  count={applications}
                  description={describeFrom(source)}
                  onOpen={() => onOpen({ kind: 'applications', source: id })}
                />
              </DataTableTd>
              {[movedForward, interview, offer].map((count, index) => (
                <DataTableTd key={index} className="whitespace-nowrap tabular-nums">
                  {count}
                  {percentNote(count, applications)}
                </DataTableTd>
              ))}
              <DataTableTd className="tabular-nums">
                <CountButton
                  count={hired}
                  label={`${hired}${percentNote(hired, applications)}`}
                  description={`hired ${describeFrom(source)}`}
                  onOpen={() => onOpen({ kind: 'hired', source: id })}
                />
              </DataTableTd>
              <DataTableTd className="whitespace-nowrap">
                {source.daysToHire === null ? 'No hires' : formatDaysToHire(source.daysToHire)}
              </DataTableTd>
            </DataTableRow>
          )
        })}
      </DataTableBody>
    </DataTable>
  )
}
