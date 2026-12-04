import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { Check, Heart, ShoppingBag, X } from 'lucide-react'
import { formatPrice, getProduct } from './catalogue'
import { Button, Photo, ProductCard, Quantity } from './components'
import { cartQuote, COUPONS, DELIVERY_FEE, describeLine, normalizeCoupon, REWARDS, validateCheckout } from './shopping'
import { useShopping } from './shopping-context'

export const methodNames = { pickup: 'Store pickup', delivery: 'Home delivery' }
export const orderDate = date => new Intl.DateTimeFormat('en-LK', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Colombo' }).format(new Date(date))
const demoNotice = 'This is a portfolio demonstration. No real order will be placed, no payment will be collected, and no products will be delivered.'
function ShopHeading({ label, title, children }) {
  return <section className="page-title shop-title"><div className="wrap"><div className="eyebrow">{label}</div><h1>{title}</h1>{children && <p>{children}</p>}</div></section>
}
function ShopEmpty({ icon: Icon = ShoppingBag, title, children }) {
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
      {item.image ? <Photo name={item.image} alt={item.alt} /> : current ? <Photo name="rainbow" alt="Three scoops in a waffle cone" /> : <img src="/scoop.svg" alt="" />}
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
export function MoneySummary({ summary }) {
  return <dl className="money-list order-money">
    <div><dt>Subtotal</dt><dd>{formatPrice(summary.subtotal)}</dd></div>
    <div><dt>{summary.dailyDiscount ? 'Daily scoop discount' : summary.rewardDiscount ? 'Scoop Rewards discount' : 'Discount'}</dt><dd>{summary.discount ? '−' : ''}{formatPrice(summary.discount)}</dd></div>
    <div><dt>Delivery fee</dt><dd>{summary.delivery ? formatPrice(summary.delivery) : 'Free'}</dd></div>
    <div><dt>Total</dt><dd>{formatPrice(summary.total)}</dd></div>
  </dl>
}
function PromotionStatus({ quote, checkout = false }) {
  const { state, dispatch, notify } = useShopping()
  return <div>
    {quote.couponPaused && <p className="notice">{state.coupon} is paused while today’s scoop is in the cart. It can apply again when the daily offer no longer qualifies.</p>}
    {state.reward && <div className="notice"><p>{quote.rewardDiscount ? `${state.reward} points selected for ${formatPrice(quote.rewardDiscount)} off.` : `Your ${state.reward}-point reward is paused. ${quote.rewardMessage}`}</p><button className="text-button" type="button" onClick={() => { dispatch({ type: 'removeReward' }); notify('Reward removed. Your points are unchanged.') }}>Remove reward</button></div>}
    {checkout && quote.dailyDiscount > 0 && <p className="shop-small">The daily promotion follows your device date. Review the updated total if the featured scoop changes.</p>}
  </div>
}
function CouponForm({ quote }) {
  const { state, dispatch, notify } = useShopping()
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  return <div className="coupon">
    <form onSubmit={event => {
      event.preventDefault()
      if (!dispatch({ type: 'coupon', code })) {
        const percent = COUPONS[normalizeCoupon(code)] > 0
        setError(percent && quote.dailyDiscount ? 'Percentage coupons cannot combine with today’s scoop.' : percent && state.reward ? 'Remove your selected reward before applying a percentage coupon.' : 'Enter a valid demo coupon.')
        return
      }
      setError('')
      setCode('')
      notify('Discount applied successfully.')
    }}><label htmlFor="coupon">Demo coupon</label><div><input id="coupon" value={code} placeholder="e.g. SCOOP10" onChange={event => { setCode(event.target.value); setError('') }} aria-invalid={Boolean(error)} aria-describedby={error ? 'coupon-error' : undefined} /><button className="button secondary" type="submit">Apply</button></div>{error && <p id="coupon-error" className="error" role="alert">{error}</p>}</form>
    {state.coupon && <div className="coupon-applied"><span>{state.coupon} {quote.couponPaused ? 'paused' : 'applied'}</span><button className="text-button" onClick={() => { dispatch({ type: 'removeCoupon' }); setError(''); notify('Coupon removed.') }}>Remove coupon</button></div>}
    <p className="shop-small">Fictional offers: SCOOP10, SWEET15, WELCOME20 and FREESHIP. Free shipping applies to delivery.</p>
  </div>
}
export function CartPage() {
  const { state, dispatch, notify, storageWarning, day } = useShopping()
  const [delivery, setDelivery] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const ready = state.lines.every(line => describeLine(line)?.available)
  const quote = cartQuote(state, delivery ? 'delivery' : 'pickup', day)
  return <>
    <ShopHeading label="Your shopping cart" title="A bag full of happiness." />
    {!state.lines.length ? <ShopEmpty title="Your cart is empty.">Find a new favourite on the menu or create your own scoop.</ShopEmpty> : <section className="wrap section shop-columns">
      <div><div className="section-line"><h2>Your picks</h2><button className="text-button" onClick={() => setConfirm(true)} aria-expanded={confirm}>Clear Cart</button></div>
      {confirm && <div className="notice clear-confirm"><p>Remove all items, the coupon and the selected reward? Your points balance will stay the same.</p><div className="actions"><button className="button" onClick={() => { dispatch({ type: 'clear' }); setConfirm(false); notify('Your cart was cleared.') }}>Yes, clear cart</button><button className="button secondary" onClick={() => setConfirm(false)}>Keep items</button></div></div>}
      <CartLines lines={state.lines} editable quote={quote} /><Button secondary to="/menu">Continue Shopping</Button></div>
      <aside className="shop-summary"><h2>Cart summary</h2><CouponForm quote={quote} /><PromotionStatus quote={quote} /><Link className="inline-link" to="/rewards">Browse Scoop Rewards</Link><label className="shop-check"><input type="checkbox" checked={delivery} onChange={event => setDelivery(event.target.checked)} />Estimate delivery to my address</label><MoneySummary summary={quote} />
      {storageWarning && <p className="notice">Browser storage is unavailable. Changes may be lost when you leave or reload.</p>}
      {ready ? <Button to={delivery ? '/checkout?fulfilment=delivery' : '/checkout'}>Proceed to Checkout</Button> : <p className="error">Remove unavailable products before checkout.</p>}</aside>
    </section>}
  </>
}
export function Wishlist() {
  const { state } = useShopping()
  const products = state.wishlist.map(getProduct).filter(Boolean)
  return <><ShopHeading label="Your favourites" title="Saved for another scoop." /><section className={products.length ? 'wrap section' : ''}>
    {products.length ? <><div className="product-grid">{products.map(product => <ProductCard key={product.id} product={product} />)}</div><div className="wishlist-more"><Button secondary to="/menu">Continue Shopping</Button></div></> : <ShopEmpty icon={Heart} title="Save something sweet.">Tap the heart on any dessert to keep it here.</ShopEmpty>}
  </section></>
}

const customerFields = [['name', 'Full name', 'text', 'name'], ['email', 'Email address', 'email', 'email'], ['phone', 'Phone number', 'tel', 'tel']]
const deliveryFields = [['address', 'Address', 'text', 'street-address'], ['city', 'City', 'text', 'address-level2'], ['postal', 'Postal code (optional)', 'text', 'postal-code'], ['instructions', 'Delivery instructions (optional)', 'textarea']]
function CheckoutField({ data: [id, label, type, autocomplete], error }) {
  const props = { id: 'checkout-' + id, name: id, 'aria-invalid': Boolean(error), 'aria-describedby': error ? 'error-' + id : undefined, required: !['postal', 'instructions'].includes(id) }
  return <div className="checkout-field"><label htmlFor={props.id}>{label}</label>{type === 'textarea' ? <textarea {...props} /> : <input {...props} type={type} autoComplete={autocomplete} inputMode={id === 'postal' ? 'numeric' : undefined} />}{error && <p className="error" id={'error-' + id}>{error}</p>}</div>
}
export function Checkout() {
  const { state, placeOrder, notify, day } = useShopping()
  const navigate = useNavigate()
  const locking = useRef(false)
  const checkoutForm = useRef(null)
  const [params] = useSearchParams()
  const [fulfilment, setFulfilment] = useState(() => params.get('fulfilment') === 'delivery' ? 'delivery' : 'pickup')
  const [errors, setErrors] = useState({})
  const [failure, setFailure] = useState('')
  const quote = cartQuote(state, fulfilment, day)
  const rewardBlocked = Boolean(state.reward && !quote.pointsRedeemed && !quote.dailyDiscount)
  const ready = state.lines.length > 0 && !rewardBlocked && state.lines.every(line => describeLine(line)?.available)
  const startingDay = useRef(day)
  useLayoutEffect(() => {
    const first = Object.keys(errors)[0]
    if (first) checkoutForm.current?.elements.namedItem(first)?.focus()
  }, [errors])
  function submit(event) {
    event.preventDefault()
    if (locking.current || !ready) return
    const form = event.currentTarget
    const invalid = validateCheckout(Object.fromEntries(new FormData(form)), fulfilment)
    setErrors(invalid)
    const first = Object.keys(invalid)[0]
    if (first) return
    locking.current = true
    const id = placeOrder(fulfilment, quote)
    if (!id) {
      locking.current = false
      setFailure('The order could not be completed. Your cart or promotion may have changed. Review the latest totals and try again.')
      return
    }
    form.reset()
    notify('Demo order completed.')
    navigate('/order-confirmation/' + id, { replace: true })
  }
  return <><ShopHeading label="Demo checkout" title="One last sweet step." />
    {!state.lines.length ? <ShopEmpty title="Nothing to check out yet.">Add a dessert to begin your demonstration order.</ShopEmpty> : <section className="wrap section checkout-section">
      <p className="notice checkout-notice">{demoNotice}</p>
      {startingDay.current !== day && <p className="notice" role="status">The local date changed during checkout. Review the updated discounts and total.</p>}
      <div className="shop-columns"><form className="checkout-form" ref={checkoutForm} noValidate onSubmit={submit}>
        <fieldset><legend>Customer details</legend>{customerFields.map(field => <CheckoutField data={field} key={field[0]} error={errors[field[0]]} />)}</fieldset>
        <fieldset><legend>Fulfilment</legend><p>Pickup and delivery are simulated.</p>
          {Object.entries(methodNames).map(([id, label]) => <label className="shop-check" key={id}><input type="radio" name="fulfilment" value={id} checked={id === fulfilment} onChange={() => setFulfilment(id)} />{label} · {id === 'pickup' ? 'Free' : formatPrice(DELIVERY_FEE)}</label>)}
          {fulfilment === 'delivery' && <div className="delivery-fields">{deliveryFields.map(field => <CheckoutField data={field} key={field[0]} error={errors[field[0]]} />)}</div>}
        </fieldset>
        <fieldset><legend>Payment</legend><p className="notice">Simulated Payment — No Real Charge</p>
          <label className="shop-check"><input type="checkbox" name="acknowledgement" required aria-invalid={Boolean(errors.acknowledgement)} aria-describedby={errors.acknowledgement ? 'error-acknowledgement' : undefined} />I understand this is a demonstration.</label>
          {errors.acknowledgement && <p className="error" id="error-acknowledgement">{errors.acknowledgement}</p>}
        </fieldset>
        {(failure || !ready) && <p className="shop-error" role="alert">{failure || (rewardBlocked ? 'Remove the paused reward or update your cart before checkout.' : 'Remove unavailable products before placing a demo order.')}</p>}
        <button className="button" type="submit" disabled={!ready}>Place Demo Order</button>
      </form><aside className="shop-summary"><h2>Order summary</h2><CartLines lines={state.lines} quote={quote} /><MoneySummary summary={quote} /><PromotionStatus quote={quote} checkout /><p className="shop-small">Earn {Math.floor((quote.subtotal - quote.discount) / 100)} points on this demo order.</p><Button secondary to="/cart">Back to Cart</Button></aside></div>
    </section>}
  </>
}
export function OrderConfirmation() {
  const { orderId } = useParams()
  const { state, storageWarning } = useShopping()
  const reduced = useReducedMotion()
  const order = state.orders.find(order => order.id === orderId)
  if (!order) return <><ShopHeading label="Demo order lookup" title="That order isn’t here." /><ShopEmpty title="Demo order unavailable.">Order summaries are kept in the browser where they were created.</ShopEmpty></>
  return <>
    <div className="order-celebration"><motion.div initial={reduced ? false : { scale: .83, rotate: -12, opacity: .4 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 240 }}><Check size={42} aria-hidden="true" /></motion.div><div className="eyebrow">Demo order complete</div><h1>Sweet choice!</h1><p>No real transaction took place.</p></div>
    <section className="wrap section confirmation"><h2>Order summary</h2><p className="order-id">{order.id}</p><p>{orderDate(order.date)} · {methodNames[order.fulfilment]} (simulated)</p>
    {storageWarning && <p className="notice">Browser storage is unavailable. This summary may be lost if you reload.</p>}
    <CartLines lines={order.lines} snapshot quote={order} /><MoneySummary summary={order} /><p className="notice">Points earned: {order.pointsEarned} · Points redeemed: {order.pointsRedeemed}</p><div className="actions"><Button to="/menu">Continue Shopping</Button><Button secondary to="/orders">Order History</Button><Button secondary to="/">Return Home</Button></div></section>
  </>
}
