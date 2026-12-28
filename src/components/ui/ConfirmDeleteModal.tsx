import type { ReactNode } from 'react'
import { Button } from './Button'
import { Modal } from './Modal'

export type ConfirmDeleteModalProps = {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  title?: string
  itemName?: string
  /** Replaces the default “Are you sure you want to delete…” text */
  message?: ReactNode
  confirmLabel?: string
}

export function ConfirmDeleteModal({
  open,
  onClose,
  onConfirm,
  title = 'Delete',
  itemName,
  message,
  confirmLabel = 'Delete',
}: ConfirmDeleteModalProps) {
  const label = itemName?.trim()

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      className="max-w-md"
      zClassName="z-[70]"
    >
      <p className="text-sm leading-relaxed text-[var(--sx-neutral-700)]">
        {message ?? (
          <>
            Are you sure you want to delete{' '}
            {label ? (
              <span className="font-semibold text-[var(--sx-neutral-900)]">“{label}”</span>
            ) : (
              'this item'
            )}
            ? This action cannot be undone.
          </>
        )}
      </p>
      <div className="mt-6 flex justify-end gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          className="!h-10 !rounded-md !border-[var(--sx-neutral-900)] !px-5 !text-[var(--sx-neutral-900)] hover:!bg-[var(--sx-neutral-50)]"
        >
          Cancel
        </Button>
        <Button
          type="button"
          onClick={onConfirm}
          className="!h-10 !rounded-md !bg-[var(--sx-danger-500)] !px-5 text-sm font-semibold text-white hover:!bg-[var(--sx-danger-500)]"
        >
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  )
}
