export const categories = [
  ['scoops', 'Ice Cream Scoops', 'strawberry', '01', '#f8c3cd'],
  ['cones', 'Waffle Cones', 'rainbow', '02', '#ffe3ac'],
  ['sundaes', 'Sundaes', 'sundae', '03', '#fad8df'],
  ['shakes', 'Milkshakes', 'shake', '04', '#e4d9f6'],
  ['cakes', 'Ice Cream Cakes', 'cake', '05', '#ffebbc'],
  ['gifts', 'Gift Boxes', 'gift', '06', '#d9e8cf'],
]
export const flavours = [
  ['vanilla', 'Vanilla', '#fff0cb'], ['chocolate', 'Chocolate', '#e8b9ad'],
  ['strawberry', 'Strawberry', '#fac6d1'], ['pistachio', 'Pistachio', '#d9e9c9'],
  ['mango', 'Mango', '#ffdc90'], ['blueberry', 'Blueberry', '#e7daf7'],
]
const recipes = {
  vanilla: ['vanilla bean', 'Soft vanilla with a mellow, creamy finish.'],
  chocolate: ['cocoa', 'Deep cocoa with a smooth chocolate finish.'],
  strawberry: ['strawberries', 'Bright berry flavour with a creamy finish.'],
  pistachio: ['pistachios', 'Toasty pistachio with a gently nutty finish.'],
  mango: ['mango', 'Sunny mango with a bright tropical finish.'],
  blueberry: ['blueberries', 'Mellow berries with a gently tart finish.'],
  cookie: ['chocolate sandwich cookies', 'Crumbly chocolate cookies folded into cream.'],
  caramel: ['salted caramel', 'Buttery caramel with a little sea salt.'],
  mint: ['mint and dark chocolate', 'Cool mint with flecks of dark chocolate.'],
  coconut: ['coconut cream', 'Soft coconut with a clean, creamy finish.'],
  coffee: ['coffee and cocoa nibs', 'Roasted coffee with a bittersweet crunch.'],
  raspberry: ['raspberries', 'A bright ripple of tart raspberries.'],
  rainbow: ['strawberries, mango and vanilla', 'Three cheerful flavours in one dessert.'],
  banana: ['banana and fudge', 'Mellow banana and a swirl of cocoa fudge.'],
}
const entries = [
  [
    ['Classic Vanilla','vanilla',280,1], ['Belgian Chocolate','chocolate',380,1],
    ['Strawberry Bliss','strawberry',350,1], ['Pistachio Dream','pistachio',430,1],
    ['Mango Magic','mango',370,3], ['Blueberry Cloud','blueberry',400,1],
    ['Cookies and Cream','cookie',390], ['Salted Caramel','caramel',370],
    ['Mint Chocolate','mint',390], ['Coconut Cream','coconut',340],
    ['Coffee Crunch','coffee',400], ['Raspberry Swirl','raspberry',390],
  ],
  [
    ['Vanilla Crunch Cone','vanilla',390], ['Chocolate Delight Cone','chocolate',490],
    ['Strawberry Swirl Cone','strawberry',480,1], ['Pistachio Waffle Cone','pistachio',560],
    ['Mango Sunshine Cone','mango',530,2], ['Triple Scoop Rainbow Cone','rainbow',740,1],
  ],
  [
    ['Chocolate Fudge Sundae','chocolate',850,1], ['Strawberry Paradise','strawberry',790],
    ['Caramel Crunch Sundae','caramel',820], ['Banana Split','banana',990],
    ['Brownie Bliss','chocolate',1090], ['Tropical Mango Sundae','mango',920,3],
  ],
  [
    ['Classic Vanilla Shake','vanilla',590], ['Chocolate Dream Shake','chocolate',740],
    ['Strawberry Shake','strawberry',720,1], ['Chocolate Cookie Shake','cookie',850],
    ['Mango Shake','mango',770,2], ['Coffee Cream Shake','coffee',790],
  ],
  [
    ['Chocolate Celebration Cake','chocolate',3900], ['Strawberry Dream Cake','strawberry',3600,1],
    ['Rainbow Party Cake','rainbow',4900],
  ],
  [
    ['Sweet Moments Box','vanilla',2200,1], ['Family Scoop Box','chocolate',3100],
    ['Celebration Collection','rainbow',4200],
  ],
]
const additions = {
  scoops: [], cones: ['waffle cone (wheat, egg)'], sundaes: ['whipped cream'],
  shakes: ['milk'], cakes: ['sponge (wheat, egg)'], gifts: [],
}
const originalPhotos = {
  'strawberry-bliss': 'strawberry',
  'cookies-and-cream': 'cookie',
  'strawberry-swirl-cone': 'cone',
  'strawberry-shake': 'shake',
  'strawberry-dream-cake': 'cake',
}
const imageDescriptions = {
  'classic-vanilla': 'A scoop of vanilla bean ice cream',
  'belgian-chocolate': 'A scoop of Belgian chocolate ice cream',
  'strawberry-bliss': 'A scoop of strawberry ice cream beside a strawberry',
  'pistachio-dream': 'A scoop of pistachio ice cream beside pistachios',
  'mango-magic': 'A scoop of mango ice cream beside mango cubes',
  'blueberry-cloud': 'A scoop of blueberry ice cream beside blueberries',
  'cookies-and-cream': 'A scoop of cookies and cream ice cream beside a sandwich cookie',
  'salted-caramel': 'A scoop of salted caramel ice cream with a caramel ribbon',
  'mint-chocolate': 'A scoop of mint ice cream with dark chocolate chips',
  'coconut-cream': 'A scoop of coconut ice cream beside coconut',
  'coffee-crunch': 'A scoop of coffee ice cream with coffee beans',
  'raspberry-swirl': 'A scoop of raspberry ripple ice cream beside fresh raspberries',
  'vanilla-crunch-cone': 'Vanilla ice cream with crunchy crumbs in a waffle cone',
  'chocolate-delight-cone': 'Chocolate ice cream in a waffle cone',
  'strawberry-swirl-cone': 'Strawberry ice cream in a waffle cone',
  'pistachio-waffle-cone': 'Pistachio ice cream in a waffle cone',
  'mango-sunshine-cone': 'Mango ice cream in a waffle cone',
  'triple-scoop-rainbow-cone': 'Pink, yellow and cream scoops stacked in a waffle cone',
  'chocolate-fudge-sundae': 'Chocolate ice cream sundae with fudge',
  'strawberry-paradise': 'Strawberry sundae with whipped cream and strawberries',
  'caramel-crunch-sundae': 'Caramel sundae with a crunchy topping',
  'banana-split': 'Banana split with vanilla ice cream and fudge',
  'brownie-bliss': 'Chocolate ice cream sundae topped with brownie pieces',
  'tropical-mango-sundae': 'Mango sundae topped with mango cubes',
  'classic-vanilla-shake': 'Vanilla milkshake in a tall glass',
  'chocolate-dream-shake': 'Chocolate milkshake with a chocolate drizzle',
  'strawberry-shake': 'Pink strawberry milkshake in a tall glass',
  'chocolate-cookie-shake': 'Milkshake with crushed chocolate sandwich cookies',
  'mango-shake': 'Yellow mango milkshake beside mango cubes',
  'coffee-cream-shake': 'Coffee milkshake beside coffee beans',
  'chocolate-celebration-cake': 'Layered chocolate ice cream celebration cake',
  'strawberry-dream-cake': 'Layered strawberry ice cream cake',
  'rainbow-party-cake': 'Ice cream party cake with pink, yellow and cream layers',
  'sweet-moments-box': 'An open gift box of vanilla ice cream mini tubs',
  'family-scoop-box': 'An open gift box of chocolate ice cream mini tubs',
  'celebration-collection': 'An open gift box with pink, yellow and cream ice cream mini tubs',
}
export const products = entries.flatMap((group, index) => {
  const [category, categoryName] = categories[index]
  return group.map(([name, flavour, price, flags = 0]) => {
    const slug = name.toLowerCase().replaceAll(' ', '-')
    const [ingredient, description] = recipes[flavour]
    const wheat = ['cones', 'cakes'].includes(category) || flavour === 'cookie' || name === 'Brownie Bliss'
    const egg = ['cones', 'cakes'].includes(category) || name === 'Brownie Bliss'
    const image = originalPhotos[slug] ?? 'product-' + slug
    const extras = name === 'Brownie Bliss' ? ['brownie (wheat, egg)'] : []
    return {
      id: slug, slug, name, category, categoryName, flavour, price, description,
      fullDescription: `${description} ${{
        scoops: 'Presented as a single scoop.', cones: 'Served in a crisp waffle cone.',
        sundaes: 'Layered in a sundae glass and finished with whipped cream.',
        shakes: 'Blended with milk for a thick shake.', cakes: 'Layered with sponge for sharing.',
        gifts: 'Packed in illustrated mini tubs for sharing.',
      }[category]}`,
      image, alt: imageDescriptions[slug], ingredients: ['cream', 'sugar', ingredient, ...additions[category], ...extras],
      allergens: ['milk', ...(wheat ? ['wheat'] : []), ...(egg ? ['egg'] : []), ...(flavour === 'pistachio' ? ['tree nuts (pistachio)'] : [])],
      dietary: ['Illustrative recipe contains dairy'],
      featured: Boolean(flags & 1), seasonal: Boolean(flags & 2), available: true,
    }
  })
})
export const flavourOptions = Object.keys(recipes).map(key => [key, key === 'cookie' ? 'Cookies and cream' : key[0].toUpperCase() + key.slice(1)])
export const getProduct = slug => products.find(product => product.slug === slug)
export function relatedProducts(product) {
  if (!product) return []
  return products.filter(item => item.id !== product.id && (item.category === product.category || item.flavour === product.flavour))
    .sort((a, b) => Number(b.flavour === product.flavour) - Number(a.flavour === product.flavour)).slice(0, 3)
}
export const menuUrl = filters => '/menu?' + new URLSearchParams(filters)
export const formatPrice = price => 'LKR ' + new Intl.NumberFormat('en-LK').format(price)
export function filterProducts(filters = new URLSearchParams()) {
  const query = (filters.get('q') ?? '').trim().toLowerCase()
  const category = filters.get('category')
  const flavour = filters.get('flavour')
  const min = filters.get('min')
  const max = filters.get('max')
  const result = products.filter(product =>
    (!query || [product.name, product.categoryName, product.flavour, product.description, ...product.ingredients].join(' ').toLowerCase().includes(query)) &&
    (!category || product.category === category) && (!flavour || product.flavour === flavour) &&
    (!min || !Number.isFinite(Number(min)) || product.price >= Number(min)) &&
    (!max || !Number.isFinite(Number(max)) || product.price <= Number(max)) &&
    (filters.get('featured') !== '1' || product.featured) &&
    (filters.get('seasonal') !== '1' || product.seasonal))
  const sorts = {
    name: (a, b) => a.name.localeCompare(b.name),
    low: (a, b) => a.price - b.price,
    high: (a, b) => b.price - a.price,
    featured: (a, b) => Number(b.featured) - Number(a.featured),
  }
  return result.sort(Object.hasOwn(sorts, filters.get('sort')) ? sorts[filters.get('sort')] : sorts.featured)
}
export function validateContact(fields) {
  const errors = {}
  if (!fields.name?.trim()) errors.name = 'Enter your name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email?.trim() ?? '')) errors.email = 'Enter a valid email address.'
  if (!fields.subject?.trim()) errors.subject = 'Enter a subject.'
  if (!fields.message?.trim()) errors.message = 'Enter a message.'
  return errors
}
