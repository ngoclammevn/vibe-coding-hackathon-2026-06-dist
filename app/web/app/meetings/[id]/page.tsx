'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { fetchMeeting, deleteMeeting, formatDate } from '@/lib/api'
import type { Meeting } from '@/lib/types'
import { getMeetingTags, calculateReadTime, getTagColorClass } from '@/lib/utils'
import ConfirmationModal from '@/components/ConfirmationModal'
import SkeletonLoader from '@/components/SkeletonLoader'

export default function MeetingDetailPage() {
  const router = useRouter()
  const params = useParams()
  const id = params.id as string
  
  const [meeting, setMeeting] = useState<Meeting | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    fetchMeeting(id)
      .then(setMeeting)
      .catch((e) => setError(e.message))
  }, [id])

  async function handleDeleteConfirm() {
    setIsDeleting(true)
    try {
      await deleteMeeting(id)
      setIsDeleteModalOpen(false)
      router.push('/')
    } catch (err) {
      alert('Không thể xóa cuộc họp này')
      setIsDeleting(false)
    }
  }

  function handleCopyToClipboard() {
    if (!meeting) return
    const textToCopy = `# ${meeting.title}\nNgày họp: ${formatDate(meeting.meetingDate)}\n\n${meeting.body}`
    navigator.clipboard.writeText(textToCopy).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  function handleExportMarkdown() {
    if (!meeting) return
    const tags = getMeetingTags(meeting).map(t => `#${t}`).join(', ')
    const mdContent = `---
title: ${meeting.title}
date: ${formatDate(meeting.meetingDate)}
tags: [${tags}]
---

# ${meeting.title}

**Ngày họp:** ${formatDate(meeting.meetingDate)}
**Thời gian đọc:** ${calculateReadTime(meeting.body)} phút

---

${meeting.body}
`
    const blob = new Blob([mdContent], { type: 'text/markdown;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    const fileNameSlug = meeting.title
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // remove Vietnamese diacritics
      .replace(/[^a-z0-9]+/g, '-')     // replace non-alphanumeric with dash
      .replace(/(^-|-$)+/g, '')        // remove starting/trailing dashes
    
    link.href = url
    link.setAttribute('download', `meeting-${fileNameSlug || 'notes'}.md`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // A simple renderer that formats basic markdown elements (lists, headings, paragraphs)
  function renderFormattedBody(text: string) {
    if (!text) return null
    const lines = text.split('\n')
    const elements: React.ReactNode[] = []
    let inList = false
    let listItems: React.ReactNode[] = []

    lines.forEach((line, index) => {
      const trimmed = line.trim()

      // List items starting with "-" or "*"
      if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        if (!inList) {
          inList = true
          listItems = []
        }
        listItems.push(
          <li key={`li-${index}`} className="text-slate-600 leading-relaxed pl-1">
            {trimmed.substring(2)}
          </li>
        )
        return
      }

      // Close the list if we hit a non-list item
      if (inList) {
        elements.push(
          <ul key={`ul-${index}`} className="list-disc list-inside space-y-1.5 my-3 pl-4">
            {listItems}
          </ul>
        )
        inList = false
      }

      // Headings
      if (trimmed.startsWith('# ')) {
        elements.push(
          <h1 key={index} className="text-xl font-bold text-slate-800 mt-6 mb-3 border-b border-slate-100 pb-1">
            {trimmed.substring(2)}
          </h1>
        )
      } else if (trimmed.startsWith('## ')) {
        elements.push(
          <h2 key={index} className="text-lg font-semibold text-slate-800 mt-5 mb-2.5">
            {trimmed.substring(3)}
          </h2>
        )
      } else if (trimmed.startsWith('### ')) {
        elements.push(
          <h3 key={index} className="text-base font-semibold text-slate-800 mt-4 mb-2">
            {trimmed.substring(4)}
          </h3>
        )
      } else if (trimmed === '') {
        elements.push(<div key={index} className="h-3" />)
      } else {
        // Regular paragraph
        elements.push(
          <p key={index} className="text-slate-600 leading-relaxed mb-3 break-words">
            {line}
          </p>
        )
      }
    })

    // Catch trailing list if document ends with list item
    if (inList) {
      elements.push(
        <ul key="ul-trailing" className="list-disc list-inside space-y-1.5 my-3 pl-4">
          {listItems}
        </ul>
      )
    }

    return <div className="prose prose-slate max-w-none">{elements}</div>
  }

  if (error) {
    return (
      <div className="bg-red-50/50 border border-red-100 rounded-2xl p-6 text-center max-w-lg mx-auto mt-12">
        <div className="text-red-600 font-semibold mb-2">Đã xảy ra lỗi khi tải cuộc họp</div>
        <p className="text-sm text-slate-500 mb-4">{error}</p>
        <Link
          href="/"
          className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-xl transition-all inline-block"
        >
          Quay lại trang chủ
        </Link>
      </div>
    )
  }

  if (!meeting) return <SkeletonLoader type="detail" />

  const tags = getMeetingTags(meeting)

  return (
    <div className="space-y-6">
      {/* Back button */}
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-indigo-600 transition-colors group"
      >
        <svg className="h-4 w-4 -translate-x-0.5 group-hover:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
        </svg>
        Quay lại danh sách
      </Link>

      {/* Note Detail Container */}
      <article className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {/* Detail Header */}
        <div className="p-6 md:p-8 border-b border-slate-50 bg-slate-50/30">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div className="space-y-2.5 max-w-2xl">
              {/* Title */}
              <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight break-words">
                {meeting.title}
              </h1>

              {/* Date, read time */}
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 font-medium">
                <span className="flex items-center gap-1 bg-slate-100 text-slate-600 px-2.5 py-1 rounded-md border border-slate-200/50">
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  Ngày họp: {formatDate(meeting.meetingDate)}
                </span>
                <span className="flex items-center gap-1 bg-slate-100 text-slate-500 px-2.5 py-1 rounded-md border border-slate-200/50">
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {calculateReadTime(meeting.body)} phút đọc
                </span>
              </div>
            </div>

            {/* Top right actions: edit, delete */}
            <div className="flex gap-2 self-start shrink-0">
              <Link
                href={`/meetings/${id}/edit`}
                className="inline-flex items-center justify-center gap-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold px-4 py-2.5 rounded-xl transition-all shadow-sm focus:outline-none focus:ring-2 focus:ring-slate-300"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125" />
                </svg>
                Sửa
              </Link>
              <button
                onClick={() => setIsDeleteModalOpen(true)}
                className="inline-flex items-center justify-center gap-1.5 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-all shadow-sm hover:shadow-red-200/80 focus:outline-none focus:ring-2 focus:ring-red-500"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                </svg>
                Xóa
              </button>
            </div>
          </div>

          {/* Tags list */}
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-5">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className={`text-xs px-2.5 py-0.5 rounded-md border font-semibold capitalize tracking-wider ${getTagColorClass(tag)}`}
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Action bar (Copy & Export) */}
        <div className="bg-slate-50/50 border-b border-slate-100 px-6 md:px-8 py-3 flex items-center justify-between text-xs text-slate-500 gap-2">
          <span>Hành động nhanh</span>
          <div className="flex gap-2">
            <button
              onClick={handleCopyToClipboard}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 transition-colors font-medium relative"
            >
              {copied ? (
                <>
                  <svg className="h-4 w-4 text-emerald-500" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                  Đã sao chép!
                </>
              ) : (
                <>
                  <svg className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 7.5V6.108c0-1.135.845-2.098 1.976-2.192.373-.03.748-.057 1.123-.08M15.75 18H18a2.25 2.25 0 002-2V7.5a2.25 2.25 0 00-2-2H5.25A2.25 2.25 0 003 7.5v8.5a2.25 2.25 0 002 2h2.25m9-11h.008v.008H16.5V6.75zm0 2.25h.008v.008H16.5V9z" />
                  </svg>
                  Sao chép ghi chú
                </>
              )}
            </button>
            
            <button
              onClick={handleExportMarkdown}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 transition-colors font-medium"
            >
              <svg className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
              </svg>
              Tải file Markdown (.md)
            </button>
          </div>
        </div>

        {/* Detail Body */}
        <div className="p-6 md:p-8">
          {renderFormattedBody(meeting.body)}
        </div>
      </article>

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        title="Xóa ghi chú cuộc họp?"
        message={`Bạn có chắc chắn muốn xóa ghi chú cuộc họp "${meeting.title}"? Hành động này sẽ xóa vĩnh viễn dữ liệu khỏi hệ thống và không thể hoàn tác.`}
        confirmText={isDeleting ? 'Đang xóa...' : 'Có, xóa ngay'}
        cancelText="Không, giữ lại"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setIsDeleteModalOpen(false)}
        isDanger={true}
      />
    </div>
  )
}
