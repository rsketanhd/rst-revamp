import { useState } from 'react'
import { Input, SidePanel, toast } from '../../ui'
import { partnerActions, type Tier } from '../../../data/partners'
import { OutlineButton, PrimaryButton } from '../shared'

type Field = 'name' | 'commissionPct' | 'paymentDays' | 'replacementDays' | 'releaseDay'

/** Add a tier, or change one. */
export function TierPanel({ tier, onClose }: { tier: Tier | null; onClose: () => void }) {
  const [values, setValues] = useState<Record<Field, string>>({
    name: tier?.name ?? '',
    commissionPct: tier ? String(tier.commissionPct) : '',
    paymentDays: tier ? String(tier.paymentDays) : '30',
    replacementDays: tier ? String(tier.replacementDays) : '90',
    releaseDay: tier ? String(tier.releaseDay) : '0',
  })
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
  const field = (name: Field) => ({
    value: values[name],
    error: errors[name],
    onChange: (event: { target: { value: string } }) => {
      setValues((current) => ({ ...current, [name]: event.target.value }))
      setErrors((current) => ({ ...current, [name]: undefined }))
    },
  })

  function save() {
    const next: Partial<Record<Field, string>> = {}
    if (!values.name.trim()) next.name = 'Enter a name.'
    const pct = Number(values.commissionPct)
    if (!values.commissionPct || !(pct > 0 && pct <= 100)) next.commissionPct = 'Enter a percentage from 1 to 100.'
    for (const key of ['paymentDays', 'replacementDays', 'releaseDay'] as const) {
      if (!/^\d+$/.test(values[key])) next[key] = 'Enter a whole number of days.'
    }
    setErrors(next)
    if (Object.keys(next).length > 0) return
    partnerActions.saveTier({
      id: tier?.id,
      name: values.name.trim(),
      commissionPct: pct,
      paymentDays: Number(values.paymentDays),
      replacementDays: Number(values.replacementDays),
      releaseDay: Number(values.releaseDay),
    })
    toast.success(tier ? `${values.name.trim()} saved.` : `${values.name.trim()} added.`, { title: 'Tiers' })
    onClose()
  }

  return (
    <SidePanel
      open
      onClose={onClose}
      title={tier ? 'Edit tier' : 'Add new tier'}
      footer={
        <>
          <OutlineButton onClick={onClose}>Cancel</OutlineButton>
          <PrimaryButton onClick={save}>{tier ? 'Save tier' : 'Add tier'}</PrimaryButton>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <Input label="Tier name" requiredMark placeholder="e.g. Tier 4" {...field('name')} />
        <Input label="Default commission (% of CTC)" requiredMark inputMode="decimal" {...field('commissionPct')} />
        <Input label="Payment terms (days after joining)" inputMode="numeric" {...field('paymentDays')} />
        <Input label="Replacement period (days)" inputMode="numeric" {...field('replacementDays')} />
        <Input
          label="Release jobs after (days)"
          inputMode="numeric"
          helperText="0 releases jobs to the agency immediately."
          {...field('releaseDay')}
        />
      </div>
    </SidePanel>
  )
}
