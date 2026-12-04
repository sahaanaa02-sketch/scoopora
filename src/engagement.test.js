import { describe, expect, it } from 'vitest'
import { getProduct, products } from './catalogue'
import {
  blankGift, dailyProduct, dailyUnitDiscount, filterOrders, giftBreakdown, giftPrice, localDateKey,
  normalizeGift, partyEstimate, questions, recommend, scoreProduct, validateParty,
} from './engagement'
import {
  cartQuote, customPrice, earnedPoints, emptyShopping, loadShopping, makeLine, makeOrder, membership,
  migrateShopping, mysteryScoop, normalizeCustom, quoteSignature, reorderPlan, rewardIssue, saveShopping,
  scoopFlavours, shoppingReducer, STORAGE_KEY,
} from './shopping'

const day = '2026-12-04'
const nextDay = '2026-12-05'
const sampleOrder = { id: 'DEMO-22222222-2222-4222-8222-222222222222', date: day + 'T12:00:00Z', day, fulfilment: 'delivery' }
const answers = ['Chocolatey', 'Comfort-seeking', 'Rich and indulgent', 'Chocolate', 'Ice cream scoop', 'Below LKR 500']
const gift = { ...blankGift(), flavours: ['vanilla', 'mango', 'mango', 'pistachio'], card: 1, extras: ['wafers', 'brownies'], packaging: 'gold', occasion: 'thanks' }
const daily = dailyProduct(day)
const expensive = { type: 'product', slug: 'chocolate-celebration-cake' }
const validParty = { name: 'Private Customer', email: 'person@example.org', phone: '077 123 4567', type: 'Weddings', date: day, guests: '35', package: 'sweet', message: 'Private notes' }
const send = (state, type, fields = {}) => shoppingReducer(state, { type, day, ...fields })
const add = (state, item, quantity = 1) => send(state, 'add', { item, quantity })
const dailyItem = { type: 'product', slug: daily.slug }
const rewardSeed = (points = 150) => {
  const state = add(emptyShopping(), expensive)
  return { ...state, loyalty: { ...state.loyalty, available: points, lifetime: points } }
}
function memoryStore(value) {
  return { getItem: () => value ?? null, setItem: (key, input) => { expect(key).toBe(STORAGE_KEY); value = input } }
}

describe('flavour discovery', () => {
  it('weights dessert, flavour and ingredient matches and explains each result', () => {
    const product = getProduct('belgian-chocolate')
    const match = scoreProduct(product, answers)
    expect(match.score).toBe(18)
    expect(match.reasons).toContain('Includes chocolate')
    expect(recommend(answers)[0].product.slug).toBe(product.slug)
  })
  it('returns three ranked recommendations from complete answers', () => {
    const matches = recommend(answers)
    expect(matches).toHaveLength(3)
    expect(matches.map(item => item.score)).toEqual(matches.map(item => item.score).sort((a, b) => b - a))
    expect(recommend(answers.slice(0, 5))).toEqual([])
    expect(recommend([...answers.slice(0, 5), 'wrong'])).toEqual([])
  })
  it.each([[0, price => price < 500], [1, price => price >= 500 && price <= 1000], [2, price => price > 1000]])('keeps budget %i a hard constraint', (index, rule) => {
    const matches = recommend([...answers.slice(0, 5), questions[5][1][index]])
    expect(matches).toHaveLength(3)
    expect(matches.every(({ product }) => rule(product.price))).toBe(true)
  })
  it('returns fewer results rather than recommending unavailable items', () => {
    expect(recommend(answers, [{ ...getProduct('belgian-chocolate'), available: false }, getProduct('classic-vanilla')])).toHaveLength(1)
    expect(recommend(answers, [getProduct('chocolate-celebration-cake')])).toEqual([])
  })
  it('generates a normalized custom scoop with the requested scoop count', () => {
    const result = mysteryScoop({ count: 3, min: 800, max: 950 }, () => .65)
    expect(result).toEqual(normalizeCustom(result))
    expect(result.scoops).toHaveLength(3)
    expect(customPrice(result)).toBeGreaterThanOrEqual(800)
    expect(customPrice(result)).toBeLessThanOrEqual(950)
  })
  it('respects exclusions, disabled categories, and tight feasible price ranges', () => {
    const excluded = Object.keys(scoopFlavours).filter(id => id !== 'mango')
    const result = mysteryScoop({ count: 1, min: 330, max: 330, excluded, toppings: false, sauces: false }, () => .7)
    expect(result).toMatchObject({ base: 'sugar', scoops: ['mango'], toppings: [], sauces: [], extras: [] })
    expect(customPrice(result)).toBe(330)
  })
  it('reports an impossible budget or all flavours excluded', () => {
    expect(mysteryScoop({ count: 3, max: 500 })).toBeNull()
    expect(mysteryScoop({ count: 1, max: 1000, excluded: Object.keys(scoopFlavours) })).toBeNull()
  })
})
describe('daily offers and loyalty', () => {
  it('selects the same available scoop for a local date regardless of catalogue order', () => {
    expect(dailyProduct(day, [...products].reverse())).toEqual(daily)
    expect(daily.category).toBe('scoops')
    expect(dailyProduct(day, [{ ...daily, available: false }])).toBeNull()
    expect(localDateKey(new Date(2026, 11, 4, 23, 59, 59))).toBe(day)
  })
  it('updates at date rollover and only discounts the eligible product', () => {
    expect(dailyProduct(nextDay).slug).not.toBe(daily.slug)
    const state = add(add(emptyShopping(), dailyItem, 2), expensive)
    const quote = cartQuote(state, 'pickup', day)
    expect(quote.discount).toBe(dailyUnitDiscount(daily.price) * 2)
    expect(cartQuote(state, 'pickup', nextDay).discount).toBe(0)
  })
  it('pauses existing percentage coupons with daily, preserves FREESHIP and prevents stacking', () => {
    const seed = send(rewardSeed(), 'coupon', { code: 'SCOOP10' })
    const state = add(seed, dailyItem)
    expect(cartQuote(state, 'delivery', day)).toMatchObject({ discount: dailyUnitDiscount(daily.price), couponPaused: true, delivery: 350 })
    expect(state.coupon).toBe('SCOOP10')
    expect(send(state, 'coupon', { code: 'WELCOME20' })).toBe(state)
    expect(cartQuote(send(state, 'coupon', { code: 'FREESHIP' }), 'delivery', day)).toMatchObject({ discount: dailyUnitDiscount(daily.price), couponPaused: false, delivery: 0 })
  })
  it('keeps daily prices on the completed snapshot across date and storage changes', () => {
    const complete = send(add(emptyShopping(), dailyItem), 'order', sampleOrder)
    const memory = memoryStore()
    saveShopping(memory, complete)
    expect(loadShopping(memory).orders[0]).toEqual(complete.orders[0])
    expect(complete.orders[0].dailyDiscount).toBe(dailyUnitDiscount(daily.price))
  })
  it('rejects checkout with a quote from the previous day', () => {
    const state = add(emptyShopping(), dailyItem)
    const expectedQuote = quoteSignature(cartQuote(state, 'delivery', day))
    expect(makeOrder(state, { ...sampleOrder, day: nextDay, expectedQuote })).toBeNull()
  })
  it('earns rounded-down points after discounts and excludes delivery', () => {
    expect(earnedPoints({ subtotal: 999, discount: 250, delivery: 350 })).toBe(7)
    expect(earnedPoints({ subtotal: 101, discount: 1 })).toBe(1)
  })
  it.each([[0, 'Little Scooper'], [99, 'Little Scooper'], [100, 'Sweet Explorer'], [250, 'Scoop Lover'], [500, 'Scoop Royalty']])('assigns %i lifetime points to the proper tier', (points, name) => {
    expect(membership(points).name).toBe(name)
  })
  it('checks balance, cart subtotal and promotion conflicts for rewards', () => {
    expect(rewardIssue(emptyShopping(), 50, day)).toMatch(/cart/i)
    expect(rewardIssue(rewardSeed(49), 50, day)).toMatch(/points/i)
    const tiny = { ...rewardSeed(500), lines: [makeLine({ type: 'product', slug: 'classic-vanilla' }, 1)] }
    expect(rewardIssue(tiny, 350, day)).toMatch(/subtotal/i)
    expect(rewardIssue(add(rewardSeed(), dailyItem), 50, day)).toMatch(/featured scoop/i)
    expect(rewardIssue(send(rewardSeed(), 'coupon', { code: 'SWEET15' }), 50, day)).toMatch(/percentage coupon/i)
  })
  it('redeems and earns atomically once, leaving the lifetime tier intact', () => {
    let seed = send(rewardSeed(), 'reward', { points: 100 })
    seed = send(seed, 'coupon', { code: 'FREESHIP' })
    const settled = send(seed, 'order', sampleOrder)
    expect(settled.orders[0]).toMatchObject({ rewardDiscount: 250, pointsRedeemed: 100, pointsEarned: 36, delivery: 0 })
    expect(settled.loyalty).toMatchObject({ available: 86, lifetime: 186, settlements: [sampleOrder.id] })
    expect(membership(settled.loyalty.lifetime).name).toBe('Sweet Explorer')
    const noSnapshot = add({ ...settled, orders: [] }, expensive)
    expect(send(noSnapshot, 'order', sampleOrder)).toBe(noSnapshot)
  })
  it('pauses an existing reward without spending it if a daily scoop is added', () => {
    const seed = add(send(rewardSeed(), 'reward', { points: 50 }), dailyItem)
    expect(cartQuote(seed, 'delivery', day)).toMatchObject({ rewardDiscount: 0, pointsRedeemed: 0, dailyDiscount: dailyUnitDiscount(daily.price) })
    const settled = send(seed, 'order', sampleOrder)
    expect(settled.loyalty.available).toBe(150 + settled.orders[0].pointsEarned)
  })
  it('preserves points for failed checkout and reward removal', () => {
    const seed = send(rewardSeed(), 'reward', { points: 100 })
    expect(send(seed, 'order', { ...sampleOrder, expectedQuote: 'changed' })).toBe(seed)
    expect(send(seed, 'removeReward')).toMatchObject({ reward: null, loyalty: seed.loyalty })
  })
})
describe('gifting and celebrations', () => {
  it('requires an exact tub count, known flavours, valid cards and unique extras', () => {
    expect(normalizeGift(gift, scoopFlavours)).not.toBeNull()
    for (const invalid of [{ size: 'sweet' }, { flavours: ['vanilla', 'mango', 'made-up', 'pistachio'] }, { card: 'Personal details' }, { extras: ['wafers', 'wafers'] }]) {
      expect(normalizeGift({ ...gift, ...invalid }, scoopFlavours)).toBeNull()
    }
  })
  it('prices the gift box, wrap, greeting and extras', () => {
    expect(giftBreakdown(gift)).toEqual([['Box', 1400], ['Packaging', 250], ['Greeting card', 100], ['Extras', 400]])
    expect(giftPrice(gift)).toBe(2150)
  })
  it('merges identical gift boxes and edits separate configurations', () => {
    const item = { type: 'gift', gift }
    const different = { type: 'gift', gift: { ...gift, card: 0 } }
    let state = add(add(emptyShopping(), item), { ...item, gift: { ...gift, extras: [...gift.extras].reverse() } })
    expect(state.lines).toHaveLength(1)
    expect(state.lines[0].quantity).toBe(2)
    state = add(state, different)
    expect(state.lines).toHaveLength(2)
    state = send(state, 'edit', { id: state.lines[1].id, item, quantity: 1 })
    expect(state.lines).toEqual([makeLine(item, 3)])
    expect(send(state, 'order', sampleOrder).orders[0].lines[0]).toMatchObject({ type: 'gift', price: 2150 })
  })
  it('validates party fields, calendar dates and integer guests and calculates an illustrative estimate', () => {
    expect(validateParty(validParty, day)).toEqual({})
    expect(Object.keys(validateParty({}, day))).toEqual(['name', 'email', 'phone', 'type', 'date', 'guests', 'package'])
    for (const date of ['2026-02-30', '2026-12-03']) expect(validateParty({ ...validParty, date }, day).date).toBeTruthy()
    for (const guests of ['0', '12.5', '101']) expect(validateParty({ ...validParty, guests }, day).guests).toBeTruthy()
    expect(partyEstimate('35', 'sweet')).toBe(19250)
    expect(partyEstimate('101', 'grand')).toBeNull()
  })
})
describe('history and migration', () => {
  const placed = send(add(emptyShopping(), expensive), 'order', sampleOrder).orders[0]
  it('filters by demo ID and fulfilment and sorts by order date without mutating input', () => {
    const older = { ...placed, id: 'DEMO-OLD', date: '2026-01-01', fulfilment: 'pickup' }
    const items = [placed, older]
    expect(filterOrders(items, '', '', 'oldest')).toEqual([older, placed])
    expect(filterOrders(items, ' old ', 'pickup')).toEqual([older])
    expect(filterOrders(items, 'OLD', 'delivery')).toEqual([])
    expect(items[0]).toBe(placed)
  })
  it('revalidates reorder lines and reports unavailable items and updated unit prices', () => {
    const plan = reorderPlan({ lines: [{ ...placed.lines[0], price: 600 }, { type: 'product', slug: 'gone', quantity: 1 }, { type: 'gift', gift: {}, quantity: 1 }] })
    expect(plan.items[0]).toMatchObject({ previousPrice: 600, price: getProduct(expensive.slug).price })
    expect(plan.issues).toHaveLength(3)
    expect(plan.lines).toEqual([makeLine(expensive, 1)])
  })
  it('requires confirmation when reordering into an existing cart and reuses no old promotions', () => {
    const seed = add({ ...emptyShopping(), orders: [{ ...placed, coupon: 'SCOOP10', pointsRedeemed: 350 }] }, expensive)
    expect(send(seed, 'reorder', { id: placed.id })).toBe(seed)
    expect(send(seed, 'reorder', { id: placed.id, confirmed: true })).toMatchObject({ coupon: '', reward: null, lines: [makeLine(expensive, 2)] })
  })
  it('migrates version 1 cart, wishlist, coupon and a deduplicated order once', () => {
    const memory = memoryStore(JSON.stringify({ version: 1, lines: [makeLine(expensive, 2)], wishlist: [expensive.slug], coupon: 'SWEET15', orders: [placed, placed] }))
    expect(migrateShopping(memory)).toBe(true)
    const migrated = loadShopping(memory)
    expect(migrated).toMatchObject({ lines: [makeLine(expensive, 2)], wishlist: [expensive.slug], coupon: 'SWEET15', orders: [expect.objectContaining({ id: placed.id })], loyalty: { available: 39, lifetime: 39, settlements: [placed.id] } })
    expect(migrateShopping(memory)).toBe(true)
    expect(loadShopping(memory)).toEqual(migrated)
    expect(JSON.parse(memory.getItem()).version).toBe(2)
  })
  it('retains settled loyalty points when the 50-order limit evicts old snapshots', () => {
    let state = emptyShopping()
    for (let index = 0; index < 51; index++) {
      const id = 'DEMO-22222222-2222-4222-8222-' + String(index).padStart(12, '0')
      state = send(add(state, expensive), 'order', { ...sampleOrder, id })
    }
    expect(state.orders).toHaveLength(50)
    expect(state.loyalty.settlements).toHaveLength(51)
    expect(state.loyalty.lifetime).toBe(51 * 39)
  })
  it('drops invalid version 2 values and handles malformed JSON', () => {
    expect(loadShopping(memoryStore('{'))).toEqual(emptyShopping())
    const memory = memoryStore(JSON.stringify({ version: 2, lines: [{ type: 'gift', quantity: 2, gift: { ...gift, card: 'private' } }], reward: 35, loyalty: { available: 500, lifetime: -1 } }))
    expect(loadShopping(memory)).toEqual(emptyShopping())
  })
  it('round-trips validated gift lines and persists no checkout or party data', () => {
    const state = send(add(emptyShopping(), { type: 'gift', gift: { ...gift, recipient: 'Private Recipient' } }), 'order', { ...validParty, ...sampleOrder })
    const memory = memoryStore()
    saveShopping(memory, { ...state, party: validParty })
    expect(loadShopping(memory)).toEqual(state)
    for (const value of ['Private Recipient', validParty.name, validParty.email, validParty.phone, validParty.message]) expect(memory.getItem()).not.toContain(value)
  })
})
