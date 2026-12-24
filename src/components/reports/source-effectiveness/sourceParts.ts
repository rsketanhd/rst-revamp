import { SOURCES, type SourceId, type SourceStats } from '../../../data/sourceEffectiveness'

/** Which people the side panel lists. No source means all of them. */
export type SourcePanelView = {
  kind: 'applications' | 'hired' | 'rejected-for-fit'
  source: SourceId | null
}

export type OpenSourcePeople = (view: SourcePanelView) => void

/** "from Careers Page" or "from all sources", for screen readers */
export const describeFrom = ({ id, name }: Pick<SourceStats, 'id' | 'name'>) =>
  id === null ? 'from all sources' : `from ${name}`

export const nameOfSource = (id: SourceId) => SOURCES.find((source) => source.id === id)?.name ?? id
