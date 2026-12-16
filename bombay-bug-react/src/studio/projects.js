import { WORK_CATEGORIES, WORK_INDUSTRIES } from '../data/workData.js'

export const MAX_PROJECT_GALLERY = 6
export const MAX_PROJECT_PROCESS = 6
export const MAX_PROJECT_OUTCOMES = 4
export const PROJECT_LIMITS = {
  title: 100,
  slug: 120,
  headline: 140,
  desc: 360,
  details: 6000,
  ask: 4000,
  results: 4000,
  testimonialQuote: 2000,
  testimonialAuthor: 120,
  testimonialRole: 120,
  externalHref: 2048,
  alt: 180,
}

export function projectSlug(project) {
  if (project?.slug && typeof project.slug === 'string') return project.slug
  return String(project?.title || project?.id || 'project')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'project'
}

export function mergeProjects(studioProjects = [], sampleProjects = []) {
  const seen = new Set()
  const result = []
  for (const project of [...studioProjects, ...sampleProjects]) {
    const slug = projectSlug(project)
    if (seen.has(slug)) continue
    seen.add(slug)
    result.push(project)
  }
  return result
}

export function withProjectTemplate(project) {
  if (!project) return project
  const title = project.title || 'Project'
  const industry = project.industry || 'Brand'
  const categories = Array.isArray(project.categories) && project.categories.length
    ? project.categories
    : ['Brand Identity', 'Strategy']
  const coverSrc = project.cover?.src || project.img || ''
  const defaultProcess = [
    { title: 'research & positioning' },
    { title: 'visual identity & art direction' },
    { title: 'brand guidelines & applications' },
    { title: 'design & launch craft' },
  ]
  const defaultGallery = coverSrc
    ? [{ src: coverSrc, alt: `${title} showcase` }]
    : []
  const outcomeCategories = [...categories, 'Launch & Guidelines', 'Digital Experience', 'Brand Collateral']
  const defaultOutcomes = outcomeCategories.slice(0, 4).map((cat) => ({
    title: cat.toLowerCase(),
    deliverables: [`${cat} System`, 'Art Direction', 'Design Guidelines'],
    image: coverSrc ? { src: coverSrc, alt: `${title} ${cat}` } : null,
  }))

  return {
    ...project,
    headline: project.headline || title,
    ask: (project.ask || project.details || '').trim() ||
      `Partner with ${title} to craft a distinctive ${categories.join(', ').toLowerCase()} system for the ${industry.toLowerCase()} space — one that feels authentic, clear, and built to stand out.`,
    processSteps: Array.isArray(project.processSteps) && project.processSteps.length
      ? project.processSteps
      : defaultProcess,
    gallery: Array.isArray(project.gallery) && project.gallery.length
      ? project.gallery
      : defaultGallery,
    outcomes: Array.isArray(project.outcomes) && project.outcomes.length
      ? project.outcomes
      : defaultOutcomes,
    results: (project.results || '').trim() ||
      `${title} launched with a cohesive ${categories[0].toLowerCase()} and visual language that elevated brand recognition across digital and physical touchpoints.`,
    testimonialQuote: (project.testimonialQuote || '').trim() ||
      `Working with Bombay Bug was a seamless creative partnership. They understood what we were building with ${title} and brought it to life with clarity and craft.`,
    testimonialAuthor: (project.testimonialAuthor || '').trim() || `${title} Team,`,
    testimonialRole: (project.testimonialRole || '').trim() || industry,
  }
}

export function projectProblem(project) {
  if (!project || typeof project !== 'object') return 'Enter the project details.'
  if (typeof project.title !== 'string' || !project.title.trim()) return 'Enter a project name.'
  if (typeof project.desc !== 'string' || !project.desc.trim()) return 'Enter the description for the Work card.'
  for (const field of ['title', 'desc', 'details', 'externalHref']) {
    if (typeof project[field] !== 'string' || project[field].length > PROJECT_LIMITS[field]) {
      return 'One of the project fields is too long or invalid.'
    }
  }
  for (const field of ['headline', 'ask', 'results', 'testimonialQuote', 'testimonialAuthor', 'testimonialRole']) {
    if (project[field] != null && (typeof project[field] !== 'string' || project[field].length > PROJECT_LIMITS[field])) {
      return 'One of the project case study fields is too long or invalid.'
    }
  }
  if (project.processSteps != null && (!Array.isArray(project.processSteps) || project.processSteps.length > MAX_PROJECT_PROCESS ||
      project.processSteps.some(step => !step || typeof step.title !== 'string' || step.title.length > 120))) {
    return 'Check the creative process steps.'
  }
  if (project.outcomes != null && (!Array.isArray(project.outcomes) || project.outcomes.length > MAX_PROJECT_OUTCOMES ||
      project.outcomes.some(item => !item || typeof item.title !== 'string' || item.title.length > 120 ||
        (item.deliverables != null && !Array.isArray(item.deliverables))))) {
    return 'Check the project outcomes.'
  }
  if (typeof project.industry !== 'string' || !project.industry.trim() || project.industry.length > 60) return 'Choose or enter an industry.'
  if (!Array.isArray(project.categories) || !project.categories.length || project.categories.length > 8 ||
      project.categories.some(category => typeof category !== 'string' || !category.trim() || category.length > 60)) return 'Choose or add at least one service/category.'
  if (project.externalHref.trim()) {
    try {
      const url = new URL(project.externalHref.trim())
      if (!/^https?:\/\//i.test(project.externalHref.trim()) || url.username || url.password ||
          /[\\\s\u0000-\u001f\u007f]/.test(project.externalHref.trim())) throw new Error()
    } catch {
      return 'Enter a full project address starting with https:// or http://.'
    }
  }
  if (!project.cover) return 'Choose a cover image.'
  if (!Array.isArray(project.gallery) || project.gallery.length > MAX_PROJECT_GALLERY) {
    return 'Add up to ' + MAX_PROJECT_GALLERY + ' gallery images.'
  }
  return ''
}
