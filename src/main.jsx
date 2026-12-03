import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { ArrowRight, Search, Menu, X } from 'lucide-react'
import '@fontsource-variable/fredoka'
import '@fontsource/poppins/latin-400.css'
import '@fontsource/poppins/latin-500.css'
import '@fontsource/poppins/latin-600.css'
import './styles.css'
import { categories, menuUrl } from './catalogue'
import { Button } from './components'
import { Home, MenuPage, Product, About, Contact, NotFound } from './pages'

const links = [['/', 'Home'], ['/menu', 'Menu'], ['/about', 'About Us'], ['/contact', 'Contact']]
function Brand() {
  return <Link className="brand" to="/"><img src="/scoop.svg" alt="" width="42" height="42" />Scoopora<span>.</span></Link>
}
function Header() {
  const [showBanner, setShowBanner] = useState(true)
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const toggle = useRef(null)
  const location = useLocation()
  useEffect(() => { setOpen(false) }, [location])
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
        <nav aria-label="Main navigation" className="desktop-nav">{navigation}</nav>
        <div className="nav-actions">
          <Link className="icon-button" aria-label="Search products" to="/menu#product-search"><Search size={20} /></Link>
          <Button className="nav-cta" to="/menu">Explore Menu</Button>
          <button ref={toggle} className="icon-button nav-toggle" aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen(value => !value)}>{open ? <X /> : <Menu />}</button>
        </div>
      </div>
      <AnimatePresence>{open && <motion.nav id="mobile-nav" className="mobile-nav" aria-label="Mobile navigation" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>{navigation}<Link to="/menu">Explore Menu <ArrowRight size={16} /></Link></motion.nav>}</AnimatePresence>
    </header>
  </>
}
function Footer() {
  return <footer><div className="wrap footer-grid"><div><Brand /><p>Happiness in Every Scoop.</p></div><nav aria-label="Footer navigation"><h2>Explore</h2>{links.map(([to, label]) => <Link key={to} to={to}>{label}</Link>)}</nav><nav aria-label="Product categories"><h2>On the menu</h2>{categories.map(([id, name]) => <Link key={id} to={menuUrl({ category: id })}>{name}</Link>)}</nav><div><h2>Made for the portfolio</h2><p>Scoopora is a fictional ice cream storefront. Prices and recipes are illustrative.</p></div></div><div className="wrap copyright">© {new Date().getFullYear()} Scoopora</div></footer>
}
function Layout() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash === '#product-search') {
      document.getElementById('product-search')?.focus()
    } else {
      window.scrollTo(0, 0)
    }
  }, [pathname, hash])
  return <><a className="skip" href="#main">Skip to content</a><Header /><main id="main" tabIndex={-1}><motion.div key={pathname} initial={{ opacity: .85 }} animate={{ opacity: 1 }} transition={{ duration: .22 }}><Outlet /></motion.div></main><Footer /></>
}
createRoot(document.getElementById('root')).render(
  <MotionConfig reducedMotion="user"><BrowserRouter><Routes><Route element={<Layout />}>
    <Route index element={<Home />} /><Route path="menu" element={<MenuPage />} />
    <Route path="product/:slug" element={<Product />} /><Route path="about" element={<About />} />
    <Route path="contact" element={<Contact />} /><Route path="*" element={<NotFound />} />
  </Route></Routes></BrowserRouter></MotionConfig>,
)
