import React, { useLayoutEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { m as motion, useReducedMotion } from 'framer-motion'
import { Check, Heart } from 'lucide-react'
import { formatPrice, getProduct } from './catalogue'
import { Button, ProductCard } from './components'
import { cartQuote, COUPONS, DELIVERY_FEE, describeLine, normalizeCoupon, REWARDS, validateCheckout } from './shopping'
import { useShopping } from './shopping-context'
import { CartLines, ShopEmpty } from './cart-drawer'

export const methodNames = { pickup: 'Store pickup', delivery: 'Home delivery' }
export const orderDate = date => new Intl.DateTimeFormat('en-LK', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Colombo' }).format(new Date(date))
const demoNotice = 'This is a portfolio demonstration. No real order will be placed, no payment will be collected, and no products will be delivered.'
function ShopHeading({ label, title, children }) {
  return <section className="page-title shop-title"><div className="wrap"><div className="eyebrow">{label}</div><h1>{title}</h1>{children && <p>{children}</p>}</div></section>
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
  const [submitting, setSubmitting] = useState(false)
  const quote = cartQuote(state, fulfilment, day)
  const rewardBlocked = Boolean(state.reward && !quote.pointsRedeemed && !quote.dailyDiscount)
  const ready = state.lines.length > 0 && !rewardBlocked && state.lines.every(line => describeLine(line)?.available)
  const startingDay = useRef(day)
  useLayoutEffect(() => {
    const first = Object.keys(errors)[0]
    if (first) checkoutForm.current?.elements.namedItem(first)?.focus()
  }, [errors])
  async function submit(event) {
    event.preventDefault()
    if (locking.current || !ready) return
    const form = event.currentTarget
    const invalid = validateCheckout(Object.fromEntries(new FormData(form)), fulfilment)
    setErrors(invalid)
    const first = Object.keys(invalid)[0]
    if (first) return
    locking.current = true
    setSubmitting(true)
    const id = await placeOrder(fulfilment, quote, state.lines)
    if (!id) {
      locking.current = false
      setSubmitting(false)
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
        <button className="button" type="submit" disabled={!ready || submitting}>{submitting ? 'Placing Demo Order…' : 'Place Demo Order'}</button>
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
