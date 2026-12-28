import { Download, Eye, Lock, Paperclip } from 'lucide-react'
import type { HubMessage, HubMessageKind } from '../../data/communicationHub'
import { cn } from '../../lib/cn'
import { toast } from '../ui'

export type MessageBubbleProps = {
  message: HubMessage
}

export function MessageBubble({ message }: MessageBubbleProps) {
  return (
    <div
      className={cn(
        'flex flex-col gap-3',
        message.kind === 'system' && 'items-center',
      )}
    >
      {message.dateDivider ? <DateDivider label={message.dateDivider} /> : null}
      <MessageContent message={message} />
    </div>
  )
}

function MessageContent({ message }: { message: HubMessage }) {
  switch (message.kind) {
    case 'system':
      return (
        <span className="inline-flex max-w-[90%] items-center rounded-full bg-[var(--sx-success-50)] px-3 py-1.5 text-center text-[12px] font-medium text-[var(--sx-success-600)]">
          {message.body}
        </span>
      )
    case 'candidate':
    case 'recruiter':
    case 'internal':
      return <ChatBubble message={message} kind={message.kind} />
    default: {
      const exhaustive: never = message.kind
      return exhaustive
    }
  }
}

function ChatBubble({
  message,
  kind,
}: {
  message: HubMessage
  kind: Exclude<HubMessageKind, 'system'>
}) {
  const isOutgoing = kind === 'recruiter' || kind === 'internal'

  return (
    <div
      className={cn(
        'flex w-full',
        isOutgoing ? 'justify-end' : 'justify-start',
      )}
    >
      <div
        className={cn(
          'max-w-[min(92%,28rem)] rounded-2xl px-3 py-2.5 shadow-[0_1px_2px_rgba(22,22,22,0.04)] sm:px-3.5 sm:py-3',
          bubbleSurfaceClass(kind),
        )}
      >
        <MessageMeta message={message} kind={kind} />

        <p className="whitespace-pre-wrap text-[13px] leading-relaxed">
          {message.body}
        </p>

        {message.attachment ? (
          <AttachmentCard
            name={message.attachment.name}
            sizeLabel={message.attachment.sizeLabel}
            typeLabel={message.attachment.typeLabel}
          />
        ) : null}

        {kind === 'candidate' ? (
          <p className="mt-1.5 text-right text-[11px] text-[var(--sx-neutral-500)]">
            {message.timestampLabel}
          </p>
        ) : null}
      </div>
    </div>
  )
}

function MessageMeta({
  message,
  kind,
}: {
  message: HubMessage
  kind: Exclude<HubMessageKind, 'system'>
}) {
  switch (kind) {
    case 'internal':
      return (
        <p className="mb-1.5 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--sx-warning-600)]">
          <Lock className="size-3" strokeWidth={2} aria-hidden="true" />
          Internal note · {message.senderName} · {message.timestampLabel}
        </p>
      )
    case 'recruiter':
      return (
        <p className="mb-1 text-[11px] font-medium text-[var(--sx-neutral-500)]">
          {message.senderName} · {message.timestampLabel}
        </p>
      )
    case 'candidate':
      return null
    default: {
      const exhaustive: never = kind
      return exhaustive
    }
  }
}

function bubbleSurfaceClass(kind: Exclude<HubMessageKind, 'system'>): string {
  switch (kind) {
    case 'internal':
      return 'rounded-br-md border border-[var(--sx-warning-200)] bg-[var(--sx-warning-50)]'
    case 'recruiter':
      return 'rounded-br-md bg-[var(--sx-neutral-100)] text-[var(--sx-neutral-900)]'
    case 'candidate':
      return 'rounded-bl-md border border-[var(--sx-neutral-200)] bg-white text-[var(--sx-neutral-900)]'
    default: {
      const exhaustive: never = kind
      return exhaustive
    }
  }
}

function AttachmentCard({
  name,
  sizeLabel,
  typeLabel,
}: {
  name: string
  sizeLabel: string
  typeLabel: string
}) {
  return (
    <div className="mt-3 flex items-center gap-3 rounded-xl border border-[var(--sx-neutral-200)] bg-white px-3 py-2.5">
      <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-white text-[var(--sx-neutral-900)] shadow-sm">
        <Paperclip className="size-4" strokeWidth={1.75} aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[12px] font-semibold text-[var(--sx-neutral-900)]">{name}</p>
        <p className="text-[11px] text-[var(--sx-neutral-500)]">
          {sizeLabel} · {typeLabel}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          aria-label={`View ${name}`}
          onClick={() =>
            toast.success('Attachment opened', { description: name })
          }
          className="inline-flex size-8 items-center justify-center rounded-md text-[var(--sx-neutral-600)] hover:bg-white hover:text-[var(--sx-neutral-900)]"
        >
          <Eye className="size-4" strokeWidth={1.75} aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label={`Download ${name}`}
          onClick={() =>
            toast.success('Download started', { description: name })
          }
          className="inline-flex size-8 items-center justify-center rounded-md text-[var(--sx-neutral-600)] hover:bg-white hover:text-[var(--sx-neutral-900)]"
        >
          <Download className="size-4" strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

function DateDivider({ label }: { label: string }) {
  return (
    <div className="flex w-full items-center gap-3 py-1" role="separator" aria-label={label}>
      <span className="h-px flex-1 bg-[var(--sx-neutral-200)]" />
      <span className="text-[11px] font-medium text-[var(--sx-neutral-500)]">{label}</span>
      <span className="h-px flex-1 bg-[var(--sx-neutral-200)]" />
    </div>
  )
}
