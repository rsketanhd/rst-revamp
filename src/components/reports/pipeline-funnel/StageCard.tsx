import { useState } from 'react'
import {
  DataTable,
  DataTableBody,
  DataTableHead,
  DataTableRow,
  DataTableTd,
  DataTableTh,
  SegmentedControl,
} from '../../ui'
import { ReportChartPanel } from '../ReportChartPanel'
import {
  percentNote,
  type PipelineFunnelReport,
  type StageCount,
} from '../../../data/pipelineFunnel'
import {
  LINK_CLASS,
  Legend,
  NOTE_CLASS,
  REJECTED_COLOR,
  SUCCEEDED_COLOR,
  ViewToggle,
  useCardView,
} from '../score-accuracy/parts'
import { CountButton, PartsBar, type OpenApplications } from './funnelParts'

const WAITING_COLOR = '#B9AEE0'

const LEGEND = [
  { color: SUCCEEDED_COLOR, label: 'Went on, or hired' },
  { color: WAITING_COLOR, label: 'Waiting here' },
  { color: REJECTED_COLOR, label: 'Rejected here' },
]

type BarScale = 'all' | 'stage'

export function StageCard({
  report,
  onOpen,
}: {
  report: PipelineFunnelReport
  onOpen: OpenApplications
}) {
  const { stages, movedBack } = report
  const total = report.applications.length
  const [view, setView] = useCardView('stages')
  const [scale, setScale] = useState<BarScale>('all')

  return (
    <ReportChartPanel
      title="Stage by stage"
      description="How many applications reached each stage, and where they are waiting or were rejected."
      headerActions={<ViewToggle view={view} onChange={setView} subject="stage by stage" />}
    >
      {view === 'chart' ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Legend items={LEGEND} />
            <SegmentedControl<BarScale>
              aria-label="Show each bar as a share of"
              value={scale}
              onChange={setScale}
              options={[
                { value: 'all', label: 'All applications' },
                { value: 'stage', label: 'Each stage' },
              ]}
            />
          </div>
          <ul className="flex flex-col gap-3">
            {stages.map((stage) => (
              <StageRow
                key={stage.name}
                stage={stage}
                isLast={stage.index === stages.length - 1}
                share={scale === 'stage' ? Math.min(1, stage.reached) : stage.reached / total}
                onOpen={onOpen}
              />
            ))}
          </ul>
          <p className={NOTE_CLASS}>
            {scale === 'all'
              ? 'The purple part of each bar is the number that reached the next stage.'
              : 'Each bar is everyone who reached that stage.'}
          </p>
        </>
      ) : (
        <StageTable stages={stages} total={total} onOpen={onOpen} />
      )}
      {movedBack > 0 ? (
        <p className={NOTE_CLASS}>
          {movedBack === 1
            ? '1 application was moved back to New. It still counts at the furthest stage it reached. '
            : `${movedBack} applications were moved back to New. They still count at the furthest stage they reached. `}
          <button
            type="button"
            onClick={() => onOpen({ kind: 'moved-back' })}
            className={`min-h-7 ${LINK_CLASS}`}
          >
            {movedBack === 1 ? 'See it' : 'See them'}
          </button>
        </p>
      ) : null}
    </ReportChartPanel>
  )
}

function StageRow({
  stage,
  isLast,
  share,
  onOpen,
}: {
  stage: StageCount
  isLast: boolean
  share: number
  onOpen: OpenApplications
}) {
  const { index, name, reached, wentOn, waiting, rejected } = stage
  const label = isLast
    ? `${name}: ${reached} hired`
    : `${name}: ${wentOn} went on, ${waiting} waiting, ${rejected} rejected`
  const result = isLast
    ? `${reached} hired`
    : reached === 0
      ? 'None yet'
      : `${wentOn} of ${reached} went on${percentNote(wentOn, reached)}`

  return (
    <li className="grid gap-x-5 gap-y-1 md:grid-cols-[7.5rem_minmax(0,1fr)_13.75rem] md:items-center">
      <div className="flex items-center justify-between gap-3 md:block">
        <p className="text-sm font-semibold text-[#1A1A2E]">{name}</p>
        <CountButton
          count={reached}
          label={`${reached} reached`}
          description={`that reached ${name}`}
          onOpen={() => onOpen({ kind: 'reached', stage: index })}
          className="text-[13px]"
        />
      </div>
      <PartsBar
        label={label}
        share={share}
        className="h-8"
        parts={[
          { name: 'went-on', count: isLast ? reached : wentOn, color: SUCCEEDED_COLOR },
          { name: 'waiting', count: waiting, color: WAITING_COLOR },
          { name: 'rejected', count: rejected, color: REJECTED_COLOR },
        ]}
      />
      <div>
        <p className="text-sm font-semibold text-[#1A1A2E]">{result}</p>
        {isLast || reached === 0 ? null : (
          <div className="flex items-center gap-4 text-[13px]">
            <CountButton
              count={waiting}
              label={`${waiting} waiting`}
              description={`waiting at ${name}`}
              onOpen={() => onOpen({ kind: 'waiting', stage: index })}
            />
            <CountButton
              count={rejected}
              label={`${rejected} rejected`}
              description={`rejected at ${name}`}
              onOpen={() => onOpen({ kind: 'rejected', stage: index })}
            />
          </div>
        )}
      </div>
    </li>
  )
}

function StageTable({
  stages,
  total,
  onOpen,
}: {
  stages: StageCount[]
  total: number
  onOpen: OpenApplications
}) {
  return (
    <DataTable minWidthClassName="min-w-[40rem]">
      <DataTableHead>
        <DataTableTh>Stage</DataTableTh>
        <DataTableTh>Reached</DataTableTh>
        <DataTableTh>Went on</DataTableTh>
        <DataTableTh>Waiting here</DataTableTh>
        <DataTableTh>Rejected here</DataTableTh>
      </DataTableHead>
      <DataTableBody>
        {stages.map(({ index, name, reached, wentOn, waiting, rejected }) => (
          <DataTableRow key={name}>
            <DataTableTd strong>{name}</DataTableTd>
            <DataTableTd className="tabular-nums">
              <CountButton
                count={reached}
                label={`${reached}${index > 0 ? percentNote(reached, total) : ''}`}
                description={`that reached ${name}`}
                onOpen={() => onOpen({ kind: 'reached', stage: index })}
              />
            </DataTableTd>
            <DataTableTd className="tabular-nums">
              {index === stages.length - 1
                ? 'Last stage'
                : `${wentOn} of ${reached}${percentNote(wentOn, reached)}`}
            </DataTableTd>
            <DataTableTd className="tabular-nums">
              <CountButton
                count={waiting}
                description={`waiting at ${name}`}
                onOpen={() => onOpen({ kind: 'waiting', stage: index })}
              />
            </DataTableTd>
            <DataTableTd className="tabular-nums">
              <CountButton
                count={rejected}
                description={`rejected at ${name}`}
                onOpen={() => onOpen({ kind: 'rejected', stage: index })}
              />
            </DataTableTd>
          </DataTableRow>
        ))}
      </DataTableBody>
    </DataTable>
  )
}
