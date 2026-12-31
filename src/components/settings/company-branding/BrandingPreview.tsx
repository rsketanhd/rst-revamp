import type { CSSProperties, ReactNode } from 'react'
import { Bell, Briefcase, LayoutGrid, MapPin, Search, Send, Users, X } from 'lucide-react'
import { cn } from '../../../lib/cn'
import { SegmentedControl } from '../../ui'
import {
  CORNER_RADIUS,
  DEFAULT_FOOTER_NOTE,
  PREVIEW_OPTIONS,
  SPARXS_COLORS,
  fontStack,
  type BrandingDraft,
  type PreviewView,
} from './brandingModel'
import {
  BrandIconFacebook,
  BrandIconInstagram,
  BrandIconLinkedIn,
  BrandIconX,
  BrandIconYoutube,
  BrandMark,
  CopilotGlyph,
} from './brandingFields'
import { deriveShades, luminance, readableText, safeHex } from './colorUtils'

type Props = {
  draft: BrandingDraft
  view: PreviewView
  onViewChange: (view: PreviewView) => void
  status: ReactNode
}

/** One large live preview for every branded surface. */
export function BrandingPreview({ draft, view, onViewChange, status }: Props) {
  return (
    <div className="rounded-lg border border-[var(--sx-neutral-200)] bg-[var(--sx-neutral-50)] p-3 sm:p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-bold text-[var(--sx-neutral-900)]">Live preview</h3>
          {status}
        </div>
      </div>
      <div className="-mx-1 mb-3 overflow-x-auto px-1 pb-1">
        <SegmentedControl<PreviewView>
          aria-label="Preview"
          value={view}
          onChange={onViewChange}
          options={PREVIEW_OPTIONS}
        />
      </div>

      <div className="overflow-hidden rounded-md border border-[var(--sx-neutral-200)] bg-white shadow-sm">
        {view === 'sign-in' ? <SignInView draft={draft} /> : null}
        {view === 'app' ? <AppView draft={draft} /> : null}
        {view === 'careers' ? (
          <CandidateGate on={draft.brandCareers} draft={draft} what="careers page">
            {(d) => <CareersView draft={d} />}
          </CandidateGate>
        ) : null}
        {view === 'chatbot' ? (
          <CandidateGate on={draft.brandChatbot} draft={draft} what="screening chatbot">
            {(d) => <ChatbotView draft={d} />}
          </CandidateGate>
        ) : null}
        {view === 'email' ? <EmailView draft={draft} /> : null}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function useLook(draft: BrandingDraft) {
  const primary = safeHex(draft.primary, SPARXS_COLORS.primary)
  const accent = safeHex(draft.accent, SPARXS_COLORS.accent)
  const secondary = safeHex(draft.secondary, SPARXS_COLORS.secondary)
  const shades = deriveShades(primary, accent, secondary)
  const radius = CORNER_RADIUS[draft.corners]
  const own = draft.logoSource === 'own' && Boolean(draft.logoLight.name)
  const name = draft.productName.trim() || 'SparXs'
  const font: CSSProperties = { fontFamily: fontStack(draft.font) }
  return { primary, accent, secondary, shades, radius, own, name, font }
}

function Mark({ draft, onDark, size }: { draft: BrandingDraft; onDark?: boolean; size?: 'sm' | 'md' }) {
  const { own, name } = useLook(draft)
  return (
    <BrandMark own={own} light={draft.logoLight} dark={draft.logoDark} name={name} onDark={onDark} size={size} />
  )
}

function PoweredBy({ onDark }: { onDark?: boolean }) {
  return (
    <span className={cn('text-[10px] font-medium', onDark ? 'text-white/70' : 'text-[var(--sx-neutral-500)]')}>
      Powered by SparXs
    </span>
  )
}

/** Shows candidate surfaces in SparXs look when the brand is turned off for them. */
function CandidateGate({
  on,
  draft,
  what,
  children,
}: {
  on: boolean
  draft: BrandingDraft
  what: string
  children: (draft: BrandingDraft) => ReactNode
}) {
  if (on) return <>{children(draft)}</>
  const plain: BrandingDraft = {
    ...draft,
    ...SPARXS_COLORS,
    font: 'DM Sans',
    corners: 'soft',
    logoSource: 'sparxs',
  }
  return (
    <div>
      <p className="border-b border-[var(--sx-warning-200)] bg-[var(--sx-warning-50)] px-3 py-2 text-[11px] text-[var(--sx-warning-700)]">
        Your brand is off for the {what}, so candidates see the SparXs look. Turn it on under Candidate pages.
      </p>
      {children(plain)}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Sign-in page                                                        */
/* ------------------------------------------------------------------ */

function SignInView({ draft }: { draft: BrandingDraft }) {
  const { primary, accent, shades, radius, own, font } = useLook(draft)
  const leftStyle: CSSProperties =
    draft.signInLeft === 'image' && draft.signInImage.url
      ? { backgroundImage: `linear-gradient(180deg, transparent 40%, rgba(0,0,0,.6)), url(${draft.signInImage.url})`, backgroundSize: 'cover', backgroundPosition: 'center' }
      : draft.signInLeft === 'image'
        ? { backgroundColor: primary, backgroundImage: 'repeating-linear-gradient(45deg, rgba(255,255,255,.08) 0 12px, transparent 12px 24px)' }
        : { backgroundColor: primary }
  const leftText = draft.signInLeft === 'image' ? '#FFFFFF' : shades.primaryText

  return (
    <div className="grid min-h-[340px] grid-cols-1 sm:grid-cols-[1fr_1.1fr]" style={font}>
      <div className="hidden flex-col justify-end p-6 sm:flex" style={leftStyle}>
        {draft.signInLeft === 'highlights' ? (
          <>
            <p className="text-xl font-bold leading-snug" style={{ color: leftText }}>
              {draft.signInHeadline || 'Screen and Interview Around the Clock'}
            </p>
            <p className="mt-2 text-xs leading-relaxed" style={{ color: leftText, opacity: 0.75 }}>
              AI screening and interviews that keep working after hours.
            </p>
            <div className="mt-4 flex gap-1.5" aria-hidden="true">
              <span className="h-1 w-6 rounded-full" style={{ backgroundColor: accent }} />
              <span className="h-1 w-2 rounded-full" style={{ backgroundColor: leftText, opacity: 0.35 }} />
              <span className="h-1 w-2 rounded-full" style={{ backgroundColor: leftText, opacity: 0.35 }} />
            </div>
          </>
        ) : draft.signInLeft === 'image' && !draft.signInImage.url ? (
          <p className="text-xs font-medium text-white/80">Upload your image to fill this side</p>
        ) : null}
      </div>
      <div className="flex flex-col justify-center gap-3 p-6">
        <div className="mb-1 flex flex-col items-start gap-1">
          <Mark draft={draft} />
          {own ? <PoweredBy /> : null}
        </div>
        <p className="text-base font-bold text-[var(--sx-neutral-900)]">Sign in</p>
        <FakeInput radius={radius} label="Email" focusRing={shades.focusRing} focused />
        <FakeInput radius={radius} label="Password" />
        <span className="text-right text-[11px] font-semibold" style={{ color: shades.brandText }}>
          Forgot password?
        </span>
        <span
          className="inline-flex h-9 items-center justify-center text-xs font-semibold"
          style={{ backgroundColor: accent, color: shades.accentText, borderRadius: radius }}
        >
          Sign in
        </span>
      </div>
    </div>
  )
}

function FakeInput({
  radius,
  label,
  focused,
  focusRing,
}: {
  radius: number
  label: string
  focused?: boolean
  focusRing?: string
}) {
  return (
    <span className="block">
      <span className="mb-1 block text-[11px] font-semibold text-[var(--sx-neutral-800)]">{label}</span>
      <span
        className="block h-8 border bg-white"
        style={{
          borderRadius: radius,
          borderColor: focused ? '#161616' : '#DED2BE',
          boxShadow: focused && focusRing ? `0 0 0 3px ${focusRing}` : undefined,
        }}
      />
    </span>
  )
}

/* ------------------------------------------------------------------ */
/* Recruiter app (browser tab + side menu + content)                   */
/* ------------------------------------------------------------------ */

function AppView({ draft }: { draft: BrandingDraft }) {
  const { primary, accent, secondary, shades, radius, own, name, font } = useLook(draft)
  const menuBg =
    draft.menuStyle === 'dark' ? '#161616' : draft.menuStyle === 'brand' ? primary : secondary
  const menuDark = luminance(menuBg) < 0.35
  const menuText = menuDark ? '#FFFFFF' : '#404040'
  const activeBg = menuDark ? 'rgba(255,255,255,0.14)' : primary
  const activeText = menuDark ? '#FFFFFF' : shades.primaryText
  const tabIcon = draft.favicon.url ?? draft.logoIcon.url

  const nav = [
    { label: 'Dashboard', icon: LayoutGrid },
    { label: 'Jobs', icon: Briefcase, active: true },
    { label: 'Candidates', icon: Users },
    { label: 'Search', icon: Search },
  ]

  return (
    <div style={font}>
      {/* Browser tab */}
      <div className="bg-[var(--sx-neutral-100)] px-3 pt-2">
        <div className="flex items-end gap-1">
          <div className="flex h-8 min-w-0 max-w-[220px] items-center gap-2 rounded-t-lg bg-white px-3">
            <span className="inline-flex size-4 shrink-0 items-center justify-center overflow-hidden rounded-sm bg-[var(--sx-neutral-900)] text-[9px] font-bold text-white">
              {own && tabIcon ? <img src={tabIcon} alt="" className="size-4 object-cover" /> : own ? name.charAt(0).toUpperCase() : 'S'}
            </span>
            <span className="truncate text-[11px] font-medium text-[var(--sx-neutral-900)]">
              Jobs | {own ? name : 'SparXs'}
            </span>
            <X className="size-3 shrink-0 text-[var(--sx-neutral-400)]" aria-hidden="true" />
          </div>
        </div>
        <div className="flex h-7 items-center rounded-tr-lg bg-white px-3 text-[11px] text-[var(--sx-neutral-500)]">
          {draft.careersDomain ? 'rst10-dev.sparxs.si/jobs' : 'rst10-dev.sparxs.si/jobs'}
        </div>
      </div>

      <div className="flex min-h-[330px] border-t border-[var(--sx-neutral-200)]">
        {/* Side menu */}
        <div
          className="flex w-36 shrink-0 flex-col gap-1 border-r p-2.5 sm:w-44"
          style={{ backgroundColor: menuBg, borderColor: menuDark ? 'transparent' : shades.border }}
        >
          <div className="mb-3 px-1.5 pt-1">
            <Mark draft={draft} onDark={menuDark} size="sm" />
          </div>
          {nav.map(({ label, icon: Icon, active }) => (
            <span
              key={label}
              className="flex items-center gap-2 px-2 py-1.5 text-[11px] font-medium"
              style={active ? { backgroundColor: activeBg, color: activeText, borderRadius: radius } : { color: menuText }}
            >
              <Icon className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
              {label}
            </span>
          ))}
          <div className="mt-auto flex flex-col gap-1.5">
            <span
              className="flex h-8 items-center justify-center gap-1.5 text-[11px] font-semibold text-white"
              style={{
                backgroundImage: `linear-gradient(90deg, ${safeHex(draft.gradientStart)}, ${safeHex(draft.gradientStop)})`,
                borderRadius: radius,
              }}
            >
              <CopilotGlyph icon={draft.copilotIcon} className="size-3.5" />
              <span className="truncate">{draft.copilotName || 'AI Copilot'}</span>
            </span>
            {own ? (
              <span className="px-1.5">
                <PoweredBy onDark={menuDark} />
              </span>
            ) : null}
          </div>
        </div>

        {/* Content */}
        <div className="min-w-0 flex-1 bg-white p-3 sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-bold text-[var(--sx-neutral-900)]">Jobs</p>
            <div className="flex items-center gap-2">
              <Bell className="size-3.5 text-[var(--sx-neutral-500)]" aria-hidden="true" />
              <span
                className="inline-flex h-7 items-center px-3 text-[11px] font-semibold"
                style={{ backgroundColor: accent, color: shades.accentText, borderRadius: radius }}
              >
                + Create job
              </span>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            <span
              className="inline-flex h-6 items-center px-2.5 text-[10px] font-semibold"
              style={{ backgroundColor: shades.selectedBg, color: shades.brandText, borderRadius: 999 }}
            >
              Open · 12
            </span>
            <span className="inline-flex h-6 items-center rounded-full border border-[var(--sx-neutral-200)] px-2.5 text-[10px] font-medium text-[var(--sx-neutral-600)]">
              Draft · 3
            </span>
          </div>
          <div className="mt-3 space-y-2">
            {[
              { t: 'Senior Java Developer', s: 'Active', tone: 'success' },
              { t: 'Product Designer', s: 'On hold', tone: 'warning' },
              { t: 'Data Analyst', s: 'Closed', tone: 'danger' },
            ].map((row) => (
              <div
                key={row.t}
                className="flex items-center justify-between gap-2 border border-[var(--sx-neutral-200)] px-3 py-2"
                style={{ borderRadius: radius }}
              >
                <span className="truncate text-[11px] font-semibold text-[var(--sx-neutral-900)]">{row.t}</span>
                <span
                  className={cn(
                    'inline-flex h-5 shrink-0 items-center rounded-full px-2 text-[10px] font-semibold',
                    row.tone === 'success' && 'bg-[var(--sx-success-50)] text-[var(--sx-success-700)]',
                    row.tone === 'warning' && 'bg-[var(--sx-warning-50)] text-[var(--sx-warning-700)]',
                    row.tone === 'danger' && 'bg-[var(--sx-danger-50)] text-[var(--sx-danger-700)]',
                  )}
                >
                  {row.s}
                </span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[10px] leading-relaxed text-[var(--sx-neutral-500)]">
            Status colours (green, amber, red) stay the same for every company.
          </p>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Careers page                                                        */
/* ------------------------------------------------------------------ */

function CareersView({ draft }: { draft: BrandingDraft }) {
  const { primary, accent, secondary, shades, radius, own, name, font } = useLook(draft)
  const host = draft.careersDomain.trim() || 'careers.sparxs.si/rst10'
  return (
    <div style={font}>
      <div className="flex h-7 items-center border-b border-[var(--sx-neutral-200)] bg-[var(--sx-neutral-100)] px-3 text-[11px] text-[var(--sx-neutral-500)]">
        {host}
      </div>
      <div className="flex items-center justify-between gap-2 border-b border-[var(--sx-neutral-200)] bg-white px-4 py-2.5">
        <Mark draft={draft} size="sm" />
        <span className="text-[11px] font-medium text-[var(--sx-neutral-600)]">Sign in</span>
      </div>
      <div className="px-4 py-6" style={{ backgroundColor: primary }}>
        <p className="text-lg font-bold" style={{ color: shades.primaryText }}>
          Work at {name}
        </p>
        <p className="mt-1 text-xs" style={{ color: shades.primaryText, opacity: 0.75 }}>
          12 open roles across engineering, design and data.
        </p>
        <div className="mt-3 flex h-8 max-w-xs items-center gap-2 bg-white px-2.5 text-[11px] text-[var(--sx-neutral-500)]" style={{ borderRadius: radius }}>
          <Search className="size-3.5" aria-hidden="true" />
          Search jobs
        </div>
      </div>
      <div className="space-y-2 p-4" style={{ backgroundColor: secondary }}>
        {['Senior Java Developer', 'Product Designer'].map((t) => (
          <div key={t} className="flex items-center justify-between gap-3 border bg-white p-3" style={{ borderRadius: radius, borderColor: shades.border }}>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-[var(--sx-neutral-900)]">{t}</p>
              <p className="mt-0.5 flex items-center gap-1 text-[10px] text-[var(--sx-neutral-500)]">
                <MapPin className="size-3" aria-hidden="true" /> Bengaluru · Full time
              </p>
            </div>
            <span className="inline-flex h-7 shrink-0 items-center px-3 text-[11px] font-semibold" style={{ backgroundColor: accent, color: shades.accentText, borderRadius: radius }}>
              Apply
            </span>
          </div>
        ))}
        {own ? <div className="pt-1 text-center"><PoweredBy /></div> : null}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Screening chatbot                                                   */
/* ------------------------------------------------------------------ */

function ChatbotView({ draft }: { draft: BrandingDraft }) {
  const { primary, accent, secondary, shades, radius, own, font } = useLook(draft)
  const botName = draft.chatbotName.trim() || 'Assistant'
  return (
    <div className="flex min-h-[340px] items-end justify-end bg-[var(--sx-neutral-100)] p-4" style={font}>
      <div className="w-full max-w-[300px] overflow-hidden bg-white shadow-md" style={{ borderRadius: radius + 4 }}>
        <div className="flex items-center gap-2 px-3 py-2.5" style={{ backgroundColor: primary }}>
          <span className="inline-flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white text-[11px] font-bold text-[var(--sx-neutral-900)]">
            {draft.chatbotAvatar.url ? <img src={draft.chatbotAvatar.url} alt="" className="size-7 object-cover" /> : botName.charAt(0).toUpperCase()}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-xs font-semibold" style={{ color: shades.primaryText }}>{botName}</span>
            <span className="block text-[10px]" style={{ color: shades.primaryText, opacity: 0.7 }}>Usually replies at once</span>
          </span>
        </div>
        <div className="space-y-2 p-3 text-[11px] leading-relaxed">
          <p className="max-w-[85%] px-2.5 py-1.5 text-[var(--sx-neutral-900)]" style={{ backgroundColor: secondary, borderRadius: radius }}>
            Hi Priya! I have 3 quick questions about the Senior Java Developer role.
          </p>
          <p className="ml-auto max-w-[75%] px-2.5 py-1.5" style={{ backgroundColor: accent, color: shades.accentText, borderRadius: radius }}>
            Sure, go ahead.
          </p>
          <p className="max-w-[85%] px-2.5 py-1.5 text-[var(--sx-neutral-900)]" style={{ backgroundColor: secondary, borderRadius: radius }}>
            How many years of Java experience do you have?
          </p>
        </div>
        <div className="flex items-center gap-2 border-t border-[var(--sx-neutral-200)] px-3 py-2">
          <span className="flex-1 text-[11px] text-[var(--sx-neutral-400)]">Type your answer…</span>
          <span className="inline-flex size-6 items-center justify-center rounded-full" style={{ backgroundColor: accent, color: shades.accentText }}>
            <Send className="size-3" aria-hidden="true" />
          </span>
        </div>
        {own ? <div className="pb-2 text-center"><PoweredBy /></div> : null}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Email                                                               */
/* ------------------------------------------------------------------ */

function EmailView({ draft }: { draft: BrandingDraft }) {
  const { accent, shades, radius, name, font } = useLook(draft)
  const c1 = safeHex((draft.customEmailColors && draft.headerColor1) || draft.gradientStart)
  const c2 = safeHex((draft.customEmailColors && draft.headerColor2) || draft.gradientStop)
  const button = safeHex((draft.customEmailColors && draft.buttonColor) || accent)
  const headerBg =
    draft.headerStyle === 'gradient'
      ? { backgroundImage: `linear-gradient(90deg, ${c1}, ${c2})` }
      : draft.headerStyle === 'solid'
        ? { backgroundColor: c1 }
        : { backgroundColor: '#FFFFFF', borderBottom: '1px solid var(--sx-neutral-200)' }
  const headerDark =
    draft.headerStyle !== 'white' && readableText(draft.headerStyle === 'gradient' ? c1 : c1) === '#FFFFFF'
  const footerNote = (draft.footerNote || DEFAULT_FOOTER_NOTE).replaceAll('[COMPANY_NAME]', name)
  const socials = [
    { url: draft.facebook, icon: <BrandIconFacebook /> },
    { url: draft.twitter, icon: <BrandIconX /> },
    { url: draft.linkedin, icon: <BrandIconLinkedIn /> },
    { url: draft.youtube, icon: <BrandIconYoutube /> },
    { url: draft.instagram, icon: <BrandIconInstagram /> },
  ].filter((s) => s.url.trim())

  return (
    <div className="bg-[var(--sx-neutral-100)] p-3 sm:p-4" style={font}>
      <div className="mb-2 text-[11px] text-[var(--sx-neutral-600)]">
        <span className="font-semibold text-[var(--sx-neutral-900)]">{draft.senderName || name}</span>{' '}
        &lt;{draft.senderEmail || 'no-reply@sparxs.si'}&gt;
      </div>
      <div className="mx-auto max-w-[560px] overflow-hidden bg-white shadow-sm" style={{ borderRadius: radius }}>
        <div className={cn('flex items-center px-5 py-4', draft.logoPosition === 'centre' ? 'justify-center' : 'justify-start')} style={headerBg}>
          <Mark draft={draft} onDark={headerDark} />
        </div>
        <div className="space-y-2.5 px-5 py-4 text-xs leading-relaxed text-[var(--sx-neutral-800)]">
          <p>Hi Priya Sharma,</p>
          <p>
            Thank you for applying for the Senior Java Developer role at {name}. We&apos;ve received your application and our hiring team will review it.
          </p>
          <dl className="bg-[var(--sx-neutral-50)] p-2.5 text-[11px]" style={{ borderRadius: radius }}>
            {[
              ['Job', 'Senior Java Developer'],
              ['Reference', 'REQ-0042'],
              ['Location', 'Bengaluru, India'],
              ['Employment type', 'Full time'],
            ].map(([k, v]) => (
              <div key={k} className="flex gap-2 py-0.5">
                <dt className="w-24 shrink-0 text-[var(--sx-neutral-500)]">{k}</dt>
                <dd className="font-medium text-[var(--sx-neutral-900)]">{v}</dd>
              </div>
            ))}
          </dl>
          <p>
            <span className="font-semibold">What happens next:</span> if your experience matches what we&apos;re looking for, we&apos;ll contact you about the next steps.
          </p>
          <span className="inline-flex min-h-8 items-center px-3.5 py-1.5 text-[11px] font-semibold" style={{ backgroundColor: button, color: readableText(button), borderRadius: radius }}>
            Check your application status at any time
          </span>
          <p>
            Best regards,
            <br />
            The {name} hiring team
          </p>
        </div>
        <div className="space-y-1.5 border-t border-[var(--sx-neutral-200)] bg-[var(--sx-neutral-50)] px-5 py-3 text-center text-[10px] leading-relaxed text-[var(--sx-neutral-500)]">
          <p className="text-[11px] font-semibold text-[var(--sx-neutral-900)]">{name}</p>
          {draft.address.trim() ? <p>{draft.address}</p> : null}
          {draft.showSocial && socials.length ? (
            <div className="flex justify-center gap-2">
              {socials.map((s, i) => (
                <span key={i} className="inline-flex size-4 items-center justify-center">{s.icon}</span>
              ))}
            </div>
          ) : null}
          <p>{footerNote}</p>
          {draft.privacyUrl.trim() ? <p className="underline" style={{ color: shades.brandText }}>Privacy policy</p> : null}
          <PoweredBy />
        </div>
      </div>
    </div>
  )
}
