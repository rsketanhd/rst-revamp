import type { DisagreementKind } from '../../../data/scoreAccuracy'
import type { PillTone } from './parts'

export const DISAGREEMENT_KINDS: DisagreementKind[] = ['low', 'high', 'rating']

export const DISAGREEMENT_META: Record<
  DisagreementKind,
  { label: string; description: string; tone: PillTone }
> = {
  low: {
    label: 'Scored too low',
    description: 'Under 50, but they succeeded',
    tone: 'warn',
  },
  high: {
    label: 'Scored too high',
    description: '75 or more, but rejected for fit',
    tone: 'bad',
  },
  rating: {
    label: 'Rating doesn’t match',
    description: 'Your stars and the score point different ways',
    tone: 'violet',
  },
}
