import { useSyncExternalStore } from 'react'

const QUERY = '(min-width: 768px)'

function subscribe(callback: () => void) {
  const mql = window.matchMedia(QUERY)
  mql.addEventListener('change', callback)
  return () => mql.removeEventListener('change', callback)
}

/** true at 768px and wider. Lets the result page render the side panel OR the bottom sheet, not both. */
export function useIsDesktop(): boolean {
  return useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => true)
}
