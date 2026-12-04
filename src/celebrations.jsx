import React, { useId, useRef, useState } from 'react'
import { m as motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Gift, RotateCcw } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Button, FeatureHero, Quantity } from './components'
import { blankGift, boxExtras, boxSizes, CARD_PRICE, giftBreakdown, giftPrice, localDateKey, MAX_GUESTS, normalizeGift, occasions, packaging, partyEstimate, partyPackages, partyTypes, validateParty } from './engagement'
import { formatPrice } from './catalogue'
import { scoopFlavours } from './shopping'
import { useShopping } from './shopping-context'

const giftSteps = ['Box size', 'Flavours', 'Packaging', 'Occasion', 'Greeting card', 'Extras']
function GiftPreview({ gift }) {
  const id = useId()
  const reduced = useReducedMotion()
  const style = packaging[gift.packaging]
  const columns = gift.flavours.length === 4 ? 2 : 3
  const rows = Math.ceil(gift.flavours.length / columns)
  const label = [boxSizes[gift.size].name, style.name + ' packaging', ...gift.flavours.map(value => scoopFlavours[value]?.name || 'empty slot'),
    ...(gift.card !== null ? [occasions[gift.occasion].messages[gift.card]] : []), ...gift.extras.map(key => boxExtras[key].name)].join(', ')
  return <svg className="gift-preview" viewBox="0 0 440 417" role="img" aria-label={label}>
    <defs><pattern id={id} width="20" height="20" patternUnits="userSpaceOnUse"><path d="M10 6v8M6 10h8" stroke="#fff7e9" strokeWidth="1.3" opacity=".72" /></pattern></defs>
    <circle cx="220" cy="200" r="173" fill="#fff7e7" />
    <path d="M54 71l6 12 12 6-12 6-6 12-6-12-12-6 12-6ZM381 244l5 9 9 5-9 5-5 9-5-9-9-5 9-5Z" fill="#b34668" opacity=".7" />
    <ellipse cx="226" cy="366" rx="160" ry="22" fill="#6c3954" opacity=".14" />
    <motion.rect x="78" y="52" width="290" height="309" rx="24" animate={{ fill: style.color }} transition={{ duration: reduced ? 0 : .3 }} stroke="#795344" strokeWidth="2" />
    <rect x="79" y="53" width="288" height="307" rx="24" fill={`url(#${id})`} />
    <rect x="95" y="72" width="256" height="267" rx="18" fill="#a56c64" opacity=".34" />
    <rect x="101" y="78" width="244" height="251" rx="15" fill="#fff6e7" />
    <g role="presentation">{gift.flavours.map((key, index) => {
      const flavour = scoopFlavours[key]
      const x = 223 + (index % columns - (columns - 1) / 2) * 72
      const y = 202 + (Math.floor(index / columns) - (rows - 1) / 2) * 72
      return <g key={index} transform={`translate(${x} ${y})`}>
        <circle cy="3" r="30" fill="#634236" opacity=".2" />
        <circle r="29" fill="#fef8e9" stroke="#b88772" />
        <motion.circle r="24" animate={{ fill: flavour?.color ?? '#eddfd3' }} transition={{ duration: reduced ? 0 : .25 }} />
        <path d="M-21 3a22 22 0 0 0 42 0" fill="none" stroke="#4a2c24" strokeOpacity=".13" strokeWidth="2" />
        <path d="M-17-11q15-16 30-6" fill="none" stroke="#fff9eb" strokeOpacity=".7" strokeWidth="2" strokeLinecap="round" />
        {flavour && <><path d="M-16 2C-18-10-5-18 8-15M-9 10q8-11 19-7q7 4 3 11" fill="none" stroke={flavour.fleck} strokeOpacity=".44" strokeWidth="2" strokeLinecap="round" /><path d="M-11-9h2m6 4h3m6-7h2m5 5h2m-23 18h3m9 6h2" stroke={flavour.fleck} strokeWidth="2" strokeLinecap="round" /></>}
      </g>
    })}</g>
    {gift.card !== null && <motion.g initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} transform="translate(30 259) rotate(-12)">
      <rect width="93" height="67" rx="6" fill="#fff5db" stroke="#a67555" strokeWidth="2" /><path d="M0 4l46 33L93 4M12 55l20-15m47 15L59 40" fill="none" stroke="#cc9d78" strokeWidth="2" /><circle cx="46" cy="34" r="10" fill="#a54664" />
    </motion.g>}
    {gift.extras.map((key, index) => <g key={key} transform={`translate(${102 + index * 72} 344)`}>
      <rect width="61" height="30" rx="5" fill={{ wafers: '#d69c71', brownies: '#89534a', sprinkles: '#c48db5' }[key]} stroke="#835044" /><path d="M9 11h43m-31 7h19" stroke="#fff6dd" opacity=".84" />
    </g>)}
  </svg>
}
export function GiftBuilder() {
  const [params] = useSearchParams()
  const edit = params.get('edit')
  const { state } = useShopping()
  const line = state.lines.find(item => item.type === 'gift' && item.id === edit)
  if (edit && !line) return <div className="wrap empty"><h1>That gift box is gone.</h1><Button to="/gift-box-builder">Start a Gift Box</Button></div>
  return <GiftForm key={edit || 'new'} line={line} />
}
function GiftForm({ line }) {
  const [gift, setGift] = useState(() => line?.gift ?? blankGift())
  const [step, setStep] = useState(0)
  const [quantity, setQuantity] = useState(line?.quantity ?? 1)
  const [error, setError] = useState('')
  const heading = useRef(null)
  const { dispatch, notify } = useShopping()
  const navigate = useNavigate()
  function go(index, message = '') {
    setStep(index)
    setError(message)
    requestAnimationFrame(() => heading.current?.focus())
  }
  function update(values) {
    setGift(current => ({ ...current, ...values }))
    setError('')
  }
  function submit() {
    const config = normalizeGift(gift, scoopFlavours)
    if (!config) { go(1, 'Choose a flavour for every tub.'); return }
    if (!dispatch({ type: line ? 'edit' : 'add', id: line?.id, item: { type: 'gift', gift: config }, quantity })) {
      setError('This would exceed 20 identical gift boxes in the cart.')
      return
    }
    notify(line ? 'Your gift box was updated.' : 'Your gift box is in the cart.')
    if (line) navigate('/cart')
  }
  const radio = (group, id, text, selected, change, price) => <label className="scoop-choice" key={id}>
    <input type="radio" name={group} checked={selected} onChange={change} /><span>{text}{price !== undefined && <small>{price ? formatPrice(price) : 'Included'}</small>}</span>
  </label>
  return <>
    <FeatureHero label="Gift Box Builder" title={line ? 'Edit your gift box.' : 'A box full of happiness.'} copy="Fill each mini tub, choose a wrap and finish with a little something extra." image="gift" alt="Ice cream tubs in a gift box" tone="green" />
    <div className="wrap section builder-layout gift-layout">
      <aside className="scoop-studio" aria-label="Gift box preview and pricing"><div className="gift-stage"><div className="eyebrow">{boxSizes[gift.size].tubs} mini tubs</div><GiftPreview gift={gift} /></div><div className="studio-summary">
        <dl className="money-list">{giftBreakdown(gift).map(([label, amount]) => <div key={label}><dt>{label}</dt><dd>{formatPrice(amount)}</dd></div>)}</dl><p>Per gift box <strong>{formatPrice(giftPrice(gift))}</strong></p>
      </div></aside>
      <section className="scoop-controls" aria-label="Customize your gift box">
        <ol className="builder-progress" aria-label="Gift builder steps">{giftSteps.map((title, index) => <li key={title}><button aria-current={step === index ? 'step' : undefined} onClick={() => go(index)}><span>{index + 1}</span>{title}</button></li>)}</ol>
        <h2 ref={heading} id="gift-step" tabIndex={-1}>{giftSteps[step]}</h2>
        {step === 1 ? <div className="tub-grid">{gift.flavours.map((value, index) => <div className="tub-field" key={index}><label htmlFor={'tub-' + index}><span style={{ background: scoopFlavours[value]?.color }} />Tub {index + 1}</label>
          <select id={'tub-' + index} value={value} onChange={e => update({ flavours: gift.flavours.map((flavour, i) => i === index ? e.target.value : flavour) })}><option value="">Choose flavour</option>{Object.entries(scoopFlavours).map(([id, item]) => <option key={id} value={id}>{item.name}</option>)}</select>
        </div>)}</div> : <fieldset className="choice-grid" aria-labelledby="gift-step">
          {step === 0 && Object.entries(boxSizes).map(([id, size]) => radio('size', id, `${size.name} · ${size.tubs} tubs`, gift.size === id, () => update({ size: id, flavours: Array.from({ length: size.tubs }, (_, i) => gift.flavours[i] || '') }), size.price))}
          {step === 2 && Object.entries(packaging).map(([id, item]) => radio('packaging', id, item.name, gift.packaging === id, () => update({ packaging: id }), item.price))}
          {step === 3 && Object.entries(occasions).map(([id, item]) => radio('occasion', id, item.name, gift.occasion === id, () => update({ occasion: id, card: null })))}
          {step === 4 && <>{radio('card', 'none', 'No card', gift.card === null, () => update({ card: null }))}{occasions[gift.occasion].messages.map((message, index) => radio('card', index, message, gift.card === index, () => update({ card: index }), CARD_PRICE))}</>}
          {step === 5 && Object.entries(boxExtras).map(([id, extra]) => <label className="scoop-choice" key={id}><input type="checkbox" checked={gift.extras.includes(id)} onChange={e => update({ extras: e.target.checked ? [...gift.extras, id] : gift.extras.filter(key => key !== id) })} /><span>{extra.name}<small>{formatPrice(extra.price)}</small></span></label>)}
        </fieldset>}
        {step === 4 && <p className="shop-small">Greeting cards use preset messages for your selected occasion.</p>}
        <div className="actions builder-navigation">{step > 0 && <button className="button secondary" onClick={() => go(step - 1)}><ArrowLeft size={16} />Back</button>}{step < 5 && <button className="button" onClick={() => step === 1 && gift.flavours.includes('') ? setError('Choose a flavour for every tub.') : go(step + 1)}>Next Step<ArrowRight size={16} /></button>}
          <button className="text-button reset-builder" onClick={() => { setGift(blankGift()); setQuantity(1); go(0) }}><RotateCcw size={15} />Reset</button>
        </div>
        {error && <p className="shop-error" role="alert">{error}</p>}
        <div className="builder-buy"><Quantity label="Gift box quantity" value={quantity} onChange={setQuantity} /><div><span>Total</span><strong aria-live="polite">{formatPrice(giftPrice(gift) * quantity)}</strong></div>
          <button className="button" onClick={submit}><Gift size={16} />{line ? 'Save Changes' : 'Add to Cart'}</button></div>
      </section>
    </div>
  </>
}

const partyFields = [['name', 'Name', 'text'], ['email', 'Email', 'email'], ['phone', 'Phone', 'tel'], ['type', 'Event type', 'select'], ['date', 'Event date', 'date'], ['guests', 'Estimated guest count', 'number'], ['package', 'Preferred package', 'select'], ['message', 'Message (optional)', 'textarea']]
export function PartyOrders() {
  const [guests, setGuests] = useState('')
  const [pkg, setPackage] = useState('')
  const [errors, setErrors] = useState({})
  const [complete, setComplete] = useState(false)
  const { day } = useShopping()
  const estimate = partyEstimate(guests, pkg)
  function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const invalid = validateParty(Object.fromEntries(new FormData(form)), localDateKey())
    setErrors(invalid)
    const first = Object.keys(invalid)[0]
    setComplete(!first)
    if (first) requestAnimationFrame(() => form.elements.namedItem(first)?.focus())
    else { form.reset(); setGuests(''); setPackage('') }
  }
  return <>
    <FeatureHero label="Party Orders" title="Make room for dessert." copy="Explore ice cream party concepts for birthdays, weddings and other sweet occasions." image="cake" alt="Layered strawberry ice cream celebration cake" tone="mango" />
    <section className="wrap section engagement-split">
      <div><h2>Plan a celebration</h2><p className="party-intro">Try the demo enquiry to estimate a package for your guest count. The result is illustrative and creates no booking.</p><form className="party-form" onSubmit={submit} onChange={e => { if (complete) setComplete(false); if (errors[e.target.name]) setErrors(current => ({ ...current, [e.target.name]: '' })) }} noValidate>
        {partyFields.map(([id, label, type]) => {
          const props = { id: 'party-' + id, name: id, required: id !== 'message', 'aria-invalid': Boolean(errors[id]), 'aria-describedby': errors[id] ? 'party-error-' + id : undefined }
          const opts = id === 'type' ? partyTypes.map(name => [name, name]) : Object.entries(partyPackages).map(([key, value]) => [key, value.name])
          return <div key={id} className={id === 'message' ? 'party-message' : ''}><label htmlFor={props.id}>{label}</label>{type === 'select' ? <select {...props} value={id === 'package' ? pkg : undefined} onChange={id === 'package' ? e => setPackage(e.target.value) : undefined}><option value="">Select one</option>{opts.map(([value, title]) => <option key={value} value={value}>{title}</option>)}</select> :
            type === 'textarea' ? <textarea {...props} /> : <input {...props} type={type} min={id === 'date' ? day ?? localDateKey() : id === 'guests' ? 1 : undefined} max={id === 'guests' ? MAX_GUESTS : undefined} value={id === 'guests' ? guests : undefined} onChange={id === 'guests' ? e => setGuests(e.target.value) : undefined} />}
            {errors[id] && <p className="error" id={'party-error-' + id}>{errors[id]}</p>}</div>
        })}
        <p className="shop-small party-message">Guest count must be a whole number from 1 to {MAX_GUESTS}. Your enquiry details stay in this form.</p>
        <div className="party-message"><button className="button" type="submit">Complete Demo Enquiry</button><div role="status">{complete && <p className="notice">Demo enquiry completed. No enquiry was transmitted and no booking was created.</p>}</div></div>
      </form></div>
      <aside className="party-packages"><div className="eyebrow">Demonstration packages</div><h2>Something for every party.</h2><ul>{Object.entries(partyPackages).map(([id, item]) => <li key={id} className={id === pkg ? 'package-active' : ''}><h3>{item.name}</h3><p>{item.range} guests · {formatPrice(item.rate)} per guest</p><button className="text-button" onClick={() => { setPackage(id); setErrors(current => ({ ...current, package: '' })) }}>Select {item.name}</button></li>)}</ul>
        <div className="party-estimate" role="status"><strong>Illustrative estimate</strong><p>{estimate === null ? 'Select a package and enter your guest count.' : formatPrice(estimate)}</p></div>
      </aside>
    </section>
  </>
}
