import { useState, type FormEvent } from 'react'
import { Input, SidePanel, toast } from '../../ui'
import {
  PROVIDER_TYPES,
  signInActions,
  type IdentityProvider,
  type ProviderTypeId,
} from '../../../data/signIn'
import { FormSelect, OutlineButton, PrimaryButton } from '../billing/shared'

type Field = 'domain' | 'clientId' | 'secret' | 'url'

function isHttpsUrl(value: string) {
  try {
    return new URL(value).protocol === 'https:'
  } catch {
    return false
  }
}

/** Side panel to connect an identity provider or change its connection. */
export function ProviderPanel({
  open,
  provider,
  providers,
  removeBlocked,
  onClose,
}: {
  open: boolean
  /** The provider being edited; null adds a new one */
  provider: IdentityProvider | null
  providers: IdentityProvider[]
  /** Why the provider can't be removed now, if it can't */
  removeBlocked?: string
  onClose: () => void
}) {
  const [type, setType] = useState<ProviderTypeId>(provider?.type ?? 'google')
  const [values, setValues] = useState<Record<Field, string>>({
    domain: provider?.domain ?? '',
    clientId: provider?.clientId ?? '',
    secret: '',
    url: provider?.url ?? '',
  })
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
  const isSaml = PROVIDER_TYPES[type].protocol === 'SAML 2.0'

  const field = (name: Field) => ({
    value: values[name],
    error: errors[name],
    onChange: (event: { target: { value: string } }) => {
      setValues((current) => ({ ...current, [name]: event.target.value }))
      setErrors((current) => ({ ...current, [name]: undefined }))
    },
  })

  function submit(event: FormEvent) {
    event.preventDefault()
    const domain = values.domain.trim().toLowerCase().replace(/^@/, '')
    const url = values.url.trim()
    const next: Partial<Record<Field, string>> = {}
    if (!/^([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/.test(domain)) next.domain = 'Enter a domain, such as company.com.'
    else if (providers.some((item) => item.id !== provider?.id && item.domain === domain))
      next.domain = 'Another provider already uses this domain.'
    if (!isHttpsUrl(url)) next.url = 'Enter a full address that starts with https://.'
    if (!isSaml && !values.clientId.trim()) next.clientId = 'Enter the client ID.'
    if (!isSaml && !provider && !values.secret.trim()) next.secret = 'Enter the client secret.'
    setErrors(next)
    if (Object.keys(next).length > 0) return

    // The secret is not kept in the browser
    const saved = { type, domain, url, clientId: isSaml ? '' : values.clientId.trim() }
    if (provider) {
      signInActions.editProvider(provider.id, saved)
      toast.success(
        domain === provider.domain ? 'Connection saved.' : `Connection saved. Verify ${domain} to use it.`,
        { title: PROVIDER_TYPES[type].label },
      )
    } else {
      signInActions.addProvider(saved)
      toast.success(`Added. Verify ${domain} to start using it.`, { title: PROVIDER_TYPES[type].label })
    }
    onClose()
  }

  function remove() {
    if (!provider) return
    signInActions.removeProvider(provider.id)
    toast.success(`Provider for ${provider.domain} removed.`, { title: PROVIDER_TYPES[provider.type].label })
    onClose()
  }

  return (
    <SidePanel
      open={open}
      onClose={onClose}
      title={provider ? 'Edit connection' : 'Add provider'}
      footer={
        <>
          <OutlineButton onClick={onClose}>Cancel</OutlineButton>
          <PrimaryButton type="submit" form="provider-form">
            {provider ? 'Save connection' : 'Add provider'}
          </PrimaryButton>
        </>
      }
    >
      <form id="provider-form" noValidate onSubmit={submit} className="flex flex-col gap-5">
        {provider ? (
          <div className="rounded-lg bg-white px-4 py-3 text-sm border border-line">
            <p className="font-semibold text-[var(--sx-neutral-900)]">{PROVIDER_TYPES[type].label}</p>
            <p className="mt-0.5 text-[var(--sx-neutral-600)]">{PROVIDER_TYPES[type].protocol}</p>
          </div>
        ) : (
          <FormSelect
            label="Provider"
            placeholder={null}
            value={type}
            options={Object.entries(PROVIDER_TYPES).map(([value, item]) => ({ value, label: item.label }))}
            onChange={(event) => {
              setType(event.target.value as ProviderTypeId)
              setErrors({})
            }}
          />
        )}
        <Input
          label="Email domain"
          requiredMark
          placeholder="company.com"
          autoComplete="off"
          helperText="People with this domain in their email sign in here."
          {...field('domain')}
        />
        <Input
          label={isSaml ? 'Metadata URL' : 'Issuer URL'}
          requiredMark
          type="url"
          placeholder="https://"
          autoComplete="off"
          helperText="Copy it from your provider’s admin page."
          {...field('url')}
        />
        {isSaml ? null : (
          <>
            <Input label="Client ID" requiredMark autoComplete="off" {...field('clientId')} />
            <Input
              label="Client secret"
              requiredMark={!provider}
              type="password"
              autoComplete="new-password"
              helperText={provider ? 'Leave empty to keep the current secret.' : undefined}
              {...field('secret')}
            />
          </>
        )}
        {provider ? (
          <div className="border-t border-[var(--sx-neutral-100)] pt-5">
            <OutlineButton
              className="[&&]:!border-[var(--sx-danger-200)] [&&]:!text-[var(--sx-danger-600)]"
              disabled={Boolean(removeBlocked)}
              onClick={remove}
            >
              Remove provider
            </OutlineButton>
            <p className="mt-2 text-xs text-[var(--sx-neutral-600)]">
              {removeBlocked ?? 'People on this domain will sign in with a password.'}
            </p>
          </div>
        ) : null}
      </form>
    </SidePanel>
  )
}
