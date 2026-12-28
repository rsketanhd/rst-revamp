import { FileText } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getMyDocumentCategories } from '../../data/myDocuments'
import { SectionHeading } from './SectionHeading'

/**
 * Categories that still have no file — extra section beyond the home mock.
 */
export function DocumentsToAdd() {
  const openCategories = getMyDocumentCategories().filter(
    (category) => category.documents.length === 0,
  )

  return (
    <section>
      <SectionHeading title="Documents to add" to="/my-documents" />
      <div className="rounded-xl border border-[var(--sx-neutral-200)] bg-white px-4 py-2 sm:px-5">
        {openCategories.length === 0 ? (
          <p className="py-4 text-sm text-[var(--sx-neutral-500)]">
            Every document category already has a file.
          </p>
        ) : (
          <ul>
            {openCategories.map((category) => (
              <li
                key={category.id}
                className="flex items-center justify-between gap-3 border-b border-[var(--sx-neutral-100)] py-3 last:border-b-0"
              >
                <span className="inline-flex min-w-0 items-center gap-3">
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[var(--sx-neutral-100)] text-[var(--sx-neutral-900)]">
                    <FileText className="size-4" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold leading-snug text-[var(--sx-neutral-900)]">
                      {category.label}
                    </span>
                    <span className="block text-xs text-[var(--sx-neutral-500)]">
                      Nothing uploaded yet
                    </span>
                  </span>
                </span>
                <Link
                  to="/my-documents"
                  className="shrink-0 text-xs font-semibold text-[var(--sx-neutral-900)] hover:underline"
                >
                  Upload
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
