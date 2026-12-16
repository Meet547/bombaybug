import { ABOUT_DATA } from '../data/aboutData.js'
import { ALGORITHM_IMAGES, APPROACH_ITEMS, GENZ_WAY_SLIDES, HOME_SELECTED_WORKS, WHAT_WE_DO_ITEMS } from '../data/homeData.js'
import { SERVICES_DATA, SERVICE_STICKER } from '../data/servicesData.js'
import { WORK_PROJECTS } from '../data/workData.js'
import { BACKGROUNDS } from './backgrounds.js'
import { PAGE_MEDIA } from './pageMedia.js'
import { mediaKey } from './mediaKey.js'

function filename(src) {
  return decodeURI(src.split('/').at(-1)).replace(/^(?:[a-f0-9]{24}_)+/i, '').replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ')
}

const catalog = new Map()
function add(group, src, name, key = mediaKey(src)) {
  if (!src) return
  const item = catalog.get(key)
  if (item) {
    if (!item.groups.includes(group)) item.groups.push(group)
    return
  }
  catalog.set(key, { group, groups: [group], src, name: name || filename(src), key })
}

const artwork = '/cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1'
for (const [group, src, title, slot] of PAGE_MEDIA) add(group, group === 'Contact' && title === 'Contact page artwork' ? artwork + '/contact-image.webp' : src, title, slot)
for (const project of WORK_PROJECTS) add('Work', project.img, project.title)
for (const project of HOME_SELECTED_WORKS) add('Home', project.img, project.title)
for (const item of WHAT_WE_DO_ITEMS) add('Home', item.img, item.title)
for (const item of ALGORITHM_IMAGES) add('Home', item.src, item.alt)
for (const [index, item] of GENZ_WAY_SLIDES.entries()) add('Home', item.src, `Studio collage ${index + 1}`)
for (const item of APPROACH_ITEMS) add('Home', item.icon, item.title)
for (const item of ABOUT_DATA.values) add('About', `/images/about-values/${item.slug}.webp`, item.title)
add('About', ABOUT_DATA.disrupt.imgs[0].src, 'Bombay tablet design', 'about-story-tablet')
for (let i = 1; i <= 3; i++) add('About', `${artwork}/manifesto${i}.webp`, `Manifesto image ${i}`)
add('Services', SERVICE_STICKER, 'Service image tape')

function serviceImages(group, value, label = '', path = '') {
  if (value === null || typeof value !== 'object') return
  if (value.src) add(group, value.src, label, path ? `service:${path}` : undefined)
  Object.entries(value).forEach(([key, item]) => {
    const title = Array.isArray(value)
      ? `${label} ${Number(key) + 1}`
      : key.replace(/([A-Z])/g, ' $1').replace(/^./, (letter) => letter.toUpperCase())
    serviceImages(group, item, title, path ? `${path}.${key}` : key)
  })
}
for (const [service, data] of Object.entries(SERVICES_DATA)) {
  serviceImages(service[0].toUpperCase() + service.slice(1), data, '', service)
}
const liveBackgrounds = {
  'background-5b34ce4695': ['About', 'About story background'],
  'background-61dca277ea': ['About', 'Spotify heading artwork'],
  'background-b2b7199fbc': ['Contact', 'Contact page background'],
  'background-07be4e6c5d': ['Privacy & legal', 'Privacy page background'],
  'background-06621092ce': ['Shared', 'Project brief submit arrow'],
}
for (const [key, src] of BACKGROUNDS) {
  const location = liveBackgrounds[key]
  if (!location) continue
  add(location[0], src, location[1], key)
  add('Backgrounds', src, location[1], key)
}

export const MEDIA_CATALOG = [...catalog.values()]
