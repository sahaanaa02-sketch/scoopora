import React, { createContext, useContext, useEffect, useRef, useState } from 'react'
import { cartSignature, emptyShopping, quoteSignature, STORAGE_KEY } from './shopping'
import { localDateKey } from './engagement'
import { readShopping, refreshShopping, updateShopping, upgradeShopping } from './shopping-storage'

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
  const [record, setRecord] = useState(() => readShopping(localStorageOrNull()))
  const latest = useRef(record)
  const [toast, setToast] = useState(null)
  const day = useLocalDay()
  function publish(next) {
    if (next === latest.current) return
    latest.current = next
    setRecord(next)
  }
  useEffect(() => {
    publish(upgradeShopping(localStorageOrNull(), latest.current))
    function sync(event) {
      const storage = localStorageOrNull()
      if (event.storageArea === storage && (event.key === null || event.key === STORAGE_KEY)) publish(refreshShopping(storage, latest.current))
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])
  function notify(message) {
    setToast({ message })
  }
  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 3200)
    return () => clearTimeout(timer)
  }, [toast])
  function dispatch(action) {
    const result = updateShopping(localStorageOrNull(), latest.current, { day: localDateKey(), ...action })
    publish(result.record)
    return result.applied
  }
  async function placeOrder(fulfilment, quote, lines) {
    const id = 'DEMO-' + crypto.randomUUID()
    const submit = () => dispatch({
      type: 'order', id, date: new Date().toISOString(), fulfilment,
      expectedQuote: quoteSignature(quote), expectedCart: cartSignature(lines),
    }) ? id : null
    try {
      return navigator.locks ? await navigator.locks.request('scoopora.demo-checkout', submit) : submit()
    } catch {
      return null
    }
  }
  return <ShoppingContext.Provider value={{ state: record.state, dispatch, notify, placeOrder, storageMessage: record.message, storageWarning: record.unsaved, toast, day }}>
    {children}
    <div className="shop-toast" role="status" aria-atomic="true">{toast && <span key={toast.message}>{toast.message}</span>}</div>
  </ShoppingContext.Provider>
}
const fallback = emptyShopping()
export function useShopping() {
  return useContext(ShoppingContext) ?? { state: fallback, dispatch: () => false, notify: () => {} }
}
