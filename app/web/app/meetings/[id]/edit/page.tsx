'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { fetchMeeting, updateMeeting } from '@/lib/api'
import SkeletonLoader from '@/components/SkeletonLoader'
import TagInput from '@/components/TagInput'

export default function EditMeetingPage() {
  const router = useRouter()
  const params = useParams()
  const id = params.id as string
  
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [meetingDate, setMeetingDate] = useState('')
  const [tags, setTags] = useState<string[]>([])
  const [loaded, setLoaded] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetchMeeting(id).then((m) => {
      setTitle(m.title)
      setBody(m.body)
      setMeetingDate(m.meetingDate.slice(0, 10))
      setTags(m.tags ?? [])
      setLoaded(true)
    }).catch(() => {
      alert('Không thể tải thông tin cuộc họp')
      router.push('/')
    })
  }, [id, router])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) {
      alert('Vui lòng nhập tiêu đề cuộc họp')
      return
    }
    setSubmitting(true)
    try {
      await updateMeeting(id, {
        title,
        body,
        meetingDate: new Date(meetingDate).toISOString(),
        tags,
      })
      router.push(`/meetings/${id}`)
    } catch (err) {
      alert('Lỗi khi cập nhật cuộc họp')
      setSubmitting(false)
    }
  }

  if (!loaded) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="h-5 w-32 bg-slate-200 animate-pulse rounded-md"></div>
        <SkeletonLoader type="detail" />
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Back Link */}
      <Link
        href={`/meetings/${id}`}
        className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-indigo-600 transition-colors group"
      >
        <svg className="h-4 w-4 -translate-x-0.5 group-hover:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
        </svg>
        Quay lại chi tiết
      </Link>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden"
      >
        {/* Form Header */}
        <div className="p-6 md:p-8 border-b border-slate-50 bg-slate-50/30">
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Chỉnh sửa cuộc họp</h1>
          <p className="text-sm text-slate-500 mt-1">Cập nhật thông tin và nội dung biên bản cuộc họp.</p>
        </div>

        {/* Form Body */}
        <div className="p-6 md:p-8 space-y-6">
          {/* Title Input */}
          <div className="space-y-1.5">
            <label className="block text-sm font-bold text-slate-700">
              Tiêu đề cuộc họp <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="Ví dụ: Họp khởi động Dự án Alpha..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-slate-50/50 border border-slate-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-xl px-4 py-3 text-slate-800 text-sm transition-all"
            />
          </div>

          {/* Date Input */}
          <div className="space-y-1.5">
            <label className="block text-sm font-bold text-slate-700">
              Ngày diễn ra cuộc họp
            </label>
            <div className="relative max-w-xs">
              <input
                type="date"
                required
                value={meetingDate}
                onChange={(e) => setMeetingDate(e.target.value)}
                className="w-full bg-slate-50/50 border border-slate-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-xl px-4 py-2.5 text-slate-800 text-sm transition-all"
              />
            </div>
          </div>

          {/* Tags Input */}
          <div className="space-y-1.5">
            <label className="block text-sm font-bold text-slate-700">
              Thẻ (Tags)
            </label>
            <TagInput tags={tags} onChange={setTags} />
            <p className="text-xs text-slate-400">
              Gắn thẻ theo dự án hoặc khách hàng để dễ lọc sau này.
            </p>
          </div>

          {/* Notes Body Input */}
          <div className="space-y-1.5">
            <label className="block text-sm font-bold text-slate-700">
              Nội dung ghi chú
            </label>
            <textarea
              placeholder="Nhập chi tiết biên bản cuộc họp tại đây..."
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={12}
              className="w-full bg-slate-50/50 border border-slate-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-xl px-4 py-3.5 text-slate-800 text-sm transition-all font-sans leading-relaxed"
            />
            {/* Guide for formatting */}
            <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 text-xs text-slate-500 space-y-2 mt-2 leading-relaxed">
              <p className="font-semibold text-slate-700">💡 Hướng dẫn định dạng nhanh:</p>
              <ul className="list-disc list-inside space-y-1 pl-1">
                <li>Sử dụng dấu thăng trước từ để gắn thẻ dự án hoặc khách hàng (ví dụ: <code className="bg-slate-200/60 px-1 py-0.5 rounded font-mono text-indigo-600">#acme</code>, <code className="bg-slate-200/60 px-1 py-0.5 rounded font-mono text-indigo-600">#project-x</code>).</li>
                <li>Bắt đầu dòng bằng <code className="bg-slate-200/60 px-1 py-0.5 rounded font-mono text-slate-700">-</code> hoặc <code className="bg-slate-200/60 px-1 py-0.5 rounded font-mono text-slate-700">*</code> để tự động chuyển thành danh sách.</li>
                <li>Bắt đầu dòng bằng <code className="bg-slate-200/60 px-1 py-0.5 rounded font-mono text-slate-700">#</code>, <code className="bg-slate-200/60 px-1 py-0.5 rounded font-mono text-slate-700">##</code>, hoặc <code className="bg-slate-200/60 px-1 py-0.5 rounded font-mono text-slate-700">###</code> để tạo tiêu đề phân cấp.</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Form Footer */}
        <div className="px-6 py-4 md:px-8 bg-slate-50/50 border-t border-slate-50 flex justify-end gap-3">
          <Link
            href={`/meetings/${id}`}
            className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-300 transition-colors"
          >
            Hủy
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-600/10 hover:shadow-indigo-600/20 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200"
          >
            {submitting ? (
              <>
                <svg className="animate-spin -ml-1 mr-1 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Đang lưu...
              </>
            ) : (
              'Cập nhật cuộc họp'
            )}
          </button>
        </div>
      </form>
    </div>
  )
}

