import { useEffect } from 'react'

const APP_TITLE = 'Recruitment SMART'

/** Sets the browser tab title while a page is open. */
export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = `${title} | ${APP_TITLE}`
    return () => {
      document.title = APP_TITLE
    }
  }, [title])
}
