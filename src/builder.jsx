import React, { useRef, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, RotateCcw, ShoppingBag } from 'lucide-react'
import { formatPrice } from './catalogue'
import { addOns, bases, blankCustom, customBreakdown, customDetails, customPrice, normalizeCustom, scoopFlavours, SCOOP_PRICE } from './shopping'
import { useShopping } from './shopping-context'
import { Button, Quantity } from './components'
import { IceCreamPreview } from './builder-previews'

const titles = ['Choose your base', 'Choose your scoop count', 'Pick your flavours', 'Add toppings', 'Drizzle with sauce', 'Finish with extras']
const shortTitles = ['Base', 'Scoops', 'Flavours', 'Toppings', 'Sauces', 'Extras']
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
