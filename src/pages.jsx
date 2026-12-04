import React, { useLayoutEffect, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { flavourOptions, categories, getProduct, relatedProducts, filterProducts, menuUrl, validateContact } from './catalogue'
import { Button, FAQ, Heading, Photo, ProductPrice, ProductShopping } from './components'
import { CardGrid, Editorial, highlights } from './home'

function ProductFilters({ params, update }) {
  const field = key => ({ value: params.get(key) ?? '', onChange: event => update(key, event.target.value, key === 'q' || key === 'min' || key === 'max') })
  return <form className="filters" onSubmit={event => event.preventDefault()}>
    <label className="search-field" htmlFor="product-search">Search products<input type="search" id="product-search" placeholder="Try mango or waffle cone" {...field('q')} /></label>
    <div><label htmlFor="filter-category">Category</label><select id="filter-category" {...field('category')}><option value="">All categories</option>{categories.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></div>
    <div><label htmlFor="filter-flavour">Flavour</label><select id="filter-flavour" {...field('flavour')}><option value="">All flavours</option>{flavourOptions.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></div>
    <label>Min price (LKR)<input type="number" min="0" placeholder="0" {...field('min')} /></label>
    <label>Max price (LKR)<input type="number" min="0" placeholder="5500" {...field('max')} /></label>
    <div><label htmlFor="filter-sort">Sort by</label><select id="filter-sort" {...field('sort')}><option value="">Featured</option><option value="name">Name A–Z</option><option value="low">Price Low to High</option><option value="high">Price High to Low</option></select></div>
    <div className="filter-toggles">{[['featured','Featured products'], ['seasonal','Seasonal products']].map(([id, label]) => <label key={id}><input type="checkbox" checked={params.get(id) === '1'} onChange={event => update(id, event.target.checked ? '1' : '')} />{label}</label>)}<button type="button" className="text-button" onClick={() => update()}>Clear Filters</button></div>
  </form>
}
export function MenuPage() {
  const [params, setParams] = useSearchParams()
  const items = filterProducts(params)
  function update(key, value, replace = false) {
    if (!key) { setParams({}); return }
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace })
  }
  return <><section className="page-title menu-title"><div className="wrap"><div className="eyebrow">✦ &nbsp; The Scoopora menu</div><h1>Find your flavour.</h1><p>Scoops, cones and everything in between.</p></div></section><section className="wrap section menu-section" aria-label="Product catalogue"><ProductFilters params={params} update={update} /><p className="product-count" role="status">{items.length} {items.length === 1 ? 'product' : 'products'}</p>{items.length ? <CardGrid items={items} /> : <div className="empty"><h2>No scoops found.</h2><p>Try a different search or clear the filters to see the full menu.</p><button className="button" type="button" onClick={() => update()}>Clear Filters</button></div>}</section></>
}
export function Product() {
  const { slug } = useParams()
  const product = getProduct(slug)
  if (!product) return <NotFound product />
  return <div className="wrap section"><nav className="breadcrumb" aria-label="Breadcrumb"><Link to="/">Home</Link><span aria-hidden="true">/</span><Link to="/menu">Menu</Link><span aria-hidden="true">/</span><span aria-current="page">{product.name}</span></nav><article className="detail"><Photo name={product.image} alt={product.alt} eager /><div><div className="eyebrow">{product.categoryName}</div><h1>{product.name}</h1><ProductPrice className="detail-price" product={product} /><ProductShopping key={product.slug} product={product} /><p>{product.fullDescription}</p><dl><dt>Ingredients</dt><dd>{product.ingredients.join(', ')}</dd><dt>Allergens</dt><dd>{product.allergens.join(', ')}</dd><dt>Dietary information</dt><dd>{product.dietary.join(', ')}</dd></dl><p className="notice">Demo product. Photography is representative, and pricing, ingredients and dietary details are illustrative.</p><div className="actions"><Button secondary to={menuUrl({ category: product.category })}>Back to Menu</Button>{product.category === 'gifts' && <Button to="/gift-box-builder">Build a Gift Box</Button>}</div></div></article><section className="section" aria-label="Related products"><Heading label="Related products" title="Another scoop?" /><CardGrid items={relatedProducts(product)} /></section></div>
}
export function About() {
  return <><section className="page-title"><div className="wrap"><div className="eyebrow">✦ &nbsp; Happiness in Every Scoop</div><h1>Meet Scoopora.</h1><p>A fictional ice cream shop for very real dessert daydreams.</p></div></section>
    <Editorial image="ingredients" alt="Berries and pistachios on a pink surface" label="Our story" title="The joy of picking a flavour."><p>Scoopora began as a portfolio idea inspired by the pleasure of lingering at an ice cream counter. We imagined a menu where rich Belgian chocolate could sit next to pistachio and the sunny mango flavours familiar in Sri Lanka.</p><p>We believe a dessert menu should be generous, easy to explore and playful enough to invite a second look.</p></Editorial>
    <Editorial image="process" alt="Hands working ice cream in a steel tub" label="Illustrative preparation" title="From churn to cone." className="builder"><p>For these illustrative recipes, dairy and flavour ingredients form the base. Churning adds air as the mixture freezes, then it firms up before scooping. Fruit ripples and cookie pieces can be folded through for texture.</p></Editorial>
    <section className="steps section"><div className="wrap"><Heading label="What matters to us" title="Good things worth sharing." /><ul>{highlights.map(([Icon, label]) => <li key={label}><Icon aria-hidden="true" /><h3>{label}</h3></li>)}</ul></div></section>
    <section className="final-cta"><div className="wrap"><h2>Find a flavour you’ll love.</h2><Button to="/menu">Explore Menu</Button></div></section></>
}
const contactFields = [['name', 'Name'], ['email', 'Email'], ['subject', 'Subject'], ['message', 'Message']]
export function Contact() {
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const contactForm = useRef(null)
  useLayoutEffect(() => {
    const first = Object.keys(errors)[0]
    if (first) contactForm.current?.elements.namedItem(first)?.focus()
  }, [errors])
  function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const next = validateContact(Object.fromEntries(new FormData(form)))
    const invalid = Object.keys(next)
    setErrors(next)
    setSubmitted(invalid.length === 0)
    if (!invalid.length) form.reset()
  }
  return <><section className="page-title"><div className="wrap"><div className="eyebrow">✦ &nbsp; Contact and FAQs</div><h1>Let’s talk scoops.</h1><p>Flat whites and fudge are optional. Ice cream questions are welcome.</p></div></section><section className="wrap section contact-grid"><form ref={contactForm} onSubmit={submit} noValidate><h2>Try the contact form</h2><p>This form runs in your browser. Details you enter stay in the form and are cleared when you complete it.</p>{contactFields.map(([key, label]) => {
    const Field = key === 'message' ? 'textarea' : 'input'
    return <div className="contact-field" key={key}><label htmlFor={key}>{label}</label><Field name={key} id={key} type={key === 'email' ? 'email' : undefined} autoComplete={key === 'name' || key === 'email' ? key : undefined} required aria-invalid={Boolean(errors[key])} aria-describedby={errors[key] ? key + '-error' : undefined} onChange={() => { if (submitted) setSubmitted(false) }} />{errors[key] && <span className="error" id={key + '-error'}>{errors[key]}</span>}</div>
  })}<button className="button" type="submit">Complete Demo Form <ArrowRight size={17} /></button><div role="status">{submitted && <p className="notice">Demo form completed. No message was sent.</p>}</div></form><aside><Heading label="Store information" title="A fictional scoop shop." /><p>Scoopora is an online portfolio demonstration inspired by Sri Lankan flavours. All prices are shown in LKR. The storefront has no physical location or customer service channel.</p><Photo name="gift" alt="An illustrated gift box filled with ice cream tubs" /></aside></section><section className="wrap section faq-section"><Heading label="Good to know" title="Frequently asked questions." /><FAQ /></section></>
}
export function NotFound({ product = false }) {
  return <section className="wrap empty not-found"><img src="/scoop.svg" alt="" width="105" height="105" /><div className="eyebrow">{product ? 'Product unavailable' : '404 · Page missing'}</div><h1>Oops! This scoop has melted.</h1><p>{product ? 'This product couldn’t be found in the current catalogue.' : 'The page you were looking for has slipped off the cone.'}</p><div className="actions"><Button to="/">Return Home</Button><Button secondary to="/menu">Explore Menu</Button></div></section>
}
