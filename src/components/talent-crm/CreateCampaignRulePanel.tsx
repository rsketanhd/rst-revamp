import { useEffect, useState } from 'react'
import { Button, Select, SidePanel } from '../ui'
import {
  CAMPAIGN_MESSAGE_RULE_CONDITION_OPTIONS,
  DEFAULT_CAMPAIGN_MESSAGE_RULE,
  type CampaignMessageRule,
  type CampaignMessageRuleCondition,
} from './createCampaignData'

export type CreateCampaignRulePanelProps = {
  open: boolean
  onClose: () => void
  value?: CampaignMessageRule | null
  onSet: (rule: CampaignMessageRule) => void
}

/**
 * Create Campaign → Messages → + → Create Rule side panel.
 */
export function CreateCampaignRulePanel({
  open,
  onClose,
  value = null,
  onSet,
}: CreateCampaignRulePanelProps) {
  const [condition, setCondition] = useState<CampaignMessageRuleCondition>(
    DEFAULT_CAMPAIGN_MESSAGE_RULE.condition,
  )
  const [waitDays, setWaitDays] = useState(
    DEFAULT_CAMPAIGN_MESSAGE_RULE.waitDays,
  )

  useEffect(() => {
    if (!open) return
    setCondition(value?.condition ?? DEFAULT_CAMPAIGN_MESSAGE_RULE.condition)
    setWaitDays(value?.waitDays ?? DEFAULT_CAMPAIGN_MESSAGE_RULE.waitDays)
  }, [open, value])

  function handleSet() {
    onSet({
      condition,
      waitDays: Math.max(1, Math.min(365, waitDays || 1)),
    })
    onClose()
  }

  return (
    <SidePanel
      open={open}
      onClose={onClose}
      title="Create Rule"
      widthClassName="w-full max-w-[28rem]"
      footerClassName="justify-end gap-3 border-t border-[var(--sx-neutral-100)]"
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="!h-10 !rounded-md !border-[var(--sx-neutral-900)] !px-5 !text-sm !font-semibold !text-[var(--sx-neutral-900)] hover:!bg-[var(--sx-neutral-50)]"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleSet}
            className="!h-10 !rounded-md !bg-[var(--sx-action)] !px-5 !text-sm !font-semibold text-white hover:!bg-[var(--sx-action-hover)]"
          >
            Set
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium text-[var(--sx-neutral-700)]">
            Send this Message If
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="min-w-[10rem] flex-1">
              <Select
                id="campaign-rule-condition"
                aria-label="Send this message if"
                options={CAMPAIGN_MESSAGE_RULE_CONDITION_OPTIONS}
                value={condition}
                onChange={(event) =>
                  setCondition(
                    event.target.value as CampaignMessageRuleCondition,
                  )
                }
                className="!h-11"
              />
            </div>
            <span className="shrink-0 text-sm text-[var(--sx-neutral-700)]">
              to previous message
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-sm font-medium text-[var(--sx-neutral-700)]">Wait</span>
          <input
            id="campaign-rule-wait-days"
            type="number"
            min={1}
            max={365}
            value={waitDays}
            onChange={(event) =>
              setWaitDays(Number.parseInt(event.target.value, 10) || 0)
            }
            aria-label="Wait days"
            className="h-11 w-20 rounded-md border border-[var(--sx-neutral-300)] bg-white px-3 text-center text-sm text-[var(--sx-neutral-900)] outline-none transition-colors focus:border-[var(--sx-neutral-900)] focus:ring-2 focus:ring-[var(--sx-neutral-900)]/15"
          />
          <span className="text-sm text-[var(--sx-neutral-700)]">days</span>
        </div>
      </div>
    </SidePanel>
  )
}
