import type { SettingsSectionId } from '../settingsNavConfig'
import { BillingCreditUsage } from './BillingCreditUsage'
import { BillingDetailsForm } from './BillingDetailsForm'
import { BillingInvoices } from './BillingInvoices'
import { BillingOverview } from './BillingOverview'
import { BillingPaymentMethods } from './BillingPaymentMethods'
import { BillingPlanCredits } from './BillingPlanCredits'
import { BillingSeatsLimits } from './BillingSeatsLimits'

/** Platform Administration → Billing & Payments. */
export function BillingPanel({ sectionId }: { sectionId: SettingsSectionId }) {
  switch (sectionId) {
    case 'billing-plan-credits':
      return <BillingPlanCredits />
    case 'billing-seats-limits':
      return <BillingSeatsLimits />
    case 'billing-credit-usage':
      return <BillingCreditUsage />
    case 'billing-payment-methods':
      return <BillingPaymentMethods />
    case 'billing-invoices':
      return <BillingInvoices />
    case 'billing-details':
      return <BillingDetailsForm />
    default:
      return <BillingOverview />
  }
}
