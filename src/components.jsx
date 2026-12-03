import React, { useId, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, Plus } from 'lucide-react'
import { formatPrice } from './catalogue'

export function Button({ to, children, className = '', secondary = false }) {
  return <Link className={`button ${secondary ? 'secondary' : ''} ${className}`} to={to}>{children}<ArrowRight size={17} aria-hidden="true" /></Link>
}
export function Photo({ name, alt, eager = false, className = '' }) {
  const hero = name === 'hero'
  return <img className={className} src={`/images/${name}.webp`} srcSet={hero ? '/images/hero-small.webp 760w, /images/hero.webp 1450w' : undefined} sizes={hero ? '(max-width: 760px) 100vw, 51vw' : undefined} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" fetchPriority={eager ? 'high' : undefined} />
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
    <div className="product-photo"><Photo name={product.image} alt={product.alt} />{(product.seasonal || product.featured) && <span>{product.seasonal ? 'Seasonal' : 'Featured'}</span>}</div>
    <div className="product-copy"><div className="eyebrow">{product.categoryName}</div><h3>{product.name}</h3><p>{product.description}</p><div><strong>{formatPrice(product.price)}</strong><Link aria-label={`View details for ${product.name}`} to={href}>View Details <ArrowRight size={16} /></Link></div></div>
  </article>
}
const questions = [
  ['What flavours can I explore?', 'The catalogue features vanilla, Belgian chocolate, strawberry, pistachio, mango and blueberry alongside rotating ideas such as salted caramel and raspberry swirl.'],
  ['What kinds of desserts are on the menu?', 'Explore ice cream scoops, waffle cones, sundaes, milkshakes, ice cream cakes and gift boxes.'],
  ['Where can I find dietary and allergen information?', 'Each product page lists illustrative ingredients and allergens. Scoopora has no verified preparation or cross-contact information.'],
  ['Can I build my own scoop?', 'The interactive ice cream builder is planned for Phase 2. The current menu includes ready-made flavour combinations to explore.'],
  ['Can I place a real order?', 'Scoopora is a portfolio demonstration. The shop does not accept real orders or payments.'],
  ['What currency are the prices in?', 'All demonstration prices use Sri Lankan rupees (LKR).'],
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
