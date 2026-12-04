import React, { useId } from 'react'
import { boxExtras, boxSizes, occasions, packaging } from './engagement'
import { customDetails, scoopFlavours } from './shopping'

const sauceColors = { chocolate: '#542d24', caramel: '#af632a', strawberry: '#b42253', mango: '#ed851d', blueberry: '#623379', white: '#fff1d4' }
const toppingColors = { sprinkles: '#e95a99', chips: '#4f2c26', cookies: '#594137', nuts: '#a06b39', marshmallows: '#fff2ea', brownies: '#613226', berries: '#c82248', flakes: '#fff3d5', waffle: '#d89551', crunch: '#bc732d' }
const scoopShape = 'M-69 21C-81 8-69-16-57-29C-47-47-22-57 0-55C24-57 49-44 60-27C76-11 80 13 65 22C73 32 52 44 43 37C33 49 11 46 4 39C-7 47-23 46-31 39C-47 44-71 37-69 21Z'

function Scoop({ flavour, prefix, index, top, custom }) {
  const { color, fleck } = scoopFlavours[flavour || 'vanilla']
  const paint = prefix + 'paint' + index + flavour
  const clip = prefix + 'clip' + index + flavour
  const texture = prefix + 'texture' + index + flavour
  return <g className="preview-scoop">
    <defs>
      <radialGradient id={paint} cx="32%" cy="23%" r="77%"><stop offset="0" stopColor="#fff" stopOpacity=".65" /><stop offset=".42" stopColor={color} /><stop offset="1" stopColor={fleck} /></radialGradient>
      <clipPath id={clip}><path d={scoopShape} /></clipPath>
      <pattern id={texture} width="37" height="29" patternUnits="userSpaceOnUse" patternTransform="rotate(23)">
        <path d="M4 4h1m16 4h2m4 14h2M8 21h3m25 6h1m-3-16h1m-20 3h1" stroke={fleck} opacity=".35" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M9 7h2m12 9h1m-9 12h2m14-24h1" stroke="#fff4dd" opacity=".46" strokeWidth="1.7" strokeLinecap="round" />
      </pattern>
    </defs>
    <path d={scoopShape} fill={`url(#${paint})`} stroke={fleck} strokeWidth="1.3" />
    <g clipPath={`url(#${clip})`}>
      <path d={scoopShape} fill={`url(#${texture})`} />
      <path d="M-73 18Q-40 43-8 33T72 22" fill="none" stroke={fleck} strokeOpacity=".21" strokeWidth="9" />
      <path d="M-64 5Q-36-5-26 0T5-3M-48 26Q-21 16 0 21T51 18M12-40Q38-35 51-17" fill="none" stroke="#fff1dc" strokeOpacity=".42" strokeWidth="2.8" />
      {top && custom.sauces.map((id, i) => <path key={id} d={i ? 'M-52-32Q-34-12-28 8T-3 8T21 12T56-15' : 'M-68-18Q-50-6-44-23T-18-22T11-25T34-16T64-29'} fill="none" stroke={sauceColors[id]} strokeWidth="7" strokeLinecap="round" opacity=".91" />)}
      {top && custom.toppings.flatMap((id, i) => Array.from({ length: 7 }, (_, j) => {
        const x = (i * 23 + j * 31) % 110 - 55
        const y = (i * 13 + j * 17) % 56 - 36
        return <rect key={id + j} x={x} y={y} width={id === 'sprinkles' ? 8 : id === 'berries' ? 10 : 6} height={id === 'sprinkles' ? 3 : 5} rx="1.5" fill={id === 'sprinkles' && j % 2 ? '#41a893' : toppingColors[id]} transform={`rotate(${j * 34} ${x} ${y})`} />
      }))}
    </g>
  </g>
}
export function IceCreamPreview({ custom }) {
  const uid = useId()
  const base = custom.base
  const coneColor = base === 'chocolate' ? '#82462e' : base === 'sugar' ? '#d5a17c' : '#db9a53'
  const topY = 221 - (custom.scoops.length - 1) * 56
  return <svg viewBox="0 0 340 390" className="ice-preview" role="img" aria-label={customDetails(custom).ingredients.join(', ') || 'Illustrated scoop preview'}>
    <defs>
      <pattern id={uid + 'waffle'} width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(42)"><path d="M0 0H16V16H0Z" fill={coneColor} /><path d="M0 0H16M0 0V16" stroke="#4a2c24" strokeOpacity=".44" strokeWidth="3" /><path d="M3 3H13M3 3V13" stroke="#ffdb9c" strokeOpacity=".57" strokeWidth="1.5" /></pattern>
      <linearGradient id={uid + 'cup'}><stop stopColor="#b4456a" /><stop offset=".4" stopColor="#fac1cc" /><stop offset="1" stopColor="#cf5d80" /></linearGradient>
    </defs>
    <ellipse cx="170" cy="362" rx="92" ry="12" fill="#8b3154" opacity=".16" />
    <circle cx="170" cy="174" r="128" fill="#fff3e0" opacity=".7" />
    <path d="M59 101q4 16 18 18q-14 3-18 18q-4-15-18-18q14-2 18-18ZM270 203q3 12 13 14q-10 2-13 13q-3-11-13-13q10-2 13-14Z" fill="#b23e6a" opacity=".65" />
      <g key={base || 'none'} className="preview-scoop">
        {base === 'cup' ? <><path d="M94 249H246L228 327Q225 344 207 344H133Q115 344 112 327Z" fill={`url(#${uid}cup)`} stroke="#9b3556" strokeWidth="2" /><path d="M96 250H244" stroke="#fff1dd" strokeWidth="12" strokeLinecap="round" /><path d="m169 272 8 12 14 3-10 10 2 14-14-7-13 7 2-14-10-10 14-3Z" fill="#fff3de" /></> : <path d="M109 248H231L175 351Q170 360 165 351Z" fill={`url(#${uid}waffle)`} stroke="#86502e" strokeWidth="2" opacity={base ? 1 : .45} />}
      </g>
    <g transform={`translate(170 ${topY - 41})`}>
      {custom.extras.includes('wafer') && <rect x="-57" y="-47" width="12" height="70" rx="4" fill="#e5a66a" stroke="#994b37" transform="rotate(-22)" />}
      {custom.extras.includes('chocolate-wafer') && <rect x="37" y="-49" width="14" height="75" rx="4" fill="#794033" stroke="#4a2c24" transform="rotate(20)" />}
    </g>
    {custom.scoops.map((id, i) => <g key={i} transform={`translate(${170 + (i % 2 ? 7 : 0)} ${221 - i * 56}) scale(${1 - i * .065})`} opacity={id ? 1 : .55}>
      <Scoop key={id} flavour={id} prefix={uid} index={i} top={i === custom.scoops.length - 1} custom={custom} />
    </g>)}
    <g transform={`translate(170 ${topY - 43})`}>
      {custom.extras.includes('cream') && <path d="M-25 7Q-32-4-15-8Q-23-16-6-19Q-10-26 4-32Q2-25 12-22Q26-16 17-10Q33-5 25 7Z" fill="#fff7e9" stroke="#d9a886" strokeWidth="2" />}
      {custom.extras.includes('brownie') && <rect x="-38" y="-3" width="18" height="15" rx="3" fill="#66382a" transform="rotate(-18)" />}
      {custom.extras.includes('cherry') && <><circle cx="20" cy="-15" r="10" fill="#bd244a" /><path d="M20-22Q20-37 32-38" fill="none" stroke="#52653a" strokeWidth="2.4" /><circle cx="17" cy="-18" r="2.5" fill="#f799a5" /></>}
    </g>
  </svg>
}
export function GiftPreview({ gift }) {
  const id = useId()
  const style = packaging[gift.packaging]
  const columns = gift.flavours.length === 4 ? 2 : 3
  const rows = Math.ceil(gift.flavours.length / columns)
  const label = [boxSizes[gift.size].name, style.name + ' packaging', ...gift.flavours.map(value => scoopFlavours[value]?.name || 'empty slot'),
    ...(gift.card !== null ? [occasions[gift.occasion].messages[gift.card]] : []), ...gift.extras.map(key => boxExtras[key].name)].join(', ')
  return <svg className="gift-preview" viewBox="0 0 440 417" role="img" aria-label={label}>
    <defs><pattern id={id} width="20" height="20" patternUnits="userSpaceOnUse"><path d="M10 6v8M6 10h8" stroke="#fff7e9" strokeWidth="1.3" opacity=".72" /></pattern></defs>
    <circle cx="220" cy="200" r="173" fill="#fff7e7" />
    <path d="M54 71l6 12 12 6-12 6-6 12-6-12-12-6 12-6ZM381 244l5 9 9 5-9 5-5 9-5-9-9-5 9-5Z" fill="#b34668" opacity=".7" />
    <ellipse cx="226" cy="366" rx="160" ry="22" fill="#6c3954" opacity=".14" />
    <rect className="gift-color" x="78" y="52" width="290" height="309" rx="24" fill={style.color} stroke="#795344" strokeWidth="2" />
    <rect x="79" y="53" width="288" height="307" rx="24" fill={`url(#${id})`} />
    <rect x="95" y="72" width="256" height="267" rx="18" fill="#a56c64" opacity=".34" />
    <rect x="101" y="78" width="244" height="251" rx="15" fill="#fff6e7" />
    <g role="presentation">{gift.flavours.map((key, index) => {
      const flavour = scoopFlavours[key]
      const x = 223 + (index % columns - (columns - 1) / 2) * 72
      const y = 202 + (Math.floor(index / columns) - (rows - 1) / 2) * 72
      return <g key={index} transform={`translate(${x} ${y})`}>
        <circle cy="3" r="30" fill="#634236" opacity=".2" />
        <circle r="29" fill="#fef8e9" stroke="#b88772" />
        <circle className="gift-color" r="24" fill={flavour?.color ?? '#eddfd3'} />
        <path d="M-21 3a22 22 0 0 0 42 0" fill="none" stroke="#4a2c24" strokeOpacity=".13" strokeWidth="2" />
        <path d="M-17-11q15-16 30-6" fill="none" stroke="#fff9eb" strokeOpacity=".7" strokeWidth="2" strokeLinecap="round" />
        {flavour && <><path d="M-16 2C-18-10-5-18 8-15M-9 10q8-11 19-7q7 4 3 11" fill="none" stroke={flavour.fleck} strokeOpacity=".44" strokeWidth="2" strokeLinecap="round" /><path d="M-11-9h2m6 4h3m6-7h2m5 5h2m-23 18h3m9 6h2" stroke={flavour.fleck} strokeWidth="2" strokeLinecap="round" /></>}
      </g>
    })}</g>
    {gift.card !== null && <g className="preview-scoop" transform="translate(30 259) rotate(-12)">
      <rect width="93" height="67" rx="6" fill="#fff5db" stroke="#a67555" strokeWidth="2" /><path d="M0 4l46 33L93 4M12 55l20-15m47 15L59 40" fill="none" stroke="#cc9d78" strokeWidth="2" /><circle cx="46" cy="34" r="10" fill="#a54664" />
    </g>}
    {gift.extras.map((key, index) => <g key={key} transform={`translate(${102 + index * 72} 344)`}>
      <rect width="61" height="30" rx="5" fill={{ wafers: '#d69c71', brownies: '#89534a', sprinkles: '#c48db5' }[key]} stroke="#835044" /><path d="M9 11h43m-31 7h19" stroke="#fff6dd" opacity=".84" />
    </g>)}
  </svg>
}
