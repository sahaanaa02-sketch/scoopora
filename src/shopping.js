import { getProduct } from './catalogue'

export const MAX_QUANTITY = 20
export const SCOOP_PRICE = 250
export const DELIVERY_FEE = 350
export const STORAGE_KEY = 'scoopora.shopping'
export const COUPONS = { SCOOP10: 10, SWEET15: 15, WELCOME20: 20, FREESHIP: 0 }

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
const validQty = qty => Number.isInteger(qty) && qty >= 1 && qty <= MAX_QUANTITY
export function makeLine(input, quantity) {
  if (!validQty(quantity)) return null
  if (input?.type === 'custom') {
    const custom = normalizeCustom(input.custom)
    return custom ? { id: 'custom:' + JSON.stringify(custom), type: 'custom', custom, quantity } : null
  }
  if (input?.type !== 'product' || typeof input.slug !== 'string' || !getProduct(input.slug)) return null
  return { id: 'product:' + input.slug, type: 'product', slug: input.slug, quantity }
}
export function describeLine(line) {
  if (line.type === 'custom') return { name: 'Your custom scoop', price: customPrice(line.custom), available: true, summary: customDetails(line.custom).ingredients.join(' · ') }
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
export const emptyShopping = () => ({ lines: [], wishlist: [], coupon: '', orders: [] })
const merge = (lines, line) => {
  const existing = lines.find(item => item.id === line.id)
  if (!existing) return [...lines, line]
  if (existing.quantity + line.quantity > MAX_QUANTITY) return null
  return lines.map(item => item.id === line.id ? { ...item, quantity: item.quantity + line.quantity } : item)
}
export function shoppingReducer(state, action) {
  switch (action.type) {
    case 'add':
    case 'edit': {
      const line = makeLine(action.item, action.quantity)
      if (!line || !describeLine(line)?.available) return state
      const editing = action.type === 'edit'
      if (editing && (!state.lines.some(item => item.id === action.id && item.type === 'custom') || line.type !== 'custom')) return state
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
      return { ...state, lines, coupon: lines.length ? state.coupon : '' }
    }
    case 'clear': return { ...state, lines: [], coupon: '' }
    case 'wish':
      if (!getProduct(action.slug)) return state
      return { ...state, wishlist: state.wishlist.includes(action.slug) ? state.wishlist.filter(id => id !== action.slug) : [...state.wishlist, action.slug] }
    case 'coupon': {
      const code = normalizeCoupon(action.code)
      return code && state.lines.length ? { ...state, coupon: code } : state
    }
    case 'removeCoupon': return { ...state, coupon: '' }
    case 'order': {
      if (state.orders.some(order => order.id === action.id)) return state
      const order = makeOrder(state, action)
      return order ? { ...state, lines: [], coupon: '', orders: [order, ...state.orders].slice(0, 50) } : state
    }
    default: return state
  }
}

export function validateCheckout(data, fulfilment) {
  const value = key => typeof data[key] === 'string' ? data[key].trim() : ''
  const errors = {}
  if (!value('name')) errors.name = 'Enter your full name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value('email'))) errors.email = 'Enter a valid email address.'
  if (!/^(?:0|\+94|0094)[1-9]\d{8}$/.test(value('phone').replace(/[\s()-]/g, ''))) errors.phone = 'Enter a Sri Lankan number, such as 077 123 4567 or +94 77 123 4567.'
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
export function makeOrder(state, { id, date, fulfilment }) {
  if (!validOrderId(id) || !validDate(date) || !methods.includes(fulfilment) || !state.lines.length) return null
  const lines = state.lines.map(line => makeLine(line, line.quantity))
  if (lines.some(line => !line || !describeLine(line)?.available)) return null
  return {
    id, date, fulfilment, coupon: normalizeCoupon(state.coupon), ...totals(lines, state.coupon, fulfilment),
    lines: lines.map(line => {
      const { price } = describeLine(line)
      return { ...line, price }
    }),
  }
}
function readOrder(value) {
  if (!validOrderId(value?.id) || !validDate(value.date) || !methods.includes(value.fulfilment) || !Array.isArray(value.lines) || !value.lines.length) return null
  const lines = value.lines.map(item => {
    const line = makeLine(item, item?.quantity)
    return line && Number.isSafeInteger(item.price) && item.price >= 0 && item.price <= 100000 ? { ...line, price: item.price } : null
  })
  if (lines.some(line => !line) || new Set(lines.map(line => line.id)).size !== lines.length) return null
  const subtotal = lines.reduce((sum, line) => sum + line.price * line.quantity, 0)
  const coupon = normalizeCoupon(value.coupon)
  const discount = Math.round(subtotal * (COUPONS[coupon] ?? 0) / 100)
  const delivery = value.fulfilment === 'delivery' && coupon !== 'FREESHIP' ? DELIVERY_FEE : 0
  return { id: value.id, date: value.date, fulfilment: value.fulfilment, coupon, lines, subtotal, discount, delivery, total: subtotal - discount + delivery }
}
export function loadShopping(storage) {
  try {
    const data = JSON.parse(storage.getItem(STORAGE_KEY))
    if (data?.version !== 1) return emptyShopping()
    const lines = (Array.isArray(data.lines) ? data.lines : []).reduce((result, item) => {
      const line = makeLine(item, item?.quantity)
      return line ? merge(result, line) ?? result : result
    }, [])
    const wishlist = [...new Set((Array.isArray(data.wishlist) ? data.wishlist : []).filter(id => typeof id === 'string' && getProduct(id)))]
    const orders = (Array.isArray(data.orders) ? data.orders : []).map(readOrder).filter(Boolean)
    return { lines, wishlist, coupon: lines.length ? normalizeCoupon(data.coupon) : '', orders: [...new Map(orders.map(order => [order.id, order])).values()].slice(0, 50) }
  } catch {
    return emptyShopping()
  }
}
export function saveShopping(storage, { lines, wishlist, coupon, orders }) {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, lines, wishlist, coupon, orders }))
    return true
  } catch {
    return false
  }
}
