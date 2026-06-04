'use client'

import { useState } from 'react'
import { getTagColorClass } from '@/lib/utils'

interface TagInputProps {
  tags: string[]
  onChange: (tags: string[]) => void
}

/**
 * A lightweight chip-style tag editor (no external dependency).
 * Type a tag and press Enter (or comma) to add it; click the x to remove.
 * De-dupes case-insensitively and trims whitespace, matching the API.
 */
export default function TagInput({ tags, onChange }: TagInputProps) {
  const [draft, setDraft] = useState('')

  function addTag(raw: string) {
    const tag = raw.trim()
    if (!tag) return
    const exists = tags.some((t) => t.toLowerCase() === tag.toLowerCase())
    if (!exists) {
      onChange([...tags, tag])
    }
    setDraft('')
  }

  function removeTag(index: number) {
    onChange(tags.filter((_, i) => i !== index))
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      addTag(draft)
    } else if (e.key === 'Backspace' && draft === '' && tags.length > 0) {
      // Quick-remove the last chip when the input is empty.
      removeTag(tags.length - 1)
    }
  }

  return (
    <div className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-3 py-2.5 flex flex-wrap items-center gap-2 focus-within:bg-white focus-within:ring-2 focus-within:ring-indigo-500 focus-within:border-indigo-500 transition-all">
      {tags.map((tag, index) => (
        <span
          key={`${tag}-${index}`}
          className={`inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-md border font-semibold capitalize tracking-wider ${getTagColorClass(tag)}`}
        >
          #{tag}
          <button
            type="button"
            onClick={() => removeTag(index)}
            className="ml-0.5 text-current/70 hover:text-current transition-colors"
            aria-label={`Xóa thẻ ${tag}`}
          >
            <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" strokeWidth="3" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </span>
      ))}
      <input
        type="text"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={() => addTag(draft)}
        placeholder={tags.length === 0 ? 'Nhập thẻ rồi nhấn Enter (ví dụ: Acme, kickoff)...' : 'Thêm thẻ...'}
        className="flex-1 min-w-[140px] bg-transparent border-none focus:outline-none focus:ring-0 text-slate-800 placeholder-slate-400 text-sm py-1"
      />
    </div>
  )
}
