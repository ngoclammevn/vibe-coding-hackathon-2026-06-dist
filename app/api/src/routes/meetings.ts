import { Router } from 'express'
import { prisma } from '../lib/db'

const router = Router()

// Normalize an incoming tags array: trim, drop empties, de-dupe
// case-insensitively while keeping the first-seen display casing (story #3).
function normalizeTags(input: unknown): string[] {
  if (!Array.isArray(input)) return []
  const seen = new Set<string>()
  const out: string[] = []
  for (const raw of input) {
    if (typeof raw !== 'string') continue
    const tag = raw.trim()
    if (!tag) continue
    const key = tag.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    out.push(tag)
  }
  return out
}

router.get('/', async (req, res) => {
  // Optional ?q= does a case-insensitive substring match on title OR body.
  // No ranking/highlight/full-text — minimal viable search (story #4).
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : ''
  // Optional ?tag= filters to meetings carrying that tag (story #3).
  // Combined with ?q= they AND together.
  const tag = typeof req.query.tag === 'string' ? req.query.tag.trim() : ''
  const conditions = []
  if (q) {
    conditions.push({
      OR: [
        { title: { contains: q, mode: 'insensitive' as const } },
        { body: { contains: q, mode: 'insensitive' as const } },
      ],
    })
  }
  if (tag) {
    conditions.push({ tags: { has: tag } })
  }
  const meetings = await prisma.meeting.findMany({
    where: conditions.length ? { AND: conditions } : undefined,
    orderBy: { meetingDate: 'desc' },
  })
  res.json(meetings)
})

router.get('/:id', async (req, res) => {
  const meeting = await prisma.meeting.findUnique({
    where: { id: req.params.id },
  })
  if (!meeting) {
    return res.status(404).json({ error: 'Not found' })
  }
  res.json(meeting)
})

router.post('/', async (req, res) => {
  // TODO: validate input
  const { title, body, meetingDate, tags } = req.body
  const meeting = await prisma.meeting.create({
    data: {
      title,
      body,
      meetingDate: new Date(meetingDate),
      tags: normalizeTags(tags),
    },
  })
  res.status(201).json(meeting)
})

router.put('/:id', async (req, res) => {
  const { title, body, meetingDate, tags } = req.body
  const meeting = await prisma.meeting.update({
    where: { id: req.params.id },
    data: {
      title,
      body,
      meetingDate: meetingDate ? new Date(meetingDate) : undefined,
      // Only touch tags when the field is sent, so a partial update can't wipe them.
      tags: tags !== undefined ? normalizeTags(tags) : undefined,
    },
  })
  res.json(meeting)
})

router.delete('/:id', async (req, res) => {
  await prisma.meeting.delete({
    where: { id: req.params.id },
  })
  res.status(204).end()
})

export default router
