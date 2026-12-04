import React, { useLayoutEffect } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'
import { getProduct } from './catalogue'

const brandTitle = 'Scoopora — Happiness in Every Scoop'
const brandDescription = 'Explore Scoopora, an interactive ice cream shopping experience featuring customizable scoops, flavour discovery, gift boxes and sweet rewards.'
const publicPages = {
  '/menu': ['Ice Cream Menu', 'Browse scoops, waffle cones, sundaes, milkshakes, ice cream cakes and gift boxes priced in LKR.'],
  '/about': ['Our Story', 'Meet the fictional Sri Lankan ice cream storefront behind Scoopora.'],
  '/contact': ['Contact and FAQs', 'Find answers about Scoopora’s flavours, builders and demo shopping experience.'],
  '/build-your-own': ['Build Your Own Scoop', 'Choose a cone or cup, stack your favourite scoops and add toppings, sauces and extras.'],
  '/flavour-finder': ['Flavour Finder', 'Answer six questions to find ice cream and dessert recommendations that suit your taste and budget.'],
  '/mystery-scoop': ['Mystery Scoop', 'Reveal a surprise ice cream combination using your flavour preferences and budget.'],
  '/flavour-of-the-day': ['Flavour of the Day', 'Discover the current featured Scoopora flavour and its daily demo offer.'],
  '/gift-box-builder': ['Gift Box Builder', 'Fill a custom ice cream gift box with mini tubs, wrapping and a preset greeting.'],
  '/party-orders': ['Party Orders', 'Explore celebration packages and try Scoopora’s local demo party enquiry.'],
}
const privatePages = {
  '/cart': 'Your Cart', '/checkout': 'Demo Checkout', '/wishlist': 'Your Wishlist',
  '/orders': 'Order History', '/rewards': 'Scoop Rewards', '/order-confirmation': 'Order Confirmation',
}
export function routeMetadata(pathname) {
  const path = pathname.replace(/\/+$/, '') || '/'
  if (path === '/') return { title: brandTitle, description: brandDescription, indexable: true }
  const product = /^\/product\/([^/]+)$/.exec(path)
  if (product) {
    try {
      const item = getProduct(decodeURIComponent(product[1]))
      if (item) return { title: item.name + ' | Scoopora', description: item.description, indexable: true }
    } catch { /* A malformed URL uses the missing-page metadata. */ }
  }
  const page = publicPages[path]
  if (page) return { title: page[0] + ' | Scoopora', description: page[1], indexable: true }
  const title = privatePages[path] ?? (/^\/order-confirmation\/[^/]+$/.test(path) ? privatePages['/order-confirmation'] : 'Page Not Found')
  return { title: title + ' | Scoopora', description: brandDescription, indexable: false }
}

export function RouteMetadata() {
  const { pathname } = useLocation()
  useLayoutEffect(() => {
    const { title, description, indexable } = routeMetadata(pathname)
    document.title = title
    const meta = {
      'name:description': description,
      'name:robots': indexable ? 'index, follow' : 'noindex, nofollow',
      'property:og:title': title, 'property:og:description': description,
      'name:twitter:title': title, 'name:twitter:description': description,
    }
    for (const [key, value] of Object.entries(meta)) {
      const [attribute, ...tokens] = key.split(':')
      document.head.querySelector(`meta[${attribute}="${tokens.join(':')}"]`)?.setAttribute('content', value)
    }
  }, [pathname])
  return null
}

export function RoutePosition({ positions, previous }) {
  const location = useLocation()
  const action = useNavigationType()
  useLayoutEffect(() => {
    const prior = previous.current
    previous.current = location
    const y = action === 'POP' ? positions.current.get(location.key) : undefined
    const target = location.hash === '#product-search' && document.getElementById('product-search')
    if (target) {
      target.focus({ preventScroll: true })
      target.scrollIntoView({ block: 'center' })
    } else if (prior?.pathname !== location.pathname || action === 'POP') {
      window.scrollTo(0, y ?? 0)
      if (prior && prior.pathname !== location.pathname) document.getElementById('main')?.focus({ preventScroll: true })
    }
    const record = () => {
      positions.current.set(location.key, window.scrollY)
      if (positions.current.size > 80) positions.current.delete(positions.current.keys().next().value)
    }
    record()
    window.addEventListener('scroll', record, { passive: true })
    return () => window.removeEventListener('scroll', record)
  }, [action, location, positions, previous])
  return null
}

export class PageErrorBoundary extends React.Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    if (!this.state.failed) return this.props.children
    return <section className="wrap empty route-recovery"><h1>This scoop needs a moment.</h1><p>Try reloading the page or head back to the storefront.</p><div className="actions"><button type="button" className="button" onClick={() => window.location.reload()}>Reload Page</button><a className="button secondary" href="/">Return Home</a></div></section>
  }
}
