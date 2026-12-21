import logoUrl from '../assets/Logo.png'
import { BILLING_TODAY, formatBillingDate, formatMoney, type Invoice } from '../data/billing'
import { billingAddressLines, taxIdType } from '../data/billingCountries'

/* A4 in points. Positions below are measured from the top left corner. */
const PAGE_WIDTH = 595
const PAGE_HEIGHT = 842
const LEFT = 36
const RIGHT = PAGE_WIDTH - LEFT
const WIDTH = RIGHT - LEFT
const GAP = 10

const NAVY = '#2D2061'
const PURPLE = '#6D5BD0'
const INK = '#1A1A2E'
const MUTED = '#6B6B80'
const BORDER = '#E4E1EE'
const PALE = '#F7F6FA'
const LILAC = '#EFECFA'

const SELLER = {
  name: 'Recruitment Smart Technologies',
  address: ['2 Frederick Street', 'London WC1X 0ND', 'United Kingdom'],
}

/* ---------------------------------- Text ---------------------------------- */

type Font = 'regular' | 'bold' | 'mono'

const FONT_NAMES: Record<Font, string> = { regular: 'F1', bold: 'F2', mono: 'F3' }

/** Character widths of the built-in fonts, from space to "~", in 1/1000 em. */
const CHAR_WIDTHS = {
  regular:
    '278 278 355 556 556 889 667 191 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 278 278 584 584 584 556 1015 667 667 722 722 667 611 778 722 278 500 667 556 833 722 778 667 778 722 667 611 722 667 944 667 667 611 278 278 278 469 556 333 556 556 500 556 556 278 556 556 222 222 500 222 833 556 556 556 556 333 500 278 556 500 722 500 500 500 334 260 334 584',
  bold: '278 333 474 556 556 889 722 238 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 333 333 584 584 584 611 975 722 722 722 722 667 611 778 722 278 556 722 611 833 722 778 667 778 722 667 611 722 667 944 667 667 611 333 278 333 584 556 333 556 611 556 611 556 333 611 611 278 278 556 278 889 611 611 611 611 389 556 333 611 556 778 556 556 500 389 280 389 584',
}
const WIDTH_TABLES = {
  regular: CHAR_WIDTHS.regular.split(' ').map(Number),
  bold: CHAR_WIDTHS.bold.split(' ').map(Number),
}

function textWidth(text: string, size: number, font: Font): number {
  if (font === 'mono') return text.length * 0.6 * size
  const table = WIDTH_TABLES[font]
  return ([...text].reduce((sum, char) => sum + (table[char.charCodeAt(0) - 32] ?? 556), 0) * size) / 1000
}

/** The built-in PDF fonts only cover Latin characters; others print as "?". */
const pdfText = (text: string) =>
  text
    .replace(/[‘’]/g, "'")
    .replace(/[^\x20-\x7e\xa0-\xff–]/g, '?')
    .replace(/–/g, '\x96')
    .replace(/[\\()]/g, '\\$&')

type TextOptions = {
  size?: number
  font?: Font
  color?: string
  align?: 'left' | 'right'
  /** Longer text is cut off with "..." */
  maxWidth?: number
  spacing?: number
}

/** Text with its baseline at `y`. */
function text(
  value: string,
  x: number,
  y: number,
  { size = 10, font = 'regular', color = INK, align = 'left', maxWidth, spacing = 0 }: TextOptions = {},
): string {
  let shown = value
  while (maxWidth && textWidth(shown, size, font) > maxWidth) shown = `${shown.replace(/\.{3}$/, '').slice(0, -1)}...`
  const start = align === 'right' ? x - textWidth(shown, size, font) : x
  return `BT ${rgb(color)} rg ${spacing} Tc /${FONT_NAMES[font]} ${size} Tf ${num(start)} ${num(PAGE_HEIGHT - y)} Td (${pdfText(shown)}) Tj ET`
}

/* --------------------------------- Shapes --------------------------------- */

const num = (value: number) => value.toFixed(2)

/** "#RRGGBB" as three PDF numbers. */
const rgb = (hex: string) => [1, 3, 5].map((at) => (parseInt(hex.slice(at, at + 2), 16) / 255).toFixed(3)).join(' ')

/** Rounded box, filled and optionally outlined. */
function box(x: number, y: number, width: number, height: number, radius: number, fill: string, stroke?: string) {
  const top = PAGE_HEIGHT - y
  const bottom = top - height
  const right = x + width
  // Distance of the curve handles that makes a round corner
  const k = radius * 0.4477
  const point = (px: number, py: number) => `${num(px)} ${num(py)}`
  return [
    `${rgb(fill)} rg`,
    stroke ? `${rgb(stroke)} RG 0.8 w` : '',
    `${point(x + radius, top)} m`,
    `${point(right - radius, top)} l`,
    `${point(right - k, top)} ${point(right, top - k)} ${point(right, top - radius)} c`,
    `${point(right, bottom + radius)} l`,
    `${point(right, bottom + k)} ${point(right - k, bottom)} ${point(right - radius, bottom)} c`,
    `${point(x + radius, bottom)} l`,
    `${point(x + k, bottom)} ${point(x, bottom + k)} ${point(x, bottom + radius)} c`,
    `${point(x, top - radius)} l`,
    `${point(x, top - k)} ${point(x + k, top)} ${point(x + radius, top)} c`,
    stroke ? 'b' : 'f',
  ].join('\n')
}

const line = (x: number, y: number, right: number) =>
  `${rgb(BORDER)} RG 0.8 w ${num(x)} ${num(PAGE_HEIGHT - y)} m ${num(right)} ${num(PAGE_HEIGHT - y)} l S`

/* ---------------------------------- Page ---------------------------------- */

type Logo = { data: string; width: number; height: number }

const PAY_BUTTON = { width: 104, height: 36 }

function invoicePage(invoice: Invoice, logo: Logo) {
  const paid = invoice.status === 'paid'
  const date = formatBillingDate(invoice.date)
  const amountLabel = paid ? 'Amount paid' : 'Amount due'
  const out: string[] = []

  // Heading
  out.push(text('INVOICE', LEFT, 46, { size: 8.5, font: 'bold', color: PURPLE, spacing: 1.2 }))
  out.push(text(invoice.id, LEFT, 78, { size: 27, font: 'bold', color: NAVY }))
  const status = paid ? 'Paid' : invoice.date === BILLING_TODAY ? 'Due today' : 'Due'
  const statusColor = paid ? '#15803D' : '#92400E'
  out.push(box(LEFT, 92, textWidth(status, 9, 'bold') + 30, 19, 9.5, paid ? '#E7F8ED' : '#FDF0C8'))
  out.push(box(LEFT + 10, 99, 5, 5, 2.5, statusColor))
  out.push(text(status, LEFT + 20, 104.7, { size: 9, font: 'bold', color: statusColor }))
  const logoWidth = 170
  const logoHeight = (logoWidth * logo.height) / logo.width
  out.push(
    `q ${logoWidth} 0 0 ${num(logoHeight)} ${num(RIGHT - logoWidth)} ${num(PAGE_HEIGHT - 32 - logoHeight)} cm /Logo Do Q`,
  )

  // Number and dates
  const third = (WIDTH - GAP * 2) / 3
  const facts: Array<[string, string, Font]> = [
    ['Invoice number', invoice.id, 'mono'],
    ['Date of issue', date, 'bold'],
    [paid ? 'Date paid' : 'Date due', date, 'bold'],
  ]
  facts.forEach(([label, value, font], index) => {
    const x = LEFT + index * (third + GAP)
    out.push(box(x, 128, third, 50, 7, PALE))
    out.push(text(label, x + 13, 147, { size: 8.5, color: MUTED }))
    out.push(text(value, x + 13, 164, { size: 10.5, font }))
  })

  // From and Bill to
  const half = (WIDTH - GAP) / 2
  const { billTo } = invoice
  const taxType = billTo?.taxId ? taxIdType(billTo.taxType) : undefined
  const parties = [
    { label: 'FROM', name: SELLER.name, lines: SELLER.address },
    {
      label: 'BILL TO',
      name: billTo?.company ?? 'No billing details saved',
      lines: billTo
        ? [...billingAddressLines(billTo), ...(taxType ? [`${taxType.field}: ${billTo.taxId}`] : [])]
        : [],
    },
  ]
  const partyHeight = 60 + Math.max(...parties.map((party) => party.lines.length)) * 16
  parties.forEach((party, index) => {
    const x = LEFT + index * (half + GAP)
    const maxWidth = half - 32
    out.push(box(x, 200, half, partyHeight, 9, '#FFFFFF', BORDER))
    out.push(text(party.label, x + 16, 222, { size: 8.5, font: 'bold', color: PURPLE, spacing: 1 }))
    out.push(text(party.name, x + 16, 242, { size: 11, font: 'bold', maxWidth }))
    party.lines.forEach((item, row) =>
      out.push(text(item, x + 16, 259 + row * 16, { size: 9.5, color: MUTED, maxWidth })),
    )
  })

  // Amount
  const amountTop = 200 + partyHeight + 22
  const amount = formatMoney(invoice.amount)
  out.push(box(LEFT, amountTop, WIDTH, 112, 11, LILAC, '#D9D3F2'))
  out.push(text(`${amountLabel} · ${date}`, LEFT + 21, amountTop + 29, { size: 9.5, color: MUTED }))
  out.push(text(amount, LEFT + 21, amountTop + 66, { size: 32, font: 'bold', color: NAVY }))
  out.push(
    text('USD', LEFT + 29 + textWidth(amount, 32, 'bold'), amountTop + 66, { size: 14, font: 'bold', color: PURPLE }),
  )
  out.push(text(invoice.description, LEFT + 21, amountTop + 90, { size: 9.5, color: MUTED }))
  const button = { x: RIGHT - 21 - PAY_BUTTON.width, y: amountTop + 38 }
  if (!paid) {
    out.push(box(button.x, button.y, PAY_BUTTON.width, PAY_BUTTON.height, 8, NAVY))
    out.push(text('Pay online', button.x + 15, button.y + 22, { size: 11, font: 'bold', color: '#FFFFFF' }))
    // Arrow
    const tip = button.x + PAY_BUTTON.width - 15
    const middle = PAGE_HEIGHT - button.y - 18
    out.push(
      `1 1 1 RG 1.2 w ${num(tip - 9)} ${num(middle)} m ${num(tip)} ${num(middle)} l ${num(tip - 3.5)} ${num(middle + 3.5)} m ${num(tip)} ${num(middle)} l ${num(tip - 3.5)} ${num(middle - 3.5)} l S`,
    )
  }

  // Lines
  const tableTop = amountTop + 112 + 22
  const columns = { quantity: RIGHT - 178, unit: RIGHT - 94, amount: RIGHT - 11 }
  const head: TextOptions = { size: 8.5, font: 'bold', color: '#FFFFFF' }
  out.push(box(LEFT, tableTop, WIDTH, 27, 6, NAVY))
  out.push(text('DESCRIPTION', LEFT + 11, tableTop + 16.7, head))
  out.push(text('QTY', columns.quantity, tableTop + 16.7, { ...head, align: 'right' }))
  out.push(text('UNIT PRICE', columns.unit, tableTop + 16.7, { ...head, align: 'right' }))
  out.push(text('AMOUNT', columns.amount, tableTop + 16.7, { ...head, align: 'right' }))
  let y = tableTop + 27
  for (const item of invoice.lines) {
    out.push(text(item.title, LEFT + 11, y + 23, { size: 10.5, font: 'bold' }))
    out.push(text(item.hint, LEFT + 11, y + 37, { size: 8.5, color: MUTED }))
    out.push(text(String(item.quantity), columns.quantity, y + 30, { align: 'right' }))
    out.push(text(formatMoney(item.unitPrice), columns.unit, y + 30, { align: 'right' }))
    out.push(
      text(formatMoney(item.quantity * item.unitPrice), columns.amount, y + 30, { font: 'bold', align: 'right' }),
    )
    y += 52
    out.push(line(LEFT, y, RIGHT))
  }

  // Totals
  const totalsLeft = RIGHT - 245
  for (const label of ['Subtotal', 'Total']) {
    y += 25
    out.push(text(label, totalsLeft, y, { color: MUTED }))
    out.push(text(amount, RIGHT, y, { align: 'right' }))
  }
  out.push(line(totalsLeft, y + 11, RIGHT))
  out.push(box(totalsLeft, y + 20, 245, 36, 7, LILAC))
  out.push(text(amountLabel, totalsLeft + 11, y + 42, { size: 10.5, font: 'bold', color: NAVY }))
  out.push(text(`${amount} USD`, RIGHT - 11, y + 43, { size: 14, font: 'bold', color: NAVY, align: 'right' }))

  return {
    content: out.join('\n'),
    /** PDF rectangle of the Pay online button */
    payArea: paid
      ? null
      : [
          button.x,
          PAGE_HEIGHT - button.y - PAY_BUTTON.height,
          button.x + PAY_BUTTON.width,
          PAGE_HEIGHT - button.y,
        ].map(num),
  }
}

/* ---------------------------------- File ---------------------------------- */

/** The logo as a JPEG on white, which a PDF can hold as it is. */
async function loadLogo(): Promise<Logo> {
  const image = new Image()
  image.src = logoUrl
  await image.decode()
  const canvas = document.createElement('canvas')
  canvas.width = image.naturalWidth
  canvas.height = image.naturalHeight
  const context = canvas.getContext('2d')!
  context.fillStyle = '#FFFFFF'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(image, 0, 0)
  return {
    data: atob(canvas.toDataURL('image/jpeg', 0.95).split(',')[1]),
    width: canvas.width,
    height: canvas.height,
  }
}

/** Builds a PDF with one page per invoice. "Pay online" on a due invoice opens `payUrl`. */
export async function buildInvoicePdf(invoices: Invoice[], payUrl: string): Promise<Uint8Array<ArrayBuffer>> {
  const logo = await loadLogo()
  const font = (name: string) =>
    `<< /Type /Font /Subtype /Type1 /BaseFont /${name} /Encoding /WinAnsiEncoding >>`
  const pageId = (index: number) => 7 + index * 2
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    `<< /Type /Pages /Count ${invoices.length} /Kids [${invoices.map((_, index) => `${pageId(index)} 0 R`).join(' ')}] >>`,
    font('Helvetica'),
    font('Helvetica-Bold'),
    font('Courier-Bold'),
    `<< /Type /XObject /Subtype /Image /Width ${logo.width} /Height ${logo.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${logo.data.length} >>\nstream\n${logo.data}\nendstream`,
    ...invoices.flatMap((invoice, index) => {
      const { content, payArea } = invoicePage(invoice, logo)
      const link = payArea
        ? ` /Annots [<< /Type /Annot /Subtype /Link /Border [0 0 0] /Rect [${payArea.join(' ')}] /A << /S /URI /URI (${pdfText(payUrl)}) >> >>]`
        : ''
      return [
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> /XObject << /Logo 6 0 R >> >> /Contents ${pageId(index) + 1} 0 R${link} >>`,
        `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
      ]
    }),
  ]

  let pdf = '%PDF-1.4\n'
  const offsets = objects.map((body, index) => {
    const offset = pdf.length
    pdf += `${index + 1} 0 obj\n${body}\nendobj\n`
    return offset
  })
  const xref = pdf.length
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`
  pdf += offsets.map((offset) => `${String(offset).padStart(10, '0')} 00000 n \n`).join('')
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`

  // Every character is one byte
  return Uint8Array.from(pdf, (char) => char.charCodeAt(0))
}
