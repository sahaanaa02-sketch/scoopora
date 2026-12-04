import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import React from 'react'
import { products, categories, getProduct, relatedProducts, filterProducts, formatPrice, validateContact } from './catalogue'
import { Product } from './pages'
import { existsSync, readdirSync, readFileSync } from 'node:fs'

const filter = query => filterProducts(new URLSearchParams(query))
describe('catalogue', () => {
  it('has 36 complete products with the requested category counts and local photos', () => {
    expect(products).toHaveLength(36)
    expect(categories.map(([id]) => products.filter(product => product.category === id).length)).toEqual([12, 6, 6, 6, 3, 3])
    for (const product of products) {
      expect(product).toMatchObject({
        id: expect.any(String), slug: expect.any(String), name: expect.any(String), flavour: expect.any(String),
        price: expect.any(Number), description: expect.any(String), fullDescription: expect.any(String), image: expect.any(String),
        alt: expect.any(String), ingredients: expect.any(Array), allergens: expect.any(Array), dietary: expect.any(Array),
        featured: expect.any(Boolean), seasonal: expect.any(Boolean), available: expect.any(Boolean),
      })
      expect(Number.isInteger(product.price) && product.price >= 250 && product.price <= 5500).toBe(true)
      expect(existsSync(new URL(`../public/images/${product.image}.webp`, import.meta.url))).toBe(true)
    }
  })
  it('assigns unique IDs and slugs', () => {
    for (const field of ['id', 'slug']) expect(new Set(products.map(product => product[field])).size).toBe(products.length)
  })
  it('uses distinct product-specific image mappings and alt text across the catalogue', () => {
    expect(new Set(products.map(product => product.image)).size).toBe(products.length)
    expect(new Set(products.map(product => product.alt)).size).toBe(products.length)
    for (const product of products.filter(item => item.image.startsWith('product-'))) {
      expect(product.image).toBe('product-' + product.slug)
    }
  })
  it('resolves case-sensitive WebP paths with valid container signatures', () => {
    const folder = new URL('../public/images/', import.meta.url)
    const files = new Set(readdirSync(folder))
    for (const { image } of products) {
      const file = image + '.webp'
      expect(files.has(file), file).toBe(true)
      const bytes = readFileSync(new URL(file, folder))
      expect(bytes.toString('ascii', 0, 4)).toBe('RIFF')
      expect(bytes.toString('ascii', 8, 12)).toBe('WEBP')
    }
  })
  it('finds products by slug', () => expect(getProduct('mango-magic')?.name).toBe('Mango Magic'))
  it('finds related products, prioritising the same flavour', () => {
    const product = getProduct('mango-magic')
    const related = relatedProducts(product)
    expect(related).toHaveLength(3)
    expect(related.every(item => item.slug !== product.slug && item.flavour === 'mango')).toBe(true)
  })
  it('formats grouped LKR prices', () => expect(formatPrice(3600)).toBe('LKR 3,600'))
  it('renders the not-found experience for an invalid slug', () => {
    const html = renderToStaticMarkup(<MemoryRouter initialEntries={['/product/missing']}><Routes><Route path="/product/:slug" element={<Product />} /></Routes></MemoryRouter>)
    expect(html).toContain('This scoop has melted')
    expect(html).toContain('href="/menu"')
    expect(getProduct('missing')).toBeUndefined()
  })
})
describe('menu filtering', () => {
  it('searches case-insensitively across fields', () => {
    expect(filter({ q: '  WAFFLE CONES ' })).toHaveLength(6)
    expect(filter({ q: 'Cocoa' }).map(product => product.slug)).toContain('belgian-chocolate')
  })
  it('filters by category', () => expect(filter({ category: 'gifts' })).toHaveLength(3))
  it('filters by flavour', () => expect(filter({ flavour: 'pistachio' })).toHaveLength(2))
  it('supports inclusive price limits', () => {
    const items = filter({ min: '370', max: '390' })
    expect(items.length).toBeGreaterThan(0)
    expect(items.every(product => product.price >= 370 && product.price <= 390)).toBe(true)
  })
  it('combines search, flags, flavour, category and price', () => {
    expect(filter({ q: 'mango', category: 'sundaes', flavour: 'mango', min: '900', max: '950', featured: '1', seasonal: '1' }).map(product => product.slug)).toEqual(['tropical-mango-sundae'])
  })
  it('sorts by featured status, ascending name and ascending or descending price', () => {
    const values = key => filter({ sort: key })
    expect(values('low')[0].price).toBe(280)
    expect(values('high')[0].price).toBe(4900)
    expect(values('name')[0].name).toBe('Banana Split')
    expect(values('featured')[0].featured).toBe(true)
    expect(values('featured').at(-1).featured).toBe(false)
  })
  it('returns an empty list when filters have no matches', () => expect(filter({ category: 'gifts', flavour: 'mint' })).toEqual([]))
})
describe('contact validation', () => {
  it('reports all required fields and rejects a malformed email', () => {
    expect(Object.keys(validateContact({ name: ' ', email: 'scoopora@', message: '', subject: '' }))).toEqual(['name', 'email', 'subject', 'message'])
  })
  it('accepts a complete form with a valid email', () => {
    expect(validateContact({ name: 'Sam', email: 'sam@example.com', subject: 'Menu', message: 'Hello!' })).toEqual({})
  })
})
