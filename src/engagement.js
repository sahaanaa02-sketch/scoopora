import { products } from './catalogue'

export const discoverLinks = [
  ['/flavour-finder', 'Flavour Finder'], ['/mystery-scoop', 'Mystery Scoop'],
  ['/flavour-of-the-day', 'Flavour of the Day'], ['/rewards', 'Scoop Rewards'],
  ['/gift-box-builder', 'Gift Box Builder'], ['/party-orders', 'Party Orders'], ['/orders', 'Order History'],
]
export const questions = [
  ['What taste do you enjoy?', ['Sweet', 'Fruity', 'Chocolatey', 'Nutty', 'Creamy', 'Refreshing']],
  ['What is your mood today?', ['Happy', 'Relaxed', 'Adventurous', 'Romantic', 'Energetic', 'Comfort-seeking']],
  ['Which texture do you prefer?', ['Smooth and creamy', 'Crunchy', 'Light and refreshing', 'Rich and indulgent']],
  ['Choose your favourite ingredient.', ['Chocolate', 'Fresh fruits', 'Cookies', 'Caramel', 'Nuts', 'Coconut']],
  ['What is your preferred dessert?', ['Ice cream scoop', 'Waffle cone', 'Sundae', 'Milkshake', 'Surprise me']],
  ['What is your budget?', ['Below LKR 500', 'LKR 500–1,000', 'Above LKR 1,000', 'Any budget']],
]
const fruit = ['strawberry', 'mango', 'blueberry', 'raspberry', 'banana']
const rich = ['chocolate', 'caramel', 'cookie', 'coffee']
const tastes = {
  Sweet: ['vanilla', 'caramel', 'cookie', 'rainbow', 'mango'], Fruity: fruit,
  Chocolatey: ['chocolate', 'cookie', 'mint'], Nutty: ['pistachio'],
  Creamy: ['vanilla', 'coconut', 'pistachio', 'cookie'], Refreshing: [...fruit, 'mint', 'coconut'],
}
const moods = {
  Happy: ['rainbow', 'mango', 'strawberry'], Relaxed: ['vanilla', 'coconut', 'coffee'],
  Adventurous: ['pistachio', 'blueberry', 'mint', 'rainbow'], Romantic: ['strawberry', 'raspberry', 'chocolate'],
  Energetic: ['mango', 'coffee', 'mint'], 'Comfort-seeking': ['vanilla', ...rich],
}
const ingredients = { Chocolate: /chocolate|cocoa|fudge/i, 'Fresh fruits': /strawberr|mango|blueberr|raspberr|banana/i, Cookies: /cookie/i, Caramel: /caramel/i, Nuts: /pistachio|\bnuts?\b/i, Coconut: /coconut/i }
const desserts = { 'Ice cream scoop': 'scoops', 'Waffle cone': 'cones', Sundae: 'sundaes', Milkshake: 'shakes' }
const budgets = [price => price < 500, price => price >= 500 && price <= 1000, price => price > 1000, () => true]
export function scoreProduct(product, answers) {
  const [taste, mood, texture, ingredient, dessert] = answers
  const { flavour, category, description } = product
  const matches = []
  if (tastes[taste]?.includes(flavour)) matches.push([4, `Fits your ${taste.toLowerCase()} taste`])
  if (moods[mood]?.includes(flavour)) matches.push([2, `Suits your ${mood.toLowerCase()} mood`])
  const textureMatch = {
    'Smooth and creamy': category === 'shakes' || /cream|smooth/i.test(description),
    Crunchy: category === 'cones' || /crunch|crumb/i.test(description),
    'Light and refreshing': [...fruit, 'mint'].includes(flavour),
    'Rich and indulgent': rich.includes(flavour) || ['sundaes', 'cakes'].includes(category),
  }
  if (textureMatch[texture]) matches.push([3, `Matches your ${texture.toLowerCase()} texture preference`])
  if (Object.hasOwn(ingredients, ingredient) && ingredients[ingredient].test(product.ingredients.join(' '))) matches.push([4, `Includes ${ingredient.toLowerCase()}`])
  if (Object.hasOwn(desserts, dessert) && desserts[dessert] === category) matches.push([5, `Your preferred dessert style`])
  return { product, score: matches.reduce((sum, [weight]) => sum + weight, 0), reasons: matches.map(([, reason]) => reason) }
}
export function recommend(answers, catalogue = products) {
  if (!Array.isArray(answers) || !questions.every(([, options], index) => options.includes(answers[index]))) return []
  const budget = budgets[questions[5][1].indexOf(answers[5])]
  return catalogue.filter(product => product.available && budget(product.price))
    .map(product => scoreProduct(product, answers))
    .sort((a, b) => b.score - a.score || a.product.price - b.product.price || a.product.slug.localeCompare(b.product.slug)).slice(0, 3)
}
export const DAILY_PERCENT = 15
export function localDateKey(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-')
}
export function dailyProduct(date = localDateKey(), catalogue = products) {
  const available = catalogue.filter(product => product.available && product.category === 'scoops').sort((a, b) => a.slug.localeCompare(b.slug))
  if (!available.length || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null
  const [year, month, day] = date.split('-').map(Number)
  return available[Math.floor(Date.UTC(year, month - 1, day) / 86400000) % available.length] ?? null
}
export const dailyUnitDiscount = price => Math.round(price * DAILY_PERCENT / 100)

export const boxSizes = {
  mini: { name: 'Mini Treat Box', tubs: 4, price: 1400 },
  sweet: { name: 'Sweet Moments Box', tubs: 6, price: 2000 },
  celebration: { name: 'Celebration Box', tubs: 9, price: 2900 },
}
export const packaging = {
  cream: { name: 'Classic Cream', color: '#f1d6ab', price: 0 },
  pink: { name: 'Strawberry Pink', color: '#f7a8b8', price: 0 },
  gold: { name: 'Premium Gold', color: '#e2b45d', price: 250 },
  wrap: { name: 'Celebration Wrap', color: '#c3aedf', price: 350 },
}
export const occasions = {
  birthday: { name: 'Birthday', messages: ['Happy birthday!', 'Wishing you a sweet birthday!'] },
  anniversary: { name: 'Anniversary', messages: ['Happy anniversary!', 'Here’s to more sweet moments together.'] },
  thanks: { name: 'Thank You', messages: ['Thank you!', 'A little sweetness for all you do.'] },
  congrats: { name: 'Congratulations', messages: ['Congratulations!', 'Here’s to your lovely news!'] },
  just: { name: 'Just Because', messages: ['Just because.', 'Hope this brightens your day.'] },
  none: { name: 'No occasion', messages: ['Enjoy every scoop!', 'A little treat for you.'] },
}
export const boxExtras = { wafers: { name: 'Chocolate Wafer Pack', price: 150 }, brownies: { name: 'Mini Brownie Pack', price: 250 }, sprinkles: { name: 'Sprinkles Pack', price: 100 } }
export const CARD_PRICE = 100
export const blankGift = () => ({ size: 'mini', flavours: ['', '', '', ''], packaging: 'cream', occasion: 'none', card: null, extras: [] })
const has = (options, key) => typeof key === 'string' && Object.hasOwn(options, key)
export function normalizeGift(value, flavours) {
  if (!has(boxSizes, value?.size) || !has(packaging, value.packaging) || !has(occasions, value.occasion)) return null
  if (!Array.isArray(value.flavours) || value.flavours.length !== boxSizes[value.size].tubs || !value.flavours.every(id => has(flavours, id))) return null
  if (value.card !== null && (!Number.isInteger(value.card) || !occasions[value.occasion].messages[value.card])) return null
  if (!Array.isArray(value.extras) || new Set(value.extras).size !== value.extras.length || !value.extras.every(id => has(boxExtras, id))) return null
  return { size: value.size, flavours: [...value.flavours], packaging: value.packaging, occasion: value.occasion, card: value.card, extras: [...value.extras].sort() }
}
export function giftBreakdown(gift) {
  return [['Box', boxSizes[gift.size].price], ['Packaging', packaging[gift.packaging].price], ['Greeting card', gift.card === null ? 0 : CARD_PRICE], ['Extras', gift.extras.reduce((sum, id) => sum + boxExtras[id].price, 0)]]
}
export const giftPrice = gift => giftBreakdown(gift).reduce((sum, [, price]) => sum + price, 0)
export function giftDetails(gift, flavours) {
  return [packaging[gift.packaging].name, occasions[gift.occasion].name, gift.flavours.map(id => flavours[id].name).join(', '),
    ...(gift.card === null ? [] : [occasions[gift.occasion].messages[gift.card]]), ...gift.extras.map(id => boxExtras[id].name)].join(' · ')
}
export const partyTypes = ['Birthday parties', 'Weddings', 'Family gatherings', 'Corporate events', 'School events', 'Other celebrations']
export const partyPackages = {
  mini: { name: 'Mini Celebration', range: '10–20', rate: 600 },
  sweet: { name: 'Sweet Party', range: '21–50', rate: 550 },
  grand: { name: 'Grand Celebration', range: '51–100', rate: 500 },
}
export const MAX_GUESTS = 100
export const validPhone = text => /^(?:0|\+94|0094)[1-9]\d{8}$/.test(text.trim().replace(/[\s()-]/g, ''))
export function validEventDate(value, today) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value < today) return false
  const date = new Date(value + 'T00:00:00Z')
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value
}
export function partyEstimate(guests, pkg) {
  const count = Number(guests)
  return has(partyPackages, pkg) && Number.isInteger(count) && count >= 1 && count <= MAX_GUESTS ? count * partyPackages[pkg].rate : null
}
export function validateParty(data, today = localDateKey()) {
  const errors = {}
  if (!data.name?.trim()) errors.name = 'Enter your name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email?.trim() ?? '')) errors.email = 'Enter a valid email address.'
  if (!validPhone(data.phone ?? '')) errors.phone = 'Enter a Sri Lankan phone number.'
  if (!partyTypes.includes(data.type)) errors.type = 'Select an event type.'
  if (!validEventDate(data.date, today)) errors.date = 'Choose today or a future date.'
  if (!Number.isInteger(Number(data.guests)) || Number(data.guests) < 1 || Number(data.guests) > MAX_GUESTS) errors.guests = 'Enter a whole guest count from 1 to 100.'
  if (!has(partyPackages, data.package)) errors.package = 'Select a package.'
  return errors
}
export function filterOrders(orders, query = '', method = '', sort = 'newest') {
  return orders.filter(order => order.id.toLowerCase().includes(query.trim().toLowerCase()) && (!method || method === order.fulfilment))
    .sort((a, b) => (sort === 'oldest' ? 1 : -1) * (Date.parse(a.date) - Date.parse(b.date)))
}
