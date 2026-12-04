import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { GiftPreview, IceCreamPreview } from './builder-previews'
import { blankGift } from './engagement'
import { scoopFlavours } from './shopping'

it('renders the selected scoop colours, cone and sauce from the first render', () => {
  const image = renderToStaticMarkup(<IceCreamPreview custom={{
    base: 'chocolate', scoops: ['mango', 'strawberry'], toppings: ['sprinkles'], sauces: ['white'], extras: ['cherry'],
  }} />)
  expect(image).toContain('Chocolate Cone, Mango, Strawberry')
  expect(image).toContain(`stop-color="${scoopFlavours.mango.color}"`)
  expect(image).toContain(`stop-color="${scoopFlavours.strawberry.color}"`)
  expect(image).toContain('fill="#82462e"')
  expect(image).toContain('stroke="#fff1d4"')
})

it('renders gift wrap and all saved tub colours without an animation callback', () => {
  const image = renderToStaticMarkup(<GiftPreview gift={{
    ...blankGift(), packaging: 'gold', flavours: ['vanilla', 'pistachio', 'mango', 'strawberry'],
    occasion: 'birthday', card: 0, extras: ['brownies'],
  }} />)
  expect(image).toContain('Premium Gold packaging')
  expect(image).toContain('Happy birthday!')
  expect(image).toContain('Mini Brownie Pack')
  expect(image).toContain('fill="#e2b45d"')
  for (const flavour of ['vanilla', 'pistachio', 'mango', 'strawberry']) {
    expect(image).toContain(`fill="${scoopFlavours[flavour].color}"`)
  }
})
