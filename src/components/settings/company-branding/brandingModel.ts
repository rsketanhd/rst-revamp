/** Data model and defaults for the Company & Branding page. */

export type BrandFile = { name: string; url: string | null }

export type LogoSource = 'sparxs' | 'own'
export type SignInLeft = 'highlights' | 'color' | 'image'
export type HeaderStyle = 'gradient' | 'solid' | 'white'
export type LogoPosition = 'left' | 'centre'
export type Corners = 'square' | 'soft' | 'round'
export type MenuStyle = 'light' | 'dark' | 'brand'
export type CopilotIcon = 'sparkles' | 'bot' | 'wand'

export type BrandingTab =
  | 'company'
  | 'logo'
  | 'colors'
  | 'font'
  | 'sign-in'
  | 'candidate'
  | 'emails'

export type PreviewView = 'sign-in' | 'app' | 'careers' | 'chatbot' | 'email'

export type BrandingDraft = {
  // Company
  timezone: string
  careersDomain: string
  senderName: string
  senderEmail: string

  // Logo & name
  logoSource: LogoSource
  logoLight: BrandFile
  logoDark: BrandFile
  logoIcon: BrandFile
  favicon: BrandFile
  introVideo: BrandFile
  productName: string
  website: string
  facebook: string
  twitter: string
  youtube: string
  linkedin: string
  instagram: string

  // Colors
  primary: string
  secondary: string
  accent: string
  gradientStart: string
  gradientStop: string

  // Font & shape
  font: string
  corners: Corners
  menuStyle: MenuStyle

  // Sign-in page
  signInLeft: SignInLeft
  signInImage: BrandFile
  signInHeadline: string

  // Candidate pages
  brandCareers: boolean
  brandPortal: boolean
  brandInterviews: boolean
  brandChatbot: boolean
  chatbotName: string
  chatbotAvatar: BrandFile

  // Emails & documents
  headerStyle: HeaderStyle
  customEmailColors: boolean
  headerColor1: string
  headerColor2: string
  buttonColor: string
  logoPosition: LogoPosition
  address: string
  privacyUrl: string
  footerNote: string
  showSocial: boolean
  copilotName: string
  copilotIcon: CopilotIcon
  brandOfferLetters: boolean
  brandReports: boolean
  smsSender: string
}

export const NO_FILE: BrandFile = { name: '', url: null }

export const SPARXS_COLORS = {
  primary: '#E4472B',
  secondary: '#161616',
  accent: '#FBF8F2',
  gradientStart: '#F0633A',
  gradientStop: '#A92D17',
}

export const DEFAULT_FOOTER_NOTE =
  "You're receiving this email because you applied for or were considered for a role at [COMPANY_NAME]."

export const INITIAL_DRAFT: BrandingDraft = {
  timezone: 'Asia/Calcutta',
  careersDomain: '',
  senderName: 'rst10 Hiring Team',
  senderEmail: 'no-reply@sparxs.si',

  logoSource: 'own',
  logoLight: { name: 'rst10_logo.png', url: null },
  logoDark: NO_FILE,
  logoIcon: NO_FILE,
  favicon: NO_FILE,
  introVideo: NO_FILE,
  productName: 'rst10',
  website: '',
  facebook: '',
  twitter: '',
  youtube: '',
  linkedin: '',
  instagram: '',

  ...SPARXS_COLORS,

  font: 'DM Sans',
  corners: 'soft',
  menuStyle: 'light',

  signInLeft: 'highlights',
  signInImage: NO_FILE,
  signInHeadline: 'Screen and Interview Around the Clock',

  brandCareers: true,
  brandPortal: true,
  brandInterviews: false,
  brandChatbot: false,
  chatbotName: 'Jeeves',
  chatbotAvatar: NO_FILE,

  headerStyle: 'gradient',
  customEmailColors: false,
  headerColor1: '',
  headerColor2: '',
  buttonColor: '',
  logoPosition: 'left',
  address: '',
  privacyUrl: '',
  footerNote: DEFAULT_FOOTER_NOTE,
  showSocial: true,
  copilotName: 'AI Copilot',
  copilotIcon: 'sparkles',
  brandOfferLetters: true,
  brandReports: true,
  smsSender: 'RST10',
}

export const TIMEZONE_OPTIONS = [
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

/** Tested fonts. The CSS stack falls back to DM Sans when a font isn't installed. */
export const FONT_OPTIONS: Array<{ value: string; label: string; stack: string }> = [
  { value: 'DM Sans', label: 'DM Sans (SparXs default)', stack: "'DM Sans', system-ui, sans-serif" },
  { value: 'Inter', label: 'Inter', stack: "Inter, 'DM Sans', system-ui, sans-serif" },
  { value: 'Roboto', label: 'Roboto', stack: "Roboto, 'DM Sans', system-ui, sans-serif" },
  { value: 'Lato', label: 'Lato', stack: "Lato, 'DM Sans', system-ui, sans-serif" },
  { value: 'Source Sans 3', label: 'Source Sans 3', stack: "'Source Sans 3', 'Source Sans Pro', 'DM Sans', system-ui, sans-serif" },
  { value: 'Georgia', label: 'Georgia (serif)', stack: "Georgia, 'Times New Roman', serif" },
]

export function fontStack(font: string) {
  return FONT_OPTIONS.find((f) => f.value === font)?.stack ?? FONT_OPTIONS[0].stack
}

export const CORNER_RADIUS: Record<Corners, number> = {
  square: 2,
  soft: 8,
  round: 16,
}

export const TAB_OPTIONS: Array<{ value: BrandingTab; label: string }> = [
  { value: 'company', label: 'Company' },
  { value: 'logo', label: 'Logo & name' },
  { value: 'colors', label: 'Colors' },
  { value: 'font', label: 'Font & shape' },
  { value: 'sign-in', label: 'Sign-in page' },
  { value: 'candidate', label: 'Candidate pages' },
  { value: 'emails', label: 'Emails & documents' },
]

/** The preview each tab opens on. */
export const TAB_PREVIEW: Record<BrandingTab, PreviewView> = {
  company: 'email',
  logo: 'app',
  colors: 'app',
  font: 'app',
  'sign-in': 'sign-in',
  candidate: 'careers',
  emails: 'email',
}

export const PREVIEW_OPTIONS: Array<{ value: PreviewView; label: string }> = [
  { value: 'sign-in', label: 'Sign-in' },
  { value: 'app', label: 'Recruiter app' },
  { value: 'careers', label: 'Careers page' },
  { value: 'chatbot', label: 'Chatbot' },
  { value: 'email', label: 'Email' },
]

/** True when any field differs. Files compare by name and url. */
export function draftsDiffer(a: BrandingDraft, b: BrandingDraft) {
  return (Object.keys(a) as Array<keyof BrandingDraft>).some((key) => {
    const x = a[key]
    const y = b[key]
    if (typeof x === 'object' && x && typeof y === 'object' && y) {
      return (x as BrandFile).name !== (y as BrandFile).name || (x as BrandFile).url !== (y as BrandFile).url
    }
    return x !== y
  })
}

/** Which tabs hold changes compared with `base` (shows a dot on the tab). */
export const TAB_FIELDS: Record<BrandingTab, Array<keyof BrandingDraft>> = {
  company: ['timezone', 'careersDomain', 'senderName', 'senderEmail'],
  logo: [
    'logoSource', 'logoLight', 'logoDark', 'logoIcon', 'favicon', 'introVideo', 'productName',
    'website', 'facebook', 'twitter', 'youtube', 'linkedin', 'instagram',
  ],
  colors: ['primary', 'secondary', 'accent', 'gradientStart', 'gradientStop'],
  font: ['font', 'corners', 'menuStyle'],
  'sign-in': ['signInLeft', 'signInImage', 'signInHeadline'],
  candidate: ['brandCareers', 'brandPortal', 'brandInterviews', 'brandChatbot', 'chatbotName', 'chatbotAvatar'],
  emails: [
    'headerStyle', 'customEmailColors', 'headerColor1', 'headerColor2', 'buttonColor', 'logoPosition',
    'address', 'privacyUrl', 'footerNote', 'showSocial', 'copilotName', 'copilotIcon',
    'brandOfferLetters', 'brandReports', 'smsSender',
  ],
}

export function tabChanged(tab: BrandingTab, a: BrandingDraft, b: BrandingDraft) {
  return TAB_FIELDS[tab].some((key) => {
    const x = a[key]
    const y = b[key]
    if (typeof x === 'object' && x && typeof y === 'object' && y) {
      return (x as BrandFile).name !== (y as BrandFile).name || (x as BrandFile).url !== (y as BrandFile).url
    }
    return x !== y
  })
}
