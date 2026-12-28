import { SettingsPanel } from './SettingsPanel'
import { getSettingsSectionLabel, type SettingsSectionId } from './settingsNavConfig'

/**
 * Placeholder for settings sections not yet fully built.
 */
export function SettingsPlaceholderPanel({
  sectionId,
}: {
  sectionId: SettingsSectionId
}) {
  const title = getSettingsSectionLabel(sectionId)

  return (
    <SettingsPanel
      eyebrow={
        sectionId.startsWith('talent-crm-')
          ? 'Talent CRM'
          : sectionId.startsWith('candidates-')
            ? 'Candidates'
            : sectionId.startsWith('candidate-discovery')
              ? 'Candidate Discovery'
              : sectionId.startsWith('offer-management')
                ? 'Offer Management'
                : sectionId.startsWith('jobs-')
                  ? 'Jobs'
                  : sectionId.startsWith('jeeves-ai')
                    ? 'Jeeves AI'
                    : sectionId.startsWith('communication-hub')
                      ? 'Communication Hub'
                      : sectionId.startsWith('two-way-interview')
                        ? '2 Way Interview'
                        : sectionId.startsWith('one-way-interview')
                          ? '1 Way Interview'
                          : sectionId.startsWith('approvals')
                            ? 'Approvals'
                            : undefined
      }
      title={title}
      description="This settings module is ready for content. Configuration will appear here."
    >
      <p className="text-sm text-[var(--sx-neutral-600)]">
        Configure {title.toLowerCase()} options from this panel. Details will be
        added in a future iteration.
      </p>
    </SettingsPanel>
  )
}
