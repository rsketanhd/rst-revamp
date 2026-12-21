import type { ReactNode } from 'react'
import { Modal } from '../../ui'
import { OutlineButton, PrimaryButton } from './shared'

export function ConfirmModal({
  open,
  title,
  confirmLabel,
  cancelLabel = 'Cancel',
  destructive,
  onClose,
  onConfirm,
  children,
}: {
  open: boolean
  title: string
  confirmLabel: string
  cancelLabel?: string
  destructive?: boolean
  onClose: () => void
  onConfirm: () => void
  children: ReactNode
}) {
  return (
    <Modal open={open} onClose={onClose} title={title} className="max-w-md">
      {children}
      <div className="mt-6 flex justify-end gap-3">
        <OutlineButton onClick={onClose}>{cancelLabel}</OutlineButton>
        {destructive ? (
          <PrimaryButton className="[&&]:!bg-[#C62828] [&&]:hover:!bg-[#A32A1E]" onClick={onConfirm}>
            {confirmLabel}
          </PrimaryButton>
        ) : (
          <PrimaryButton onClick={onConfirm}>{confirmLabel}</PrimaryButton>
        )}
      </div>
    </Modal>
  )
}
