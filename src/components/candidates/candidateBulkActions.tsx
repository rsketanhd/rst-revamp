import {
  Ban,
  Briefcase,
  CalendarDays,
  FileDown,
  FileSpreadsheet,
  FolderPlus,
  Mail,
  Phone,
  Tag,
  Trash2,
  UserPlus,
  Users,
  Video,
  type LucideIcon,
} from 'lucide-react'
import type { BulkActionItem } from '../ui/BulkActionsBar'

export type CandidateBulkActionId =
  | 'cvDownload'
  | 'csvDownload'
  | 'sendMail'
  | 'addToJob'
  | 'addToTalentPool'
  | 'addTags'
  | 'telephonicInterview'
  | 'oneWayInterview'
  | 'scheduleInterview'
  | 'inviteToPortal'
  | 'merge'
  | 'block'
  | 'delete'

/** Merge combines duplicate profiles, so it needs at least two. */
const MERGE_MIN_SELECTION = 2

type CandidateBulkAction = {
  id: CandidateBulkActionId
  label: string
  icon: LucideIcon
  destructive?: boolean
}

/** Everyday actions, always visible in the bar. */
const PRIMARY_ACTIONS: CandidateBulkAction[] = [
  { id: 'addToJob', label: 'Add to Job', icon: Briefcase },
  { id: 'sendMail', label: 'Send Email', icon: Mail },
]

const INTERVIEW_ACTIONS: CandidateBulkAction[] = [
  { id: 'telephonicInterview', label: 'Call for Telephonic Interview', icon: Phone },
  { id: 'oneWayInterview', label: 'Schedule 1-Way Interview', icon: Video },
  { id: 'scheduleInterview', label: 'Schedule Interview (booking link)', icon: CalendarDays },
]

/** "More" menu, one array per divided group. */
const MORE_ACTION_GROUPS: CandidateBulkAction[][] = [
  [
    { id: 'addToTalentPool', label: 'Add to Talent Pool', icon: FolderPlus },
    { id: 'addTags', label: 'Add Tags', icon: Tag },
    { id: 'inviteToPortal', label: 'Invite to Portal', icon: UserPlus },
  ],
  [
    { id: 'cvDownload', label: 'Download CV', icon: FileDown },
    { id: 'csvDownload', label: 'Export (CSV)', icon: FileSpreadsheet },
  ],
  [
    { id: 'merge', label: 'Merge', icon: Users },
    { id: 'block', label: 'Block', icon: Ban, destructive: true },
    { id: 'delete', label: 'Delete', icon: Trash2, destructive: true },
  ],
]

/** Candidates bulk toolbar: Add to Job, Send Email, Interview menu, More menu. */
export function getCandidateBulkActions(selectedCount: number): BulkActionItem[] {
  const toItem = ({ icon: Icon, ...action }: CandidateBulkAction): BulkActionItem => {
    const needsMore =
      action.id === 'merge' && selectedCount < MERGE_MIN_SELECTION
    return {
      ...action,
      label: needsMore
        ? `${action.label} (select ${MERGE_MIN_SELECTION} or more)`
        : action.label,
      icon: <Icon strokeWidth={1.75} aria-hidden="true" />,
      disabled: needsMore,
    }
  }

  return [
    ...PRIMARY_ACTIONS.map(toItem),
    {
      id: 'interview',
      label: 'Interview',
      icon: <Video strokeWidth={1.75} aria-hidden="true" />,
      menu: INTERVIEW_ACTIONS.map(toItem),
    },
    {
      id: 'more',
      label: 'More',
      menu: MORE_ACTION_GROUPS.flatMap((group, groupIndex) =>
        group.map((action, index) => ({
          ...toItem(action),
          dividerBefore: groupIndex > 0 && index === 0,
        })),
      ),
    },
  ]
}
