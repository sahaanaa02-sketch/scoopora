import React, { createContext, useContext, useEffect, useRef, useState } from 'react'
import { emptyShopping, loadShopping, migrateShopping, saveShopping, shoppingReducer, quoteSignature } from './shopping'
import { localDateKey } from './engagement'

const ShoppingContext = createContext(null)
export function useLocalDay() {
  const [day, setDay] = useState(localDateKey)
  useEffect(() => {
    let timeout
    function refresh() {
      clearTimeout(timeout)
      const now = new Date()
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
      setDay(localDateKey(now))
      timeout = setTimeout(refresh, Math.min(midnight - now + 30, 30000))
    }
    refresh()
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => { clearTimeout(timeout); window.removeEventListener('focus', refresh); document.removeEventListener('visibilitychange', refresh) }
  }, [])
  return day
}
function localStorageOrNull() {
  try { return window.localStorage } catch { return null }
}
export function ShoppingProvider({ children }) {
  const [state, setState] = useState(() => loadShopping(localStorageOrNull()))
  const latest = useRef(state)
  const [toast, setToast] = useState(null)
  const [storageWarning, setStorageWarning] = useState(false)
  const day = useLocalDay()
  useEffect(() => { if (!migrateShopping(localStorageOrNull())) setStorageWarning(true) }, [])
  function notify(message) {
    setToast({ message })
  }
  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 3200)
    return () => clearTimeout(timer)
  }, [toast])
  function dispatch(action) {
    const current = latest.current
    const next = shoppingReducer(current, { day: localDateKey(), ...action })
    if (next === current) return false
    latest.current = next
    setState(next)
    setStorageWarning(!saveShopping(localStorageOrNull(), next))
    return true
  }
  function placeOrder(fulfilment, quote) {
    const id = 'DEMO-' + crypto.randomUUID()
    return dispatch({ type: 'order', id, date: new Date().toISOString(), fulfilment, expectedQuote: quoteSignature(quote) }) ? id : null
  }
  return <ShoppingContext.Provider value={{ state, dispatch, notify, placeOrder, storageWarning, toast, day }}>
    {children}
    <div className="shop-toast" role="status" aria-atomic="true">{toast && <span key={toast.message}>{toast.message}</span>}</div>
  </ShoppingContext.Provider>
}
const fallback = emptyShopping()
export function useShopping() {
  return useContext(ShoppingContext) ?? { state: fallback, dispatch: () => false, notify: () => {} }
}
