import { Link, useLocation } from 'react-router-dom'
import { BrandLogo } from '../components/auth'
import { isAuthenticated } from '../lib/auth'
import { usePageTitle } from '../lib/usePageTitle'

const linkClass =
  'inline-flex h-11 items-center justify-center rounded-control px-5 text-sm font-medium transition-colors'

/** Shown for any address that does not match a page. */
export function NotFoundPage() {
  const { pathname } = useLocation()
  const signedIn = isAuthenticated()
  usePageTitle('Page not found')

  return (
    <main className="flex h-full w-full flex-col items-center justify-center overflow-y-auto bg-surface px-6 py-10 text-center">
      <BrandLogo />
      <h1 className="mt-8 text-[1.75rem] font-bold tracking-tight text-brand-800">
        Page not found
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
        We couldn&apos;t find{' '}
        <span className="break-all font-medium text-ink">{pathname}</span>. The
        address may be mistyped, or the page may have moved.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          to={signedIn ? '/dashboard' : '/login'}
          className={`${linkClass} bg-brand-800 text-white hover:bg-brand-900`}
        >
          {signedIn ? 'Go to Dashboard' : 'Go to Sign in'}
        </Link>
        {signedIn ? (
          <Link
            to="/jobs"
            className={`${linkClass} border border-line text-ink hover:bg-surface-soft`}
          >
            View Jobs
          </Link>
        ) : null}
      </div>
    </main>
  )
}
