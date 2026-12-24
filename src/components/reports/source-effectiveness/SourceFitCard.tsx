import {
  DataTable,
  DataTableBody,
  DataTableHead,
  DataTableRow,
  DataTableTd,
  DataTableTh,
} from '../../ui'
import { ReportChartPanel } from '../ReportChartPanel'
import { plural } from '../../../data/scoreAccuracy'
import { describeStars, type SourceStats } from '../../../data/sourceEffectiveness'
import {
  Legend,
  NOTE_CLASS,
  SUCCEEDED_COLOR,
  ViewToggle,
  useCardView,
} from '../score-accuracy/parts'
import { CountButton, PartsBar } from '../pipeline-funnel/funnelParts'
import { describeFrom, type OpenSourcePeople } from './sourceParts'

const formatScore = (score: number | null) => (score === null ? 'None' : `${Math.round(score)}%`)

export function SourceFitCard({
  sources,
  all,
  onOpen,
}: {
  sources: SourceStats[]
  all: SourceStats
  onOpen: OpenSourcePeople
}) {
  const [view, setView] = useCardView('source-fit')

  return (
    <ReportChartPanel
      title="Candidate fit"
      description="The AI’s Suitability score, your team’s CV Relevancy stars, and who was rejected for not fitting the job."
      headerActions={<ViewToggle view={view} onChange={setView} subject="candidate fit" />}
    >
      {view === 'chart' ? (
        <>
          <Legend items={[{ label: 'Average Suitability, out of 100%', color: SUCCEEDED_COLOR }]}>
            <span>★ Average CV Relevancy, out of 5</span>
          </Legend>
          <ul className="flex flex-col gap-4 md:gap-3">
            {sources.map((source) => (
              <FitRow key={source.name} source={source} onOpen={onOpen} />
            ))}
          </ul>
        </>
      ) : (
        <FitTable rows={sources.length > 1 ? [...sources, all] : sources} onOpen={onOpen} />
      )}
      {sources.some((source) => source.id === 'ai') ? (
        <p className={NOTE_CLASS}>
          The AI recommends people who score well on Suitability, so a high average there doesn’t
          show that the source is better.
        </p>
      ) : null}
    </ReportChartPanel>
  )
}

function FitRow({ source, onOpen }: { source: SourceStats; onOpen: OpenSourcePeople }) {
  const { id, name, suitability, scored, rejectedForFit } = source
  const label =
    suitability === null
      ? `${name}: no Suitability scores yet`
      : `${name}: average Suitability ${formatScore(suitability)}, from ${plural(scored, 'score')}`
  return (
    <li className="grid gap-x-5 gap-y-1 md:grid-cols-[11rem_minmax(0,1fr)_14.5rem] md:items-center">
      <div>
        <p className="text-sm font-semibold text-[#1A1A2E]">{name}</p>
        <p className={NOTE_CLASS}>{describeStars(source)}</p>
      </div>
      <div className="flex items-center gap-3">
        <PartsBar
          label={label}
          share={(suitability ?? 0) / 100}
          parts={[{ name: 'suitability', count: suitability ?? 0, color: SUCCEEDED_COLOR }]}
          className="h-5"
        />
        <span className="w-10 shrink-0 text-sm font-semibold tabular-nums text-[#1A1A2E]">
          {formatScore(suitability)}
        </span>
      </div>
      <div className="text-[13px]">
        <CountButton
          count={rejectedForFit}
          label={`${rejectedForFit} rejected for fit`}
          description={describeFrom(source)}
          onOpen={() => onOpen({ kind: 'rejected-for-fit', source: id })}
        />
      </div>
    </li>
  )
}

function FitTable({ rows, onOpen }: { rows: SourceStats[]; onOpen: OpenSourcePeople }) {
  return (
    <DataTable minWidthClassName="min-w-[40rem]">
      <DataTableHead>
        <DataTableTh>Source</DataTableTh>
        <DataTableTh>Average Suitability</DataTableTh>
        <DataTableTh>Average CV Relevancy</DataTableTh>
        <DataTableTh>Rejected for fit</DataTableTh>
      </DataTableHead>
      <DataTableBody>
        {rows.map((source) => (
          <DataTableRow key={source.name} className={source.id === null ? 'bg-[#F7F6FA]!' : undefined}>
            <DataTableTd strong>{source.name}</DataTableTd>
            <DataTableTd className="tabular-nums">{formatScore(source.suitability)}</DataTableTd>
            <DataTableTd className="tabular-nums">{describeStars(source)}</DataTableTd>
            <DataTableTd className="tabular-nums">
              <CountButton
                count={source.rejectedForFit}
                description={`rejected for fit ${describeFrom(source)}`}
                onOpen={() => onOpen({ kind: 'rejected-for-fit', source: source.id })}
              />
            </DataTableTd>
          </DataTableRow>
        ))}
      </DataTableBody>
    </DataTable>
  )
}
