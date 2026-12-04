import React, { useId, useRef, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { AnimatePresence, m as motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, RotateCcw, ShoppingBag } from 'lucide-react'
import { formatPrice } from './catalogue'
import { addOns, bases, blankCustom, customBreakdown, customDetails, customPrice, normalizeCustom, scoopFlavours, SCOOP_PRICE } from './shopping'
import { useShopping } from './shopping-context'
import { Button, Quantity } from './components'

const titles = ['Choose your base', 'Choose your scoop count', 'Pick your flavours', 'Add toppings', 'Drizzle with sauce', 'Finish with extras']
const shortTitles = ['Base', 'Scoops', 'Flavours', 'Toppings', 'Sauces', 'Extras']
const sauceColors = { chocolate: '#542d24', caramel: '#af632a', strawberry: '#b42253', mango: '#ed851d', blueberry: '#623379', white: '#fff1d4' }
const toppingColors = { sprinkles: '#e95a99', chips: '#4f2c26', cookies: '#594137', nuts: '#a06b39', marshmallows: '#fff2ea', brownies: '#613226', berries: '#c82248', flakes: '#fff3d5', waffle: '#d89551', crunch: '#bc732d' }
const scoopShape = 'M-69 21C-81 8-69-16-57-29C-47-47-22-57 0-55C24-57 49-44 60-27C76-11 80 13 65 22C73 32 52 44 43 37C33 49 11 46 4 39C-7 47-23 46-31 39C-47 44-71 37-69 21Z'

function Scoop({ flavour, prefix, index, top, custom }) {
  const { color, fleck } = scoopFlavours[flavour || 'vanilla']
  const paint = prefix + 'paint' + index + flavour
  const clip = prefix + 'clip' + index + flavour
  const texture = prefix + 'texture' + index + flavour
  return <motion.g initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} style={{ transformOrigin: '0px 0px' }}>
    <defs>
      <radialGradient id={paint} cx="32%" cy="23%" r="77%"><stop offset="0" stopColor="#fff" stopOpacity=".65" /><stop offset=".42" stopColor={color} /><stop offset="1" stopColor={fleck} /></radialGradient>
      <clipPath id={clip}><path d={scoopShape} /></clipPath>
      <pattern id={texture} width="37" height="29" patternUnits="userSpaceOnUse" patternTransform="rotate(23)">
        <path d="M4 4h1m16 4h2m4 14h2M8 21h3m25 6h1m-3-16h1m-20 3h1" stroke={fleck} opacity=".35" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M9 7h2m12 9h1m-9 12h2m14-24h1" stroke="#fff4dd" opacity=".46" strokeWidth="1.7" strokeLinecap="round" />
      </pattern>
    </defs>
    <path d={scoopShape} fill={`url(#${paint})`} stroke={fleck} strokeWidth="1.3" />
    <g clipPath={`url(#${clip})`}>
      <path d={scoopShape} fill={`url(#${texture})`} />
      <path d="M-73 18Q-40 43-8 33T72 22" fill="none" stroke={fleck} strokeOpacity=".21" strokeWidth="9" />
      <path d="M-64 5Q-36-5-26 0T5-3M-48 26Q-21 16 0 21T51 18M12-40Q38-35 51-17" fill="none" stroke="#fff1dc" strokeOpacity=".42" strokeWidth="2.8" />
      {top && custom.sauces.map((id, i) => <path key={id} d={i ? 'M-52-32Q-34-12-28 8T-3 8T21 12T56-15' : 'M-68-18Q-50-6-44-23T-18-22T11-25T34-16T64-29'} fill="none" stroke={sauceColors[id]} strokeWidth="7" strokeLinecap="round" opacity=".91" />)}
      {top && custom.toppings.flatMap((id, i) => Array.from({ length: 7 }, (_, j) => {
        const x = (i * 23 + j * 31) % 110 - 55
        const y = (i * 13 + j * 17) % 56 - 36
        return <rect key={id + j} x={x} y={y} width={id === 'sprinkles' ? 8 : id === 'berries' ? 10 : 6} height={id === 'sprinkles' ? 3 : 5} rx="1.5" fill={id === 'sprinkles' && j % 2 ? '#41a893' : toppingColors[id]} transform={`rotate(${j * 34} ${x} ${y})`} />
      }))}
    </g>
  </motion.g>
}
export function IceCreamPreview({ custom }) {
  const uid = useId()
  const base = custom.base
  const coneColor = base === 'chocolate' ? '#82462e' : base === 'sugar' ? '#d5a17c' : '#db9a53'
  const topY = 221 - (custom.scoops.length - 1) * 56
  return <svg viewBox="0 0 340 390" className="ice-preview" role="img" aria-label={customDetails(custom).ingredients.join(', ') || 'Illustrated scoop preview'}>
    <defs>
      <pattern id={uid + 'waffle'} width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(42)"><path d="M0 0H16V16H0Z" fill={coneColor} /><path d="M0 0H16M0 0V16" stroke="#4a2c24" strokeOpacity=".44" strokeWidth="3" /><path d="M3 3H13M3 3V13" stroke="#ffdb9c" strokeOpacity=".57" strokeWidth="1.5" /></pattern>
      <linearGradient id={uid + 'cup'}><stop stopColor="#b4456a" /><stop offset=".4" stopColor="#fac1cc" /><stop offset="1" stopColor="#cf5d80" /></linearGradient>
    </defs>
    <ellipse cx="170" cy="362" rx="92" ry="12" fill="#8b3154" opacity=".16" />
    <circle cx="170" cy="174" r="128" fill="#fff3e0" opacity=".7" />
    <path d="M59 101q4 16 18 18q-14 3-18 18q-4-15-18-18q14-2 18-18ZM270 203q3 12 13 14q-10 2-13 13q-3-11-13-13q10-2 13-14Z" fill="#b23e6a" opacity=".65" />
    <AnimatePresence mode="wait" initial={false}>
      <motion.g key={base || 'none'} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
        {base === 'cup' ? <><path d="M94 249H246L228 327Q225 344 207 344H133Q115 344 112 327Z" fill={`url(#${uid}cup)`} stroke="#9b3556" strokeWidth="2" /><path d="M96 250H244" stroke="#fff1dd" strokeWidth="12" strokeLinecap="round" /><path d="m169 272 8 12 14 3-10 10 2 14-14-7-13 7 2-14-10-10 14-3Z" fill="#fff3de" /></> : <path d="M109 248H231L175 351Q170 360 165 351Z" fill={`url(#${uid}waffle)`} stroke="#86502e" strokeWidth="2" opacity={base ? 1 : .45} />}
      </motion.g>
    </AnimatePresence>
    <g transform={`translate(170 ${topY - 41})`}>
      {custom.extras.includes('wafer') && <rect x="-57" y="-47" width="12" height="70" rx="4" fill="#e5a66a" stroke="#994b37" transform="rotate(-22)" />}
      {custom.extras.includes('chocolate-wafer') && <rect x="37" y="-49" width="14" height="75" rx="4" fill="#794033" stroke="#4a2c24" transform="rotate(20)" />}
    </g>
    {custom.scoops.map((id, i) => <g key={i} transform={`translate(${170 + (i % 2 ? 7 : 0)} ${221 - i * 56}) scale(${1 - i * .065})`} opacity={id ? 1 : .55}>
      <AnimatePresence mode="wait" initial={false}><Scoop key={id} flavour={id} prefix={uid} index={i} top={i === custom.scoops.length - 1} custom={custom} /></AnimatePresence>
    </g>)}
    <g transform={`translate(170 ${topY - 43})`}>
      {custom.extras.includes('cream') && <path d="M-25 7Q-32-4-15-8Q-23-16-6-19Q-10-26 4-32Q2-25 12-22Q26-16 17-10Q33-5 25 7Z" fill="#fff7e9" stroke="#d9a886" strokeWidth="2" />}
      {custom.extras.includes('brownie') && <rect x="-38" y="-3" width="18" height="15" rx="3" fill="#66382a" transform="rotate(-18)" />}
      {custom.extras.includes('cherry') && <><circle cx="20" cy="-15" r="10" fill="#bd244a" /><path d="M20-22Q20-37 32-38" fill="none" stroke="#52653a" strokeWidth="2.4" /><circle cx="17" cy="-18" r="2.5" fill="#f799a5" /></>}
    </g>
  </svg>
}
function Choice({ children, checked, type = 'radio', name, onChange, disabled, color, fleck }) {
  return <label className="scoop-choice"><input type={type} name={name} checked={checked} onChange={onChange} disabled={disabled} />
    {color && <span className="flavour-chip" style={{ '--flavour': color, '--fleck': fleck }} />}
    <span>{children}</span>{checked && <Check size={15} aria-hidden="true" />}
  </label>
}
export function Builder() {
  const [params] = useSearchParams()
  const location = useLocation()
  const { state } = useShopping()
  const id = params.get('edit')
  const line = state.lines.find(item => item.id === id && item.type === 'custom')
  if (id && !line) return <div className="wrap empty"><h1>That scoop is gone.</h1><p>Start a fresh creation or return to your cart.</p><div className="actions"><Button to="/build-your-own">Start Building</Button><Button secondary to="/cart">View Cart</Button></div></div>
  return <BuilderForm key={id || location.key} line={line} preset={normalizeCustom(location.state?.custom)} />
}
function BuilderForm({ line, preset }) {
  const [custom, setCustom] = useState(() => line?.custom ?? preset ?? blankCustom())
  const [quantity, setQuantity] = useState(line?.quantity ?? 1)
  const [step, setStep] = useState(0)
  const [error, setError] = useState('')
  const heading = useRef(null)
  const { dispatch, notify } = useShopping()
  const navigate = useNavigate()
  const price = customPrice(custom)
  const details = customDetails(custom)
  const missing = !custom.base ? 0 : custom.scoops.some(id => !id) ? 2 : -1
  const group = Object.keys(addOns)[step - 3]
  const current = addOns[group]
  function go(next, message = '') {
    setStep(next)
    setError(message)
    requestAnimationFrame(() => heading.current?.focus())
  }
  function change(key, value) {
    setCustom(previous => ({ ...previous, [key]: value }))
    setError('')
  }
  function next() {
    if (step === 0 && !custom.base) { setError('Choose a base to continue.'); return }
    if (step === 2 && missing === 2) { setError('Select a flavour for every scoop.'); return }
    go(step + 1)
  }
  function submit() {
    if (missing !== -1) { go(missing, missing === 0 ? 'Choose a base first.' : 'Select a flavour for every scoop.'); return }
    if (!normalizeCustom(custom)) { setError('Review your selections before adding your scoop.'); return }
    if (!dispatch({ type: line ? 'edit' : 'add', id: line?.id, item: { type: 'custom', custom }, quantity })) {
      setError('This selection would exceed the 20-item limit for an identical scoop.')
      return
    }
    notify(line ? 'Your custom scoop has been updated.' : 'Your custom scoop is in the cart.')
    if (line) navigate('/cart')
  }
  return <>
    <section className="page-title shop-title"><div className="wrap"><div className="eyebrow">The Scoopora ice cream builder</div><h1>{line ? 'Edit your custom scoop.' : 'Your scoop. Your rules.'}</h1><p>Mix your favourite flavours, layer the toppings and make a dessert that’s yours.</p></div></section>
    <div className="wrap section builder-layout">
      <aside className="scoop-studio" id="scoop-preview" aria-label="Your scoop preview and price">
        <div className="studio-art"><span className="eyebrow">Your creation</span><IceCreamPreview custom={custom} /></div>
        <div className="studio-summary"><dl className="money-list">{customBreakdown(custom).map(([label, amount]) => <div key={label}><dt>{label}</dt><dd>{formatPrice(amount)}</dd></div>)}</dl><p>Per ice cream <strong>{formatPrice(price)}</strong></p></div>
      </aside>
      <section className="scoop-controls" aria-label="Customize your ice cream">
        <ol className="builder-progress" aria-label="Builder steps">{shortTitles.map((name, i) => <li key={name}><button type="button" aria-current={step === i ? 'step' : undefined} onClick={() => go(i)}><span>{i + 1}</span>{name}</button></li>)}</ol>
        <div className="eyebrow">Step {step + 1} of 6</div>
        <h2 ref={heading} tabIndex={-1}>{titles[step]}</h2>
        {step === 0 && <fieldset className="choice-grid" aria-label="Choose your base">{Object.entries(bases).map(([id, item]) => <Choice key={id} name="base" checked={custom.base === id} onChange={() => change('base', id)}>{item.name}<small>{formatPrice(item.price)}</small></Choice>)}</fieldset>}
        {step === 1 && <fieldset className="choice-grid" aria-label="Number of scoops">{[1, 2, 3].map(count => <Choice key={count} name="count" checked={custom.scoops.length === count} onChange={() => change('scoops', Array.from({ length: count }, (_, i) => custom.scoops[i] ?? ''))}>{count} {count === 1 ? 'scoop' : 'scoops'}<small>{formatPrice(count * SCOOP_PRICE)}</small></Choice>)}</fieldset>}
        {step === 2 && custom.scoops.map((selected, index) => <fieldset className="choice-grid flavour-choices" key={index}><legend>Scoop {index + 1}</legend>{Object.entries(scoopFlavours).map(([id, item]) => <Choice key={id} name={'scoop-' + index} color={item.color} fleck={item.fleck} checked={id === selected} onChange={() => change('scoops', custom.scoops.map((value, i) => i === index ? id : value))}>{item.name}</Choice>)}</fieldset>)}
        {current && <><p>Optional · {custom[group].length} of {current.limit} selected</p><fieldset className="choice-grid" aria-label={current.label}>{Object.entries(current.options).map(([id, item]) => {
          const list = custom[group]
          const checked = list.includes(id)
          return <Choice key={id} type="checkbox" checked={checked} disabled={!checked && list.length === current.limit} onChange={() => change(group, checked ? list.filter(value => value !== id) : [...list, id])}>{item.name}<small>{formatPrice(item.price)}</small></Choice>
        })}</fieldset></>}
        <div className="actions builder-navigation">{step > 0 && <button className="button secondary" onClick={() => go(step - 1)}><ArrowLeft size={16} /> Back</button>}{step < 5 && <button className="button" onClick={next}>Next Step <ArrowRight size={16} /></button>}<button className="text-button reset-builder" onClick={() => { setCustom(blankCustom()); setQuantity(1); go(0) }}><RotateCcw size={15} /> Reset</button></div>
        <details className="ingredient-note"><summary>Illustrative ingredients and allergens</summary><p>Selections: {details.ingredients.join(', ') || 'Choose your ingredients to see them here.'}</p><p>Illustrative allergens: {details.allergens.join(', ') || 'See details as you add ingredients.'} Preparation and cross-contact information is unverified.</p></details>
        {error && <p className="shop-error" role="alert">{error}</p>}
        <div className="builder-buy"><Quantity label="Custom scoop quantity" value={quantity} onChange={setQuantity} /><div><span>Total</span><strong aria-live="polite">{formatPrice(price * quantity)}</strong></div><button className="button" onClick={submit}><ShoppingBag size={16} />{line ? 'Save Changes' : 'Add to Cart'}</button></div>
      </section>
    </div>
  </>
}
