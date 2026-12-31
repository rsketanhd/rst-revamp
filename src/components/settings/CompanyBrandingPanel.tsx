import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { Check, Globe, Loader2, Sparkles, X } from 'lucide-react'
import { cn } from '../../lib/cn'
import { Button, Modal, SegmentedControl, toast } from '../ui'
import { SettingsPanel } from './SettingsPanel'
import {
  INITIAL_DRAFT,
  TAB_OPTIONS,
  TAB_PREVIEW,
  draftsDiffer,
  tabChanged,
  type BrandFile,
  type BrandingDraft,
  type BrandingTab,
  type PreviewView,
} from './company-branding/brandingModel'
import { Chip } from './company-branding/brandingFields'
import { BrandingPreview } from './company-branding/BrandingPreview'
import {
  CandidateSection,
  ColorsSection,
  CompanySection,
  EmailsSection,
  FontSection,
  LogoSection,
  SignInSection,
  type SectionProps,
} from './company-branding/BrandingSections'
import { suggestFromDomain } from './company-branding/colorUtils'

const PUBLISHED_ON = '12 Dec 2026'

/**
 * Platform Administration › Company & Branding.
 * Tabs on the left, one live preview on the right, and one save bar:
 * changes stay a draft until Publish, so a half-finished brand never goes live.
 */
export function CompanyBrandingPanel() {
  const [published, setPublished] = useState<BrandingDraft>(INITIAL_DRAFT)
  const [saved, setSaved] = useState<BrandingDraft>(INITIAL_DRAFT)
  const [draft, setDraft] = useState<BrandingDraft>(INITIAL_DRAFT)
  const [publishedOn, setPublishedOn] = useState(PUBLISHED_ON)

  const [tab, setTab] = useState<BrandingTab>('logo')
  const [view, setView] = useState<PreviewView>(TAB_PREVIEW.logo)
  const [confirmRevert, setConfirmRevert] = useState(false)

  const objectUrls = useRef<string[]>([])
  useEffect(() => {
    const urls = objectUrls.current
    return () => urls.forEach((u) => URL.revokeObjectURL(u))
  }, [])

  const unsaved = draftsDiffer(draft, saved)
  const unpublished = draftsDiffer(saved, published)
  const differsFromLive = draftsDiffer(draft, published)

  // Warn before leaving the page with unsaved changes.
  useEffect(() => {
    if (!unsaved) return
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [unsaved])

  const patch = useCallback((p: Partial<BrandingDraft>) => {
    setDraft((prev) => ({ ...prev, ...p }))
  }, [])

  const toFile = useCallback((file: File): BrandFile => {
    const url = URL.createObjectURL(file)
    objectUrls.current.push(url)
    return { name: file.name, url }
  }, [])

  function changeTab(next: BrandingTab) {
    setTab(next)
    setView(TAB_PREVIEW[next])
  }

  function saveDraft() {
    setSaved(draft)
    toast.success('Draft saved', { description: 'Only admins can see it. Publish to make it live.' })
  }

  function publish() {
    setSaved(draft)
    setPublished(draft)
    setPublishedOn(new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }))
    toast.success('Brand published', { description: 'Everyone in your company now sees the new look.' })
  }

  function revert() {
    setDraft(published)
    setSaved(published)
    setConfirmRevert(false)
    toast.success('Back to the live version')
  }

  const status = unsaved ? (
    <Chip tone="warning">Unsaved changes</Chip>
  ) : unpublished ? (
    <Chip tone="brand">Draft · not live yet</Chip>
  ) : (
    <Chip tone="success">
      <Check className="size-3" strokeWidth={2.5} />
      Live
    </Chip>
  )

  const sectionProps: SectionProps = { draft, patch, toFile, showPreview: setView }

  return (
    <SettingsPanel
      eyebrow="Platform Administration"
      title="Company Details & Profile Branding"
      titleAside={status}
      description="Make the product your own: logo, colors, font, sign-in page, candidate pages and emails. Changes stay a draft until you publish."
    >
      <QuickSetup
        onApply={(domain) => {
          const colors = suggestFromDomain(domain)
          const label = domain.replace(/^www\./, '').split('.')[0]
          patch({
            ...colors,
            productName: label.charAt(0).toUpperCase() + label.slice(1),
            website: `https://${domain}`,
          })
          changeTab('colors')
        }}
      />

      <div className="-mx-1 overflow-x-auto px-1 pb-1">
        <SegmentedControl<BrandingTab>
          aria-label="Branding sections"
          value={tab}
          onChange={changeTab}
          options={TAB_OPTIONS.map((t) => ({
            value: t.value,
            label: tabChanged(t.value, draft, published) ? `${t.label} •` : t.label,
          }))}
        />
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] xl:items-start">
        <div className="min-w-0 rounded-[8px] border border-line bg-white p-5 sm:p-6">
          {tab === 'company' ? <CompanySection {...sectionProps} /> : null}
          {tab === 'logo' ? <LogoSection {...sectionProps} /> : null}
          {tab === 'colors' ? <ColorsSection {...sectionProps} /> : null}
          {tab === 'font' ? <FontSection {...sectionProps} /> : null}
          {tab === 'sign-in' ? <SignInSection {...sectionProps} /> : null}
          {tab === 'candidate' ? <CandidateSection {...sectionProps} /> : null}
          {tab === 'emails' ? <EmailsSection {...sectionProps} /> : null}
        </div>
        <div className="min-w-0 xl:sticky xl:top-4">
          <BrandingPreview draft={draft} view={view} onViewChange={setView} />
        </div>
      </div>

      {/* One save bar for the whole page */}
      <div className="sticky bottom-0 z-10 -mx-5 -mb-5 flex flex-wrap items-center justify-between gap-3 rounded-b-[8px] border-t border-[var(--sx-neutral-200)] bg-white/95 px-5 py-3 backdrop-blur sm:-mx-6 sm:-mb-6 sm:px-6">
        <p className="text-xs text-[var(--sx-neutral-600)]">
          {unsaved
            ? 'You have changes that are not saved.'
            : unpublished
              ? 'Draft saved. Publish to show it to everyone.'
              : `Live since ${publishedOn}.`}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="ghost" size="sm" disabled={!differsFromLive} onClick={() => setConfirmRevert(true)}>
            Go back to the last version
          </Button>
          <Button type="button" variant="outline" size="sm" disabled={!unsaved} onClick={saveDraft}>
            Save draft
          </Button>
          <Button type="button" size="sm" disabled={!differsFromLive} onClick={publish}>
            Publish
          </Button>
        </div>
      </div>

      <Modal open={confirmRevert} onClose={() => setConfirmRevert(false)} title="Go back to the last version?">
        <p className="text-sm leading-relaxed text-[var(--sx-neutral-600)]">
          Your draft is removed and the page shows the live version from {publishedOn} again. This can&apos;t be undone.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => setConfirmRevert(false)}>
            Keep my draft
          </Button>
          <Button type="button" variant="danger" onClick={revert}>
            Go back
          </Button>
        </div>
      </Modal>
    </SettingsPanel>
  )
}

/* ------------------------------------------------------------------ */
/* Quick setup: start from the company website                         */
/* ------------------------------------------------------------------ */

function QuickSetup({ onApply }: { onApply: (domain: string) => void }) {
  const [open, setOpen] = useState(true)
  const [value, setValue] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState('')

  if (!open) return null

  function submit(e: FormEvent) {
    e.preventDefault()
    const domain = value.trim().replace(/^https?:\/\//, '').replace(/\/.*$/, '').toLowerCase()
    if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(domain)) {
      setError('Enter a website such as yourcompany.com')
      return
    }
    setError('')
    setLoading(true)
    window.setTimeout(() => {
      setLoading(false)
      setDone(domain)
      onApply(domain)
    }, 900)
  }

  return (
    <div className="relative rounded-[8px] border border-[var(--sx-border)] bg-[var(--sx-bg-menu,#FBF8F2)] p-4 sm:p-5">
      <button
        type="button"
        onClick={() => setOpen(false)}
        aria-label="Close quick setup"
        className="absolute right-3 top-3 inline-flex size-8 items-center justify-center rounded-md text-[var(--sx-neutral-500)] hover:bg-white hover:text-[var(--sx-neutral-900)]"
      >
        <X className="size-4" />
      </button>
      <div className="flex items-start gap-3 pr-8">
        <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-white text-[var(--sx-text-brand)]">
          <Sparkles className="size-4" strokeWidth={1.75} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-bold text-[var(--sx-neutral-900)]">Quick setup: start from your website</h3>
          <p className="mt-0.5 text-xs leading-relaxed text-[var(--sx-neutral-600)]">
            We suggest a name and colors from your website. You only check and correct them, then publish.
          </p>
          {done ? (
            <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-[var(--sx-success-700)]">
              <Check className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
              Suggested from {done}. Check the colors, then upload your logo under Logo &amp; name.
            </p>
          ) : (
            <form onSubmit={submit} className="mt-3 flex flex-wrap items-start gap-2">
              <div className="min-w-0 flex-1 basis-60">
                <div
                  className={cn(
                    'flex h-11 items-center gap-2 rounded-md border bg-white px-3 focus-within:border-[var(--sx-neutral-900)] focus-within:ring-2 focus-within:ring-[var(--sx-neutral-900)]/10',
                    error ? 'border-[var(--sx-danger-500)]' : 'border-[var(--sx-neutral-300)]',
                  )}
                >
                  <Globe className="size-4 shrink-0 text-[var(--sx-neutral-500)]" strokeWidth={1.75} aria-hidden="true" />
                  <input
                    aria-label="Your website"
                    placeholder="yourcompany.com"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    aria-invalid={Boolean(error) || undefined}
                    className="min-w-0 flex-1 bg-transparent text-sm text-[var(--sx-neutral-900)] outline-none placeholder:text-[var(--sx-neutral-400)]"
                  />
                </div>
                {error ? <p className="mt-1 text-xs text-[var(--sx-danger-600)]">{error}</p> : null}
              </div>
              <Button type="submit" disabled={loading || !value.trim()}>
                {loading ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
                {loading ? 'Reading website…' : 'Suggest my brand'}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
