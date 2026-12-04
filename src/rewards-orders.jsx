import React, { useEffect, useId, useRef, useState } from 'react'
import { m as motion, useReducedMotion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowRight, ChevronDown, Gift, IceCreamCone } from 'lucide-react'
import { Button, FeatureHero } from './components'
import { methodNames, MoneySummary, orderDate } from './shopping-pages'
import { CartLines, LineImage } from './cart-drawer'
import { filterOrders } from './engagement'
import { formatPrice } from './catalogue'
import { describeLine, membership, reorderPlan, REWARDS, rewardIssue } from './shopping'
import { useShopping } from './shopping-context'

export function Rewards() {
  const { state, day, dispatch, notify } = useShopping()
  const [feedback, setFeedback] = useState('')
  const { available, lifetime, activity } = state.loyalty
  const tier = membership(lifetime)
  const progress = tier.next ? (lifetime - tier.minimum) / (tier.next - tier.minimum) : 1
  const reduced = useReducedMotion()
  function redeem(points) {
    const issue = rewardIssue(state, points, day)
    if (issue || !dispatch({ type: 'reward', points })) {
      setFeedback(issue || 'Your cart has changed. Review your selections.')
      return
    }
    setFeedback(`${points} points selected. Your balance changes only after a completed demo order.`)
    notify('Reward selected for your cart.')
  }
  return <>
    <FeatureHero label="Scoop Rewards" title="Sweet treats. Sweeter rewards." copy="Collect points with every completed demo order and put them toward your next dessert." image="strawberry" alt="A scoop of strawberry ice cream" tone="pink" />
    <section className="wrap section rewards-layout">
      <div className="reward-pass"><div className="eyebrow"><IceCreamCone size={20} />Your membership</div><h2>{tier.name}</h2>
        <dl><div><dt>Available points</dt><dd>{available}</dd></div><div><dt>Lifetime earned</dt><dd>{lifetime}</dd></div></dl>
        <div className="reward-track" role="progressbar" aria-label="Progress to next membership tier" aria-valuenow={Math.round(progress * 100)}><motion.div initial={reduced ? false : { width: 0 }} animate={{ width: progress * 100 + '%' }} /></div>
        <p>{tier.next === null ? 'You’ve reached the highest tier.' : `${tier.remaining} points to ${membership(tier.next).name}.`}</p>
      </div>
      <div className="reward-info"><h2>Good things add up.</h2><p>Earn one point per full LKR 100 of product spending after discounts. Delivery is excluded. Redeeming points keeps your lifetime tier intact.</p><p>Use one reward per order. FREESHIP may still apply, while percentage coupons and the daily scoop discount can’t combine with a reward.</p><Button secondary to="/cart">View Cart</Button></div>
      <section className="reward-catalogue"><h2>Pick your perk.</h2><ul>{Object.entries(REWARDS).map(([id, amount]) => {
        const points = Number(id)
        const issue = rewardIssue(state, points, day)
        return <li key={id}><Gift size={24} aria-hidden="true" /><div><h3>{formatPrice(amount)} off</h3><p>{points} points</p></div><div><button className="button secondary" disabled={state.reward === points} onClick={() => redeem(points)}>{state.reward === points ? 'Selected' : 'Select Reward'}</button>{issue && <small>{issue}</small>}</div></li>
      })}</ul>
      {state.reward && <button className="text-button" onClick={() => { dispatch({ type: 'removeReward' }); setFeedback('Reward removed. Your points are unchanged.') }}>Remove selected reward</button>}
      <div role="status">{feedback && <p className="notice">{feedback}</p>}</div></section>
      <section className="reward-activity"><h2>Recent points activity</h2>
      {activity.length ? <ol>{activity.slice(0, 8).map(item => <li key={item.id}><div><time dateTime={item.date}>{orderDate(item.date)}</time>{state.orders.some(order => order.id === item.id) ? <Link to={'/order-confirmation/' + item.id}>{item.id}</Link> : <span className="order-id">{item.id}</span>}</div><strong>+{item.earned}{item.redeemed ? ` / −${item.redeemed}` : ''} points</strong></li>)}</ol> : <p>Complete a demo order to start earning points.</p>}</section>
    </section>
  </>
}
function HistoryItem({ order }) {
  const [expanded, setExpanded] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const [feedback, setFeedback] = useState('')
  const confirmation = useRef(null)
  const reorderButton = useRef(null)
  const id = useId()
  const { state, dispatch, notify } = useShopping()
  const reduced = useReducedMotion()
  const plan = reorderPlan(order, state.lines)
  useEffect(() => { if (confirm) confirmation.current?.focus() }, [confirm])
  function accept() {
    if (dispatch({ type: 'reorder', id: order.id, confirmed: true })) {
      notify('Available reorder items were added to the cart.')
      setFeedback('Items added to your cart. Review your updated cart before checkout.')
      setConfirm(false)
      reorderButton.current?.focus()
    } else {
      setFeedback('No items could be added. Review the current cart and item availability.')
    }
  }
  return <article className="history-order">
    <header><div className="history-thumbs" aria-hidden="true">{order.lines.slice(0, 2).map(line => <LineImage line={line} item={describeLine(line)} decorative key={line.id} />)}</div>
      <div><div className="eyebrow">Demo order · {methodNames[order.fulfilment]}</div><h2>{formatPrice(order.total)}</h2><p>{orderDate(order.date)}</p><p className="order-id">{order.id}</p></div>
      <div className="actions">
        <button type="button" className="button secondary" aria-expanded={expanded} aria-controls={id} onClick={() => setExpanded(!expanded)}>View Order Details<ChevronDown size={17} /></button>
        <button type="button" className="button" ref={reorderButton} aria-expanded={confirm} onClick={() => { setConfirm(!confirm); setFeedback('') }}>Reorder<ArrowRight size={17} /></button>
      </div>
    </header>
    {confirm && <section className="reorder-review" tabIndex={-1} ref={confirmation} aria-label="Review reorder">
      <h3>Review this reorder</h3><p>Items use today’s prices and availability. Previous coupons and rewards are left out. Any promotion already selected for your current cart remains subject to its rules.</p>
      {!!plan.issues.length && <ul>{plan.issues.map((issue, i) => <li key={i}>{issue}</li>)}</ul>}
      {plan.items.length ? <ul>{plan.items.map(({ line, name, previousPrice, price }) => <li key={line.id}>{line.quantity} × {name} · {previousPrice !== price && <><del>{formatPrice(previousPrice)}</del>{' → '}</>}{formatPrice(price)} each before current promotions</li>)}</ul> : <p>There are no eligible items to add.</p>}
      <div className="actions">{plan.items.length > 0 && <button className="button" onClick={accept}>{state.lines.length ? 'Add to Existing Cart' : 'Add Available Items'}</button>}<button className="button secondary" onClick={() => { setConfirm(false); reorderButton.current?.focus() }}>Cancel</button></div>
    </section>}
    <div role="status">{feedback && <p className="notice">{feedback}</p>}</div>
    <div id={id} hidden={!expanded}>{expanded && <motion.div className="history-detail" initial={reduced ? false : { opacity: .45 }} animate={{ opacity: 1 }}>
      <CartLines lines={order.lines} snapshot quote={order} /><MoneySummary summary={order} />
      <p className="notice">Points earned: {order.pointsEarned} · Points redeemed: {order.pointsRedeemed}</p><Button secondary to={'/order-confirmation/' + order.id}>Open Confirmation</Button>
    </motion.div>}</div>
  </article>
}
export function OrderHistory() {
  const { state } = useShopping()
  const [query, setQuery] = useState('')
  const [fulfilment, setFulfilment] = useState('')
  const [sort, setSort] = useState('newest')
  const orders = filterOrders(state.orders, query, fulfilment, sort)
  return <>
    <FeatureHero label="Order History" title="Your sweet moments." copy="Look back at the demonstration orders saved in this browser." tone="lavender" />
    {!state.orders.length ? <div className="wrap empty"><h2>No demo orders yet.</h2><p>Your orders will appear here after a simulated checkout.</p><Button to="/menu">Explore Menu</Button></div> : <section className="wrap section history-layout">
      <div className="history-filters">
        <div><label htmlFor="order-query">Search by order ID</label><input id="order-query" type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="DEMO-…" /></div>
        <div><label htmlFor="order-method">Fulfilment</label><select id="order-method" value={fulfilment} onChange={e => setFulfilment(e.target.value)}><option value="">All methods</option>{Object.entries(methodNames).map(([key, label]) => <option value={key} key={key}>{label}</option>)}</select></div>
        <div><label htmlFor="order-sort">Date sort</label><select id="order-sort" value={sort} onChange={e => setSort(e.target.value)}><option value="newest">Newest first</option><option value="oldest">Oldest first</option></select></div>
      </div>
      <p className="shop-small" role="status">{orders.length} demo {orders.length === 1 ? 'order' : 'orders'}</p>
      {orders.length ? orders.map(order => <HistoryItem key={order.id} order={order} />) : <div className="empty"><h2>No matching orders.</h2><button className="button secondary" onClick={() => { setQuery(''); setFulfilment(''); setSort('newest') }}>Clear Filters</button></div>}
    </section>}
  </>
}
