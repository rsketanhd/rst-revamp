import { useEffect, useState } from 'react'
import { Sparkles } from 'lucide-react'
import { Button, SidePanel, Textarea, toast } from '../../ui'
import { cn } from '../../../lib/cn'
import {
  AI_JOB_PROMPT_PLACEHOLDER,
  AI_SUGGESTED_PROMPTS,
} from './aiCreateJobData'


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
      toast.error('Describe the job, or choose a suggested prompt')
      return
    }
    onContinue(trimmed)
  }

  return (
    <SidePanel
      open={open}
      onClose={onClose}
      title="Create job"
      widthClassName="w-full sm:w-[80%] sm:max-w-[71.875rem]"
      footerClassName="flex-wrap justify-between gap-3"
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            onClick={() => onSkipToManual(prompt.trim())}
          >
            Skip to manual
          </Button>
          <div className="flex flex-wrap gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => onSaveDraft(prompt)}
            >
              Save as draft
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleContinue}
            >
              Continue
            </Button>
          </div>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <div>
          <h2 className="text-xl font-semibold leading-7 text-[var(--sx-neutral-900)]">
            Describe the job role
          </h2>
          <p className="mt-1 text-sm leading-5 text-[var(--sx-text-secondary)]">
            SniperAI finds the requirements, responsibilities and key criteria in
            your prompt.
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
          <p role="status" className="-mt-2 text-sm leading-5 text-[var(--sx-text-secondary)]">
            The suggested prompt replaced your text.{' '}
            <button
              type="button"
              onClick={() => handlePromptChange(replacedText)}
              className="font-semibold text-[var(--sx-text-brand)] underline-offset-2 hover:underline"
            >
              Restore my text
            </button>
          </p>
        ) : null}

        <div>
          <p className="mb-3 text-sm font-semibold leading-5 text-[var(--sx-text-brand)]">
            AI suggested prompts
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
                    'flex h-full items-start gap-2.5 rounded-[10px] border p-3 text-left transition-colors focus-visible:outline-none focus-visible:shadow-[var(--sx-focus-ring)]',
                    selected
                      ? 'border-[var(--sx-primary-300)] bg-[var(--sx-bg-selected)]'
                      : 'border-[var(--sx-border)] bg-white hover:border-[var(--sx-border-control)]',
                  )}
                >
                  <Sparkles
                    className="mt-0.5 size-4 shrink-0 text-[var(--sx-text-brand)]"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                  <span className="text-sm leading-5 text-[var(--sx-neutral-900)]">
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
