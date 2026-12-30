import { useEffect, useState } from 'react'
import { Sparkles } from 'lucide-react'
import { Button, SidePanel, Textarea, toast } from '../../ui'
import { cn } from '../../../lib/cn'
import {
  AI_JOB_PROMPT_PLACEHOLDER,
  AI_SUGGESTED_PROMPTS,
} from './aiCreateJobData'

const outlineBtnClass =
  '!h-10 !rounded-md !border-[var(--sx-neutral-900)]/40 !px-4 !text-[var(--sx-neutral-900)] hover:!bg-[var(--sx-neutral-50)]'
const primaryBtnClass =
  '!h-10 !rounded-md !bg-[var(--sx-action)] !px-5 text-sm font-semibold text-white hover:!bg-[var(--sx-action-hover)]'

export type AiCreateJobPromptPanelProps = {
  open: boolean
  onClose: () => void
  /** Skip AI flow and open the manual wizard with the current prompt */
  onSkipToManual: (prompt: string) => void
  /** Continue with the current prompt into duplicate detection */
  onContinue: (prompt: string) => void
  onSaveDraft: (prompt: string) => void
}

/**
 * First AI Create Job panel — describe role via prompt or suggested cards.
 */
export function AiCreateJobPromptPanel({
  open,
  onClose,
  onSkipToManual,
  onContinue,
  onSaveDraft,
}: AiCreateJobPromptPanelProps) {
  const [prompt, setPrompt] = useState('')
  const [selectedPromptId, setSelectedPromptId] = useState<string | null>(null)
  /** The recruiter's own text, kept when a suggestion replaces it */
  const [replacedText, setReplacedText] = useState('')

  useEffect(() => {
    if (!open) return
    setPrompt('')
    setSelectedPromptId(null)
    setReplacedText('')
  }, [open])

  function handleSelectSuggested(id: string, text: string) {
    if (prompt.trim() && !selectedPromptId) setReplacedText(prompt)
    setSelectedPromptId(id)
    setPrompt(text)
  }

  function handlePromptChange(value: string) {
    setPrompt(value)
    setReplacedText('')
    const match = AI_SUGGESTED_PROMPTS.find((item) => item.text === value)
    setSelectedPromptId(match?.id ?? null)
  }

  function handleContinue() {
    const trimmed = prompt.trim()
    if (!trimmed) {
      toast.error('Enter a job prompt or select a suggested prompt.')
      return
    }
    onContinue(trimmed)
  }

  return (
    <SidePanel
      open={open}
      onClose={onClose}
      title="Create Job"
      widthClassName="w-full sm:w-[85%] lg:w-[60%]"
      footerClassName="flex-wrap justify-between gap-3 border-t border-[var(--sx-neutral-100)]"
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            onClick={() => onSkipToManual(prompt.trim())}
            className={outlineBtnClass}
          >
            Skip to Manual
          </Button>
          <div className="flex flex-wrap gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => onSaveDraft(prompt)}
              className={outlineBtnClass}
            >
              Save as Draft
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className={outlineBtnClass}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleContinue}
              className={primaryBtnClass}
            >
              Continue
            </Button>
          </div>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <div>
          <h2 className="text-lg font-bold text-[var(--sx-neutral-900)]">
            Describe the Job Role
          </h2>
          <p className="mt-1 text-sm text-[var(--sx-neutral-600)]">
            SniperAI will extract requirements, responsibilities, and key
            criteria from your prompt.
          </p>
        </div>

        <Textarea
          id="ai-create-job-prompt"
          rows={6}
          value={prompt}
          placeholder={AI_JOB_PROMPT_PLACEHOLDER}
          onChange={(e) => handlePromptChange(e.target.value)}
          className="min-h-[9rem] resize-y"
          aria-label="Job role description"
        />

        {replacedText ? (
          <p role="status" className="-mt-2 text-sm text-[var(--sx-neutral-700)]">
            The suggested prompt replaced your text.{' '}
            <button
              type="button"
              onClick={() => handlePromptChange(replacedText)}
              className="font-semibold text-[var(--sx-neutral-900)] underline underline-offset-2"
            >
              Restore my text
            </button>
          </p>
        ) : null}

        <div>
          <p className="mb-3 text-sm font-semibold text-[var(--sx-primary-600)]">
            AI Suggested Prompts
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {AI_SUGGESTED_PROMPTS.map((item) => {
              const selected = selectedPromptId === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectSuggested(item.id, item.text)}
                  className={cn(
                    'flex h-full flex-col gap-2 rounded-xl border p-3 text-left transition-colors',
                    selected
                      ? 'border-[var(--sx-primary-400)] bg-[var(--sx-neutral-50)]'
                      : 'border-[var(--sx-neutral-200)] bg-white hover:border-[var(--sx-primary-400)]/50 hover:bg-[var(--sx-neutral-50)]',
                  )}
                >
                  <Sparkles
                    className="size-4 shrink-0 text-[var(--sx-primary-600)]"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span className="text-[12px] leading-snug text-[var(--sx-neutral-700)]">
                    {item.text}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </SidePanel>
  )
}
