import {
  DataTable,
  DataTableBody,
  DataTableHead,
  DataTableRow,
  DataTableTd,
  DataTableTh,
  Tooltip,
} from '../../ui'
import { ReportChartPanel } from '../ReportChartPanel'
import { formatReportDate } from '../../../data/scoreAccuracy'
import { describeOrder, type ModelTrend } from '../../../data/scoreTrends'
import {
  LINK_CLASS,
  Legend,
  NOTE_CLASS,
  RESULT_LEGEND,
  SplitBar,
  ViewToggle,
  useCardView,
} from '../score-accuracy/parts'

export function ModelVersionCard({
  models,
  onOpenModel,
}: {
  models: ModelTrend[]
  onOpenModel: (name: string) => void
}) {
  const [view, setView] = useCardView('models')

  const peopleButton = (model: ModelTrend, label: string) => (
    <button
      type="button"
      aria-label={`${label}. See everyone decided with ${model.name}`}
      onClick={() => onOpenModel(model.name)}
      className={`min-h-8 text-left text-sm ${LINK_CLASS}`}
    >
      {label}
    </button>
  )

  return (
    <ReportChartPanel
      title="By AI model version"
      description={
        models.length === 1
          ? 'Only 1 version so far, so there’s nothing to compare yet.'
          : `${models.length} versions. A better version has a higher right order.`
      }
      headerActions={<ViewToggle view={view} onChange={setView} subject="AI model versions" />}
    >
      {view === 'chart' ? (
        <>
          <Legend items={RESULT_LEGEND} />
          <ul className="flex flex-col gap-4">
            {models.map((model) => {
              const count = model.decisions.length
              const rejected = count - model.succeeded
              const label = `${model.name}: ${model.succeeded} succeeded, ${rejected} rejected for fit`
              return (
                <li
                  key={model.name}
                  className="grid gap-x-5 gap-y-1.5 md:grid-cols-[13rem_minmax(0,1fr)_11rem] md:items-center"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#1A1A2E]">{model.name}</p>
                    <p className={NOTE_CLASS}>
                      Decisions from {formatReportDate(model.firstDecision, false)} to{' '}
                      {formatReportDate(model.latestDecision)}
                    </p>
                  </div>
                  <Tooltip content={label} className="w-full">
                    <span
                      role="img"
                      tabIndex={-1}
                      aria-label={label}
                      className="block w-full focus:outline-none"
                    >
                      <SplitBar
                        succeeded={model.succeeded}
                        rejected={rejected}
                        className="h-6 w-full"
                      />
                    </span>
                  </Tooltip>
                  <div className="flex flex-wrap items-center justify-between gap-x-4 md:block">
                    {peopleButton(model, `${model.succeeded} of ${count} succeeded`)}
                    <p className={NOTE_CLASS}>
                      Right order: {describeOrder(model.pairs).toLowerCase()}
                    </p>
                  </div>
                </li>
              )
            })}
          </ul>
          <p className={NOTE_CLASS}>
            Each decision counts for the version that gave the person’s score. When a new version
            starts, it gets its own row here.
          </p>
        </>
      ) : (
        <DataTable minWidthClassName="min-w-[44rem]">
          <DataTableHead>
            <DataTableTh>Version</DataTableTh>
            <DataTableTh>First decision</DataTableTh>
            <DataTableTh>Latest decision</DataTableTh>
            <DataTableTh>Decided</DataTableTh>
            <DataTableTh>Succeeded</DataTableTh>
            <DataTableTh>Right order</DataTableTh>
          </DataTableHead>
          <DataTableBody>
            {models.map((model) => (
              <DataTableRow key={model.name}>
                <DataTableTd strong>{model.name}</DataTableTd>
                <DataTableTd>{formatReportDate(model.firstDecision)}</DataTableTd>
                <DataTableTd>{formatReportDate(model.latestDecision)}</DataTableTd>
                <DataTableTd className="tabular-nums">
                  {peopleButton(model, String(model.decisions.length))}
                </DataTableTd>
                <DataTableTd className="tabular-nums">
                  {model.succeeded} of {model.decisions.length}
                </DataTableTd>
                <DataTableTd className="tabular-nums">{describeOrder(model.pairs)}</DataTableTd>
              </DataTableRow>
            ))}
          </DataTableBody>
        </DataTable>
      )}
    </ReportChartPanel>
  )
}
