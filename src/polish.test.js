import { describe, expect, it } from 'vitest'
import { cartSignature, cartQuote, emptyShopping, makeLine, makeOrder, quoteSignature, saveShopping, STORAGE_KEY } from './shopping'
import { readShopping, refreshShopping, storageMessages, updateShopping, upgradeShopping } from './shopping-storage'
import { routeMetadata } from './route-shell'

function store(initial = null) {
  let raw = initial
  return {
    getItem: key => { expect(key).toBe(STORAGE_KEY); return raw },
    setItem: (key, value) => { expect(key).toBe(STORAGE_KEY); raw = value },
  }
}
const product = slug => ({ type: 'product', slug })
const add = (slug, quantity = 1) => ({ type: 'add', item: product(slug), quantity })
const order = {
  type: 'order', id: 'DEMO-12345678-1234-4321-8123-123456789abc',
  date: '2026-12-04T12:00:00Z', fulfilment: 'pickup', day: '2026-12-04',
}

describe('browser storage coordination', () => {
  it('rejects a stale action, restores the latest cart and allows retry', () => {
    const storage = store()
    const original = readShopping(storage)
    const first = updateShopping(storage, original, add('classic-vanilla'))
    expect(first.applied).toBe(true)
    const stale = updateShopping(storage, original, add('mango-magic'))
    expect(stale.applied).toBe(false)
    expect(stale.record.state.lines).toEqual(first.record.state.lines)
    expect(stale.record.message).toBe(storageMessages.conflict)
    const retry = updateShopping(storage, stale.record, add('mango-magic'))
    expect(retry.applied).toBe(true)
    expect(retry.record.state.lines).toHaveLength(2)
  })

  it('refreshes storage events without retaining a stale order balance', () => {
    const storage = store()
    const first = updateShopping(storage, readShopping(storage), add('chocolate-celebration-cake')).record
    expect(updateShopping(storage, first, order).applied).toBe(true)
    const changed = refreshShopping(storage, first)
    expect(changed.state.orders[0].id).toBe(order.id)
    expect(changed.state.loyalty.available).toBe(39)
    expect(changed.state.lines).toEqual([])
    expect(updateShopping(storage, first, { ...order, id: 'DEMO-12345678-1234-4321-8123-123456789abd' }).applied).toBe(false)
  })

  it('keeps a newer schema untouched and explains the in-memory fallback', () => {
    const raw = JSON.stringify({ version: 9, futureData: ['preserve'] })
    const storage = store(raw)
    const result = updateShopping(storage, readShopping(storage), add('classic-vanilla'))
    expect(result.applied).toBe(true)
    expect(result.record.state.lines).toHaveLength(1)
    expect(result.record.message).toBe(storageMessages.unsupported)
    expect(storage.getItem(STORAGE_KEY)).toBe(raw)
  })

  it('supports unavailable storage and recovers from quota failures in memory', () => {
    const noStorage = updateShopping(null, readShopping(null), add('classic-vanilla'))
    expect(noStorage.applied).toBe(true)
    expect(noStorage.record.message).toBe(storageMessages.unavailable)
    const storage = store()
    const write = storage.setItem
    storage.setItem = () => { throw new Error('Quota exceeded') }
    const first = updateShopping(storage, readShopping(storage), add('classic-vanilla'))
    expect(first.record.unsaved).toBe(true)
    storage.setItem = write
    const recovered = updateShopping(storage, first.record, add('mango-magic'))
    expect(recovered.record.unsaved).toBeUndefined()
    expect(readShopping(storage).state.lines).toHaveLength(2)
  })

  it('warns when durable remote data supersedes unsaved local changes', () => {
    const storage = store()
    const writeFailure = { ...storage, setItem: () => { throw Error('Quota') } }
    const local = updateShopping(writeFailure, readShopping(storage), add('classic-vanilla')).record
    updateShopping(storage, readShopping(storage), add('mango-magic'))
    const synced = refreshShopping(storage, local)
    expect(synced.message).toBe(storageMessages.unsaved)
    expect(synced.state.lines[0].slug).toBe('mango-magic')
  })

  it('repairs corrupt JSON on the next write and migrates valid legacy data', () => {
    const corrupt = store('{')
    expect(readShopping(corrupt).message).toBe(storageMessages.recovered)
    expect(updateShopping(corrupt, readShopping(corrupt), add('classic-vanilla')).applied).toBe(true)
    expect(readShopping(corrupt).state.lines).toHaveLength(1)
    const valid = store(JSON.stringify({ version: 1, lines: [makeLine(product('classic-vanilla'), 2)] }))
    expect(upgradeShopping(valid, readShopping(valid)).state.lines[0].quantity).toBe(2)
    expect(JSON.parse(valid.getItem(STORAGE_KEY)).version).toBe(2)
  })

  it('keeps the persisted cart and loyalty consistent after settlement', () => {
    const storage = store()
    saveShopping(storage, emptyShopping())
    const cart = updateShopping(storage, readShopping(storage), add('chocolate-celebration-cake')).record
    const settled = updateShopping(storage, cart, order)
    expect(settled.applied).toBe(true)
    expect(readShopping(storage).state).toEqual(settled.record.state)
    expect(settled.record.state.loyalty.settlements).toEqual([order.id])
  })
})

describe('checkout identity and indexing', () => {
  it('rejects an identical-price replacement cart even if its quote has the same total', () => {
    const storage = store()
    const stale = updateShopping(storage, readShopping(storage), add('cookies-and-cream')).record.state
    const replacement = { ...stale, lines: [makeLine(product('vanilla-crunch-cone'), 1)] }
    const matchingQuote = quoteSignature(cartQuote(replacement, 'pickup', order.day))
    expect(quoteSignature(cartQuote(stale, 'pickup', order.day))).toBe(matchingQuote)
    expect(makeOrder(replacement, { ...order, expectedQuote: matchingQuote, expectedCart: cartSignature(stale.lines) })).toBeNull()
  })

  it('uses route and product titles while excluding private and missing routes from indexing', () => {
    expect(routeMetadata('/').title).toBe('Scoopora — Happiness in Every Scoop')
    expect(routeMetadata('/menu/')).toMatchObject({ title: 'Ice Cream Menu | Scoopora', indexable: true })
    expect(routeMetadata('/product/classic-vanilla').title).toBe('Classic Vanilla | Scoopora')
    for (const path of ['/cart', '/checkout', '/orders', '/order-confirmation/unknown', '/product/%aa', '/missing']) {
      expect(routeMetadata(path).indexable).toBe(false)
    }
  })
})
