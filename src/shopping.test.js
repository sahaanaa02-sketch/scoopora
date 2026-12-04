import { describe, expect, it } from 'vitest'
import {
  addOns, blankCustom, customBreakdown, customPrice, describeLine, emptyShopping, loadShopping,
  makeLine, makeOrder, normalizeCoupon, normalizeCustom, saveShopping, shoppingReducer, totals,
  validateCheckout, MAX_QUANTITY, STORAGE_KEY,
} from './shopping'

const vanilla = { ...blankCustom(), base: 'waffle', scoops: ['vanilla'] }
const custom = { ...vanilla, scoops: ['mango', 'mango', 'cookie'], toppings: ['nuts', 'sprinkles'], sauces: ['mango', 'white'], extras: ['wafer', 'brownie'] }
const product = { type: 'product', slug: 'classic-vanilla' }
const customItem = custom => ({ type: 'custom', custom })
const initial = () => emptyShopping()
const reduce = (state, type, fields = {}) => shoppingReducer(state, { type, ...fields })
const add = (state = initial(), item = product, quantity = 1) => reduce(state, 'add', { item, quantity })
const orderAction = { id: 'DEMO-2a8315ba-7088-4099-a71b-94910d27143a', date: '2026-12-04T12:00:00.000Z', fulfilment: 'delivery' }
const validDetails = { name: 'Example Customer', email: 'person@example.org', phone: '+94 77 123 4567', acknowledgement: 'on' }
function store(raw) {
  let value = raw
  return { getItem: key => key === STORAGE_KEY ? value : null, setItem(key, data) { expect(key).toBe(STORAGE_KEY); value = data } }
}
describe('builder pricing and validation', () => {
  it('uses the selected base price', () => {
    expect(customBreakdown({ ...vanilla, base: 'chocolate' })[0]).toEqual(['Base', 150])
    expect(customPrice({ ...vanilla, base: 'sugar' })).toBe(330)
  })
  it('charges LKR 250 per scoop and accepts repeated flavours', () => {
    expect(customBreakdown(custom)[1]).toEqual(['Scoops × 3', 750])
    expect(normalizeCustom(custom).scoops).toEqual(['mango', 'mango', 'cookie'])
  })
  it('prices every selected topping, sauce and extra', () => {
    expect(customBreakdown(custom).slice(2)).toEqual([['Toppings', 150], ['Sauces', 175], ['Extras', 175]])
    expect(customPrice(custom)).toBe(1350)
  })
  it.each(Object.keys(addOns))('enforces the %s limit and rejects duplicates', key => {
    const { options, limit } = addOns[key]
    const selections = Object.keys(options)
    expect(normalizeCustom({ ...vanilla, [key]: selections.slice(0, limit) })).not.toBeNull()
    expect(normalizeCustom({ ...vanilla, [key]: selections.slice(0, limit + 1) })).toBeNull()
    expect(normalizeCustom({ ...vanilla, [key]: [selections[0], selections[0]] })).toBeNull()
  })
  it.each([{}, { ...vanilla, base: 'unknown' }, { ...vanilla, scoops: [] }, { ...vanilla, scoops: [''] }, { ...vanilla, scoops: Array(4).fill('vanilla') }, { ...vanilla, toppings: ['constructor'] }])('rejects invalid configuration %#', config => {
    expect(normalizeCustom(config)).toBeNull()
    expect(add(initial(), customItem(config)).lines).toEqual([])
  })
})
describe('shopping state', () => {
  it('merges standard products', () => {
    expect(add(add(), product, 2).lines).toEqual([makeLine(product, 3)])
  })
  it('merges identical customizations with differently ordered toppings', () => {
    const state = add(initial(), customItem(custom))
    const result = add(state, customItem({ ...custom, toppings: [...custom.toppings].reverse() }))
    expect(result.lines).toEqual([makeLine(customItem(custom), 2)])
  })
  it('keeps different scoop sequences and bases separate', () => {
    const seed = add(initial(), customItem(custom))
    const second = add(seed, customItem({ ...custom, scoops: [...custom.scoops].reverse() }))
    expect(add(second, customItem({ ...custom, base: 'cup' })).lines).toHaveLength(3)
  })
  it('updates quantities within a range of 1–20 without silently truncating adds', () => {
    const seed = add()
    const id = seed.lines[0].id
    const full = reduce(seed, 'quantity', { id, quantity: MAX_QUANTITY })
    expect(full.lines[0].quantity).toBe(20)
    expect(add(full)).toBe(full)
    for (const quantity of [0, -1, 1.5, 21, '2']) expect(reduce(seed, 'quantity', { id, quantity })).toBe(seed)
  })
  it('removes items and drops the coupon when the cart becomes empty', () => {
    const seed = reduce(add(), 'coupon', { code: 'SCOOP10' })
    expect(reduce(seed, 'remove', { id: seed.lines[0].id })).toEqual(initial())
  })
  it('edits a custom cart item and merges into a matching line', () => {
    const state = add(add(initial(), customItem(vanilla)), customItem(custom))
    const edited = reduce(state, 'edit', { id: state.lines[0].id, item: customItem(custom), quantity: 2 })
    expect(edited.lines).toEqual([makeLine(customItem(custom), 3)])
    expect(reduce(state, 'edit', { id: 'missing', item: customItem(custom), quantity: 2 })).toBe(state)
  })
  it('refuses an edit that would exceed the maximum and keeps both lines', () => {
    const state = add(add(initial(), customItem(vanilla)), customItem(custom), 20)
    expect(reduce(state, 'edit', { id: state.lines[0].id, item: customItem(custom), quantity: 1 })).toBe(state)
  })
  it('stores only one entry per wishlist product and ignores invalid references', () => {
    const seed = reduce(initial(), 'wish', { slug: product.slug })
    expect(seed.wishlist).toEqual([product.slug])
    expect(reduce(seed, 'wish', { slug: 'missing' })).toBe(seed)
    expect(loadShopping(store(JSON.stringify({ version: 1, wishlist: [product.slug, product.slug] }))).wishlist).toEqual([product.slug])
  })
  it('removes a saved wishlist entry', () => {
    const seed = reduce(initial(), 'wish', { slug: product.slug })
    expect(reduce(seed, 'wish', { slug: product.slug }).wishlist).toEqual([])
  })
})
describe('coupons and totals', () => {
  it.each([['SCOOP10', 37], ['SWEET15', 56], ['WELCOME20', 74]])('applies %s only to the subtotal', (coupon, discount) => {
    const lines = add(initial(), { ...product, slug: 'mango-magic' }).lines
    expect(totals(lines, coupon, 'delivery')).toEqual({ subtotal: 370, discount, delivery: 350, total: 720 - discount })
  })
  it('normalizes coupon entry and only waives delivery when applicable', () => {
    expect(normalizeCoupon('  freeship ')).toBe('FREESHIP')
    expect(totals(add().lines, 'FREESHIP', 'delivery').total).toBe(280)
    expect(totals(add().lines, 'FREESHIP', 'pickup').total).toBe(280)
  })
  it('rejects invalid coupons and empty cart application', () => {
    const empty = initial()
    const state = add()
    expect(reduce(empty, 'coupon', { code: 'SCOOP10' })).toBe(empty)
    expect(reduce(state, 'coupon', { code: 'INVALID' })).toBe(state)
  })
  it('recalculates a discount and replaces or removes the active coupon', () => {
    const state = reduce(reduce(add(), 'coupon', { code: ' scoop10 ' }), 'coupon', { code: 'SWEET15' })
    const next = add(state, product, 2)
    expect(totals(next.lines, next.coupon).discount).toBe(126)
    expect(reduce(next, 'removeCoupon').coupon).toBe('')
  })
  it('calculates free pickup and LKR 350 delivery', () => {
    expect(totals(add().lines, '', 'pickup').total).toBe(280)
    expect(totals(add().lines, '', 'delivery').total).toBe(630)
    expect(totals([], '', 'delivery').total).toBe(0)
  })
})
describe('checkout and persistence', () => {
  it('validates customer and delivery fields without requiring optional instructions', () => {
    expect(Object.keys(validateCheckout({}, 'pickup'))).toEqual(['name', 'email', 'phone', 'acknowledgement'])
    expect(validateCheckout(validDetails, 'pickup')).toEqual({})
    expect(Object.keys(validateCheckout(validDetails, 'delivery'))).toEqual(['address', 'city'])
    expect(validateCheckout({ ...validDetails, phone: '011-234-5678', address: 'Example lane', city: 'Colombo', postal: '00100' }, 'delivery')).toEqual({})
    expect(Object.keys(validateCheckout({ ...validDetails, phone: '123', address: 'Example lane', city: 'Colombo', postal: '123' }, 'delivery'))).toEqual(['phone', 'postal'])
  })
  it('prevents duplicate order IDs and repeated orders from a cleared cart', () => {
    const complete = reduce(add(), 'order', orderAction)
    expect(reduce(complete, 'order', orderAction)).toBe(complete)
    expect(reduce(complete, 'order', { ...orderAction, id: 'DEMO-3a8315ba-7088-4099-a71b-94910d27143a' })).toBe(complete)
    const refilled = add(complete)
    expect(reduce(refilled, 'order', orderAction)).toBe(refilled)
  })
  it('creates a dated snapshot with fulfillment, item prices, configurations and totals', () => {
    const seed = reduce(add(add(), customItem(custom), 2), 'coupon', { code: 'FREESHIP' })
    const order = makeOrder(seed, orderAction)
    expect(order).toMatchObject({ ...orderAction, subtotal: 2980, discount: 0, delivery: 0, total: 2980 })
    expect(order.lines[1]).toMatchObject({ type: 'custom', custom: normalizeCustom(custom), quantity: 2, price: 1350 })
  })
  it('clears cart and coupon only after successful order creation', () => {
    const seed = reduce(add(), 'coupon', { code: 'SCOOP10' })
    expect(reduce(seed, 'order', { ...orderAction, fulfilment: 'bad' })).toBe(seed)
    expect(reduce(seed, 'order', orderAction)).toMatchObject({ lines: [], coupon: '', orders: [expect.objectContaining({ id: orderAction.id })] })
    expect(makeOrder({ ...seed, lines: [{ type: 'custom', custom: {}, quantity: 1 }] }, orderAction)).toBeNull()
  })
  it('persists validated cart, wishlist, coupon and order snapshots', () => {
    let state = reduce(add(), 'order', orderAction)
    state = reduce(add(state), 'wish', { slug: product.slug })
    state = reduce(state, 'coupon', { code: 'WELCOME20' })
    const storage = store()
    expect(saveShopping(storage, state)).toBe(true)
    expect(loadShopping(storage)).toEqual(state)
  })
  it.each(['broken JSON', '{"version":2}', null])('recovers from unsupported storage %#', raw => {
    expect(loadShopping(store(raw))).toEqual(initial())
  })
  it('drops invalid persisted products, customization, quantities and coupons and ignores cart prices', () => {
    const raw = { version: 1, coupon: 'BAD', wishlist: ['gone', product.slug], lines: [
      { ...product, quantity: 1, price: 1 }, { ...product, slug: 'gone', quantity: 2 },
      { ...product, quantity: 21 }, { ...customItem({}), quantity: 1 },
    ] }
    const state = loadShopping(store(JSON.stringify(raw)))
    expect(state).toMatchObject({ wishlist: [product.slug], lines: [makeLine(product, 1)], coupon: '' })
    expect(describeLine(state.lines[0]).price).toBe(280)
  })
  it('excludes contact and delivery information from persisted orders', () => {
    const state = reduce(add(), 'order', { ...orderAction, ...validDetails, address: 'Private street', city: 'Colombo' })
    const storage = store()
    saveShopping(storage, { ...state, phone: validDetails.phone })
    const raw = storage.getItem(STORAGE_KEY)
    for (const text of [validDetails.name, validDetails.email, validDetails.phone, 'Private street', 'Colombo']) expect(raw).not.toContain(text)
  })
  it('handles a storage quota error without throwing', () => {
    expect(saveShopping({ setItem() { throw new Error('Quota exceeded') } }, add())).toBe(false)
  })
})
