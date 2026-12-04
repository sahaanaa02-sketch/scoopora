import { getProduct } from './catalogue'
import { boxSizes, dailyProduct, dailyUnitDiscount, giftDetails, giftPrice, localDateKey, normalizeGift, validPhone } from './engagement'

export const MAX_QUANTITY = 20
export const SCOOP_PRICE = 250
export const DELIVERY_FEE = 350
export const STORAGE_KEY = 'scoopora.shopping'
export const COUPONS = { SCOOP10: 10, SWEET15: 15, WELCOME20: 20, FREESHIP: 0 }
export const REWARDS = { 50: 100, 100: 250, 200: 600, 350: 1200 }
const tiers = [[0, 'Little Scooper'], [100, 'Sweet Explorer'], [250, 'Scoop Lover'], [500, 'Scoop Royalty']]
export function membership(points) {
  const index = tiers.findLastIndex(([minimum]) => points >= minimum)
  const [minimum, name] = tiers[Math.max(0, index)]
  const next = tiers[index + 1]?.[0] ?? null
  return { name, minimum, next, remaining: next === null ? 0 : next - points }
}
export const earnedPoints = ({ subtotal, discount }) => Math.floor(Math.max(0, subtotal - discount) / 100)

const options = entries => Object.fromEntries(entries.map(([id, name, price, allergens = []]) => [id, { name, price, allergens }]))
export const bases = options([
  ['waffle', 'Classic Waffle Cone', 100, ['wheat', 'egg']], ['chocolate', 'Chocolate Cone', 150, ['wheat', 'egg']],
  ['sugar', 'Sugar Cone', 80, ['wheat']], ['cup', 'Dessert Cup', 100],
])
export const scoopFlavours = Object.fromEntries([
  ['vanilla', 'Vanilla', '#f6dfaf', '#9f795d'], ['chocolate', 'Chocolate', '#85513d', '#472c25'],
  ['strawberry', 'Strawberry', '#f691a5', '#ac3456'], ['pistachio', 'Pistachio', '#b5c780', '#5b7336'],
  ['mango', 'Mango', '#ffc052', '#e47f2c'], ['blueberry', 'Blueberry', '#ae96d7', '#63387e'],
  ['cookie', 'Cookies and Cream', '#e9dcca', '#473832'], ['caramel', 'Salted Caramel', '#d5a066', '#995634'],
  ['mint', 'Mint Chocolate', '#a4d7bc', '#594433'], ['coconut', 'Coconut', '#f9f0e3', '#b89a7e'],
  ['coffee', 'Coffee', '#bb896b', '#694032'], ['raspberry', 'Raspberry', '#db628c', '#991d5c'],
].map(([id, name, color, fleck]) => [id, { name, color, fleck, allergens: ['milk', ...(id === 'pistachio' ? ['tree nuts (pistachio)'] : []), ...(id === 'cookie' ? ['wheat'] : [])] }]))
export const addOns = {
  toppings: { label: 'Toppings', limit: 5, options: options([
    ['sprinkles', 'Rainbow Sprinkles', 50], ['chips', 'Chocolate Chips', 75], ['cookies', 'Crushed Cookies', 75, ['wheat']],
    ['nuts', 'Chopped Nuts', 100, ['tree nuts']], ['marshmallows', 'Marshmallows', 75], ['brownies', 'Brownie Pieces', 125, ['milk', 'wheat', 'egg']],
    ['berries', 'Fresh Strawberries', 150], ['flakes', 'Coconut Flakes', 50], ['waffle', 'Waffle Pieces', 75, ['wheat', 'egg']], ['crunch', 'Caramel Crunch', 100, ['milk']],
  ]) },
  sauces: { label: 'Sauces', limit: 2, options: options([
    ['chocolate', 'Chocolate', 75], ['caramel', 'Caramel', 75, ['milk']], ['strawberry', 'Strawberry', 75],
    ['mango', 'Mango', 75], ['blueberry', 'Blueberry', 75], ['white', 'White Chocolate', 100, ['milk']],
  ]) },
  extras: { label: 'Extras', limit: 3, options: options([
    ['cream', 'Whipped Cream', 100, ['milk']], ['cherry', 'Cherry', 50], ['wafer', 'Wafer Stick', 50, ['wheat']],
    ['chocolate-wafer', 'Chocolate Wafer', 75, ['milk', 'wheat']], ['brownie', 'Mini Brownie', 125, ['milk', 'wheat', 'egg']],
  ]) },
}
export const blankCustom = () => ({ base: '', scoops: [''], toppings: [], sauces: [], extras: [] })
const groups = Object.entries(addOns)
const has = (items, id) => typeof id === 'string' && Object.hasOwn(items, id)
export function normalizeCustom(value) {
  if (!has(bases, value?.base) || !Array.isArray(value.scoops) || value.scoops.length < 1 || value.scoops.length > 3 || !value.scoops.every(id => has(scoopFlavours, id))) return null
  const custom = { base: value.base, scoops: [...value.scoops] }
  for (const [key, { options, limit }] of groups) {
    const list = value[key]
    if (!Array.isArray(list) || list.length > limit || new Set(list).size !== list.length || !list.every(id => has(options, id))) return null
    custom[key] = [...list].sort()
  }
  return custom
}
export function customBreakdown(custom) {
  return [
    ['Base', has(bases, custom.base) ? bases[custom.base].price : 0],
    ['Scoops × ' + custom.scoops.length, custom.scoops.length * SCOOP_PRICE],
    ...groups.map(([key, { label, options }]) => [label, custom[key].reduce((sum, id) => sum + options[id].price, 0)]),
  ]
}
export const customPrice = custom => customBreakdown(custom).reduce((sum, [, price]) => sum + price, 0)
export function customDetails(custom) {
  const selected = [
    ...(has(bases, custom.base) ? [bases[custom.base]] : []),
    ...custom.scoops.filter(id => has(scoopFlavours, id)).map(id => scoopFlavours[id]),
    ...groups.flatMap(([key, { options }]) => custom[key].map(id => options[id])),
  ]
  return { ingredients: selected.map(item => item.name), allergens: [...new Set(selected.flatMap(item => item.allergens))] }
}
export function mysteryScoop({ min = 0, max, count, excluded = [], toppings = true, sauces = true }, random = Math.random) {
  if (![1, 2, 3].includes(count) || !Number.isSafeInteger(min) || !Number.isSafeInteger(max) || min < 0 || max < min) return null
  const flavours = Object.keys(scoopFlavours).filter(id => !excluded.includes(id))
  if (!flavours.length) return null
  const pick = items => items[Math.floor(random() * items.length)]
  const addOnSets = groups.map(([key, group]) => {
    if ((key === 'toppings' && !toppings) || (key === 'sauces' && !sauces)) return [[]]
    const ids = Object.keys(group.options)
    const sets = [[]]
    // Enumerate bounded combinations so narrow budgets cannot fail by chance.
    function combinations(start, chosen) {
      if (chosen.length === group.limit) return
      for (let i = start; i < ids.length; i++) {
        const next = [...chosen, ids[i]]
        sets.push(next)
        combinations(i + 1, next)
      }
    }
    combinations(0, [])
    return sets
  })
  const candidates = []
  // Group by cost to choose among valid combinations without storing every configuration.
  const [toppingCosts, sauceCosts, extraCosts] = addOnSets.map((sets, index) => {
    const { options } = groups[index][1]
    const prices = new Map()
    for (const set of sets) {
      const price = set.reduce((sum, id) => sum + options[id].price, 0)
      if (!prices.has(price)) prices.set(price, [])
      prices.get(price).push(set)
    }
    return prices
  })
  for (const [base, item] of Object.entries(bases)) {
    for (const [t, toppingLists] of toppingCosts) {
      for (const [s, sauceLists] of sauceCosts) {
        for (const [e, extraLists] of extraCosts) {
          const total = item.price + count * SCOOP_PRICE + t + s + e
          if (total >= min && total <= max) candidates.push({ base, toppingLists, sauceLists, extraLists })
        }
      }
    }
  }
  if (!candidates.length) return null
  const choice = pick(candidates)
  return normalizeCustom({ base: choice.base, scoops: Array.from({ length: count }, () => pick(flavours)), toppings: pick(choice.toppingLists), sauces: pick(choice.sauceLists), extras: pick(choice.extraLists) })
}
const validQty = qty => Number.isInteger(qty) && qty >= 1 && qty <= MAX_QUANTITY
export function makeLine(input, quantity) {
  if (!validQty(quantity)) return null
  if (input?.type === 'custom') {
    const custom = normalizeCustom(input.custom)
    return custom ? { id: 'custom:' + JSON.stringify(custom), type: 'custom', custom, quantity } : null
  }
  if (input?.type === 'gift') {
    const gift = normalizeGift(input.gift, scoopFlavours)
    return gift ? { id: 'gift:' + JSON.stringify(gift), type: 'gift', gift, quantity } : null
  }
  if (input?.type !== 'product' || typeof input.slug !== 'string' || !getProduct(input.slug)) return null
  return { id: 'product:' + input.slug, type: 'product', slug: input.slug, quantity }
}
export function describeLine(line) {
  if (line.type === 'custom') return { name: 'Your custom scoop', price: customPrice(line.custom), available: true, summary: customDetails(line.custom).ingredients.join(' · ') }
  if (line.type === 'gift') return { name: boxSizes[line.gift.size].name, price: giftPrice(line.gift), available: true, image: 'gift', alt: 'A gift box with ice cream tubs', summary: giftDetails(line.gift, scoopFlavours) }
  const product = getProduct(line.slug)
  return product ? { name: product.name, price: product.price, available: product.available, image: product.image, alt: product.alt, summary: product.categoryName } : null
}
export const normalizeCoupon = input => {
  const code = typeof input === 'string' ? input.trim().toUpperCase() : ''
  return has(COUPONS, code) ? code : ''
}
export function totals(lines, coupon, fulfilment = 'pickup') {
  const subtotal = lines.reduce((sum, line) => sum + (describeLine(line)?.price ?? 0) * line.quantity, 0)
  const code = normalizeCoupon(coupon)
  const discount = Math.round(subtotal * (COUPONS[code] ?? 0) / 100)
  const delivery = subtotal && fulfilment === 'delivery' && code !== 'FREESHIP' ? DELIVERY_FEE : 0
  return { subtotal, discount, delivery, total: subtotal - discount + delivery }
}
const emptyLoyalty = () => ({ available: 0, lifetime: 0, activity: [], settlements: [] })
export const emptyShopping = () => ({ lines: [], wishlist: [], coupon: '', orders: [], reward: null, loyalty: emptyLoyalty() })
const validReward = points => Number.isInteger(points) && Object.hasOwn(REWARDS, points)
export function rewardIssue(state, points, date = localDateKey()) {
  if (!validReward(points)) return 'Choose a listed reward.'
  if (!state.lines.length) return 'Add something to your cart first.'
  if (state.loyalty.available < points) return 'You need more available points.'
  const { subtotal } = totals(state.lines, state.coupon)
  if (subtotal < REWARDS[points]) return 'Your product subtotal is too low for this reward.'
  const daily = dailyProduct(date)
  if (state.lines.some(line => line.type === 'product' && line.slug === daily?.slug)) return 'Remove today’s featured scoop to use this reward.'
  if (COUPONS[state.coupon] > 0) return 'Remove your percentage coupon before using a reward.'
  return ''
}
export function cartQuote(state, fulfilment = 'pickup', date = localDateKey()) {
  const base = totals(state.lines, state.coupon, fulfilment)
  const daily = dailyProduct(date)
  const line = state.lines.find(line => line.type === 'product' && line.slug === daily?.slug)
  const dailyDiscount = line ? dailyUnitDiscount(daily.price) * line.quantity : 0
  const rewardMessage = state.reward === null ? '' : rewardIssue(state, state.reward, date)
  const pointsRedeemed = !dailyDiscount && state.reward && !rewardMessage ? state.reward : 0
  const rewardDiscount = pointsRedeemed ? REWARDS[pointsRedeemed] : 0
  const discount = dailyDiscount || rewardDiscount || base.discount
  return {
    ...base, discount, total: base.subtotal - discount + base.delivery,
    dailyDiscount, dailySlug: dailyDiscount ? daily.slug : '', rewardDiscount, pointsRedeemed,
    couponPaused: Boolean(dailyDiscount && COUPONS[state.coupon] > 0), rewardMessage,
  }
}
const merge = (lines, line) => {
  const existing = lines.find(item => item.id === line.id)
  if (!existing) return [...lines, line]
  if (existing.quantity + line.quantity > MAX_QUANTITY) return null
  return lines.map(item => item.id === line.id ? { ...item, quantity: item.quantity + line.quantity } : item)
}
export function reorderPlan(order, existing = []) {
  const items = []
  const issues = []
  let lines = existing
  for (const item of order.lines) {
    const rebuilt = makeLine(item, item.quantity)
    const current = rebuilt && describeLine(rebuilt)
    if (!current?.available) {
      issues.push(`${current?.name ?? item.slug ?? 'A custom item'} is unavailable and will be skipped.`)
      continue
    }
    const merged = merge(lines, rebuilt)
    if (!merged) {
      issues.push(`${current.name} would exceed 20 in the cart and will be skipped.`)
      continue
    }
    if (item.price !== current.price) issues.push(`${current.name} has a new unit price.`)
    lines = merged
    items.push({ line: rebuilt, name: current.name, previousPrice: item.price, price: current.price })
  }
  return { lines, items, issues }
}
function settle(loyalty, order) {
  return {
    available: loyalty.available - order.pointsRedeemed + order.pointsEarned,
    lifetime: loyalty.lifetime + order.pointsEarned,
    activity: [{ id: order.id, date: order.date, earned: order.pointsEarned, redeemed: order.pointsRedeemed }, ...loyalty.activity].slice(0, 100),
    settlements: [...loyalty.settlements, order.id],
  }
}
export function shoppingReducer(state, action) {
  switch (action.type) {
    case 'add':
    case 'edit': {
      const line = makeLine(action.item, action.quantity)
      if (!line || !describeLine(line)?.available) return state
      const editing = action.type === 'edit'
      if (editing && (line.type === 'product' || !state.lines.some(item => item.id === action.id && item.type === line.type))) return state
      const remaining = editing ? state.lines.filter(item => item.id !== action.id) : state.lines
      const lines = merge(remaining, line)
      return lines ? { ...state, lines } : state
    }
    case 'quantity':
      return validQty(action.quantity) && state.lines.some(item => item.id === action.id)
        ? { ...state, lines: state.lines.map(line => line.id === action.id ? { ...line, quantity: action.quantity } : line) }
        : state
    case 'remove': {
      const lines = state.lines.filter(line => line.id !== action.id)
      return { ...state, lines, coupon: lines.length ? state.coupon : '', reward: lines.length ? state.reward : null }
    }
    case 'clear': return { ...state, lines: [], coupon: '', reward: null }
    case 'wish':
      if (!getProduct(action.slug)) return state
      return { ...state, wishlist: state.wishlist.includes(action.slug) ? state.wishlist.filter(id => id !== action.slug) : [...state.wishlist, action.slug] }
    case 'coupon': {
      const code = normalizeCoupon(action.code)
      if (COUPONS[code] > 0 && (state.reward || (action.day && cartQuote(state, 'pickup', action.day).dailyDiscount))) return state
      return code && state.lines.length ? { ...state, coupon: code } : state
    }
    case 'removeCoupon': return { ...state, coupon: '' }
    case 'reward':
      return rewardIssue(state, action.points, action.day) ? state : { ...state, reward: action.points }
    case 'removeReward': return { ...state, reward: null }
    case 'reorder': {
      const order = state.orders.find(order => order.id === action.id)
      if (!order || (state.lines.length && !action.confirmed)) return state
      const plan = reorderPlan(order, state.lines)
      return plan.items.length ? { ...state, lines: plan.lines } : state
    }
    case 'order': {
      if (state.loyalty.settlements.includes(action.id) || state.orders.some(order => order.id === action.id)) return state
      const order = makeOrder(state, action)
      return order ? { ...state, lines: [], coupon: '', reward: null, loyalty: settle(state.loyalty, order), orders: [order, ...state.orders].slice(0, 50) } : state
    }
    default: return state
  }
}

export function validateCheckout(data, fulfilment) {
  const value = key => typeof data[key] === 'string' ? data[key].trim() : ''
  const errors = {}
  if (!value('name')) errors.name = 'Enter your full name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value('email'))) errors.email = 'Enter a valid email address.'
  if (!validPhone(value('phone'))) errors.phone = 'Enter a Sri Lankan number, such as 077 123 4567 or +94 77 123 4567.'
  if (fulfilment === 'delivery') {
    if (!value('address')) errors.address = 'Enter a delivery address.'
    if (!value('city')) errors.city = 'Enter a city.'
    if (value('postal') && !/^\d{5}$/.test(value('postal'))) errors.postal = 'Enter a five-digit postal code or leave it blank.'
  }
  if (data.acknowledgement !== 'on') errors.acknowledgement = 'Confirm that this is a demonstration.'
  return errors
}
const validOrderId = id => typeof id === 'string' && /^DEMO-[a-f0-9-]{36}$/i.test(id)
const validDate = date => typeof date === 'string' && Number.isFinite(Date.parse(date))
const methods = ['pickup', 'delivery']
export function quoteSignature(quote) {
  return JSON.stringify([quote.subtotal, quote.discount, quote.delivery, quote.dailySlug, quote.pointsRedeemed, quote.couponPaused, quote.rewardMessage])
}
export const cartSignature = lines => JSON.stringify(lines.map(({ id, quantity }) => [id, quantity]).sort(([a], [b]) => a.localeCompare(b)))
export function makeOrder(state, { id, date, fulfilment, day, expectedQuote, expectedCart }) {
  if (!validOrderId(id) || !validDate(date) || !methods.includes(fulfilment) || !state.lines.length) return null
  const lines = state.lines.map(line => makeLine(line, line?.quantity))
  if (lines.some(line => !line || !describeLine(line)?.available)) return null
  if (expectedCart && expectedCart !== cartSignature(lines)) return null
  const quote = cartQuote({ ...state, lines }, fulfilment, day ?? localDateKey(new Date(date)))
  if (expectedQuote && expectedQuote !== quoteSignature(quote)) return null
  if (state.reward && !quote.pointsRedeemed && !quote.dailyDiscount) return null
  const { subtotal, discount, delivery, total, dailyDiscount, dailySlug, rewardDiscount, pointsRedeemed } = quote
  return {
    id, date, fulfilment, coupon: quote.couponPaused ? '' : normalizeCoupon(state.coupon),
    subtotal, discount, delivery, total, dailyDiscount, dailySlug, rewardDiscount, pointsRedeemed, pointsEarned: earnedPoints(quote),
    lines: lines.map(line => {
      const { price } = describeLine(line)
      return { ...line, price }
    }),
  }
}
function readOrder(value, version) {
  if (!validOrderId(value?.id) || !validDate(value.date) || !methods.includes(value.fulfilment) || !Array.isArray(value.lines) || !value.lines.length) return null
  const lines = value.lines.map(item => {
    const removedProduct = item?.type === 'product' && validQty(item.quantity) && typeof item.slug === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.slug)
      ? { id: 'product:' + item.slug, type: 'product', slug: item.slug, quantity: item.quantity }
      : null
    const line = makeLine(item, item?.quantity) ?? removedProduct
    return line && Number.isSafeInteger(item.price) && item.price >= 0 && item.price <= 100000 ? { ...line, price: item.price } : null
  })
  if (lines.some(line => !line) || new Set(lines.map(line => line.id)).size !== lines.length) return null
  const subtotal = lines.reduce((sum, line) => sum + line.price * line.quantity, 0)
  const coupon = normalizeCoupon(value.coupon)
  const dailyLine = version === 2 && lines.find(line => line.type === 'product' && line.slug === value.dailySlug)
  const dailyDiscount = dailyLine && !COUPONS[coupon] ? dailyUnitDiscount(dailyLine.price) * dailyLine.quantity : 0
  const dailySlug = dailyDiscount ? dailyLine.slug : ''
  const pointsRedeemed = version === 2 && !dailyDiscount && !COUPONS[coupon] && validReward(value.pointsRedeemed) && REWARDS[value.pointsRedeemed] <= subtotal ? value.pointsRedeemed : 0
  const rewardDiscount = pointsRedeemed ? REWARDS[pointsRedeemed] : 0
  const discount = dailyDiscount || rewardDiscount || Math.round(subtotal * (COUPONS[coupon] ?? 0) / 100)
  const delivery = value.fulfilment === 'delivery' && coupon !== 'FREESHIP' ? DELIVERY_FEE : 0
  return { id: value.id, date: value.date, fulfilment: value.fulfilment, coupon, lines, subtotal, discount, delivery, total: subtotal - discount + delivery, dailyDiscount, dailySlug, rewardDiscount, pointsRedeemed, pointsEarned: earnedPoints({ subtotal, discount }) }
}
const validPoints = points => Number.isSafeInteger(points) && points >= 0
function readLoyalty(value) {
  if (!validPoints(value?.lifetime) || !validPoints(value.available) || value.available > value.lifetime) return emptyLoyalty()
  const settlements = [...new Set((Array.isArray(value.settlements) ? value.settlements : []).filter(validOrderId))]
  const activity = (Array.isArray(value.activity) ? value.activity : [])
    .filter(item => validOrderId(item?.id) && validDate(item.date) && validPoints(item.earned) && (item.redeemed === 0 || validReward(item.redeemed)))
    .map(({ id, date, earned, redeemed }) => ({ id, date, earned, redeemed }))
  return { available: value.available, lifetime: value.lifetime, activity: [...new Map(activity.map(item => [item.id, item])).values()].filter(item => settlements.includes(item.id)).slice(0, 100), settlements }
}
export function loadShopping(storage) {
  try {
    const data = JSON.parse(storage.getItem(STORAGE_KEY))
    if (![1, 2].includes(data?.version)) return emptyShopping()
    const lines = (Array.isArray(data.lines) ? data.lines : []).reduce((result, item) => {
      const line = makeLine(item, item?.quantity)
      return line ? merge(result, line) ?? result : result
    }, [])
    const wishlist = [...new Set((Array.isArray(data.wishlist) ? data.wishlist : []).filter(id => typeof id === 'string' && getProduct(id)))]
    const snapshots = (Array.isArray(data.orders) ? data.orders : []).map(order => readOrder(order, data.version)).filter(Boolean)
    const orders = [...new Map(snapshots.map(order => [order.id, order])).values()].slice(0, 50)
    const loyalty = data.version === 1 ? [...orders].reverse().reduce(settle, emptyLoyalty()) : readLoyalty(data.loyalty)
    return { lines, wishlist, coupon: lines.length ? normalizeCoupon(data.coupon) : '', orders, loyalty, reward: data.version === 2 && lines.length && validReward(data.reward) ? data.reward : null }
  } catch {
    return emptyShopping()
  }
}
export function serializeShopping({ lines, wishlist, coupon, orders, reward, loyalty }) {
  return JSON.stringify({ version: 2, lines, wishlist, coupon, orders, reward, loyalty })
}
export function saveShopping(storage, state) {
  try {
    storage.setItem(STORAGE_KEY, serializeShopping(state))
    return true
  } catch {
    return false
  }
}
export function migrateShopping(storage) {
  try {
    if (JSON.parse(storage.getItem(STORAGE_KEY))?.version !== 1) return true
    return saveShopping(storage, loadShopping(storage))
  } catch {
    return true
  }
}
