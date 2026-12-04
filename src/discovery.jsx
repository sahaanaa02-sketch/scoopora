import React, { useRef, useState } from 'react'
import { m as motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react'
import { Button, FeatureHero, ProductCard } from './components'
import { IceCreamPreview } from './builder-previews'
import { formatPrice } from './catalogue'
import { questions, recommend } from './engagement'
import { customDetails, customPrice, mysteryScoop, scoopFlavours } from './shopping'
import { useShopping } from './shopping-context'

export function FlavourFinder() {
  const [answers, setAnswers] = useState([])
  const [step, setStep] = useState(0)
  const [error, setError] = useState('')
  const focus = useRef(null)
  const reduced = useReducedMotion()
  const finished = step === questions.length
  const matches = finished ? recommend(answers) : []
  function go(next) {
    setError('')
    setStep(next)
    requestAnimationFrame(() => focus.current?.focus())
  }
  return <>
    <FeatureHero label="Flavour Finder" title="Find the flavour that feels like you." copy="Six quick choices reveal the desserts that best match your taste and budget." image="blueberry" alt="A scoop of blueberry ice cream" tone="lavender" />
    <section className="wrap section quiz-section">
      {finished ? <>
        <div className="section-line"><h2 tabIndex={-1} ref={focus}>Your flavour matches</h2><button className="button secondary" onClick={() => { setAnswers([]); go(0) }}>Retake Quiz</button></div>
        {matches.length < 3 && <p className="notice">{matches.length ? 'Only these available products fit your selected budget.' : 'No available products fit your selected budget. Retake the quiz to try another range.'}</p>}
        <ol className="product-grid quiz-results">{matches.map(({ product, reasons }, index) => <li key={product.id}>
          <div className="quiz-reason"><strong>#{index + 1} match</strong><p>{reasons.length ? reasons.join(' · ') : 'An available option in your selected budget.'}</p></div>
          <ProductCard product={product} />
        </li>)}</ol>
      </> : <>
        <div className="quiz-card">
          <label className="eyebrow" htmlFor="quiz-progress">Question {step + 1} of {questions.length}</label><progress id="quiz-progress" max={questions.length} value={step + 1} />
          <motion.div key={step} initial={reduced ? false : { opacity: .35, x: 9 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .2 }}>
            <h2 ref={focus} tabIndex={-1} id="quiz-question">{questions[step][0]}</h2>
            <fieldset className="choice-grid" aria-labelledby="quiz-question">{questions[step][1].map(option => <label className="scoop-choice" key={option}>
              <input type="radio" name="quiz-choice" checked={answers[step] === option} onChange={() => { setAnswers(previous => [...previous.slice(0, step), option, ...previous.slice(step + 1)]); setError('') }} />{option}
            </label>)}</fieldset>
          </motion.div>
          {error && <p className="shop-error" role="alert">{error}</p>}
          <div className="actions">{step > 0 && <button className="button secondary" onClick={() => go(step - 1)}><ArrowLeft size={16} />Back</button>}
            <button className="button" onClick={() => answers[step] ? go(step + 1) : setError('Choose an answer to continue.')}>{step === questions.length - 1 ? 'See My Matches' : 'Next'}<ArrowRight size={16} /></button>
          </div>
        </div>
        <p className="shop-small quiz-note">Matches are based on taste, mood, texture, ingredients, dessert style and catalogue prices.</p>
      </>}
    </section>
  </>
}
const mysteryBudgets = [[0, 500, 'Up to LKR 500'], [500, 800, 'LKR 500–800'], [800, 1200, 'LKR 800–1,200'], [0, 5000, 'Any budget']]
export function Mystery() {
  const { dispatch, notify } = useShopping()
  const [budget, setBudget] = useState(0)
  const [count, setCount] = useState(1)
  const [excluded, setExcluded] = useState([])
  const [include, setInclude] = useState({ toppings: true, sauces: true })
  const [result, setResult] = useState(null)
  const [reveal, setReveal] = useState(0)
  const [error, setError] = useState('')
  const reduced = useReducedMotion()
  function change(update) {
    update()
    setResult(null)
    setError('')
  }
  function surprise() {
    const [min, max] = mysteryBudgets[budget]
    const rules = { min, max, count, excluded, ...include }
    let config = mysteryScoop(rules)
    for (let attempt = 0; result && config && JSON.stringify(config) === JSON.stringify(result) && attempt < 6; attempt++) config = mysteryScoop(rules)
    setError(config ? '' : 'No scoop fits these choices. Try a wider budget, fewer scoops or fewer exclusions.')
    setResult(config)
    setReveal(current => current + 1)
  }
  function add() {
    if (dispatch({ type: 'add', item: { type: 'custom', custom: result }, quantity: 1 })) notify('Your mystery scoop is in the cart.')
    else notify('This cart line can hold up to 20 items.')
  }
  return <>
    <FeatureHero label="Mystery Scoop" title="Ready for a sweet surprise?" copy="Set a budget and let chance pick the cone, flavours and finishing touches." image="rainbow" alt="Three colourful scoops in a waffle cone" tone="mango" />
    <div className="wrap section engagement-split">
      <section className="engagement-panel"><h2>Set your scoop rules</h2>
        <div className="field-pair">
          <div><label htmlFor="mystery-budget">Budget range</label><select id="mystery-budget" value={budget} onChange={e => change(() => setBudget(Number(e.target.value)))}>{mysteryBudgets.map(([, , label], index) => <option key={label} value={index}>{label}</option>)}</select></div>
          <div><label htmlFor="mystery-count">Number of scoops</label><select id="mystery-count" value={count} onChange={e => change(() => setCount(Number(e.target.value)))}>{[1, 2, 3].map(value => <option key={value}>{value}</option>)}</select></div>
        </div>
        <details className="ingredient-note"><summary>Exclude flavours ({excluded.length})</summary><fieldset className="choice-grid" aria-label="Excluded flavours">{Object.entries(scoopFlavours).map(([id, flavour]) => <label key={id} className="scoop-choice"><input type="checkbox" checked={excluded.includes(id)} onChange={() => change(() => setExcluded(excluded.includes(id) ? excluded.filter(key => key !== id) : [...excluded, id]))} />{flavour.name}</label>)}</fieldset></details>
        <p className="shop-small">Flavour exclusions are taste preferences. Ingredient and cross-contact information is illustrative.</p>
        <div className="field-pair">{['toppings', 'sauces'].map(key => <label className="shop-check" key={key}><input type="checkbox" checked={include[key]} onChange={e => change(() => setInclude({ ...include, [key]: e.target.checked }))} />Include {key}</label>)}</div>
        <button className="button" onClick={surprise}><Sparkles size={17} />{result ? 'Try Another Combination' : 'Surprise Me'}</button>
        {error && <p className="shop-error" role="alert">{error}</p>}
      </section>
      <section className="mystery-result" aria-label="Mystery scoop reveal">
        {result ? <motion.div key={reveal} initial={reduced ? false : { scale: .96, opacity: .4 }} animate={{ scale: 1, opacity: 1 }}>
          <IceCreamPreview custom={result} /><div className="mystery-copy"><h2>Your mystery scoop</h2><div role="status"><p>{customDetails(result).ingredients.join(' · ')}</p><strong>{formatPrice(customPrice(result))}</strong></div><div className="actions">
          <button className="button" onClick={add}>Add to Cart</button><Button secondary to="/build-your-own" state={{ custom: result }}>Customize This Scoop</Button></div></div>
        </motion.div> : <div className="mystery-await"><Sparkles aria-hidden="true" /><h2>A scoop under wraps.</h2><p>Your surprise will appear here.</p></div>}
      </section>
    </div>
  </>
}
