import { ABOUT_DATA } from '../data/aboutData.js'
import { APPROACH_ITEMS, HOME_SELECTED_WORKS, WHAT_WE_DO_ITEMS } from '../data/homeData.js'
import { SERVICES_DATA } from '../data/servicesData.js'
import { PRIVACY_SECTIONS } from '../data/privacyData.js'
import { WORK_PROJECTS } from '../data/workData.js'

export const CONTENT_PAGES = {
  shared: ['Shared', '/'], home: ['Home', '/'], about: ['About', '/about'], work: ['Work', '/work'],
  branding: ['Branding', '/branding'], tech: ['Technology', '/tech'], automation: ['Automation', '/automation'],
  marketing: ['Marketing', '/marketing'], contact: ['Contact', '/contact-us'], privacy: ['Privacy & legal', '/privacy-terms'],
}

const fields = new Map()
function add(page, slot, label, original, kind = 'text', multiline = false) {
  const key = page + '.' + slot
  fields.set(key, { key, page, label, original, kind, multiline, limit: kind === 'link' ? 2048 : multiline ? 4000 : 140 })
}
const text = (page, slot, label, value, multiline) => add(page, slot, label, value, 'text', multiline)
const link = (page, slot, label, value) => add(page, slot, label, value, 'link')

function plain(html) {
  return html.replace(/<br\s*\/?\s*>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').trim()
}

for (const [slot, label, url] of [
  ['home', 'Home', '/'], ['about', 'About', '/about'], ['work', 'Work', '/work'],
  ['branding', 'Branding', '/branding'], ['tech', 'Technology', '/tech'], ['automation', 'Automations', '/automation'],
  ['marketing', 'Marketing', '/marketing'], ['contact', 'Contact', '/contact-us'], ['privacy', 'Privacy & Terms', '/privacy-terms'],
]) {
  text('shared', 'nav.' + slot + '.label', label + ' navigation label', label)
  link('shared', 'nav.' + slot + '.url', label + ' navigation destination', url)
}
text('shared', 'nav.services.label', 'Services menu label', 'services')
text('shared', 'footer.heading', 'Footer heading', 'We work globally.')
text('shared', 'footer.brief', 'Footer brief button', 'Submit a brief')
link('shared', 'footer.brief.url', 'Footer brief destination', '')
text('shared', 'footer.email.label', 'Footer email label', 'hello@bombaybug.com')
link('shared', 'footer.email.url', 'Footer email destination', 'mailto:hello@bombaybug.com')
text('shared', 'footer.quick', 'Footer quick links heading', 'Quick Links')
text('shared', 'footer.services', 'Footer services heading', 'Services')

for (const [slot, label, value, multi] of [
  ['hero.title', 'Hero heading · first line', 'Shaping the'],
  ['hero.accent', 'Hero heading · accent line', 'Vibe'],
  ['hero.description', 'Hero description', 'Bombay Bug designs, builds and automates brands, websites and digital culture for brands that refuse to blend in.', true],
  ['hero.contact.label', 'Hero contact button', 'let’s talk'],
  ['hero.work.label', 'Hero work link', 'see the work ↓'],
  ['wordmark.caption', '3D wordmark caption', 'Bombay Bug — Est. 2022'],
  ['wordmark.services', '3D wordmark services caption', 'Branding, tech & automations'],
  ['intro.line', 'Agency intro · first line', 'No ordinary. No shortcuts.'],
  ['intro.second', 'Agency intro · second line', 'Only results,'],
  ['intro.accent', 'Agency intro · closing accent', 'worth the Investments.'],
  ['intro.heading', 'Agency intro · heading start', 'a global'],
  ['intro.headingAccent', 'Agency intro · accent', 'creative agency'],
  ['intro.headingEnd', 'Agency intro · heading continuation', 'built for brands that refuse'],
  ['intro.headingAnimated', 'Agency intro · animated words', 'to blend in.'],
  ['algorithm.heading', 'Algorithm section · heading start', 'breaking the'],
  ['algorithm.accent', 'Algorithm section · heading accent', 'predictable'],
  ['algorithm.copy', 'Algorithm section · description', 'Same templates.\nSame timelines.\nSame “growth hacks” dressed up as ideas.\n\nWhile algorithms reward repetition, we design for resonance.\n\nWe build work that:\nfeels lived-in, not manufactured\n\ncarries energy without explaining itself\n\nearns attention instead of asking for it\n\nIf it blends in, it’s not finished.', true],
  ['work.heading', 'Selected work heading', 'Our work'], ['work.linkLabel', 'See all projects button', 'See all projects'],
  ['work.intro', 'Selected work introduction', 'Obsessed with craft. Driven by results.\nBold vibes, smart moves, and results that actually matter. We turn ideas into experiences that grab attention, convert, and leave a mark.', true],
  ['services.tickerStart', 'Services ticker · first words', 'what we'], ['services.tickerAccent', 'Services ticker · italic word', 'do'],
  ['genz.start', 'Gen-Z section · heading start', 'The'], ['genz.accent', 'Gen-Z section · heading accent', 'Gen-Z'],
  ['genz.end', 'Gen-Z section · heading end', 'Way'],
  ['genz.copy', 'Gen-Z section · description', 'From Mumbai to New York, we work 24/7 to make brands that speak Gen Z fluently.\nWe know your audience — their vibe, scroll habits, and culture — sometimes better than you do. And we turn that insight into creativity that stops people mid-scroll.', true],
  ['genz.label', 'Get to know us button', 'get to know us better'],
  ['approach.start', 'Approach heading · first word', 'our'], ['approach.accent', 'Approach heading · accent', 'approach'],
  ['approach.copy', 'Approach description', 'We won’t bore you with the details — we’ll just get the job done. Efficient, seamless, no chaos.', true],
]) text('home', slot, label, value, multi)
link('home', 'hero.contact.url', 'Hero contact destination', '/contact-us')
link('home', 'hero.work.url', 'Hero work destination', '#our-work')
link('home', 'work.url', 'See all projects destination', '/work')
link('home', 'genz.url', 'Get to know us destination', '/about')
for (const item of WHAT_WE_DO_ITEMS) {
  text('home', 'services.' + item.id + '.title', item.title + ' · card heading', item.title)
  text('home', 'services.' + item.id + '.info', item.title + ' · card description', item.info, true)
  link('home', 'services.' + item.id + '.url', item.title + ' · card destination', item.route)
  item.bullets.forEach((bullet, index) => text('home', 'services.' + item.id + '.bullet.' + index, item.title + ' · service ' + (index + 1), (bullet.prefix || '') + bullet.bold + bullet.rest))
}
for (const item of APPROACH_ITEMS) text('home', 'approach.' + item.num, 'Approach item ' + item.num, item.title)

for (const [slot, label, value] of [
  ['hero.title', 'Opening heading · first line', 'You’ll feel it'], ['hero.second', 'Opening heading · second line', 'before'],
  ['hero.accent', 'Opening heading · accent', 'you measure it'],
  ['collage.start', 'Collage heading · first words', 'Ideas that'], ['collage.accent', 'Collage heading · accent', 'move'],
  ['collage.end', 'Collage heading · last word', 'culture.'], ['values.label', 'Values section label', 'THE WAY WE THINK'],
  ['values.title', 'Values heading · first line', 'A little obsession'], ['values.accent', 'Values heading · accent', 'changes everything.'],
  ['story.start', 'Our story heading · first words', 'Built to'], ['story.accent', 'Our story heading · first accent', 'evolve.'],
  ['story.second', 'Our story heading · second line', 'Fueled by'], ['story.last', 'Our story heading · second accent', 'obsession.'],
  ['manifesto.start', 'Manifesto heading · first word', 'Our'], ['manifesto.accent', 'Manifesto heading · accent', 'manifesto.'],
  ['tunes.start', 'Playlist heading · first line', 'Tunes we’re playing'], ['tunes.middle', 'Playlist heading · second line', 'across'],
  ['tunes.accent', 'Playlist heading · accent', 'time zones.'], ['tunes.label', 'Spotify button', 'Open in Spotify'],
  ['faq.first', 'FAQ heading · first word', 'Frequently'], ['faq.second', 'FAQ heading · second word', 'asked'], ['faq.accent', 'FAQ heading · accent', 'questions.'],
  ['invitation.first', 'Invitation heading · first line', 'Forget ordinary.'], ['invitation.second', 'Invitation heading · second line', 'Let’s create something'],
  ['invitation.accent', 'Invitation heading · accent', 'iconic.'], ['invitation.label', 'Get in touch button', 'Get in touch'],
]) text('about', slot, label, value)
text('about', 'hero.description', 'Opening description', ABOUT_DATA.hero.desc, true)
link('about', 'tunes.url', 'Spotify button destination', 'https://open.spotify.com/playlist/3H3RdI2kpfWuJYzeuCicDq')
link('about', 'invitation.url', 'Get in touch destination', '/contact-us')
ABOUT_DATA.values.forEach(item => {
  text('about', 'values.' + item.slug + '.title', item.title + ' · heading', item.title)
  text('about', 'values.' + item.slug + '.description', item.title + ' · description', item.description, true)
})
ABOUT_DATA.disrupt.paragraphs.forEach((value, i) => text('about', 'story.paragraph.' + i, 'Our story · paragraph ' + (i + 1), value, true))
ABOUT_DATA.disrupt.principles.forEach((value, i) => text('about', 'story.principle.' + i, 'Our story · principle ' + (i + 1), value))
ABOUT_DATA.manifestoTexts.forEach((value, i) => text('about', 'manifesto.paragraph.' + i, 'Manifesto · paragraph ' + (i + 1), value, true))
ABOUT_DATA.faqs.forEach((item, i) => {
  text('about', 'faq.' + i + '.question', 'FAQ ' + (i + 1) + ' · question', item.q)
  text('about', 'faq.' + i + '.answer', 'FAQ ' + (i + 1) + ' · answer', item.a, true)
})

text('work', 'heading.start', 'Work heading · first words', 'bringing bold ideas')
text('work', 'heading.accent', 'Work heading · accent', 'to life')
text('work', 'filter', 'Filter heading', 'Filter By')
export function projectContentKey(project) {
  return project.slug ? 'work.project.' + project.slug : 'home.project.' + project.id
}
for (const [page, projects] of [['home', HOME_SELECTED_WORKS], ['work', WORK_PROJECTS]]) {
  for (const project of projects) {
    const slot = 'project.' + (project.slug || project.id)
    text(page, slot + '.title', project.title + ' · name', project.title)
    text(page, slot + '.description', project.title + ' · description', project.desc, true)
    if (project.subtitle) text(page, slot + '.subtitle', project.title + ' · subtitle', project.subtitle)
    link(page, slot + '.url', project.title + ' · live project destination', project.externalHref ?? '')
  }
}

for (const [page, data] of Object.entries(SERVICES_DATA)) {
  data.heroLines.forEach((value, i) => text(page, 'hero.line.' + i, 'Hero heading · line ' + (i + 1), value))
  for (const [slot, label, multi] of [
    ['heroIntro', 'Hero description', true], ['createIntro', 'Introduction heading'], ['createDescription', 'Introduction description', true],
    ['createButton', 'Introduction button'], ['deliverTitle', 'Deliverables heading'], ['deliverIntro', 'Deliverables description', true],
    ['creativityTitle', 'Creativity section heading'], ['processTitle', 'Process heading'], ['otherServicesTitle', 'Other services heading'],
    ['ctaTitle', 'Final call to action heading', true], ['ctaButton', 'Final call to action button'],
  ]) text(page, slot, label, plain(data[slot]), multi)
  link(page, 'createUrl', 'Introduction button destination', '/contact-us')
  link(page, 'ctaUrl', 'Final call to action destination', '/contact-us')
  data.manifesto.forEach((paragraph, i) => {
    text(page, 'manifesto.' + i, 'Introduction · animated paragraph ' + (i + 1),
      paragraph.map(part => part.lineBreak ? '\n' : part.text).join(''), true)
  })
  data.deliverItems.forEach(item => {
    text(page, 'deliver.' + item.num + '.title', item.title + ' · deliverable name', item.title)
    text(page, 'deliver.' + item.num + '.label', item.title + ' · hover caption', plain(item.label))
  })
  data.creativityItems.forEach((item, i) => {
    text(page, 'creativity.' + i + '.title', item.title + ' · heading', item.title)
    text(page, 'creativity.' + i + '.description', item.title + ' · description', plain(item.description), true)
  })
  data.processSteps.forEach(item => text(page, 'process.' + item.num, 'Process step ' + item.num, plain(item.title)))
  data.otherServices.forEach((item, i) => {
    text(page, 'other.' + i + '.label', 'Other services · ' + item.label, item.label)
    link(page, 'other.' + i + '.url', 'Other services · ' + item.label + ' destination', item.to)
  })
}

text('contact', 'title.start', 'Contact heading · first words', 'we’re really excited')
text('contact', 'title.accent', 'Contact heading · accent', 'about this')
text('contact', 'description', 'Contact introduction', 'Working with brands that refuse to blend in. If you want to break rules, challenge norms, and create work that actually matters, let’s talk. Our global team is standing by.', true)
text('contact', 'button', 'Get started button', 'let’s get started')
link('contact', 'button.url', 'Get started destination', '')
text('contact', 'drawer.start', 'Project brief heading · first words', 'let’s get')
text('contact', 'drawer.accent', 'Project brief heading · accent', 'started')
text('privacy', 'heading.first', 'Privacy heading · first word', 'privacy')
text('privacy', 'heading.second', 'Privacy heading · second word', 'terms')
PRIVACY_SECTIONS.forEach((section, i) => {
  text('privacy', 'section.' + i + '.title', section.title + ' · heading', section.title)
  text('privacy', 'section.' + i + '.body', section.title + ' · text', section.body, true)
})

export const CONTENT_FIELDS = [...fields.values()]
export const contentField = key => fields.get(key)

export function contentError(field, value) {
  if (typeof value !== 'string' || !value.trim()) return 'Enter a value, or restore the original.'
  if (value.length > field.limit) return 'Use ' + field.limit + ' characters or fewer.'
  if (field.kind === 'text') return !field.multiline && /[\r\n]/.test(value) ? 'Enter a single line of text.' : ''
  if (!/[\\\s\x00-\x1f\x7f]/.test(value)) {
    if (/^(?:\/(?!\/)|#)/.test(value)) return ''
    if (/^mailto:[^?@]+@[^?@]+(?:\?.*)?$/i.test(value) || /^tel:\+?[\d().-]+$/i.test(value)) return ''
    try {
      const url = new URL(value)
      if (/^https?:\/\//i.test(value) && !url.username && !url.password) return ''
    } catch {
      // The value is not an absolute address.
    }
  }
  return 'Enter a site path, a #section, a web address, or a mailto: or tel: link.'
}
