import React, { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence, domAnimation, LazyMotion, MotionConfig, m as motion } from 'framer-motion'
import { ArrowRight, ChevronDown, Heart, Search, ShoppingBag, Menu, X } from 'lucide-react'
import './styles.css'
import { categories, menuUrl } from './catalogue'
import { Button, DailyFeature } from './components'
import { Home } from './home'
import { CartDrawer } from './cart-drawer'
import { ShoppingProvider, useShopping } from './shopping-context'
import { discoverLinks } from './engagement'
import { PageErrorBoundary, RouteMetadata, RoutePosition } from './route-shell'
import './shopping.css'
import './engagement.css'
import './polish.css'

const GiftBuilder = lazy(() => import('./celebrations').then(module => ({ default: module.GiftBuilder })))
const PartyOrders = lazy(() => import('./celebrations').then(module => ({ default: module.PartyOrders })))
const OrderHistory = lazy(() => import('./rewards-orders').then(module => ({ default: module.OrderHistory })))
const Rewards = lazy(() => import('./rewards-orders').then(module => ({ default: module.Rewards })))
const FlavourFinder = lazy(() => import('./discovery').then(module => ({ default: module.FlavourFinder })))
const Mystery = lazy(() => import('./discovery').then(module => ({ default: module.Mystery })))
const Builder = lazy(() => import('./builder').then(module => ({ default: module.Builder })))
const MenuPage = lazy(() => import('./pages').then(module => ({ default: module.MenuPage })))
const Product = lazy(() => import('./pages').then(module => ({ default: module.Product })))
const About = lazy(() => import('./pages').then(module => ({ default: module.About })))
const Contact = lazy(() => import('./pages').then(module => ({ default: module.Contact })))
const NotFound = lazy(() => import('./pages').then(module => ({ default: module.NotFound })))
const CartPage = lazy(() => import('./shopping-pages').then(module => ({ default: module.CartPage })))
const Wishlist = lazy(() => import('./shopping-pages').then(module => ({ default: module.Wishlist })))
const Checkout = lazy(() => import('./shopping-pages').then(module => ({ default: module.Checkout })))
const OrderConfirmation = lazy(() => import('./shopping-pages').then(module => ({ default: module.OrderConfirmation })))

const links = [['/', 'Home'], ['/menu', 'Menu'], ['/build-your-own', 'Build Your Own'], ['/about', 'About Us'], ['/contact', 'Contact']]
function Brand() {
  return <Link className="brand" to="/"><img src="/scoop.svg" alt="" width="42" height="42" />Scoopora<span>.</span></Link>
}
function DiscoverMenu() {
  const [open, setOpen] = useState(false)
  const toggle = useRef(null)
  const location = useLocation()
  useEffect(() => setOpen(false), [location])
  return <div className="discover-menu" onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false) }} onKeyDown={event => {
    if (open && event.key === 'Escape') { event.stopPropagation(); setOpen(false); toggle.current?.focus() }
  }}>
    <button ref={toggle} type="button" aria-expanded={open} aria-controls="discover-menu" onClick={() => setOpen(!open)}>Discover <ChevronDown size={15} aria-hidden="true" /></button>
    <div className="discover-popover" id="discover-menu" hidden={!open}>{discoverLinks.map(([to, label]) => <NavLink key={to} to={to}>{label}</NavLink>)}</div>
  </div>
}
function Header() {
  const [showBanner, setShowBanner] = useState(true)
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const toggle = useRef(null)
  const drawer = useRef(null)
  const cartButton = useRef(null)
  const { state } = useShopping()
  const count = state.lines.reduce((sum, line) => sum + line.quantity, 0)
  const location = useLocation()
  useEffect(() => {
    setOpen(false)
    if (drawer.current?.open) drawer.current.close()
  }, [location])
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  const navigation = links.map(([to, label]) => <NavLink end={to === '/'} key={to} to={to}>{label}</NavLink>)
  return <>
    {showBanner && <aside className="announcement"><Link to={menuUrl({ seasonal: '1' })}>✦ &nbsp; A little taste of sunshine. <b>Meet the seasonal collection <ArrowRight size={13} /></b></Link><button aria-label="Dismiss announcement" onClick={() => setShowBanner(false)}><X size={16} /></button></aside>}
    <header className={scrolled ? 'header scrolled' : 'header'} onKeyDown={event => { if (open && event.key === 'Escape') { setOpen(false); toggle.current?.focus() } }}>
      <div className="wrap nav">
        <Brand />
        <nav aria-label="Main navigation" className="desktop-nav">{navigation}<DiscoverMenu /></nav>
        <div className="nav-actions">
          <Link className="icon-button" aria-label="Search products" to="/menu#product-search"><Search size={20} /></Link>
          <Link className="icon-button shop-icon" aria-label={`Wishlist, ${state.wishlist.length} items`} to="/wishlist"><Heart size={20} /><span aria-hidden="true">{state.wishlist.length}</span></Link>
          <button ref={cartButton} className="icon-button shop-icon" aria-label={`Open cart, ${count} items`} aria-haspopup="dialog" onClick={() => drawer.current?.showModal()}><ShoppingBag size={20} /><span aria-hidden="true">{count}</span></button>
          <Button className="shop-nav-cta" to="/menu">Explore Menu</Button>
          <button ref={toggle} className="icon-button nav-toggle" aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen(value => !value)}>{open ? <X /> : <Menu />}</button>
        </div>
      </div>
      <AnimatePresence>{open && <motion.nav id="mobile-nav" className="mobile-nav" aria-label="Mobile navigation" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>{navigation}<details className="mobile-discover"><summary>Discover</summary>{discoverLinks.map(([to, label]) => <NavLink key={to} to={to}>{label}</NavLink>)}</details><Link to="/menu">Explore Menu <ArrowRight size={16} /></Link></motion.nav>}</AnimatePresence>
    </header>
    <CartDrawer dialog={drawer} onClose={() => cartButton.current?.focus()} />
  </>
}
function Footer() {
  return <footer><div className="wrap footer-grid"><div><Brand /><p>Happiness in Every Scoop.</p><p>Scoopora is a fictional ice cream storefront. Prices and recipes are illustrative.</p></div><nav aria-label="Footer navigation"><h2>Explore</h2>{links.map(([to, label]) => <Link key={to} to={to}>{label}</Link>)}<Link to="/wishlist">Wishlist</Link><Link to="/cart">Cart</Link></nav><nav aria-label="Product categories"><h2>On the menu</h2>{categories.map(([id, name]) => <Link key={id} to={menuUrl({ category: id })}>{name}</Link>)}</nav><nav aria-label="Discover Scoopora"><h2>Discover</h2>{discoverLinks.map(([to, label]) => <Link key={to} to={to}>{label}</Link>)}</nav></div><div className="wrap copyright">© {new Date().getFullYear()} Scoopora</div></footer>
}
function Layout() {
  const { pathname } = useLocation()
  const positions = useRef(new Map())
  const previous = useRef(null)
  const { storageMessage } = useShopping()
  return <><a className="skip" href="#main">Skip to content</a><RouteMetadata /><Header /><main id="main" tabIndex={-1}>
    {storageMessage && <div className="wrap storage-notice" role="status">{storageMessage}</div>}
    <PageErrorBoundary key={pathname}><Suspense fallback={<div className="wrap route-loading" role="status"><img src="/scoop.svg" width="38" height="38" alt="" />Loading your scoop…</div>}>
      <Outlet /><RoutePosition positions={positions} previous={previous} />
    </Suspense></PageErrorBoundary>
  </main><Footer /></>
}
createRoot(document.getElementById('root')).render(
  <PageErrorBoundary><LazyMotion features={domAnimation} strict><MotionConfig reducedMotion="user"><BrowserRouter><ShoppingProvider><Routes><Route element={<Layout />}>
    <Route index element={<Home />} /><Route path="menu" element={<MenuPage />} />
    <Route path="product/:slug" element={<Product />} /><Route path="about" element={<About />} />
    <Route path="contact" element={<Contact />} /><Route path="*" element={<NotFound />} />
    <Route path="build-your-own" element={<Builder />} /><Route path="wishlist" element={<Wishlist />} />
    <Route path="cart" element={<CartPage />} /><Route path="checkout" element={<Checkout />} />
    <Route path="order-confirmation/:orderId" element={<OrderConfirmation />} />
    <Route path="flavour-finder" element={<FlavourFinder />} /><Route path="mystery-scoop" element={<Mystery />} />
    <Route path="flavour-of-the-day" element={<DailyFeature />} /><Route path="rewards" element={<Rewards />} />
    <Route path="gift-box-builder" element={<GiftBuilder />} /><Route path="party-orders" element={<PartyOrders />} /><Route path="orders" element={<OrderHistory />} />
  </Route></Routes></ShoppingProvider></BrowserRouter></MotionConfig></LazyMotion></PageErrorBoundary>,
)
