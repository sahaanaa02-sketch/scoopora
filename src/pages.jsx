import React, { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, Heart, IceCreamCone, Sparkles, Stars } from 'lucide-react'
import { categories, flavours, flavourOptions, products, getProduct, relatedProducts, filterProducts, menuUrl, validateContact } from './catalogue'
import { Button, DailyFeature, FAQ, Heading, Photo, ProductCard, ProductPrice, ProductShopping, Reveal } from './components'

const highlights = [[IceCreamCone, 'Flavourful creations'], [Sparkles, 'Endless combinations'], [Heart, 'Made for sweet moments'], [Stars, 'A scoop for every mood']]
const favourites = ['strawberry-swirl-cone', 'chocolate-fudge-sundae', 'pistachio-dream']
const steps = [['Discover your favourite flavour', 'Start with a familiar favourite or explore a new flavour.'], ['Customize your perfect scoop', 'Choose a cone or cup and finish it with the toppings you love.'], ['Complete your demo order', 'Try a simulated checkout with pickup or delivery.']]
function CardGrid({ items }) {
  return <div className="product-grid">{items.map(product => <ProductCard key={product.id} product={product} />)}</div>
}
function CategoryLinks({ items = categories }) {
  return <div className="category-grid">{items.map(([id, name, image, , color]) => <Link key={id} className="category" style={{ '--tile': color }} to={menuUrl({ category: id })}>
    <Photo name={image} alt="" /><span>{name}<ArrowRight size={17} /></span>
  </Link>)}</div>
}
function Editorial({ image, alt, label, title, children, className = '' }) {
  return <Reveal className={`wrap editorial ${className}`}><div className="editorial-photo"><Photo name={image} alt={alt} /></div><div className="editorial-copy"><Heading label={label} title={title} />{children}</div></Reveal>
}
export function Home() {
  const reduced = useReducedMotion()
  return <>
    <section className="hero"><div className="hero-visual"><Photo name="hero" alt="Strawberry and vanilla ice cream in a waffle cone surrounded by strawberries" eager /><span className="hero-spark" aria-hidden="true">✧</span></div><div className="wrap hero-layout"><motion.div className="hero-copy" initial={reduced ? false : { y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: .55 }}>
      <div className="eyebrow hero-label"><Sparkles size={16} /> Happiness in Every Scoop</div>
      <h1>Life is sweeter<br />with a <em>scoop.</em></h1>
      <p>Discover delicious flavours, delightful combinations and a little happiness in every bite.</p>
      <div className="actions"><Button to="/menu">Explore Our Menu</Button><Button secondary to="/about">Discover Our Story</Button></div>
    </motion.div></div><svg className="hero-wave" viewBox="0 0 1440 45" preserveAspectRatio="none" aria-hidden="true"><path d="M0 17C136 70 302 8 453 18s226 31 379 8 250-22 366-1 179 9 242-10v30H0Z" /></svg></section>
    <section aria-label="The Scoopora experience" className="highlights"><ul className="wrap">{highlights.map(([Icon, label]) => <li key={label}><Icon size={22} aria-hidden="true" />{label}</li>)}</ul></section>
    <Reveal className="wrap section"><Heading label="The dessert menu" title="What are you craving?">From a simple scoop to something made for sharing.</Heading><CategoryLinks /></Reveal>
    <Reveal className="flavours section"><div className="wrap"><Heading label="Popular flavours" title="Meet the scoop lineup." /><div className="flavour-grid">{flavours.map(([id, name, color]) => <Link style={{ background: color }} key={id} to={menuUrl({ flavour: id })}><Photo name={id} alt="" /><span>{name}<ArrowRight size={15} /></span></Link>)}</div><DailyFeature preview /><div className="actions"><Button secondary to="/flavour-finder">Find My Flavour</Button><Button secondary to="/mystery-scoop">Surprise Me</Button></div></div></Reveal>
    <Editorial image="rainbow" alt="Three colourful scoops in a crisp waffle cone" title="Build your own scoop." label="The ice cream builder" className="builder"><p>Stack your favourite flavours in a waffle cone and finish with berries, cookie crumbs or fudge. See your creation take shape as you go.</p><Button to="/build-your-own">Build Your Own</Button></Editorial>
    <Reveal className="wrap section"><Heading label="Featured picks" title="Scoopora best sellers.">Three desserts selected to show off the menu.</Heading><CardGrid items={favourites.map(getProduct)} /></Reveal>
    <Editorial image="seasonal" alt="A sundae topped with mango and bright fruit" label="Seasonal collection" title="A taste of sunshine." className="seasonal"><p>Juicy mango and bright tropical flavours make this collection feel like the first day of summer.</p><Button to={menuUrl({ seasonal: '1' })}>See the Seasonal Menu</Button></Editorial>
    <Editorial image="process" alt="Hands scooping ice cream from a steel tub" label="Our story" title="A little joy goes a long way." className="story"><p>Scoopora is a fictional dessert shop built around the small pleasure of picking a flavour, sharing a cone and making an ordinary day a little sweeter.</p><Button secondary to="/about">Read Our Story</Button></Editorial>
    <Reveal className="steps section"><div className="wrap"><Heading label="How it works" title="Find your next favourite." /><ol>{steps.map(([title, description]) => <li key={title}><h3>{title}</h3><p>{description}</p></li>)}</ol></div></Reveal>
    <Editorial image="cake" alt="A layered strawberry ice cream celebration cake" label="Parties and celebrations" title="Make room for dessert." className="celebrate"><p>Explore party packages or fill a box of mini tubs with flavours worth sharing.</p><div className="actions"><Button to="/party-orders">Plan a Party</Button><Button secondary to="/gift-box-builder">Build a Gift Box</Button></div></Editorial>
    <Reveal className="wrap section faq-section"><Heading label="Good to know" title="A few scoop questions." /><FAQ /></Reveal>
    <section className="final-cta"><div className="wrap"><h2>Your next favourite scoop is waiting.</h2><p>Earn Scoop Rewards points with every completed demo order.</p><div className="actions home-final-actions"><Button to="/menu">Explore Menu</Button><Button secondary to="/rewards">Explore Scoop Rewards</Button></div></div></section>
  </>
}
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
  return <><section className="page-title"><div className="wrap"><div className="eyebrow">✦ &nbsp; The Scoopora menu</div><h1>Find your flavour.</h1><p>Scoops, cones and everything in between.</p></div></section><section className="wrap section menu-section" aria-label="Product catalogue"><ProductFilters params={params} update={update} /><p className="product-count" role="status">{items.length} {items.length === 1 ? 'product' : 'products'}</p>{items.length ? <CardGrid items={items} /> : <div className="empty"><h2>No scoops found.</h2><p>Try a different search or clear the filters to see the full menu.</p><button className="button" type="button" onClick={() => update()}>Clear Filters</button></div>}</section></>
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
  function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const next = validateContact(Object.fromEntries(new FormData(form)))
    const invalid = Object.keys(next)
    setErrors(next)
    setSubmitted(invalid.length === 0)
    if (invalid.length) form.elements.namedItem(invalid[0])?.focus()
    else form.reset()
  }
  return <><section className="page-title"><div className="wrap"><div className="eyebrow">✦ &nbsp; Contact and FAQs</div><h1>Let’s talk scoops.</h1><p>Flat whites and fudge are optional. Ice cream questions are welcome.</p></div></section><section className="wrap section contact-grid"><form onSubmit={submit} noValidate><h2>Try the contact form</h2><p>This form runs in your browser. Details you enter stay in the form and are cleared when you complete it.</p>{contactFields.map(([key, label]) => {
    const Field = key === 'message' ? 'textarea' : 'input'
    return <label key={key} htmlFor={key}>{label}<Field name={key} id={key} type={key === 'email' ? 'email' : undefined} autoComplete={key === 'name' || key === 'email' ? key : undefined} required aria-invalid={Boolean(errors[key])} aria-describedby={errors[key] ? key + '-error' : undefined} onChange={() => { if (submitted) setSubmitted(false) }} />{errors[key] && <span className="error" id={key + '-error'}>{errors[key]}</span>}</label>
  })}<button className="button" type="submit">Complete Demo Form <ArrowRight size={17} /></button><div role="status">{submitted && <p className="notice">Demo form completed. No message was sent.</p>}</div></form><aside><Heading label="Store information" title="A fictional scoop shop." /><p>Scoopora is an online portfolio demonstration inspired by Sri Lankan flavours. All prices are shown in LKR. The storefront has no physical location or customer service channel.</p><Photo name="gift" alt="An illustrated gift box filled with ice cream tubs" /></aside></section><section className="wrap section faq-section"><Heading label="Good to know" title="Frequently asked questions." /><FAQ /></section></>
}
export function NotFound({ product = false }) {
  return <section className="wrap empty not-found"><img src="/scoop.svg" alt="" width="105" height="105" /><div className="eyebrow">{product ? 'Product unavailable' : '404 · Page missing'}</div><h1>Oops! This scoop has melted.</h1><p>{product ? 'This product couldn’t be found in the current catalogue.' : 'The page you were looking for has slipped off the cone.'}</p><div className="actions"><Button to="/">Return Home</Button><Button secondary to="/menu">Explore Menu</Button></div></section>
}
