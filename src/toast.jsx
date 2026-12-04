import { createContext, useCallback, useContext, useRef, useState } from 'react'

const ToastContext = createContext(() => {})
export const useToast = () => useContext(ToastContext)

export function ToastProvider({ children }) {
  const [item, setItem] = useState(null)
  const timer = useRef()

  const toast = useCallback((message, tone = 'ok') => {
    clearTimeout(timer.current)
    setItem({ message, tone, id: Date.now() })
    timer.current = setTimeout(() => setItem(null), 3200)
  }, [])

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="toast-region" role="status" aria-live="polite">
        {item && (
          <div key={item.id} className={`toast toast-${item.tone}`}>
            {item.message}
          </div>
        )}
      </div>
    </ToastContext.Provider>
  )
}
