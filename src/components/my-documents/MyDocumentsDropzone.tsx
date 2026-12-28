import { useEffect, useId, useRef, useState } from 'react'
import { FileText, Plus, Upload } from 'lucide-react'
import { cn } from '../../lib/cn'
import { Button } from '../ui'
import {
  documentUploadError,
  formatDocumentFileSize,
  MY_DOCUMENT_ACCEPT,
  MY_DOCUMENT_MAX_BYTES,
  MY_DOCUMENT_TYPE_SUMMARY,
} from '../../data/myDocuments'

export type MyDocumentsDropzoneProps = {
  onFiles: (files: File[]) => void
  className?: string
}

type DropzoneMode = 'idle' | 'dragover' | 'uploading' | 'error'

type UploadProgress = {
  name: string
  loaded: number
  total: number
}

const UPLOAD_DURATION_MS = 2800

/**
 * Candidate My Documents upload zone.
 * Idle, drag-over, uploading, and error share one footprint.
 */
export function MyDocumentsDropzone({
  onFiles,
  className,
}: MyDocumentsDropzoneProps) {
  const inputId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const uploadToken = useRef(0)
  const busyRef = useRef(false)
  const mountedRef = useRef(true)
  const [dragOver, setDragOver] = useState(false)
  const [upload, setUpload] = useState<UploadProgress | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      uploadToken.current += 1
    }
  }, [])

  const mode = resolveMode(upload !== null, dragOver, error !== null)
  const hint = `${MY_DOCUMENT_TYPE_SUMMARY} — up to ${MY_DOCUMENT_MAX_BYTES / (1024 * 1024)} MB per file`

  function openPicker() {
    if (busyRef.current) return
    inputRef.current?.click()
  }

  function cancelUpload() {
    uploadToken.current += 1
    busyRef.current = false
    setUpload(null)
  }

  async function acceptFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0 || busyRef.current) return

    const files = Array.from(fileList)
    const rejected = files.find((file) => documentUploadError(file) !== null)
    const accepted = files.filter((file) => documentUploadError(file) === null)

    if (rejected) {
      const message = documentUploadError(rejected)
      if (message) setError(message)
    } else {
      setError(null)
    }

    if (accepted.length === 0) return

    busyRef.current = true
    const token = uploadToken.current + 1
    uploadToken.current = token
    const uploaded: File[] = []

    try {
      for (const file of accepted) {
        const completed = await animateUpload(
          file,
          () => mountedRef.current && uploadToken.current === token,
          (progress) => {
            if (mountedRef.current && uploadToken.current === token) {
              setUpload(progress)
            }
          },
        )
        if (!completed) break
        uploaded.push(file)
      }
    } finally {
      if (mountedRef.current && uploadToken.current === token) {
        busyRef.current = false
        setUpload(null)
        setDragOver(false)
      }
      if (mountedRef.current && uploaded.length > 0) onFiles(uploaded)
    }
  }

  return (
    <div className={cn('flex flex-col', className)}>
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={MY_DOCUMENT_ACCEPT}
        multiple
        className="sr-only"
        onChange={(event) => {
          const nextFiles = event.target.files
          event.currentTarget.value = ''
          void acceptFiles(nextFiles)
        }}
      />

      <div
        role="region"
        aria-label="Upload documents"
        onDragEnter={(event) => {
          event.preventDefault()
          if (busyRef.current) return
          setDragOver(true)
        }}
        onDragOver={(event) => {
          event.preventDefault()
          if (event.dataTransfer) {
            event.dataTransfer.dropEffect = busyRef.current ? 'none' : 'copy'
          }
          if (!busyRef.current) setDragOver(true)
        }}
        onDragLeave={(event) => {
          event.preventDefault()
          const next = event.relatedTarget
          if (next instanceof Node && event.currentTarget.contains(next)) return
          setDragOver(false)
        }}
        onDrop={(event) => {
          event.preventDefault()
          setDragOver(false)
          if (busyRef.current) return
          void acceptFiles(event.dataTransfer.files)
        }}
        className={cn(
          'group flex min-h-[4.75rem] items-center gap-3 rounded-2xl border-2 px-3 py-3 transition-colors sm:gap-4 sm:px-4',
          zoneClassName(mode),
        )}
      >
        <ZoneContent
          mode={mode}
          hint={hint}
          upload={upload}
          onBrowse={openPicker}
          onCancel={cancelUpload}
        />
      </div>

      {error ? (
        <div
          role="alert"
          className="mt-2 flex items-start justify-between gap-3 rounded-xl bg-[var(--sx-danger-50)] px-4 py-2.5"
        >
          <p className="min-w-0 text-sm text-[var(--sx-danger-500)]">{error}</p>
          <button
            type="button"
            onClick={() => setError(null)}
            className="shrink-0 text-sm font-semibold text-[var(--sx-danger-500)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sx-danger-500)]/30"
          >
            Dismiss
          </button>
        </div>
      ) : null}
    </div>
  )
}

function ZoneContent({
  mode,
  hint,
  upload,
  onBrowse,
  onCancel,
}: {
  mode: DropzoneMode
  hint: string
  upload: UploadProgress | null
  onBrowse: () => void
  onCancel: () => void
}) {
  switch (mode) {
    case 'uploading':
      return upload ? (
        <UploadingContent upload={upload} onCancel={onCancel} />
      ) : null
    case 'idle':
    case 'dragover':
    case 'error':
      return <PromptContent mode={mode} hint={hint} onBrowse={onBrowse} />
    default: {
      const _exhaustive: never = mode
      return _exhaustive
    }
  }
}

function PromptContent({
  mode,
  hint,
  onBrowse,
}: {
  mode: 'idle' | 'dragover' | 'error'
  hint: string
  onBrowse: () => void
}) {
  const liftIcon = mode === 'idle' || mode === 'error'

  return (
    <>
      <span
        className={cn(
          'inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-800 text-white',
          liftIcon &&
            'transition duration-200 group-hover:-translate-y-1 group-hover:ring-4 group-hover:ring-brand-800/20',
        )}
      >
        <Upload className="size-5" strokeWidth={1.75} aria-hidden="true" />
      </span>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-brand-800">
          {mode === 'dragover' ? (
            'Drop to upload'
          ) : (
            <>
              Drag & drop files here, or{' '}
              <button
                type="button"
                onClick={onBrowse}
                className="underline decoration-brand-800/70 underline-offset-2"
              >
                browse
              </button>
            </>
          )}
        </p>
        <p className="mt-0.5 text-xs leading-4 text-[var(--sx-neutral-400)]">{hint}</p>
      </div>

      <Button
        type="button"
        size="sm"
        onClick={onBrowse}
        className="shrink-0 !rounded-md"
      >
        <Plus className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
        Browse files
      </Button>
    </>
  )
}

function UploadingContent({
  upload,
  onCancel,
}: {
  upload: UploadProgress
  onCancel: () => void
}) {
  const percent = uploadPercent(upload)

  return (
    <>
      <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-800 text-white">
        <FileText className="size-5" strokeWidth={1.75} aria-hidden="true" />
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-3">
          <p className="truncate text-sm font-semibold text-brand-800">
            Uploading {upload.name}
          </p>
          <p className="shrink-0 text-xs tabular-nums text-[var(--sx-neutral-500)]">
            {percent}% · {formatUploadBytes(upload.loaded)}
          </p>
        </div>
        <div
          className="mt-2 h-1.5 overflow-hidden rounded-full bg-brand-100"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          aria-label={`Uploading ${upload.name}`}
        >
          <div
            className="h-full rounded-full bg-brand-800"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>

      <button
        type="button"
        onClick={onCancel}
        className="shrink-0 text-sm font-medium text-brand-800 hover:text-brand-900 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-800/30"
      >
        Cancel
      </button>
    </>
  )
}

function resolveMode(
  uploading: boolean,
  dragOver: boolean,
  hasError: boolean,
): DropzoneMode {
  if (uploading) return 'uploading'
  if (dragOver) return 'dragover'
  if (hasError) return 'error'
  return 'idle'
}

function zoneClassName(mode: DropzoneMode): string {
  switch (mode) {
    case 'idle':
      return 'border-dashed border-brand-800/25 bg-white'
    case 'dragover':
      return 'border-solid border-brand-800 bg-[var(--sx-neutral-200)]'
    case 'uploading':
      return 'border-dashed border-brand-800/25 bg-white'
    case 'error':
      return 'border-dashed border-[var(--sx-danger-200)] bg-brand-100'
    default: {
      const _exhaustive: never = mode
      return _exhaustive
    }
  }
}

function uploadPercent(upload: UploadProgress): number {
  if (upload.total <= 0) return 100
  return Math.min(100, Math.round((upload.loaded / upload.total) * 100))
}

function formatUploadBytes(bytes: number): string {
  if (bytes < 1024) return '0 KB'
  return formatDocumentFileSize(bytes)
}

function animateUpload(
  file: File,
  isCurrent: () => boolean,
  onProgress: (progress: UploadProgress) => void,
): Promise<boolean> {
  const reduceMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)',
  ).matches
  const duration = reduceMotion ? 0 : UPLOAD_DURATION_MS
  const started = performance.now()

  return new Promise((resolve) => {
    function frame(now: number) {
      if (!isCurrent()) {
        resolve(false)
        return
      }

      const elapsed = now - started
      const progress = duration === 0 ? 1 : Math.min(1, elapsed / duration)
      const eased = 1 - (1 - progress) ** 2
      onProgress({
        name: file.name,
        loaded: Math.round(file.size * eased),
        total: file.size,
      })

      if (progress < 1) {
        requestAnimationFrame(frame)
        return
      }

      resolve(true)
    }

    requestAnimationFrame(frame)
  })
}
