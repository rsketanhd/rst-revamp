import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  Check,
  ExternalLink,
  Info,
  Lock,
  RotateCcw,
  Upload,
  X,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Logo } from 'sparxs-ui'
import { cn } from '../../lib/cn'
import { Button, Input, SegmentedToggle, Select, Switch, Textarea, Tooltip } from '../ui'
import { fieldLabelClass } from '../ui/fieldStyles'
import { SettingsBlock, SettingsPanel } from './SettingsPanel'

/* ------------------------------------------------------------------ */
/* Static data                                                         */
/* ------------------------------------------------------------------ */

const TIMEZONE_OPTIONS = [
  'Asia/Calcutta',
  'Asia/Dubai',
  'Asia/Singapore',
  'Asia/Tokyo',
  'Australia/Sydney',
  'Europe/London',
  'Europe/Berlin',
  'Europe/Paris',
  'America/New_York',
  'America/Chicago',
  'America/Los_Angeles',
  'UTC',
]

const LANGUAGE_OPTIONS = ['English (Default)']

const EMAIL_TEMPLATE_OPTIONS = [
  'Application / Candidate · Job Application Confirmation',
  'Interview / Candidate · Interview Invitation',
  'Offer / Candidate · Offer Letter',
  'Outreach / Candidate · Talent Pool Outreach',
]

const DEFAULT_PRODUCT_COLORS = {
  primary: '#161616',
  accent: '#E4472B',
  secondary: '#FBF8F2',
}

const DEFAULT_FOOTER_NOTE =
  "You're receiving this email because you applied for or were considered for a role at [COMPANY_NAME]."

type LogoSource = 'sparxs' | 'own'
type SignInLeft = 'highlights' | 'color' | 'image'
type PreviewTab = 'sign-in' | 'side-menu' | 'browser-tab'
type HeaderStyle = 'gradient' | 'solid' | 'white'
type LogoPosition = 'left' | 'centre'
type PreviewDevice = 'desktop' | 'mobile'

type BrandingState = {
  logoSource: LogoSource
  logoName: string
  videoName: string
  productName: string
  signInLeft: SignInLeft
  website: string
  facebook: string
  twitter: string
  youtube: string
  linkedin: string
}

type ThemeState = {
  gradientStart: string
  gradientStop: string
  primary: string
  accent: string
  secondary: string
}

type EmailState = {
  headerStyle: HeaderStyle
  headerColor1: string
  headerColor2: string
  logoPosition: LogoPosition
  buttonColor: string
  address: string
  privacyUrl: string
  footerNote: string
  instagram: string
  showSocial: boolean
}

const INITIAL_BRANDING: BrandingState = {
  logoSource: 'own',
  logoName: 'rst10_logo.png',
  videoName: '',
  productName: 'rst10',
  signInLeft: 'highlights',
  website: '',
  facebook: '',
  twitter: '',
  youtube: '',
  linkedin: '',
}

const INITIAL_THEME: ThemeState = {
  gradientStart: '#F0633A',
  gradientStop: '#A92D17',
  ...DEFAULT_PRODUCT_COLORS,
}

const INITIAL_EMAIL: EmailState = {
  headerStyle: 'gradient',
  headerColor1: '',
  headerColor2: '',
  logoPosition: 'left',
  buttonColor: '',
  address: '',
  privacyUrl: '',
  footerNote: DEFAULT_FOOTER_NOTE,
  instagram: '',
  showSocial: true,
}

/** True when two flat state objects hold different values. */
function isChanged<T extends object>(a: T, b: T) {
  return (Object.keys(a) as Array<keyof T>).some((key) => a[key] !== b[key])
}

/* ------------------------------------------------------------------ */
/* Panel                                                               */
/* ------------------------------------------------------------------ */

/**
 * Platform Administration › Company & Branding — company metadata, login host,
 * region, branding (logo, sign-in page), theme colours and the email wrapper.
 */
export function CompanyBrandingPanel() {
  const navigate = useNavigate()
  const [timezone, setTimezone] = useState('Asia/Calcutta')

  const [savedBranding, setSavedBranding] = useState(INITIAL_BRANDING)
  const [branding, setBranding] = useState(INITIAL_BRANDING)
  const [logoUrl, setLogoUrl] = useState<string | null>(null)
  const [previewTab, setPreviewTab] = useState<PreviewTab>('sign-in')

  const [savedTheme, setSavedTheme] = useState(INITIAL_THEME)
  const [theme, setTheme] = useState(INITIAL_THEME)

  const [savedEmail, setSavedEmail] = useState(INITIAL_EMAIL)
  const [email, setEmail] = useState(INITIAL_EMAIL)
  const [emailTemplate, setEmailTemplate] = useState(EMAIL_TEMPLATE_OPTIONS[0])
  const [device, setDevice] = useState<PreviewDevice>('desktop')

  const logoInputRef = useRef<HTMLInputElement>(null)
  const videoInputRef = useRef<HTMLInputElement>(null)

  const brandingDirty = isChanged(branding, savedBranding)
  const themeDirty = isChanged(theme, savedTheme)
  const emailDirty = isChanged(email, savedEmail)

  useEffect(() => {
    return () => {
      if (logoUrl) URL.revokeObjectURL(logoUrl)
    }
  }, [logoUrl])

  function patchBranding(patch: Partial<BrandingState>) {
    setBranding((prev) => ({ ...prev, ...patch }))
  }
  function patchTheme(patch: Partial<ThemeState>) {
    setTheme((prev) => ({ ...prev, ...patch }))
  }
  function patchEmail(patch: Partial<EmailState>) {
    setEmail((prev) => ({ ...prev, ...patch }))
  }

  const productName = branding.productName.trim() || 'SparXs'
  const showOwnLogo = branding.logoSource === 'own' && Boolean(branding.logoName)
  const logoNode = (
    <BrandMark
      own={showOwnLogo}
      imageUrl={logoUrl}
      name={productName}
    />
  )

  return (
    <SettingsPanel
      eyebrow="Platform Administration"
      title="Company Details & Profile Branding"
      description="Maintain your core enterprise metadata parameters, specify product language localization, check live license count, and tweak branding criteria."
    >
      {/* A. Company Details */}
      <SettingsBlock title="Company Details">
        <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2 xl:grid-cols-5">
          <DetailField label="Company Phone Contact" value="—" />
          <DetailField label="Domain Identifier" value="recruitmentsmart.com" />
          <DetailField label="Corporate Website" value="—" />
          <DetailField label="Registered On Date" value="10 Oct 2026" />
          <DetailField label="Total Active Licenses Registered" value="53 seats" />
        </dl>
      </SettingsBlock>

      {/* B. Custom Domain */}
      <SettingsBlock title="Custom Domain Config">
        <div className="max-w-2xl">
          <ReadOnlyField
            label="Platform Login Host"
            value="https://rst10-dev.sparxs.si"
          />
          <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-[var(--sx-neutral-500)]">
            <Lock className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
            Managed at provisioning — not editable here
          </p>
        </div>
      </SettingsBlock>

      {/* C. Region & Language */}
      <SettingsBlock title="Region & Product Language">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div>
            <Select
              label="Company Timezone"
              options={TIMEZONE_OPTIONS}
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
            />
            <Hint>
              Job expiry dates follow this timezone: a job stays open on the
              careers page and in the candidate portal until the end of its
              expiry date here.
            </Hint>
          </div>
          <div>
            <Select
              label="Default Product Language Localization"
              options={LANGUAGE_OPTIONS}
              value="English (Default)"
              onChange={() => undefined}
              disabled
            />
            <Hint>
              The selected language governs AI powered scribing alerts,
              dashboard navigation tables, and default client side notification
              templates. Additional languages coming soon.
            </Hint>
          </div>
        </div>
      </SettingsBlock>

      {/* D. Manage Branding */}
      <SettingsBlock
        title="Manage Branding"
        description="One logo for the sign-in page, the side menu, the browser tab and your emails. SparXs is shown until you upload your own."
        trailing={
          <Tooltip
            content="Branding applies to everyone in your company. Changes show after you save."
            side="bottom"
            align="end"
            maxWidth={260}
          >
            <span
              tabIndex={0}
              aria-label="About branding"
              className="inline-flex size-7 items-center justify-center rounded-full text-[var(--sx-neutral-500)] hover:text-[var(--sx-neutral-900)]"
            >
              <Info className="size-4" strokeWidth={1.75} />
            </span>
          </Tooltip>
        }
        footer={
          <Button
            type="button"
            disabled={!brandingDirty}
            onClick={() => setSavedBranding(branding)}
          >
            Save branding links
          </Button>
        }
      >
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          {/* Left: controls */}
          <div className="flex min-w-0 flex-col gap-5">
            <div>
              <FieldLabel>Logo</FieldLabel>
              <SegmentedToggle<LogoSource>
                aria-label="Logo source"
                value={branding.logoSource}
                onChange={(logoSource) => patchBranding({ logoSource })}
                options={[
                  { value: 'sparxs', label: 'SparXs' },
                  { value: 'own', label: 'Your logo' },
                ]}
              />
              <Hint>
                Your logo is used on the white sign-in page, on the side menu
                color and in your email header.
              </Hint>
            </div>

            <div
              className={cn(
                'grid grid-cols-1 gap-4 md:grid-cols-2',
                branding.logoSource === 'sparxs' && 'opacity-60',
              )}
            >
              <FileUploadCard
                label="Company Logo"
                fileName={branding.logoName}
                inputRef={logoInputRef}
                accept="image/png,image/jpeg"
                disabled={branding.logoSource === 'sparxs'}
                onPick={(file) => {
                  setLogoUrl(URL.createObjectURL(file))
                  patchBranding({ logoName: file.name })
                }}
                onClear={() => {
                  setLogoUrl(null)
                  patchBranding({ logoName: '' })
                }}
                notes={[
                  'Max 5MB · PNG, JPG',
                  'Preferred 242 × 64 px',
                  'Transparent background preferred',
                  'Keep the logo mark on the left: the collapsed menu and the browser tab show the left part of this logo.',
                ]}
              />
              <FileUploadCard
                label="Intro Video"
                fileName={branding.videoName}
                inputRef={videoInputRef}
                accept="video/mp4,video/webm"
                onPick={(file) => patchBranding({ videoName: file.name })}
                onClear={() => patchBranding({ videoName: '' })}
                notes={[
                  'Max 100MB · MP4, WEBM',
                  '1080p or lower recommended',
                  'Used in candidate-facing emails',
                ]}
              />
            </div>

            <Input
              label="Product Name"
              value={branding.productName}
              onChange={(e) => patchBranding({ productName: e.target.value })}
              helperText="Shown in the browser tab in place of SparXs."
            />

            <div className="rounded-lg border border-[var(--sx-neutral-200)] bg-[var(--sx-neutral-50)] p-4">
              <Switch
                checked
                disabled
                onCheckedChange={() => undefined}
                label="Show “Powered by SparXs”"
                description="Shown with your own logo on the sign-in page, in the side menu and in emails. It cannot be turned off for your company."
              />
            </div>

            <div className="border-t border-[var(--sx-neutral-100)] pt-5">
              <h4 className="text-sm font-bold text-[var(--sx-neutral-900)]">
                Sign-in page
              </h4>
              <div className="mt-3">
                <FieldLabel>Left side of the sign-in page</FieldLabel>
                <SegmentedToggle<SignInLeft>
                  aria-label="Left side of the sign-in page"
                  value={branding.signInLeft}
                  onChange={(signInLeft) => patchBranding({ signInLeft })}
                  options={[
                    { value: 'highlights', label: 'Product highlights' },
                    { value: 'color', label: 'Color only' },
                    { value: 'image', label: 'Your image' },
                  ]}
                  className="max-w-full overflow-x-auto"
                />
                <Hint>
                  {branding.signInLeft === 'highlights'
                    ? 'The rotating product highlights shown today.'
                    : branding.signInLeft === 'color'
                      ? 'A plain panel in your primary color.'
                      : 'Upload a picture to fill the left side.'}
                </Hint>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <SocialUrlField
                label="Corporate Website"
                placeholder="e.g. https://www.yourcompany.com"
                value={branding.website}
                onChange={(website) => patchBranding({ website })}
                icon={<ExternalLink className="size-4 text-[var(--sx-neutral-600)]" strokeWidth={1.75} />}
              />
              <SocialUrlField
                label="Facebook"
                placeholder="e.g. https://www.facebook.com/yourcompany"
                value={branding.facebook}
                onChange={(facebook) => patchBranding({ facebook })}
                icon={<BrandIconFacebook />}
              />
              <SocialUrlField
                label="Twitter(X)"
                placeholder="e.g. https://x.com/yourcompany"
                value={branding.twitter}
                onChange={(twitter) => patchBranding({ twitter })}
                icon={<BrandIconX />}
              />
              <SocialUrlField
                label="YouTube"
                placeholder="e.g. https://www.youtube.com/@yourcompany"
                value={branding.youtube}
                onChange={(youtube) => patchBranding({ youtube })}
                icon={<BrandIconYoutube />}
              />
              <SocialUrlField
                label="LinkedIn"
                placeholder="e.g. https://www.linkedin.com/company/yourcompany"
                value={branding.linkedin}
                onChange={(linkedin) => patchBranding({ linkedin })}
                icon={<BrandIconLinkedIn />}
              />
            </div>
          </div>

          {/* Right: live preview */}
          <div className="min-w-0">
            <div className="rounded-lg border border-[var(--sx-neutral-200)] bg-[var(--sx-neutral-50)] p-4 xl:sticky xl:top-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-[var(--sx-neutral-900)]">
                    Preview
                  </span>
                  <StatusChip saved={!brandingDirty} />
                </div>
                <SegmentedToggle<PreviewTab>
                  aria-label="Preview"
                  value={previewTab}
                  onChange={setPreviewTab}
                  options={[
                    { value: 'sign-in', label: 'Sign-in page' },
                    { value: 'side-menu', label: 'Side menu' },
                    { value: 'browser-tab', label: 'Browser tab' },
                  ]}
                  className="max-w-full overflow-x-auto"
                />
              </div>

              <div className="overflow-hidden rounded-md border border-[var(--sx-neutral-200)] bg-white">
                {previewTab === 'sign-in' ? (
                  <SignInPreview
                    left={branding.signInLeft}
                    theme={theme}
                    logo={logoNode}
                    showPoweredBy={showOwnLogo}
                  />
                ) : previewTab === 'side-menu' ? (
                  <SideMenuPreview
                    theme={theme}
                    logo={logoNode}
                    showPoweredBy={showOwnLogo}
                  />
                ) : (
                  <BrowserTabPreview
                    name={productName}
                    own={showOwnLogo}
                    imageUrl={logoUrl}
                  />
                )}
              </div>

              <p className="mt-3 text-xs leading-relaxed text-[var(--sx-neutral-500)]">
                Shown with your Theme &amp; Appearance colors below. The general
                sign-in page, before a company is chosen, always shows SparXs.
                The email preview is under Email Header &amp; Footer.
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
            </div>
          </div>
        </div>
      </SettingsBlock>

      {/* E. Theme & Appearance */}
      <SettingsBlock
        title="Theme & Appearance"
        footer={
          <Button
            type="button"
            disabled={!themeDirty}
            onClick={() => setSavedTheme(theme)}
          >
            Save
          </Button>
        }
      >
        <div className="flex flex-col gap-6">
          <div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <ColorField
                label="Gradient Start Color"
                value={theme.gradientStart}
                onChange={(gradientStart) => patchTheme({ gradientStart })}
              />
              <ColorField
                label="Gradient Stop Color"
                value={theme.gradientStop}
                onChange={(gradientStop) => patchTheme({ gradientStop })}
              />
            </div>
            <div
              className="mt-4 flex h-11 items-center gap-2 rounded-md px-4 text-sm font-semibold text-white"
              style={{
                backgroundImage: `linear-gradient(90deg, ${safeHex(theme.gradientStart)}, ${safeHex(theme.gradientStop)})`,
              }}
              aria-label="Gradient preview"
            >
              <SparkIcon />
              AI Copilot
            </div>
            <Hint>
              The gradient is used on AI Copilot, highlighted headers and the
              gradient email header.
            </Hint>
          </div>

          <div className="border-t border-[var(--sx-neutral-100)] pt-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-bold text-[var(--sx-neutral-900)]">
                    Product Colors
                  </h4>
                  <NewChip />
                </div>
                <p className="mt-0.5 text-xs leading-relaxed text-[var(--sx-neutral-500)]">
                  Colors of the sign-in page and the recruiter app for everyone
                  in your company. The SparXs colors are used until you change
                  them.
                </p>
              </div>
              <button
                type="button"
                onClick={() => patchTheme(DEFAULT_PRODUCT_COLORS)}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--sx-text-brand)] hover:underline"
              >
                <RotateCcw className="size-3.5" strokeWidth={2} aria-hidden="true" />
                Reset to default
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <ColorField
                label="Primary"
                value={theme.primary}
                onChange={(primary) => patchTheme({ primary })}
              />
              <ColorField
                label="Accent"
                value={theme.accent}
                onChange={(accent) => patchTheme({ accent })}
              />
              <ColorField
                label="Secondary"
                value={theme.secondary}
                onChange={(secondary) => patchTheme({ secondary })}
              />
            </div>

            <div
              className="mt-4 flex flex-wrap items-center gap-3 rounded-md border border-[var(--sx-neutral-200)] p-3"
              style={{ backgroundColor: safeHex(theme.secondary) }}
            >
              <span
                className="inline-flex h-8 items-center rounded-full px-4 text-sm font-semibold text-white"
                style={{ backgroundColor: safeHex(theme.primary) }}
              >
                Jobs
              </span>
              <span className="inline-flex h-8 items-center rounded-full px-4 text-sm font-medium text-[var(--sx-neutral-700)]">
                Candidates
              </span>
              <span
                className="ml-auto inline-flex h-8 items-center rounded-md px-4 text-xs font-bold tracking-wide text-white"
                style={{ backgroundColor: safeHex(theme.accent) }}
              >
                SAVE
              </span>
            </div>
            <Hint>
              Primary colors the selected menu item and dark surfaces, Accent
              colors the main buttons, and Secondary is the soft background
              behind menus and cards.
            </Hint>
          </div>
        </div>
      </SettingsBlock>

      {/* F. Email Header & Footer */}
      <SettingsBlock
        title="Email Header & Footer"
        trailing={<NewChip />}
        description="Wraps every email your company sends. Changes apply to all templates at once. The logo and social links come from Manage Branding above."
      >
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          {/* Left: settings */}
          <div className="flex min-w-0 flex-col gap-5">
            <div>
              <FieldLabel>Header style</FieldLabel>
              <SegmentedToggle<HeaderStyle>
                aria-label="Header style"
                value={email.headerStyle}
                onChange={(headerStyle) => patchEmail({ headerStyle })}
                options={[
                  { value: 'gradient', label: 'Gradient' },
                  { value: 'solid', label: 'Solid colour' },
                  { value: 'white', label: 'White' },
                ]}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <ColorField
                label="Header colour 1"
                value={email.headerColor1}
                placeholder={`${theme.gradientStart} (theme)`}
                disabled={email.headerStyle === 'white'}
                onChange={(headerColor1) => patchEmail({ headerColor1 })}
              />
              <ColorField
                label="Header colour 2"
                value={email.headerColor2}
                placeholder={`${theme.gradientStop.toLowerCase()} (theme)`}
                disabled={email.headerStyle !== 'gradient'}
                onChange={(headerColor2) => patchEmail({ headerColor2 })}
              />
            </div>

            <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2">
              <div>
                <FieldLabel>Logo position</FieldLabel>
                <SegmentedToggle<LogoPosition>
                  aria-label="Logo position"
                  value={email.logoPosition}
                  onChange={(logoPosition) => patchEmail({ logoPosition })}
                  options={[
                    { value: 'left', label: 'Left' },
                    { value: 'centre', label: 'Centre' },
                  ]}
                />
              </div>
              <ColorField
                label="Button colour"
                value={email.buttonColor}
                placeholder={`${theme.accent} (theme)`}
                onChange={(buttonColor) => patchEmail({ buttonColor })}
              />
            </div>
            <p className="-mt-2 text-xs text-[var(--sx-neutral-500)]">
              Empty colours follow your theme (Theme &amp; Appearance).
            </p>

            <Textarea
              label="Company address"
              rows={2}
              placeholder="e.g. 4th Floor, Prestige Tech Park, Bengaluru 560103, India"
              value={email.address}
              onChange={(e) => patchEmail({ address: e.target.value })}
            />

            <Input
              label="Privacy policy URL"
              type="url"
              placeholder="e.g. https://www.yourcompany.com/privacy"
              value={email.privacyUrl}
              onChange={(e) => patchEmail({ privacyUrl: e.target.value })}
            />

            <Textarea
              label="Footer note"
              rows={3}
              value={email.footerNote}
              onChange={(e) => patchEmail({ footerNote: e.target.value })}
              helperText="[COMPANY_NAME] is filled in. Outreach emails also get an unsubscribe line automatically."
            />

            <SocialUrlField
              label="Instagram URL"
              placeholder="e.g. https://www.instagram.com/yourcompany"
              value={email.instagram}
              onChange={(instagram) => patchEmail({ instagram })}
              icon={<BrandIconInstagram />}
              helperText="Facebook, X (Twitter), LinkedIn and YouTube links are set in Manage Branding. Only filled links show as icons."
            />

            <div className="rounded-lg border border-[var(--sx-neutral-200)] p-4">
              <Switch
                checked={email.showSocial}
                onCheckedChange={(showSocial) => patchEmail({ showSocial })}
                label="Show social icons in footer"
                description="Candidate emails only."
              />
            </div>

            <p className="rounded-md bg-[var(--sx-neutral-50)] p-3 text-xs leading-relaxed text-[var(--sx-neutral-600)]">
              Team alerts use a shorter footer with a link to notification
              settings; invitations, password resets and approval requests say
              “Sent by SparXs on behalf of” your company.
            </p>

            <div className="flex flex-wrap items-center justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/settings/templates')}
              >
                Preview in templates
              </Button>
              <Button
                type="button"
                disabled={!emailDirty}
                onClick={() => setSavedEmail(email)}
              >
                Save email header &amp; footer
              </Button>
            </div>
          </div>

          {/* Right: email preview */}
          <div className="min-w-0">
            <div className="rounded-lg border border-[var(--sx-neutral-200)] bg-[var(--sx-neutral-50)] p-4 xl:sticky xl:top-4">
              <div className="mb-3 flex flex-wrap items-end gap-3">
                <div className="min-w-0 flex-1">
                  <Select
                    label="Template"
                    options={EMAIL_TEMPLATE_OPTIONS}
                    value={emailTemplate}
                    onChange={(e) => setEmailTemplate(e.target.value)}
                  />
                </div>
                <SegmentedToggle<PreviewDevice>
                  aria-label="Preview device"
                  value={device}
                  onChange={setDevice}
                  options={[
                    { value: 'desktop', label: 'Desktop' },
                    { value: 'mobile', label: 'Mobile' },
                  ]}
                  className="mb-1"
                />
              </div>
              <EmailPreview
                email={email}
                theme={theme}
                device={device}
                productName={productName}
                logo={logoNode}
                socials={{
                  facebook: branding.facebook,
                  twitter: branding.twitter,
                  linkedin: branding.linkedin,
                  youtube: branding.youtube,
                  instagram: email.instagram,
                }}
              />
            </div>
          </div>
        </div>
      </SettingsBlock>
    </SettingsPanel>
  )
}

/* ------------------------------------------------------------------ */
/* Small pieces                                                        */
/* ------------------------------------------------------------------ */

function FieldLabel({ children }: { children: ReactNode }) {
  return (
    <p className={cn(fieldLabelClass, 'mb-1.5')}>
      {children}
    </p>
  )
}

function Hint({ children }: { children: ReactNode }) {
  return (
    <p className="mt-2 text-xs leading-relaxed text-[var(--sx-neutral-500)]">
      {children}
    </p>
  )
}

function NewChip() {
  return (
    <span className="inline-flex h-5 items-center rounded-full bg-[var(--sx-bg-selected)] px-2 text-[11px] font-semibold text-[var(--sx-text-brand)]">
      New
    </span>
  )
}

function StatusChip({ saved }: { saved: boolean }) {
  return saved ? (
    <span className="inline-flex h-5 items-center gap-1 rounded-full bg-[var(--sx-success-50,#ecfdf3)] px-2 text-[11px] font-semibold text-[var(--sx-success-700,#027a48)]">
      <Check className="size-3" strokeWidth={2.5} aria-hidden="true" />
      Saved
    </span>
  ) : (
    <span className="inline-flex h-5 items-center rounded-full bg-[var(--sx-neutral-100)] px-2 text-[11px] font-semibold text-[var(--sx-neutral-700)]">
      Unsaved changes
    </span>
  )
}

function DetailField({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs font-medium text-[var(--sx-neutral-500)]">{label}</dt>
      <dd className="mt-1 truncate text-sm font-semibold text-[var(--sx-neutral-900)]">
        {value}
      </dd>
    </div>
  )
}

function ReadOnlyField({ label, value }: { label: string; value: string }) {
  const id = useId()
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className={fieldLabelClass}>
        {label}
      </label>
      <input
        id={id}
        type="text"
        readOnly
        value={value}
        className="h-11 w-full rounded-md border border-[var(--sx-neutral-200)] bg-[var(--sx-neutral-50)] px-3 text-sm text-[var(--sx-neutral-700)] outline-none"
      />
    </div>
  )
}

function FileUploadCard({
  label,
  fileName,
  accept,
  notes,
  inputRef,
  disabled,
  onPick,
  onClear,
}: {
  label: string
  fileName: string
  accept: string
  notes: string[]
  inputRef: React.RefObject<HTMLInputElement | null>
  disabled?: boolean
  onPick: (file: File) => void
  onClear: () => void
}) {
  const id = useId()
  return (
    <div className="flex flex-col rounded-lg border border-dashed border-[var(--sx-neutral-300)] bg-white p-4">
      <p className="text-xs font-semibold text-[var(--sx-neutral-900)]">
        {label}
        {fileName ? (
          <span className="font-medium text-[var(--sx-success-700,#027a48)]"> · uploaded</span>
        ) : null}
      </p>
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={accept}
        className="sr-only"
        disabled={disabled}
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) onPick(file)
          e.target.value = ''
        }}
      />
      <div className="mt-3 flex min-w-0 flex-wrap items-center gap-3">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
        >
          <Upload className="size-4" strokeWidth={1.75} aria-hidden="true" />
          {fileName ? 'Replace' : 'Choose File'}
        </Button>
        {fileName ? (
          <span className="inline-flex min-w-0 max-w-full items-center gap-1 text-sm text-[var(--sx-neutral-700)]">
            <span className="truncate">{fileName}</span>
            <button
              type="button"
              disabled={disabled}
              onClick={onClear}
              aria-label={`Remove ${label}`}
              className="inline-flex size-6 shrink-0 items-center justify-center rounded text-[var(--sx-neutral-500)] hover:bg-[var(--sx-neutral-100)] hover:text-[var(--sx-neutral-900)]"
            >
              <X className="size-3.5" strokeWidth={2} />
            </button>
          </span>
        ) : (
          <span className="text-sm text-[var(--sx-neutral-500)]">No file chosen</span>
        )}
      </div>
      <ul className="mt-3 list-disc space-y-0.5 pl-4 text-[11px] leading-relaxed text-[var(--sx-neutral-500)]">
        {notes.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>
    </div>
  )
}

function SocialUrlField({
  label,
  value,
  placeholder,
  onChange,
  icon,
  helperText,
}: {
  label: string
  value: string
  placeholder?: string
  onChange: (value: string) => void
  icon: ReactNode
  helperText?: string
}) {
  const id = useId()
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className={fieldLabelClass}>
        {label}
      </label>
      <div className="flex h-11 overflow-hidden rounded-md border border-[var(--sx-neutral-300)] bg-white focus-within:border-[var(--sx-neutral-900)] focus-within:ring-2 focus-within:ring-[var(--sx-neutral-900)]/10">
        <span className="inline-flex w-11 shrink-0 items-center justify-center border-r border-[var(--sx-neutral-200)] bg-[var(--sx-neutral-50)]">
          {icon}
        </span>
        <input
          id={id}
          type="url"
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className="min-w-0 flex-1 border-0 bg-white px-3 text-sm text-[var(--sx-neutral-900)] outline-none placeholder:text-[var(--sx-neutral-400)]"
        />
      </div>
      {helperText ? (
        <p className="text-xs leading-relaxed text-[var(--sx-neutral-500)]">{helperText}</p>
      ) : null}
    </div>
  )
}

function ColorField({
  label,
  value,
  placeholder,
  disabled,
  onChange,
}: {
  label: string
  value: string
  placeholder?: string
  disabled?: boolean
  onChange: (value: string) => void
}) {
  const id = useId()
  const swatch = value || (placeholder ? placeholder.split(' ')[0] : '')
  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', disabled && 'opacity-50')}>
      <label htmlFor={id} className={fieldLabelClass}>
        {label}
      </label>
      <div className="flex h-11 items-stretch overflow-hidden rounded-md border border-[var(--sx-neutral-300)] bg-white focus-within:border-[var(--sx-neutral-900)] focus-within:ring-2 focus-within:ring-[var(--sx-neutral-900)]/10">
        <label
          className={cn(
            'relative inline-flex w-11 shrink-0 items-center justify-center border-r border-[var(--sx-neutral-200)]',
            disabled ? 'cursor-not-allowed' : 'cursor-pointer',
          )}
        >
          <span
            className="size-7 rounded border border-[var(--sx-neutral-200)]"
            style={{ backgroundColor: safeHex(swatch) }}
            aria-hidden="true"
          />
          <input
            type="color"
            disabled={disabled}
            value={safeHex(swatch)}
            onChange={(e) => onChange(e.target.value.toUpperCase())}
            className="absolute inset-0 cursor-pointer opacity-0 disabled:cursor-not-allowed"
            aria-label={`${label} picker`}
          />
        </label>
        <input
          id={id}
          type="text"
          value={value}
          disabled={disabled}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className="min-w-0 flex-1 border-0 bg-white px-3 font-mono text-sm text-[var(--sx-neutral-900)] outline-none placeholder:font-sans placeholder:text-[var(--sx-neutral-400)] disabled:cursor-not-allowed"
          spellCheck={false}
        />
      </div>
    </div>
  )
}

/** Returns a valid #RRGGBB, or a neutral fallback for incomplete input. */
function safeHex(value: string, fallback = '#E4472B') {
  const trimmed = value.trim()
  if (/^#[0-9A-Fa-f]{6}$/.test(trimmed)) return trimmed
  if (/^#[0-9A-Fa-f]{3}$/.test(trimmed)) {
    const [, r, g, b] = trimmed
    return `#${r}${r}${g}${g}${b}${b}`
  }
  return fallback
}

/** Readable text colour (black or white) for a background. */
function textOn(hex: string) {
  const h = safeHex(hex).slice(1)
  const r = parseInt(h.slice(0, 2), 16)
  const g = parseInt(h.slice(2, 4), 16)
  const b = parseInt(h.slice(4, 6), 16)
  return (r * 299 + g * 587 + b * 114) / 1000 > 150 ? '#161616' : '#FFFFFF'
}

/* ------------------------------------------------------------------ */
/* Previews                                                            */
/* ------------------------------------------------------------------ */

function BrandMark({
  own,
  imageUrl,
  name,
  compact = false,
}: {
  own: boolean
  imageUrl: string | null
  name: string
  compact?: boolean
}) {
  if (!own) return <Logo height={compact ? 18 : 22} />
  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={`${name} logo`}
        className={cn('w-auto object-contain', compact ? 'h-5' : 'h-6')}
      />
    )
  }
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="inline-flex size-6 items-center justify-center rounded-md bg-[var(--sx-neutral-900)] text-[11px] font-bold text-white">
        {name.charAt(0).toUpperCase()}
      </span>
      <span className="text-sm font-bold text-[var(--sx-neutral-900)]">{name}</span>
    </span>
  )
}

function PoweredBy({ dark = false }: { dark?: boolean }) {
  return (
    <span
      className={cn(
        'text-[10px] font-medium',
        dark ? 'text-white/70' : 'text-[var(--sx-neutral-500)]',
      )}
    >
      Powered by SparXs
    </span>
  )
}

function SignInPreview({
  left,
  theme,
  logo,
  showPoweredBy,
}: {
  left: SignInLeft
  theme: ThemeState
  logo: ReactNode
  showPoweredBy: boolean
}) {
  const primary = safeHex(theme.primary, '#161616')
  const accent = safeHex(theme.accent)
  const leftStyle =
    left === 'image'
      ? {
          backgroundImage: `linear-gradient(135deg, ${primary}cc, ${primary}66), repeating-linear-gradient(45deg, #ffffff22 0 12px, transparent 12px 24px)`,
          backgroundColor: primary,
        }
      : { backgroundColor: primary }

  return (
    <div className="grid min-h-[280px] grid-cols-[1fr_1.1fr] text-left">
      <div className="flex flex-col justify-end p-5" style={leftStyle}>
        {left === 'highlights' ? (
          <>
            <p className="text-sm font-bold leading-snug sm:text-lg" style={{ color: textOn(primary) }}>
              Screen and Interview Around the Clock
            </p>
            <p className="mt-1.5 text-[11px] leading-relaxed" style={{ color: textOn(primary), opacity: 0.7 }}>
              AI screening and interviews that keep working after hours.
            </p>
            <div className="mt-3 flex gap-1.5" aria-hidden="true">
              <span className="h-1 w-5 rounded-full" style={{ backgroundColor: accent }} />
              <span className="h-1 w-2 rounded-full bg-white/40" />
              <span className="h-1 w-2 rounded-full bg-white/40" />
            </div>
          </>
        ) : left === 'image' ? (
          <p className="text-[11px] font-medium text-white/80">Your image</p>
        ) : null}
      </div>
      <div className="flex flex-col justify-center gap-2.5 p-5">
        <div className="mb-1 flex flex-col items-start gap-1">
          {logo}
          {showPoweredBy ? <PoweredBy /> : null}
        </div>
        <p className="text-sm font-bold text-[var(--sx-neutral-900)]">Sign in</p>
        <span className="h-7 rounded border border-[var(--sx-neutral-200)] bg-white" />
        <span className="h-7 rounded border border-[var(--sx-neutral-200)] bg-white" />
        <span
          className="mt-1 inline-flex h-7 items-center justify-center rounded text-[11px] font-semibold"
          style={{ backgroundColor: accent, color: textOn(accent) }}
        >
          Sign in
        </span>
      </div>
    </div>
  )
}

function SideMenuPreview({
  theme,
  logo,
  showPoweredBy,
}: {
  theme: ThemeState
  logo: ReactNode
  showPoweredBy: boolean
}) {
  const primary = safeHex(theme.primary, '#161616')
  const secondary = safeHex(theme.secondary, '#FBF8F2')
  const items = ['Dashboard', 'Jobs', 'Candidates', 'Talent CRM', 'Reports']
  return (
    <div className="flex min-h-[280px]">
      <div
        className="flex w-48 shrink-0 flex-col gap-1 border-r border-[var(--sx-neutral-200)] p-3"
        style={{ backgroundColor: secondary }}
      >
        <div className="mb-3 px-2 pt-1">{logo}</div>
        {items.map((item) => {
          const active = item === 'Jobs'
          return (
            <span
              key={item}
              className="rounded-md px-2.5 py-1.5 text-xs font-medium"
              style={
                active
                  ? { backgroundColor: primary, color: textOn(primary) }
                  : { color: '#404040' }
              }
            >
              {item}
            </span>
          )
        })}
        <div className="mt-auto px-2 pb-1">{showPoweredBy ? <PoweredBy /> : null}</div>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4" aria-hidden="true">
        <span className="h-3 w-24 rounded bg-[var(--sx-neutral-200)]" />
        <span className="h-16 rounded bg-[var(--sx-neutral-100)]" />
        <span className="h-16 rounded bg-[var(--sx-neutral-100)]" />
      </div>
    </div>
  )
}

function BrowserTabPreview({
  name,
  own,
  imageUrl,
}: {
  name: string
  own: boolean
  imageUrl: string | null
}) {
  return (
    <div className="min-h-[280px] bg-[var(--sx-neutral-100)] p-4">
      <div className="flex items-end gap-1">
        <div className="flex h-9 max-w-[240px] items-center gap-2 rounded-t-lg bg-white px-3 shadow-sm">
          <span className="inline-flex size-4 shrink-0 items-center justify-center overflow-hidden rounded-sm bg-[var(--sx-neutral-900)] text-[9px] font-bold text-white">
            {own && imageUrl ? (
              <img src={imageUrl} alt="" className="h-4 max-w-none object-cover object-left" />
            ) : own ? (
              name.charAt(0).toUpperCase()
            ) : (
              'S'
            )}
          </span>
          <span className="truncate text-xs font-medium text-[var(--sx-neutral-900)]">
            Jobs | {own ? name : 'SparXs'}
          </span>
          <X className="size-3 shrink-0 text-[var(--sx-neutral-400)]" aria-hidden="true" />
        </div>
        <div className="flex h-8 items-center px-3 text-xs text-[var(--sx-neutral-500)]">
          New tab
        </div>
      </div>
      <div className="flex h-9 items-center rounded-b-lg rounded-tr-lg bg-white px-3 text-xs text-[var(--sx-neutral-500)]">
        rst10-dev.sparxs.si/jobs
      </div>
      <p className="mt-4 text-xs leading-relaxed text-[var(--sx-neutral-500)]">
        The browser tab shows the left part of your logo and the product name.
      </p>
    </div>
  )
}

function EmailPreview({
  email,
  theme,
  device,
  productName,
  logo,
  socials,
}: {
  email: EmailState
  theme: ThemeState
  device: PreviewDevice
  productName: string
  logo: ReactNode
  socials: Record<'facebook' | 'twitter' | 'linkedin' | 'youtube' | 'instagram', string>
}) {
  const c1 = safeHex(email.headerColor1 || theme.gradientStart)
  const c2 = safeHex(email.headerColor2 || theme.gradientStop)
  const button = safeHex(email.buttonColor || theme.accent)
  const headerStyle =
    email.headerStyle === 'gradient'
      ? { backgroundImage: `linear-gradient(90deg, ${c1}, ${c2})` }
      : email.headerStyle === 'solid'
        ? { backgroundColor: c1 }
        : { backgroundColor: '#FFFFFF', borderBottom: '1px solid var(--sx-neutral-200)' }
  const footerNote = (email.footerNote || DEFAULT_FOOTER_NOTE).replaceAll(
    '[COMPANY_NAME]',
    productName,
  )
  const filledSocials = useMemo(
    () =>
      (Object.entries(socials) as Array<[keyof typeof socials, string]>).filter(
        ([, url]) => url.trim(),
      ),
    [socials],
  )

  return (
    <div className="flex justify-center overflow-hidden rounded-md border border-[var(--sx-neutral-200)] bg-[var(--sx-neutral-100)] p-3 sm:p-4">
      <div
        className={cn(
          'w-full overflow-hidden rounded-md bg-white shadow-sm transition-[max-width] duration-300',
          device === 'mobile' ? 'max-w-[360px]' : 'max-w-[600px]',
        )}
      >
        <div
          className={cn(
            'flex items-center px-5 py-4',
            email.logoPosition === 'centre' ? 'justify-center' : 'justify-start',
          )}
          style={headerStyle}
        >
          <span
            className={cn(
              'inline-flex rounded-md px-2.5 py-1.5',
              email.headerStyle !== 'white' && 'bg-white',
            )}
          >
            {logo}
          </span>
        </div>

        <div className="space-y-3 px-5 py-5 text-[13px] leading-relaxed text-[var(--sx-neutral-800)]">
          <p>Hi Priya Sharma,</p>
          <p>
            Thank you for applying for the Senior Java Developer role at{' '}
            {productName}. We&apos;ve received your application and our hiring
            team will review it.
          </p>
          <dl className="rounded-md bg-[var(--sx-neutral-50)] p-3 text-xs">
            {[
              ['Job', 'Senior Java Developer'],
              ['Reference', 'REQ-0042'],
              ['Location', 'Bengaluru, India'],
              ['Employment type', 'Full time'],
            ].map(([k, v]) => (
              <div key={k} className="flex gap-2 py-0.5">
                <dt className="w-28 shrink-0 text-[var(--sx-neutral-500)]">{k}</dt>
                <dd className="font-medium text-[var(--sx-neutral-900)]">{v}</dd>
              </div>
            ))}
          </dl>
          <p>
            <span className="font-semibold">What happens next:</span> if your
            experience matches what we&apos;re looking for, we&apos;ll contact
            you about the next steps.
          </p>
          <span
            className="inline-flex min-h-9 items-center rounded-md px-4 py-2 text-xs font-semibold"
            style={{ backgroundColor: button, color: textOn(button) }}
          >
            Check your application status at any time
          </span>
          <p>
            Best regards,
            <br />
            The {productName} hiring team
          </p>
        </div>

        <div className="space-y-2 border-t border-[var(--sx-neutral-200)] bg-[var(--sx-neutral-50)] px-5 py-4 text-center text-[11px] leading-relaxed text-[var(--sx-neutral-500)]">
          <p className="text-xs font-semibold text-[var(--sx-neutral-900)]">{productName}</p>
          {email.address.trim() ? <p>{email.address}</p> : null}
          {email.showSocial && filledSocials.length ? (
            <div className="flex justify-center gap-2" aria-label="Social links">
              {filledSocials.map(([key]) => (
                <span key={key} className="inline-flex size-5 items-center justify-center">
                  {SOCIAL_ICONS[key]}
                </span>
              ))}
            </div>
          ) : null}
          <p>{footerNote}</p>
          {email.privacyUrl.trim() ? (
            <p className="underline">Privacy policy</p>
          ) : null}
          <PoweredBy />
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Icons                                                               */
/* ------------------------------------------------------------------ */

function SparkIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 2l1.9 5.6L19.5 9.5l-5.6 1.9L12 17l-1.9-5.6L4.5 9.5l5.6-1.9L12 2zm7 12l.9 2.6 2.6.9-2.6.9L19 21l-.9-2.6-2.6-.9 2.6-.9L19 14z"
      />
    </svg>
  )
}

function BrandIconFacebook() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
      <circle cx="12" cy="12" r="12" fill="#1877F2" />
      <path
        fill="#fff"
        d="M13.2 18.5v-5.7h1.9l.3-2.2h-2.2V9.3c0-.6.2-1.1 1.1-1.1h1.2V6.1c-.2 0-.9-.1-1.8-.1-1.8 0-3 1.1-3 3v1.6H8.6v2.2h2.1v5.7h2.5z"
      />
    </svg>
  )
}

function BrandIconX() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-3.5 text-[var(--sx-neutral-900)]"
      aria-hidden="true"
    >
      <path
        fill="currentColor"
        d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.727-8.835L1.254 2.25H8.08l4.253 5.622L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77z"
      />
    </svg>
  )
}

function BrandIconYoutube() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
      <path
        fill="#FF0000"
        d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.5 31.5 0 0 0 0 12a31.5 31.5 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.5 31.5 0 0 0 24 12a31.5 31.5 0 0 0-.5-5.8z"
      />
      <path fill="#fff" d="M9.75 15.02V8.98L15.5 12l-5.75 3.02z" />
    </svg>
  )
}

function BrandIconLinkedIn() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
      <rect width="24" height="24" rx="3" fill="#0A66C2" />
      <path
        fill="#fff"
        d="M7.1 9.7H4.9V19h2.2V9.7zM6 5a1.3 1.3 0 1 0 0 2.6A1.3 1.3 0 0 0 6 5zm12.2 7.3c0-2.4-1.3-3.5-3-3.5-1.4 0-2 .8-2.3 1.3V9.7H11c0 .5 0 8.3 0 8.3h2.1v-4.6c0-.3 0-.5.1-.7.2-.5.6-1 1.4-1 1 0 1.4.7 1.4 1.8V19h2.2v-4.7z"
      />
    </svg>
  )
}

function BrandIconInstagram() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
      <defs>
        <linearGradient id="ig-grad" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#FEDA75" />
          <stop offset="0.35" stopColor="#FA7E1E" />
          <stop offset="0.65" stopColor="#D62976" />
          <stop offset="1" stopColor="#4F5BD5" />
        </linearGradient>
      </defs>
      <rect width="24" height="24" rx="6" fill="url(#ig-grad)" />
      <rect x="6" y="6" width="12" height="12" rx="3.5" fill="none" stroke="#fff" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="2.8" fill="none" stroke="#fff" strokeWidth="1.8" />
      <circle cx="16.1" cy="7.9" r="1" fill="#fff" />
    </svg>
  )
}

const SOCIAL_ICONS: Record<'facebook' | 'twitter' | 'linkedin' | 'youtube' | 'instagram', ReactNode> = {
  facebook: <BrandIconFacebook />,
  twitter: <BrandIconX />,
  linkedin: <BrandIconLinkedIn />,
  youtube: <BrandIconYoutube />,
  instagram: <BrandIconInstagram />,
}
