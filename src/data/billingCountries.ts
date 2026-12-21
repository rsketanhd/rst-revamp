import type { BillingDetails } from './billing'

/** Address and tax ID fields for each country on the Billing details form. */
export type TaxIdType = {
  value: string
  label: string
  /** Label of the number field */
  field: string
  pattern: RegExp
  example: string
}

export type BillingCountry = {
  code: string
  name: string
  cityLabel: string
  regionLabel?: string
  postcodeLabel?: string
  taxTypes: TaxIdType[]
}

export const BILLING_COUNTRIES: BillingCountry[] = [
  {
    code: 'AU',
    name: 'Australia',
    cityLabel: 'Suburb or city',
    regionLabel: 'State',
    postcodeLabel: 'Postcode',
    taxTypes: [{ value: 'au-abn', label: 'Australian Business Number', field: 'ABN', pattern: /^\d{11}$/, example: '12345678912' }],
  },
  {
    code: 'CA',
    name: 'Canada',
    cityLabel: 'City',
    regionLabel: 'Province',
    postcodeLabel: 'Postal code',
    taxTypes: [{ value: 'ca-gst', label: 'GST/HST number', field: 'GST/HST number', pattern: /^\d{9}RT\d{4}$/, example: '123456789RT0001' }],
  },
  {
    code: 'DE',
    name: 'Germany',
    cityLabel: 'Town or city',
    postcodeLabel: 'Postcode',
    taxTypes: [{ value: 'de-vat', label: 'EU VAT number', field: 'VAT number', pattern: /^DE\d{9}$/, example: 'DE123456789' }],
  },
  {
    code: 'IN',
    name: 'India',
    cityLabel: 'Town or city',
    regionLabel: 'State',
    postcodeLabel: 'PIN code',
    taxTypes: [{ value: 'in-gst', label: 'Indian GST number', field: 'GSTIN', pattern: /^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z\d]Z[A-Z\d]$/, example: '12ABCDE3456F1Z5' }],
  },
  {
    code: 'SG',
    name: 'Singapore',
    cityLabel: 'City',
    postcodeLabel: 'Postal code',
    taxTypes: [{ value: 'sg-gst', label: 'Singapore GST number', field: 'GST number', pattern: /^M\d{8}[A-Z]$/, example: 'M12345678X' }],
  },
  {
    code: 'AE',
    name: 'United Arab Emirates',
    cityLabel: 'City',
    regionLabel: 'Emirate',
    taxTypes: [{ value: 'ae-trn', label: 'UAE tax registration number', field: 'TRN', pattern: /^\d{15}$/, example: '123456789012345' }],
  },
  {
    code: 'GB',
    name: 'United Kingdom',
    cityLabel: 'Town or city',
    postcodeLabel: 'Postcode',
    taxTypes: [{ value: 'gb-vat', label: 'UK VAT number', field: 'VAT number', pattern: /^GB(\d{9}|\d{12})$/, example: 'GB123456789' }],
  },
  {
    code: 'US',
    name: 'United States',
    cityLabel: 'City',
    regionLabel: 'State',
    postcodeLabel: 'ZIP code',
    taxTypes: [{ value: 'us-ein', label: 'US EIN', field: 'EIN', pattern: /^\d{2}-\d{7}$/, example: '12-3456789' }],
  },
]

export const billingCountry = (code: string) => BILLING_COUNTRIES.find((country) => country.code === code)

export const taxIdType = (value: string) =>
  BILLING_COUNTRIES.flatMap((country) => country.taxTypes).find((type) => type.value === value)

/** Address as it is printed on an invoice, one entry per line. */
export function billingAddressLines(details: BillingDetails): string[] {
  return [
    details.address,
    details.address2,
    [details.city, details.region, details.postcode].filter(Boolean).join(' '),
    billingCountry(details.country)?.name ?? '',
  ].filter(Boolean)
}
