import React from 'react'
import { Link } from 'react-router-dom'
import { m as motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, Heart, IceCreamCone, Sparkles, Stars } from 'lucide-react'
import { categories, flavours, getProduct, menuUrl, products } from './catalogue'
import { Button, DailyFeature, FAQ, Heading, Photo, ProductCard, Reveal } from './components'

export const highlights = [[IceCreamCone, 'Flavourful creations'], [Sparkles, 'Endless combinations'], [Heart, 'Made for sweet moments'], [Stars, 'A scoop for every mood']]
const favourites = ['strawberry-swirl-cone', 'chocolate-fudge-sundae', 'pistachio-dream']
const steps = [['Discover your favourite flavour', 'Start with a familiar favourite or explore a new flavour.'], ['Customize your perfect scoop', 'Choose a cone or cup and finish it with the toppings you love.'], ['Complete your demo order', 'Try a simulated checkout with pickup or delivery.']]
export function CardGrid({ items }) {
  return <div className="product-grid">{items.map(product => <ProductCard key={product.id} product={product} />)}</div>
}
function CategoryLinks({ items = categories }) {
  return <div className="category-grid">{items.map(([id, name, image, , color]) => <Link key={id} className="category" style={{ '--tile': color }} to={menuUrl({ category: id })}>
    <Photo name={image} alt="" /><span>{name}<ArrowRight size={17} /></span>
  </Link>)}</div>
}
export function Editorial({ image, alt, label, title, children, className = '' }) {
  return <Reveal className={`wrap editorial ${className}`}><div className="editorial-photo"><Photo name={image} alt={alt} /></div><div className="editorial-copy"><Heading label={label} title={title} />{children}</div></Reveal>
}
export function Home() {
  const reduced = useReducedMotion()
  return <>
    <section className="hero"><div className="hero-visual"><Photo name="hero" alt="Strawberry and vanilla ice cream in a waffle cone surrounded by strawberries" eager /><span className="hero-spark" aria-hidden="true">✧</span></div><div className="wrap hero-layout"><motion.div className="hero-copy" initial={reduced ? false : { y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: .55 }}>
      <div className="eyebrow hero-label"><Sparkles size={16} /> Happiness in Every Scoop</div>
      <h1>Life is sweeter<br />with a <em>scoop.</em></h1>
      <p>From waffle cones and sundaes to gift boxes, find your favourite ice cream or build a scoop of your own.</p>
      <div className="actions"><Button to="/menu">Explore Our Menu</Button><Button secondary to="/build-your-own">Build Your Own</Button></div>
    </motion.div></div><svg className="hero-wave" viewBox="0 0 1440 45" preserveAspectRatio="none" aria-hidden="true"><path d="M0 17C136 70 302 8 453 18s226 31 379 8 250-22 366-1 179 9 242-10v30H0Z" /></svg></section>
    <section aria-label="The Scoopora experience" className="highlights"><ul className="wrap">{highlights.map(([Icon, label]) => <li key={label}><Icon size={22} aria-hidden="true" />{label}</li>)}</ul></section>
    <Reveal className="wrap section"><Heading label="The dessert menu" title="What are you craving?">From a simple scoop to something made for sharing.</Heading><CategoryLinks /></Reveal>
    <Reveal className="flavours section"><div className="wrap"><Heading label="Popular flavours" title="Meet the scoop lineup." /><div className="flavour-grid">{flavours.map(([id, name, color]) => <Link style={{ background: color }} key={id} to={menuUrl({ flavour: id })}><Photo name={products.find(product => product.category === 'scoops' && product.flavour === id).image} alt="" /><span>{name}<ArrowRight size={15} /></span></Link>)}</div><DailyFeature preview /><div className="actions"><Button secondary to="/flavour-finder">Find My Flavour</Button><Button secondary to="/mystery-scoop">Surprise Me</Button></div></div></Reveal>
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
