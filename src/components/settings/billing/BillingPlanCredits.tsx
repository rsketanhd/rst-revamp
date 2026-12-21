import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { SettingsPanel } from '../SettingsPanel'
import { SettingsUnderlineTabs } from '../SettingsUnderlineTabs'
import { CreditsTab } from './CreditsTab'
import { BILLING_EYEBROW } from './shared'
import { YourPlanTab } from './YourPlanTab'

type PlanTab = 'plan' | 'credits'

export function BillingPlanCredits() {
  const { hash } = useLocation()
  // "Buy Credits" on the Overview links straight to the credits tab
  const [tab, setTab] = useState<PlanTab>(hash === '#buy-credits' ? 'credits' : 'plan')

  return (
    <SettingsPanel
      eyebrow={BILLING_EYEBROW}
      title="Plan & credits"
      description="Change your plan or seats, buy credits and control spending."
    >
      <SettingsUnderlineTabs<PlanTab>
        aria-label="Plan and credits sections"
        value={tab}
        onChange={setTab}
        options={[
          { value: 'plan', label: 'Your plan' },
          { value: 'credits', label: 'Credits & auto top-up' },
        ]}
      />
      {tab === 'plan' ? <YourPlanTab /> : <CreditsTab />}
    </SettingsPanel>
  )
}
