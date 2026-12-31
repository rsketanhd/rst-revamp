import { useState } from 'react'
import { Check, Copy, ExternalLink, Globe, Lock, RotateCcw } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Logo } from 'sparxs-ui'
import { cn } from '../../../lib/cn'
import { Button, Checkbox, Input, SegmentedToggle, Select, Switch, Textarea } from '../../ui'
import {
  CORNER_RADIUS,
  FONT_OPTIONS,
  SPARXS_COLORS,
  TIMEZONE_OPTIONS,
  fontStack,
  type BrandFile,
  type BrandingDraft,
  type CopilotIcon,
  type Corners,
  type HeaderStyle,
  type LogoPosition,
  type LogoSource,
  type MenuStyle,
  type PreviewView,
  type SignInLeft,
} from './brandingModel'
import {
  BrandIconFacebook,
  BrandIconInstagram,
  BrandIconLinkedIn,
  BrandIconX,
  BrandIconYoutube,
  ChoiceCards,
  Chip,
  ColorField,
  CopilotGlyph,
  FieldLabel,
  Group,
  Hint,
  Notice,
  Swatch,
  UploadTile,
  UrlField,
} from './brandingFields'
import {
  deriveShades,
  hslToHex,
  hexToHsl,
  looksLikeError,
  normalizeHex,
  readableText,
  safeHex,
} from './colorUtils'

export type SectionProps = {
  draft: BrandingDraft
  patch: (patch: Partial<BrandingDraft>) => void
  /** Turns a picked file into a previewable BrandFile. */
  toFile: (file: File) => BrandFile
  showPreview: (view: PreviewView) => void
}

const DOMAIN_RE = /^(?!-)[a-z0-9-]+(\.[a-z0-9-]+)+$/i
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/* ------------------------------------------------------------------ */
/* Company                                                             */
/* ------------------------------------------------------------------ */

export function CompanySection({ draft, patch }: SectionProps) {
  const domain = draft.careersDomain.trim().toLowerCase()
  const domainValid = !domain || DOMAIN_RE.test(domain)
  const senderDomain = draft.senderEmail.split('@')[1]?.toLowerCase() ?? ''
  const senderValid = EMAIL_RE.test(draft.senderEmail.trim())
  const ownSender = senderValid && senderDomain !== 'sparxs.si'

  return (
    <div className="flex flex-col gap-6">
      <Group
        title="Company details"
        description="Set when your account was created. Ask your account manager to change them."
      >
        <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2 2xl:grid-cols-3">
          <Detail label="Company Phone Contact" value="—" />
          <Detail label="Domain Identifier" value="recruitmentsmart.com" />
          <Detail label="Corporate Website" value="—" />
          <Detail label="Registered On Date" value="10 Oct 2026" />
          <Detail label="Total Active Licenses Registered" value="53 seats" />
        </dl>
      </Group>

      <Group title="Web addresses" description="Where recruiters sign in and where candidates find your jobs.">
        <div className="flex flex-col gap-4">
          <div>
            <FieldLabel htmlFor="login-host">Platform Login Host</FieldLabel>
            <div className="flex h-11 items-center gap-2 rounded-md border border-[var(--sx-neutral-200)] bg-[var(--sx-neutral-50)] px-3 text-sm text-[var(--sx-neutral-700)]">
              <Lock className="size-4 shrink-0 text-[var(--sx-neutral-500)]" strokeWidth={1.75} aria-hidden="true" />
              <input id="login-host" readOnly value="https://rst10-dev.sparxs.si" className="min-w-0 flex-1 bg-transparent outline-none" />
            </div>
            <Hint>Managed at provisioning — not editable here.</Hint>
          </div>

          <div>
            <Input
              label="Careers site address"
              placeholder="e.g. careers.yourcompany.com"
              value={draft.careersDomain}
              onChange={(e) => patch({ careersDomain: e.target.value.replace(/^https?:\/\//, '') })}
              error={domainValid ? undefined : 'Enter a web address such as careers.yourcompany.com, without https://'}
              helperText={domain ? undefined : 'Empty: your careers page stays at careers.sparxs.si/rst10.'}
            />
            {domain && domainValid ? (
              <DnsRecords
                status="Waiting for DNS"
                intro={`Ask your IT team to add this record for ${domain}. It usually takes up to 24 hours.`}
                records={[{ type: 'CNAME', host: domain.split('.')[0], value: 'careers.sparxs.si' }]}
              />
            ) : null}
          </div>
        </div>
      </Group>

      <Group title="Sender email" description="The name and address candidates see on every email.">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="From name" value={draft.senderName} onChange={(e) => patch({ senderName: e.target.value })} />
          <Input
            label="From address"
            type="email"
            placeholder="e.g. jobs@yourcompany.com"
            value={draft.senderEmail}
            onChange={(e) => patch({ senderEmail: e.target.value.trim() })}
            error={draft.senderEmail && !senderValid ? 'Enter an email address such as jobs@yourcompany.com' : undefined}
          />
        </div>
        {ownSender ? (
          <DnsRecords
            status="Not verified"
            intro={`Emails keep coming from no-reply@sparxs.si until ${senderDomain} is verified. Add these records, then check again.`}
            records={[
              { type: 'TXT', host: senderDomain, value: 'v=spf1 include:mail.sparxs.si ~all' },
              { type: 'CNAME', host: `sx1._domainkey.${senderDomain}`, value: 'sx1.dkim.sparxs.si' },
            ]}
          />
        ) : (
          <Hint>Use your own domain, for example jobs@yourcompany.com, so replies and trust stay with your brand.</Hint>
        )}
      </Group>

      <Group title="Region & product language">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <Select
              label="Company Timezone"
              options={TIMEZONE_OPTIONS}
              value={draft.timezone}
              onChange={(e) => patch({ timezone: e.target.value })}
            />
            <Hint>
              Job expiry dates follow this timezone: a job stays open on the careers page and in the candidate portal until the end of its expiry date here.
            </Hint>
          </div>
          <div>
            <Select
              label="Default Product Language Localization"
              options={['English (Default)']}
              value="English (Default)"
              onChange={() => undefined}
              disabled
            />
            <Hint>
              The selected language governs AI powered scribing alerts, dashboard navigation tables, and default client side notification templates. Additional languages coming soon.
            </Hint>
          </div>
        </div>
      </Group>
    </div>
  )
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs font-medium text-[var(--sx-neutral-500)]">{label}</dt>
      <dd className="mt-1 truncate text-sm font-semibold text-[var(--sx-neutral-900)]">{value}</dd>
    </div>
  )
}

function DnsRecords({
  status,
  intro,
  records,
}: {
  status: string
  intro: string
  records: Array<{ type: string; host: string; value: string }>
}) {
  const [copied, setCopied] = useState<string | null>(null)
  return (
    <div className="mt-3 rounded-md border border-[var(--sx-warning-200)] bg-[var(--sx-warning-50)] p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Chip tone="warning">{status}</Chip>
        <Button type="button" variant="outline" size="sm" className="!h-8 bg-white">
          Check again
        </Button>
      </div>
      <p className="mt-2 text-xs leading-relaxed text-[var(--sx-warning-700)]">{intro}</p>
      <div className="mt-2 overflow-x-auto rounded border border-[var(--sx-warning-200)] bg-white">
        <table className="w-full min-w-[420px] text-left text-xs">
          <thead className="text-[var(--sx-neutral-500)]">
            <tr>
              <th className="px-2.5 py-1.5 font-medium">Type</th>
              <th className="px-2.5 py-1.5 font-medium">Host</th>
              <th className="px-2.5 py-1.5 font-medium">Value</th>
              <th className="w-8" />
            </tr>
          </thead>
          <tbody>
            {records.map((r) => (
              <tr key={r.host + r.type} className="border-t border-[var(--sx-neutral-100)]">
                <td className="px-2.5 py-1.5 font-semibold">{r.type}</td>
                <td className="px-2.5 py-1.5 font-mono">{r.host}</td>
                <td className="px-2.5 py-1.5 font-mono">{r.value}</td>
                <td className="px-1">
                  <button
                    type="button"
                    aria-label={`Copy ${r.type} value`}
                    onClick={() => {
                      void navigator.clipboard?.writeText(r.value)
                      setCopied(r.value)
                      window.setTimeout(() => setCopied(null), 1500)
                    }}
                    className="inline-flex size-7 items-center justify-center rounded text-[var(--sx-neutral-500)] hover:bg-[var(--sx-neutral-100)] hover:text-[var(--sx-neutral-900)]"
                  >
                    {copied === r.value ? <Check className="size-3.5 text-[var(--sx-success-600)]" /> : <Copy className="size-3.5" />}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Logo & name                                                         */
/* ------------------------------------------------------------------ */

export function LogoSection({ draft, patch, toFile }: SectionProps) {
  const own = draft.logoSource === 'own'
  return (
    <div className="flex flex-col gap-6">
      <Group title="Logo" description="Used on the sign-in page, the side menu, the browser tab, candidate pages and emails.">
        <ChoiceCards<LogoSource>
          label="Which logo to show"
          columns={2}
          value={draft.logoSource}
          onChange={(logoSource) => patch({ logoSource })}
          options={[
            { value: 'sparxs', label: 'SparXs', hint: 'Shown until you upload your own.', visual: <span className="flex h-10 items-center"><Logo height={20} /></span> },
            { value: 'own', label: 'Your logo', hint: 'Shown with “Powered by SparXs”.', visual: <span className="flex h-10 items-center text-sm font-bold text-[var(--sx-neutral-900)]">{draft.productName || 'Your logo'}</span> },
          ]}
        />

        {own ? (
          <>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <UploadTile
                label="Logo for light backgrounds"
                file={draft.logoLight}
                accept="image/png,image/jpeg,image/svg+xml"
                notes={['PNG, JPG or SVG · max 5MB', 'Preferred 242 × 64 px, transparent background']}
                onPick={(f) => patch({ logoLight: toFile(f) })}
                onClear={() => patch({ logoLight: { name: '', url: null } })}
              />
              <UploadTile
                label="Logo for dark backgrounds"
                file={draft.logoDark}
                background="#161616"
                accept="image/png,image/svg+xml"
                notes={['A white or light version', 'Used on dark menus and email headers']}
                onPick={(f) => patch({ logoDark: toFile(f) })}
                onClear={() => patch({ logoDark: { name: '', url: null } })}
              />
              <UploadTile
                label="Square icon"
                file={draft.logoIcon}
                square
                accept="image/png,image/svg+xml"
                notes={['512 × 512 px, PNG or SVG', 'Collapsed menu and app icon']}
                onPick={(f) => patch({ logoIcon: toFile(f) })}
                onClear={() => patch({ logoIcon: { name: '', url: null } })}
              />
              <UploadTile
                label="Browser tab icon"
                file={draft.favicon}
                square
                accept="image/png,image/svg+xml,image/x-icon"
                notes={['32 × 32 px, PNG, SVG or ICO', 'Empty: the square icon is used']}
                onPick={(f) => patch({ favicon: toFile(f) })}
                onClear={() => patch({ favicon: { name: '', url: null } })}
              />
            </div>
            {!draft.logoDark.name ? (
              <Notice tone="info" className="mt-3">
                No logo for dark backgrounds yet, so dark menus and email headers show your logo on a small white plate to keep it readable.
              </Notice>
            ) : null}
          </>
        ) : null}
      </Group>

      <Group title="Product name">
        <Input
          label="Product name"
          value={draft.productName}
          maxLength={24}
          onChange={(e) => patch({ productName: e.target.value })}
          helperText={`Shown in the browser tab and emails in place of SparXs. ${draft.productName.length}/24`}
        />
        <div className="mt-4 rounded-lg border border-[var(--sx-neutral-200)] bg-[var(--sx-neutral-50)] p-4">
          <Switch
            checked
            disabled
            onCheckedChange={() => undefined}
            label="Show “Powered by SparXs”"
            description="Shown next to your own logo on the sign-in page, in the side menu and in emails."
          />
          <p className="mt-2 flex items-center gap-1.5 text-xs text-[var(--sx-neutral-600)]">
            <Lock className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
            Removing it is available on the Enterprise plan. Ask your account manager.
          </p>
        </div>
      </Group>

      <Group title="Intro video" description="Played in candidate-facing emails and on the careers page.">
        <div className="max-w-sm">
          <UploadTile
            label="Intro video"
            kind="video"
            file={draft.introVideo}
            accept="video/mp4,video/webm"
            notes={['MP4 or WEBM · max 100MB', '1080p or lower recommended']}
            onPick={(f) => patch({ introVideo: { name: f.name, url: null } })}
            onClear={() => patch({ introVideo: { name: '', url: null } })}
          />
        </div>
      </Group>

      <Group title="Website and social links" description="Only filled links show, as icons in emails and on the careers page.">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <UrlField label="Corporate website" placeholder="e.g. https://www.yourcompany.com" value={draft.website} onChange={(website) => patch({ website })} icon={<Globe className="size-4 text-[var(--sx-neutral-600)]" strokeWidth={1.75} />} />
          <UrlField label="LinkedIn" placeholder="e.g. https://www.linkedin.com/company/…" value={draft.linkedin} onChange={(linkedin) => patch({ linkedin })} icon={<BrandIconLinkedIn />} />
          <UrlField label="Facebook" placeholder="e.g. https://www.facebook.com/…" value={draft.facebook} onChange={(facebook) => patch({ facebook })} icon={<BrandIconFacebook />} />
          <UrlField label="Twitter(X)" placeholder="e.g. https://x.com/…" value={draft.twitter} onChange={(twitter) => patch({ twitter })} icon={<BrandIconX />} />
          <UrlField label="YouTube" placeholder="e.g. https://www.youtube.com/@…" value={draft.youtube} onChange={(youtube) => patch({ youtube })} icon={<BrandIconYoutube />} />
          <UrlField label="Instagram" placeholder="e.g. https://www.instagram.com/…" value={draft.instagram} onChange={(instagram) => patch({ instagram })} icon={<BrandIconInstagram />} />
        </div>
      </Group>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Colors                                                              */
/* ------------------------------------------------------------------ */

function textLabel(bg: string) {
  return readableText(bg) === '#FFFFFF' ? 'White text' : 'Black text'
}

export function ColorsSection({ draft, patch }: SectionProps) {
  const p = normalizeHex(draft.secondary)
  const a = normalizeHex(draft.primary)
  const s = normalizeHex(draft.accent)
  const shades = deriveShades(draft.secondary, draft.primary, draft.accent)
  const isDefault =
    draft.secondary === SPARXS_COLORS.secondary &&
    draft.primary === SPARXS_COLORS.primary &&
    draft.accent === SPARXS_COLORS.accent
  const redWarning = (a && looksLikeError(a)) || (p && looksLikeError(p))

  function matchGradient() {
    const { h, s: sat } = hexToHsl(safeHex(draft.primary))
    patch({
      gradientStart: hslToHex(h, Math.min(1, sat + 0.05), 0.58),
      gradientStop: hslToHex(h, Math.min(1, sat), 0.36),
    })
  }

  return (
    <div className="flex flex-col gap-6">
      <Group
        title="Brand colors"
        description="Pick 3 colors. Every other shade is made for you, and button text turns black or white so it stays readable."
        aside={
          <button
            type="button"
            disabled={isDefault}
            onClick={() => patch({ primary: SPARXS_COLORS.primary, secondary: SPARXS_COLORS.secondary, accent: SPARXS_COLORS.accent })}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--sx-text-brand)] hover:underline disabled:cursor-not-allowed disabled:text-[var(--sx-neutral-400)] disabled:no-underline"
          >
            <RotateCcw className="size-3.5" strokeWidth={2} aria-hidden="true" />
            Use SparXs colors
          </button>
        }
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <ColorField
            label="Primary"
            value={draft.primary}
            onChange={(primary) => patch({ primary })}
            check={a ? { against: readableText(a), label: textLabel(a), asText: false } : undefined}
            hint="Main buttons and highlights."
          />
          <ColorField
            label="Secondary"
            value={draft.secondary}
            onChange={(secondary) => patch({ secondary })}
            check={p ? { against: readableText(p), label: textLabel(p), asText: false } : undefined}
            hint="Selected menu item and dark areas."
          />
          <ColorField
            label="Accent"
            value={draft.accent}
            onChange={(accent) => patch({ accent })}
            check={s ? { against: readableText(s), label: textLabel(s), asText: false } : undefined}
            hint="Soft background of menus and cards."
          />
        </div>
        {redWarning ? (
          <Notice tone="warning" className="mt-4">
            This red is close to the error colour, so buttons can look like warnings. Consider a different shade for Primary, or keep red for Secondary only.
          </Notice>
        ) : null}
        {a && shades.brandText !== a ? (
          <Notice tone="info" className="mt-3">
            Links and brand text use a darker shade ({shades.brandText}) so they stay readable on white.
          </Notice>
        ) : null}
      </Group>

      <Group title="Shades made for you" description="Created from your 3 colors. They update as you change them.">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Swatch name="Button hover" color={shades.primaryHover} />
          <Swatch name="Button pressed" color={shades.primaryPressed} />
          <Swatch name="Selected background" color={shades.selectedBg} />
          <Swatch name="Light background" color={shades.lightBg} />
          <Swatch name="Link text" color={shades.brandText} />
          <Swatch name="Border" color={shades.border} />
          <Swatch name="Focus ring" color={shades.focusRing} />
          <Swatch name="Button text" color={shades.primaryText} />
        </div>
      </Group>

      <Group
        title="AI Copilot gradient"
        description="Used on the AI Copilot button, highlighted headers and the gradient email header."
        aside={
          <Button type="button" variant="outline" size="sm" onClick={matchGradient}>
            Match my primary
          </Button>
        }
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <ColorField label="Gradient start" value={draft.gradientStart} onChange={(gradientStart) => patch({ gradientStart })} />
          <ColorField label="Gradient stop" value={draft.gradientStop} onChange={(gradientStop) => patch({ gradientStop })} />
        </div>
        <div
          className="mt-4 flex h-11 items-center gap-2 rounded-md px-4 text-sm font-semibold text-white"
          style={{ backgroundImage: `linear-gradient(90deg, ${safeHex(draft.gradientStart)}, ${safeHex(draft.gradientStop)})` }}
        >
          <CopilotGlyph icon={draft.copilotIcon} />
          {draft.copilotName || 'AI Copilot'}
        </div>
      </Group>

      <Group title="Colors that stay fixed" description="Status colors mean the same for everyone, so they can't be changed.">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Swatch name="Success" color="#1F7A50" locked />
          <Swatch name="Warning" color="#F2B544" locked />
          <Swatch name="Error" color="#B42341" locked />
          <Swatch name="Info" color="#2F76C7" locked />
        </div>
      </Group>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Font & shape                                                        */
/* ------------------------------------------------------------------ */

export function FontSection({ draft, patch }: SectionProps) {
  const secondary = safeHex(draft.secondary, SPARXS_COLORS.secondary)
  const accent = safeHex(draft.accent, SPARXS_COLORS.accent)
  const menuSample = (bg: string, active: string) => (
    <span className="flex h-12 gap-1 overflow-hidden rounded border border-[var(--sx-neutral-200)]">
      <span className="flex w-1/3 flex-col gap-1 p-1.5" style={{ backgroundColor: bg }}>
        <span className="h-1.5 rounded-sm" style={{ backgroundColor: active }} />
        <span className="h-1.5 w-3/4 rounded-sm bg-current opacity-30" style={{ color: readableText(bg) }} />
        <span className="h-1.5 w-2/3 rounded-sm bg-current opacity-30" style={{ color: readableText(bg) }} />
      </span>
      <span className="flex-1 bg-white" />
    </span>
  )
  return (
    <div className="flex flex-col gap-6">
      <Group title="Font" aside={<Chip>Own font upload coming soon</Chip>}>
        <Select
          label="Font"
          options={FONT_OPTIONS.map((f) => ({ value: f.value, label: f.label }))}
          value={draft.font}
          onChange={(e) => patch({ font: e.target.value })}
        />
        <div className="mt-3 rounded-md border border-[var(--sx-neutral-200)] p-4" style={{ fontFamily: fontStack(draft.font) }}>
          <p className="text-lg font-bold text-[var(--sx-neutral-900)]">Senior Java Developer</p>
          <p className="mt-1 text-sm text-[var(--sx-neutral-600)]">
            The quick brown fox jumps over the lazy dog. 0123456789
          </p>
        </div>
        <Hint>All fonts in the list are tested for every screen. If a device doesn&apos;t have the font, DM Sans is used.</Hint>
      </Group>

      <Group title="Corners" description="Buttons, fields and cards.">
        <ChoiceCards<Corners>
          label="Corner style"
          value={draft.corners}
          onChange={(corners) => patch({ corners })}
          options={(['square', 'soft', 'round'] as const).map((c) => ({
            value: c,
            label: c === 'square' ? 'Square' : c === 'soft' ? 'Soft' : 'Round',
            visual: (
              <span className="flex h-10 items-center gap-2">
                <span className="h-8 w-16 border-2 border-[var(--sx-neutral-900)]" style={{ borderRadius: CORNER_RADIUS[c] }} />
                <span className="h-8 w-8 bg-[var(--sx-neutral-200)]" style={{ borderRadius: CORNER_RADIUS[c] }} />
              </span>
            ),
          }))}
        />
      </Group>

      <Group title="Side menu">
        <ChoiceCards<MenuStyle>
          label="Side menu style"
          value={draft.menuStyle}
          onChange={(menuStyle) => patch({ menuStyle })}
          options={[
            { value: 'light', label: 'Light', hint: 'Your accent color.', visual: menuSample(accent, secondary) },
            { value: 'dark', label: 'Dark', hint: 'Near black.', visual: menuSample('#161616', 'rgba(255,255,255,.4)') },
            { value: 'brand', label: 'Brand color', hint: 'Your secondary color.', visual: menuSample(secondary, 'rgba(255,255,255,.4)') },
          ]}
        />
      </Group>

      <Notice tone="info">
        Spacing, text sizes, icons and layout stay fixed, so every screen keeps working with your brand.
      </Notice>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Sign-in page                                                        */
/* ------------------------------------------------------------------ */

export function SignInSection({ draft, patch, toFile }: SectionProps) {
  return (
    <div className="flex flex-col gap-6">
      <Group title="Left side of the sign-in page" description="The right side always shows your logo and the sign-in form.">
        <ChoiceCards<SignInLeft>
          label="Show on the left"
          value={draft.signInLeft}
          onChange={(signInLeft) => patch({ signInLeft })}
          options={[
            { value: 'highlights', label: 'Product highlights', hint: 'The rotating product highlights shown today.' },
            { value: 'color', label: 'Color only', hint: 'A plain panel in your secondary color.' },
            { value: 'image', label: 'Your image', hint: 'A photo of your team or office.' },
          ]}
        />
        {draft.signInLeft === 'image' ? (
          <div className="mt-4 max-w-sm">
            <UploadTile
              label="Sign-in image"
              file={draft.signInImage}
              accept="image/png,image/jpeg,image/webp"
              notes={['JPG, PNG or WEBP · max 5MB', 'At least 1200 × 1600 px, portrait']}
              onPick={(f) => patch({ signInImage: toFile(f) })}
              onClear={() => patch({ signInImage: { name: '', url: null } })}
            />
          </div>
        ) : null}
        {draft.signInLeft === 'highlights' ? (
          <div className="mt-4">
            <Input
              label="First highlight headline"
              value={draft.signInHeadline}
              maxLength={60}
              onChange={(e) => patch({ signInHeadline: e.target.value })}
              helperText="The other highlights rotate after this one."
            />
          </div>
        ) : null}
      </Group>

      <Group title="Before a company is chosen">
        <p className="text-sm leading-relaxed text-[var(--sx-neutral-600)]">
          The general sign-in page always shows SparXs. Your brand appears once someone opens your login address.
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mt-3"
          onClick={() => window.open('/login', '_blank', 'noopener')}
        >
          <ExternalLink className="size-4" strokeWidth={1.75} aria-hidden="true" />
          Open sign-in page
        </Button>
      </Group>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Candidate pages                                                     */
/* ------------------------------------------------------------------ */

export function CandidateSection({ draft, patch, toFile, showPreview }: SectionProps) {
  const rows: Array<{
    key: 'brandCareers' | 'brandPortal' | 'brandInterviews' | 'brandChatbot'
    label: string
    description: string
    preview?: PreviewView
  }> = [
    { key: 'brandCareers', label: 'Careers page', description: 'Your job list and job pages.', preview: 'careers' },
    { key: 'brandPortal', label: 'Candidate portal', description: 'Where candidates track their applications.' },
    { key: 'brandInterviews', label: 'Interviews', description: 'One way and two way interview pages. They show SparXs today.' },
    { key: 'brandChatbot', label: 'Screening chatbot', description: 'The chat window candidates answer questions in.', preview: 'chatbot' },
  ]
  return (
    <div className="flex flex-col gap-6">
      <Group title="Use your brand on" description="Candidates see these pages most. Each uses your logo, colors, font and corners.">
        <ul className="divide-y divide-[var(--sx-neutral-100)] rounded-lg border border-[var(--sx-neutral-200)]">
          {rows.map((row) => (
            <li key={row.key} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="min-w-0 flex-1">
                <Switch
                  checked={draft[row.key]}
                  onCheckedChange={(on) => patch({ [row.key]: on } as Partial<BrandingDraft>)}
                  label={row.label}
                  description={row.description}
                />
              </div>
              {row.preview ? (
                <Button type="button" variant="outline" size="sm" onClick={() => showPreview(row.preview!)}>
                  Preview
                </Button>
              ) : null}
            </li>
          ))}
        </ul>
      </Group>

      <Group title="Chatbot name and picture" description="Shown at the top of the screening chat.">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Chatbot name"
            value={draft.chatbotName}
            maxLength={20}
            onChange={(e) => patch({ chatbotName: e.target.value })}
            onFocus={() => showPreview('chatbot')}
          />
          <UploadTile
            label="Chatbot picture"
            file={draft.chatbotAvatar}
            square
            accept="image/png,image/jpeg"
            notes={['Square, at least 128 × 128 px']}
            onPick={(f) => {
              patch({ chatbotAvatar: toFile(f) })
              showPreview('chatbot')
            }}
            onClear={() => patch({ chatbotAvatar: { name: '', url: null } })}
          />
        </div>
      </Group>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Emails & documents                                                  */
/* ------------------------------------------------------------------ */

export function EmailsSection({ draft, patch }: SectionProps) {
  const navigate = useNavigate()
  const smsValid = /^[A-Za-z0-9]{3,11}$/.test(draft.smsSender)
  return (
    <div className="flex flex-col gap-6">
      <Group title="Email header" description="Wraps every email your company sends. Changes apply to all templates at once.">
        <div className="flex flex-wrap gap-6">
          <div>
            <FieldLabel>Header style</FieldLabel>
            <SegmentedToggle<HeaderStyle>
              aria-label="Header style"
              value={draft.headerStyle}
              onChange={(headerStyle) => patch({ headerStyle })}
              options={[
                { value: 'gradient', label: 'Gradient' },
                { value: 'solid', label: 'Solid colour' },
                { value: 'white', label: 'White' },
              ]}
            />
          </div>
          <div>
            <FieldLabel>Logo position</FieldLabel>
            <SegmentedToggle<LogoPosition>
              aria-label="Logo position"
              value={draft.logoPosition}
              onChange={(logoPosition) => patch({ logoPosition })}
              options={[
                { value: 'left', label: 'Left' },
                { value: 'centre', label: 'Centre' },
              ]}
            />
          </div>
        </div>
        <Hint>On a dark header your logo for dark backgrounds is used automatically.</Hint>

        <div className="mt-4">
          <Checkbox
            label="Use different colors for emails"
            checked={draft.customEmailColors}
            onChange={(e) => patch({ customEmailColors: e.target.checked })}
          />
        </div>
        {draft.customEmailColors ? (
          <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <ColorField
              label="Header colour 1"
              value={draft.headerColor1}
              placeholder={`${draft.gradientStart} (theme)`}
              disabled={draft.headerStyle === 'white'}
              onChange={(headerColor1) => patch({ headerColor1 })}
            />
            <ColorField
              label="Header colour 2"
              value={draft.headerColor2}
              placeholder={`${draft.gradientStop} (theme)`}
              disabled={draft.headerStyle !== 'gradient'}
              onChange={(headerColor2) => patch({ headerColor2 })}
            />
            <ColorField
              label="Button colour"
              value={draft.buttonColor}
              placeholder={`${draft.primary} (theme)`}
              onChange={(buttonColor) => patch({ buttonColor })}
              check={
                normalizeHex(draft.buttonColor)
                  ? { against: readableText(normalizeHex(draft.buttonColor)!), label: textLabel(normalizeHex(draft.buttonColor)!) }
                  : undefined
              }
            />
          </div>
        ) : (
          <Hint>Emails use your brand colors from the Colors tab.</Hint>
        )}
      </Group>

      <Group title="Email footer">
        <div className="flex flex-col gap-4">
          <Textarea
            label="Company address"
            rows={2}
            placeholder="e.g. 4th Floor, Prestige Tech Park, Bengaluru 560103, India"
            value={draft.address}
            onChange={(e) => patch({ address: e.target.value })}
          />
          <Input
            label="Privacy policy URL"
            type="url"
            placeholder="e.g. https://www.yourcompany.com/privacy"
            value={draft.privacyUrl}
            onChange={(e) => patch({ privacyUrl: e.target.value })}
          />
          <Textarea
            label="Footer note"
            rows={3}
            value={draft.footerNote}
            onChange={(e) => patch({ footerNote: e.target.value })}
            helperText="[COMPANY_NAME] is filled in. Outreach emails also get an unsubscribe line automatically."
          />
          <div className="rounded-lg border border-[var(--sx-neutral-200)] p-4">
            <Switch
              checked={draft.showSocial}
              onCheckedChange={(showSocial) => patch({ showSocial })}
              label="Show social icons in footer"
              description="Candidate emails only. Links are set under Logo & name."
            />
          </div>
          <p className="text-xs leading-relaxed text-[var(--sx-neutral-500)]">
            Team alerts use a shorter footer with a link to notification settings; invitations, password resets and approval requests say “Sent by SparXs on behalf of” your company.
          </p>
          <div>
            <Button type="button" variant="outline" size="sm" onClick={() => navigate('/settings/templates')}>
              Preview in templates
            </Button>
          </div>
        </div>
      </Group>

      <Group title="Documents and SMS" description="Your logo and colors on what candidates download or receive.">
        <div className="flex flex-col gap-3">
          <div className="rounded-lg border border-[var(--sx-neutral-200)] p-4">
            <Switch
              checked={draft.brandOfferLetters}
              onCheckedChange={(brandOfferLetters) => patch({ brandOfferLetters })}
              label="Offer letter header"
              description="Your logo and secondary color at the top of offer letters."
            />
          </div>
          <div className="rounded-lg border border-[var(--sx-neutral-200)] p-4">
            <Switch
              checked={draft.brandReports}
              onCheckedChange={(brandReports) => patch({ brandReports })}
              label="PDF report header"
              description="Candidate and interview reports you download or share."
            />
          </div>
          <Input
            label="SMS sender name"
            value={draft.smsSender}
            maxLength={11}
            onChange={(e) => patch({ smsSender: e.target.value.replace(/\s/g, '').toUpperCase() })}
            error={smsValid ? undefined : 'Use 3 to 11 letters or numbers, no spaces.'}
            helperText={smsValid ? 'Shown as the sender of text messages where the country allows it.' : undefined}
          />
        </div>
      </Group>

      <Group title="AI Copilot" description="The name and icon recruiters see on the AI Copilot button.">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_auto] sm:items-start">
          <Input
            label="AI Copilot name"
            value={draft.copilotName}
            maxLength={20}
            onChange={(e) => patch({ copilotName: e.target.value })}
          />
          <div>
            <FieldLabel>Icon</FieldLabel>
            <div className="flex gap-2" role="radiogroup" aria-label="AI Copilot icon">
              {(['sparkles', 'bot', 'wand'] as CopilotIcon[]).map((icon) => {
                const active = draft.copilotIcon === icon
                return (
                  <button
                    key={icon}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    aria-label={icon}
                    onClick={() => patch({ copilotIcon: icon })}
                    className={cn(
                      'inline-flex size-11 items-center justify-center rounded-md border transition-colors',
                      active
                        ? 'border-[var(--sx-neutral-900)] bg-[var(--sx-neutral-900)] text-white'
                        : 'border-[var(--sx-neutral-300)] bg-white text-[var(--sx-neutral-700)] hover:border-[var(--sx-neutral-900)]',
                    )}
                  >
                    <CopilotGlyph icon={icon} className="size-5" />
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </Group>
    </div>
  )
}
