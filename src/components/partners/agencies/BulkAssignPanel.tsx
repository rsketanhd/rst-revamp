import { useState } from 'react'
import { Checkbox, SidePanel, Switch, toast } from '../../ui'
import { partnerActions, usePartners } from '../../../data/partners'
import { OutlineButton, PrimaryButton } from '../shared'

/** Give several jobs to several agencies at once. */
export function BulkAssignPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { jobs, clients, agencies } = usePartners()
  const [jobIds, setJobIds] = useState<string[]>([])
  const [agencyIds, setAgencyIds] = useState<string[]>([])
  const [byTier, setByTier] = useState(false)
  const openJobs = jobs.filter((job) => job.status === 'Open')
  const activeAgencies = agencies.filter((agency) => agency.status === 'active')
  const total = jobIds.length * agencyIds.length

  const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((item) => item !== id) : [...list, id])

  function close() {
    setJobIds([])
    setAgencyIds([])
    onClose()
  }

  function assign() {
    const added = partnerActions.assignJobs(jobIds, agencyIds)
    toast.success(
      added === total
        ? `${added} ${added === 1 ? 'assignment' : 'assignments'} made.`
        : `${added} new ${added === 1 ? 'assignment' : 'assignments'}. ${total - added} existed already.`,
      { title: 'Bulk Assign' },
    )
    close()
  }

  return (
    <SidePanel
      open={open}
      onClose={close}
      title="Bulk Assign"
      footer={
        <>
          <OutlineButton onClick={close}>Cancel</OutlineButton>
          <PrimaryButton disabled={total === 0} onClick={assign}>
            Assign
          </PrimaryButton>
        </>
      }
    >
      <div className="flex flex-col gap-6">
        <p className="text-sm text-[#6B6B80]">Every chosen job goes to every chosen agency, on the agency’s own terms.</p>
        <fieldset className="min-w-0">
          <legend className="mb-2 text-sm font-semibold text-[#1A1A2E]">Jobs</legend>
          <ul className="divide-y divide-[#EEEDF3] rounded-xl border border-[#E4E1EE]">
            {openJobs.map((job) => {
              const client = clients.find((item) => item.id === job.clientId)
              return (
                <li key={job.id} className="px-4 py-3">
                  <Checkbox
                    checked={jobIds.includes(job.id)}
                    onChange={() => setJobIds((current) => toggle(current, job.id))}
                    label={
                      <>
                        <span className="block font-medium">
                          {job.code} · {job.title}
                        </span>
                        {client ? <span className="block text-xs text-[#6B6B80]">Client: {client.name}</span> : null}
                      </>
                    }
                  />
                </li>
              )
            })}
          </ul>
        </fieldset>
        <fieldset className="min-w-0">
          <legend className="mb-2 text-sm font-semibold text-[#1A1A2E]">Agencies</legend>
          {activeAgencies.length === 0 ? (
            <p className="rounded-xl border border-dashed border-[#D5D2E2] px-4 py-4 text-sm text-[#6B6B80]">
              No active agencies yet.
            </p>
          ) : (
            <ul className="divide-y divide-[#EEEDF3] rounded-xl border border-[#E4E1EE]">
              {activeAgencies.map((agency) => (
                <li key={agency.id} className="px-4 py-3">
                  <Checkbox
                    checked={agencyIds.includes(agency.id)}
                    onChange={() => setAgencyIds((current) => toggle(current, agency.id))}
                    label={agency.name}
                  />
                </li>
              ))}
            </ul>
          )}
        </fieldset>
        <Switch
          label="Release by tier"
          description="The job opens to the agency on the day set on its tier. Off = immediately."
          checked={byTier}
          onCheckedChange={setByTier}
        />
        <p className="rounded-lg bg-[#F7F6FA] px-4 py-3 text-sm font-semibold text-[#1A1A2E]" aria-live="polite">
          {jobIds.length} {jobIds.length === 1 ? 'job' : 'jobs'} × {agencyIds.length}{' '}
          {agencyIds.length === 1 ? 'agency' : 'agencies'} = {total} {total === 1 ? 'assignment' : 'assignments'}
        </p>
      </div>
    </SidePanel>
  )
}
