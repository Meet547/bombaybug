import { WORK_CATEGORIES, WORK_INDUSTRIES } from '../data/workData.js'

export const MAX_PROJECT_GALLERY = 6
export const PROJECT_LIMITS = { title: 100, desc: 360, details: 6000, externalHref: 2048, alt: 180 }

export function projectProblem(project) {
  if (!project || typeof project !== 'object') return 'Enter the project details.'
  if (typeof project.title !== 'string' || !project.title.trim()) return 'Enter a project name.'
  if (typeof project.desc !== 'string' || !project.desc.trim()) return 'Enter the description for the Work card.'
  for (const field of ['title', 'desc', 'details', 'externalHref']) {
    if (typeof project[field] !== 'string' || project[field].length > PROJECT_LIMITS[field]) {
      return 'One of the project fields is too long or invalid.'
    }
  }
  if (!WORK_INDUSTRIES.includes(project.industry)) return 'Choose an industry.'
  if (!Array.isArray(project.categories) || !project.categories.length || project.categories.length > WORK_CATEGORIES.length ||
      project.categories.some(category => !WORK_CATEGORIES.includes(category))) return 'Choose at least one service.'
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
