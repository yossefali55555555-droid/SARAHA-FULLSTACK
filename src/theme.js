import { useCallback, useEffect, useState } from 'react'

const KEY = 'saraha.theme'
const query = () => window.matchMedia('(prefers-color-scheme: dark)')

function current() {
  const forced = document.documentElement.dataset.theme
  if (forced === 'dark' || forced === 'light') return forced
  return query().matches ? 'dark' : 'light'
}

export function useTheme() {
  const [theme, setTheme] = useState(current)

  useEffect(() => {
    const mq = query()
    const onChange = () => setTheme(current())
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const toggle = useCallback(() => {
    const next = current() === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    try {
      localStorage.setItem(KEY, next)
    } catch {
      /* التخزين مقفول */
    }
    setTheme(next)
  }, [])

  return { theme, toggle }
}
