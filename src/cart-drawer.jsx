import React, { useEffect, useRef, useState } from 'react'
import { m as motion, useReducedMotion } from 'framer-motion'
import { ShoppingBag, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button, Photo, Quantity } from './components'
import { formatPrice } from './catalogue'
import { cartQuote, describeLine } from './shopping'
import { useShopping } from './shopping-context'
import { GiftPreview, IceCreamPreview } from './builder-previews'

export function LineImage({ line, item, decorative = false }) {
  if (line.type === 'custom' || line.type === 'gift') {
    return <div className={`line-preview line-preview-${line.type}`} aria-hidden={decorative || undefined}>
      {line.type === 'custom' ? <IceCreamPreview custom={line.custom} /> : <GiftPreview gift={line.gift} />}
    </div>
  }
  return item?.image ? <Photo name={item.image} alt={decorative ? '' : item.alt} /> : <img src="/scoop.svg" width="64" height="64" alt={decorative ? '' : 'Archived item'} />
}

export function ShopEmpty({ icon: Icon = ShoppingBag, title, children }) {
  return <div className="wrap empty shop-empty"><Icon size={54} strokeWidth={1.4} aria-hidden="true" /><h2>{title}</h2><p>{children}</p><Button to="/menu">Explore Menu</Button></div>
}
export function CartLines({ lines, editable = false, drawer = false, snapshot = false, quote }) {
  const { state, dispatch, notify } = useShopping()
  return <ul className="cart-lines">{lines.map(line => {
    const current = describeLine(line)
    if (!current && !snapshot) return null
    const item = current ?? { name: line.slug.replaceAll('-', ' '), summary: 'Archived catalogue item' }
    const price = snapshot ? line.price : item.price
    const savings = line.type === 'product' && line.slug === quote?.dailySlug ? quote.dailyDiscount : 0
    return <li className="cart-line" key={line.id}>
      <LineImage line={line} item={current} />
      <div className="line-copy">
        <h3>{line.type === 'product' && current ? <Link to={'/product/' + line.slug}>{item.name}</Link> : item.name}</h3>
        <p>{item.summary}</p>
        {!item.available && !snapshot && <p className="error">Unavailable</p>}
        <strong>{formatPrice(price * line.quantity - savings)}</strong>{editable && <small>{formatPrice(price - savings / line.quantity)} each{Boolean(savings) && ' · Daily offer'}</small>}
        {editable && <div className="line-actions">
          {line.type !== 'product' && !drawer && <Link className="text-button" to={`${line.type === 'gift' ? '/gift-box-builder' : '/build-your-own'}?` + new URLSearchParams({ edit: line.id })}>{line.type === 'gift' ? 'Edit gift box' : 'Edit scoop'}</Link>}
          <button className="text-button" aria-label={`Remove ${item.name}`} onClick={event => {
            const row = event.currentTarget.closest('li')
            const next = row.nextElementSibling ?? row.previousElementSibling
            const target = next?.querySelector('.line-actions button') ?? row.closest('dialog')?.querySelector('.drawer-close') ?? document.querySelector('.section-line button')
            target?.focus()
            dispatch({ type: 'remove', id: line.id })
            const cleared = state.lines.length === 1 && [state.coupon && 'coupon', state.reward && 'reward'].filter(Boolean).join(' and ')
            notify(cleared ? `Removed from your cart. The empty cart’s ${cleared} was cleared. Your points are unchanged.` : 'Removed from your cart.')
          }}>Remove</button>
        </div>}
      </div>
      {editable ? <Quantity value={line.quantity} label={item.name + ' quantity'} onChange={quantity => dispatch({ type: 'quantity', id: line.id, quantity })} /> : <span className="line-qty">× {line.quantity}</span>}
    </li>
  })}</ul>
}
export function CartDrawer({ dialog, onClose }) {
  const { state, toast, day } = useShopping()
  const quote = cartQuote(state, 'pickup', day)
  const reduced = useReducedMotion()
  const closeButton = useRef(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const element = dialog.current
    const observer = new MutationObserver(() => setVisible(element.open))
    observer.observe(element, { attributes: true, attributeFilter: ['open'] })
    return () => observer.disconnect()
  }, [dialog])
  useEffect(() => {
    if (!visible) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeButton.current?.focus()
    return () => { document.body.style.overflow = previous }
  }, [visible])
  function cycleFocus(event) {
    if (event.key !== 'Tab') return
    const controls = [...event.currentTarget.querySelectorAll('button:not(:disabled), a[href]')]
    const first = controls[0]
    const last = controls.at(-1)
    if ((event.shiftKey && document.activeElement === first) || (!event.shiftKey && document.activeElement === last)) {
      event.preventDefault()
      const target = event.shiftKey ? last : first
      target?.focus()
    }
  }
  return <dialog className="cart-dialog" ref={dialog} aria-labelledby="drawer-title" onClose={onClose} onKeyDown={cycleFocus} onClick={event => { if (event.target === event.currentTarget) dialog.current.close() }}>
    {visible && <motion.div className="drawer-inner" initial={reduced ? false : { x: '100%', opacity: .8 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: .25, ease: 'easeOut' }} onClick={event => { if (event.target.closest('a')) dialog.current.close() }}>
      <header><div><div className="eyebrow">Sweet picks</div><h2 id="drawer-title">Your cart</h2></div><button ref={closeButton} className="icon-button drawer-close" aria-label="Close cart" onClick={() => dialog.current.close()}><X size={22} /></button></header>
      <div className="drawer-content">{state.lines.length ? <CartLines lines={state.lines} editable drawer quote={quote} /> : <ShopEmpty title="Room for a scoop.">Your cart is waiting for something sweet.</ShopEmpty>}</div>
      <div className="drawer-feedback" role="status" aria-atomic="true">{toast?.message.startsWith('Removed from your cart.') && toast.message}</div>
      {state.lines.length > 0 && <footer className="drawer-footer"><div><strong>Products after discounts</strong><strong>{formatPrice(quote.total)}</strong></div><div className="actions"><Button secondary to="/cart">View Cart</Button><Button to="/checkout">Checkout</Button></div></footer>}
    </motion.div>}
  </dialog>
}
