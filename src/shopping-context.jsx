import React, { createContext, useContext, useEffect, useRef, useState } from 'react'
import { emptyShopping, loadShopping, saveShopping, shoppingReducer } from './shopping'

const ShoppingContext = createContext(null)
function localStorageOrNull() {
  try { return window.localStorage } catch { return null }
}
export function ShoppingProvider({ children }) {
  const [state, setState] = useState(() => loadShopping(localStorageOrNull()))
  const latest = useRef(state)
  const [toast, setToast] = useState(null)
  const [storageWarning, setStorageWarning] = useState(false)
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
    const next = shoppingReducer(current, action)
    if (next === current) return false
    latest.current = next
    setState(next)
    setStorageWarning(!saveShopping(localStorageOrNull(), next))
    return true
  }
  function placeOrder(fulfilment) {
    const id = 'DEMO-' + crypto.randomUUID()
    return dispatch({ type: 'order', id, date: new Date().toISOString(), fulfilment }) ? id : null
  }
  return <ShoppingContext.Provider value={{ state, dispatch, notify, placeOrder, storageWarning, toast }}>
    {children}
    <div className="shop-toast" role="status" aria-atomic="true">{toast && <span key={toast.message}>{toast.message}</span>}</div>
  </ShoppingContext.Provider>
}
const fallback = emptyShopping()
export function useShopping() {
  return useContext(ShoppingContext) ?? { state: fallback, dispatch: () => false, notify: () => {} }
}
