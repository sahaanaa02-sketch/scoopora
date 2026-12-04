import React, { useId, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, m as motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, Heart, Minus, Plus, ShoppingBag, Sparkles } from 'lucide-react'
import { formatPrice } from './catalogue'
import { MAX_QUANTITY } from './shopping'
import { useShopping } from './shopping-context'
import { dailyProduct, dailyUnitDiscount } from './engagement'

export function Button({ to, children, className = '', secondary = false, state }) {
  return <Link className={`button ${secondary ? 'secondary' : ''} ${className}`} to={to} state={state}>{children}<ArrowRight size={17} aria-hidden="true" /></Link>
}
export function Photo(props) {
  return <PhotoImage key={props.name} {...props} />
}
function PhotoImage({ name, alt, eager = false, className = '' }) {
  const hero = name === 'hero'
  const squareSize = name.startsWith('product-') ? 384 : 308
  const [failed, setFailed] = useState(false)
  return <img className={failed ? `${className} photo-fallback`.trim() : className} src={failed ? '/scoop.svg' : `/images/${name}.webp`}
    width={hero ? 1450 : squareSize} height={hero ? 967 : squareSize}
    srcSet={hero && !failed ? '/images/hero-small.webp 760w, /images/hero.webp 1450w' : undefined}
    sizes={hero ? '(max-width: 760px) 100vw, 51vw' : undefined}
    alt={failed && alt ? `Image unavailable for ${alt.charAt(0).toLowerCase() + alt.slice(1)}` : alt}
    loading={eager ? 'eager' : 'lazy'} decoding="async" fetchPriority={hero ? 'high' : undefined}
    onError={failed ? undefined : () => setFailed(true)} />
}
export function Heading({ label, title, children }) {
  return <div className="section-heading"><div className="eyebrow">✦ &nbsp; {label}</div><h2>{title}</h2>{children && <p>{children}</p>}</div>
}
export function Reveal({ children, className = '' }) {
  const reduced = useReducedMotion()
  return <motion.section className={className} initial={reduced ? false : { opacity: .8, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .12 }} transition={{ duration: .45 }}>{children}</motion.section>
}
export function ProductCard({ product }) {
  const href = '/product/' + product.slug
  return <article className="product-card">
    <div className="product-photo"><Photo name={product.image} alt={product.alt} />{(product.seasonal || product.featured) && <span>{product.seasonal ? 'Seasonal' : 'Featured'}</span>}<WishButton product={product} /></div>
    <div className="product-copy"><div className="eyebrow">{product.categoryName}</div><h3>{product.name}</h3><p>{product.description}</p><div><ProductPrice product={product} /><Link aria-label={`View details for ${product.name}`} to={href}>View Details <ArrowRight size={16} /></Link></div><div className="product-buy"><AddProduct product={product} compact /></div></div>
  </article>
}
export function Quantity({ label, value, onChange }) {
  return <div className="quantity" role="group" aria-label={label}>
    <button type="button" aria-label={`Decrease ${label}`} disabled={value <= 1} onClick={() => onChange(value - 1)}><Minus size={14} /></button>
    <span aria-live="polite">{value}</span>
    <button type="button" aria-label={`Increase ${label}`} disabled={value >= MAX_QUANTITY} onClick={() => onChange(value + 1)}><Plus size={14} /></button>
  </div>
}
function WishButton({ product, labelled = false }) {
  const { state, dispatch, notify } = useShopping()
  const saved = state.wishlist.includes(product.slug)
  return <button type="button" className={labelled ? 'button secondary' : 'wish-button icon-button'} aria-pressed={saved} aria-label={labelled ? 'Add to Wishlist' : `${product.name} wishlist`} onClick={() => {
    dispatch({ type: 'wish', slug: product.slug })
    notify(saved ? 'Removed from wishlist.' : 'Added to your favourites.')
  }}><Heart size={18} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />{labelled && 'Add to Wishlist'}</button>
}
export function ProductPrice({ product, className = '' }) {
  const { day } = useShopping()
  const isDaily = dailyProduct(day)?.slug === product.slug
  return <span className={className}>{isDaily && <small className="daily-original"><del>{formatPrice(product.price)}</del> · Daily offer</small>}<strong>{formatPrice(product.price - (isDaily ? dailyUnitDiscount(product.price) : 0))}</strong></span>
}
export function AddProduct({ product, quantity = 1, compact = false }) {
  const { dispatch, notify } = useShopping()
  return <button type="button" className={`button ${compact ? 'secondary quick-add' : ''}`} disabled={!product.available} aria-label={compact ? `Quick add ${product.name} to cart` : undefined} onClick={() => {
    const added = dispatch({ type: 'add', item: { type: 'product', slug: product.slug }, quantity })
    notify(added ? 'Added to your cart.' : 'This cart line can hold up to 20 items.')
  }}><ShoppingBag size={16} aria-hidden="true" />{product.available ? compact ? 'Quick Add' : 'Add to Cart' : 'Unavailable'}</button>
}
export function ProductShopping({ product }) {
  const [quantity, setQuantity] = useState(1)
  return <div className="actions detail-shopping">{product.available && <Quantity label="Product quantity" value={quantity} onChange={setQuantity} />}<AddProduct product={product} quantity={quantity} /><WishButton product={product} labelled /></div>
}
const questions = [
  ['What flavours can I explore?', 'The catalogue features vanilla, Belgian chocolate, strawberry, pistachio, mango and blueberry alongside rotating ideas such as salted caramel and raspberry swirl.'],
  ['What kinds of desserts are on the menu?', 'Explore ice cream scoops, waffle cones, sundaes, milkshakes, ice cream cakes and gift boxes.'],
  ['Where can I find dietary and allergen information?', 'Each product page lists illustrative ingredients and allergens. Scoopora has no verified preparation or cross-contact information.'],
  ['Can I build my own scoop?', 'Yes. Open Build Your Own to choose a base, pick flavours for up to three scoops, and add toppings, sauces and extras. You can edit your creation from the cart.'],
  ['Can I place a real order?', 'You can complete a simulated checkout with store pickup or home delivery. Scoopora is a portfolio demonstration, so there is no charge or delivery.'],
  ['What currency are the prices in?', 'All demonstration prices use Sri Lankan rupees (LKR).'],
  ['How do Scoop Rewards work?', 'Earn one point per full LKR 100 of product spending after discounts on a completed demo order. Your points and order history stay in this browser.'],
  ['Can I plan a party or build a gift box?', 'The Gift Box Builder lets you choose every tub. Party Orders can preview a package estimate and validate a demo enquiry locally.'],
]
function Question({ question, answer }) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const reduced = useReducedMotion()
  return <div className="question"><h3><button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>{question}<Plus size={19} /></button></h3><div id={id} aria-hidden={!open}><AnimatePresence initial={false}>{open && <motion.div className="answer" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: reduced ? 0 : .22 }}><p>{answer}</p></motion.div>}</AnimatePresence></div></div>
}
export function FAQ() {
  return <div className="faq">{questions.map(([question, answer]) => <Question key={question} question={question} answer={answer} />)}</div>
}

export function FeatureHero({ label, title, copy, image, alt, tone = 'pink' }) {
  return <section className={`feature-hero feature-${tone}`}><div className="wrap feature-hero-grid">
    <div><div className="eyebrow"><Sparkles size={16} aria-hidden="true" />{label}</div><h1>{title}</h1><p>{copy}</p></div>
    {image && <div className="feature-hero-art"><Photo name={image} alt={alt} eager /></div>}
  </div></section>
}
export function DailyFeature({ preview = false }) {
  const { day } = useShopping()
  const reduced = useReducedMotion()
  const product = dailyProduct(day)
  if (!product) return preview ? null : <FeatureHero label="Flavour of the Day" title="Today’s scoop is resting." copy="Explore the full menu for more flavours." />
  const Title = preview ? 'h3' : 'h1'
  return <motion.section className={preview ? 'daily-preview' : 'wrap section daily-page'} key={product.slug} initial={reduced ? false : { opacity: .5 }} animate={{ opacity: 1 }}>
    <Photo name={product.image} alt={product.alt} eager={!preview} />
    <div><div className="eyebrow">Flavour of the Day · 15% off</div><Title>{product.name}</Title><p>{product.fullDescription}</p>
      <div className="daily-price"><del aria-label={`Regular price ${formatPrice(product.price)}`}>{formatPrice(product.price)}</del><strong>{formatPrice(product.price - dailyUnitDiscount(product.price))}</strong></div>
      {preview ? <Button secondary to="/flavour-of-the-day">See Today’s Scoop</Button> : <>
        <p><strong>Illustrative ingredients</strong><br />{product.ingredients.join(', ')}</p>
        <p className="shop-small">The demo offer follows your device’s local date. Today’s scoop cannot combine with a percentage coupon or points reward. FREESHIP can still apply.</p>
        <div className="actions"><AddProduct product={product} /><Button secondary to={'/product/' + product.slug}>View Details</Button></div>
      </>}
    </div>
  </motion.section>
}
