import type { Meeting } from './types'

/**
 * Extracts tags from a meeting note.
 * 1. Finds all hashtags (e.g. #ProjectA, #Acme) in the title and body.
 * 2. Fallbacks/Auto-categorizes based on keywords for a rich initial experience.
 */
export function extractTags(meeting: Meeting): string[] {
  const tags = new Set<string>()

  // 1. Regex for hashtags: #Word or #word-name (must start with letter, followed by letters, numbers, or dashes)
  const hashtagRegex = /#([a-zA-Z][a-zA-Z0-9_-]*)/g
  
  let match
  // Search in title
  hashtagRegex.lastIndex = 0
  while ((match = hashtagRegex.exec(meeting.title)) !== null) {
    tags.add(match[1].toLowerCase())
  }

  // Search in body
  hashtagRegex.lastIndex = 0
  while ((match = hashtagRegex.exec(meeting.body)) !== null) {
    tags.add(match[1].toLowerCase())
  }

  // 2. Keyword-based categorization for seed/existing data (so the app looks rich immediately)
  const titleLower = meeting.title.toLowerCase()
  const bodyLower = meeting.body.toLowerCase()

  if (titleLower.includes('planning') || titleLower.includes('roadmap') || titleLower.includes('sprint')) {
    tags.add('planning')
  }
  if (titleLower.includes('sync') || titleLower.includes('1on1') || titleLower.includes('1-on-1')) {
    tags.add('sync')
  }
  if (titleLower.includes('review') || titleLower.includes('postmortem') || titleLower.includes('tech stack')) {
    tags.add('review')
  }
  if (titleLower.includes('feedback') || bodyLower.includes('customer') || bodyLower.includes('user interview')) {
    tags.add('customer')
  }
  if (titleLower.includes('hiring') || titleLower.includes('loop')) {
    tags.add('hr')
  }
  if (titleLower.includes('vendor') || titleLower.includes('business') || titleLower.includes('qbr')) {
    tags.add('business')
  }

  return Array.from(tags)
}

/**
 * Resolves the tags to display for a meeting.
 * Prefers the persisted `meeting.tags` (story #3); for older notes that have
 * none, falls back to the derived hashtag/keyword tags so the UI stays rich.
 */
export function getMeetingTags(meeting: Meeting): string[] {
  if (meeting.tags && meeting.tags.length > 0) return meeting.tags
  return extractTags(meeting)
}

/**
 * Estimates reading time in minutes for a given text.
 */
export function calculateReadTime(text: string): number {
  const wordsPerMinute = 200
  const words = text.trim().split(/\s+/).length
  return Math.ceil(words / wordsPerMinute)
}

/**
 * Creates a clean text snippet by removing markdown headers and formatting.
 */
export function getSnippet(text: string, maxLength = 100): string {
  // Replace line breaks with spaces
  let cleanText = text
    .replace(/[#*`_-]/g, '') // remove markdown symbols
    .replace(/\s+/g, ' ') // collapse whitespaces
    .trim()
  
  if (cleanText.length <= maxLength) return cleanText
  return cleanText.slice(0, maxLength) + '...'
}

/**
 * Returns a beautiful tailwind class name for a tag based on its name.
 * Provides consistent color mapping.
 */
export function getTagColorClass(tag: string): string {
  const colors: Record<string, string> = {
    planning: 'bg-indigo-50 text-indigo-700 border-indigo-100 hover:bg-indigo-100',
    sync: 'bg-sky-50 text-sky-700 border-sky-100 hover:bg-sky-100',
    review: 'bg-amber-50 text-amber-700 border-amber-100 hover:bg-amber-100',
    customer: 'bg-emerald-50 text-emerald-700 border-emerald-100 hover:bg-emerald-100',
    hr: 'bg-rose-50 text-rose-700 border-rose-100 hover:bg-rose-100',
    business: 'bg-violet-50 text-violet-700 border-violet-100 hover:bg-violet-100',
  }

  return colors[tag.toLowerCase()] || 'bg-slate-50 text-slate-700 border-slate-100 hover:bg-slate-100'
}
