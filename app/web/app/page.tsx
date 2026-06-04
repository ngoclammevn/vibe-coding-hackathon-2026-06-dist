'use client'

import { useEffect, useState, useMemo, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { fetchMeetings, formatDate } from '@/lib/api'
import type { Meeting } from '@/lib/types'
import { getMeetingTags, calculateReadTime, getSnippet, getTagColorClass } from '@/lib/utils'
import SkeletonLoader from '@/components/SkeletonLoader'

function HomeContent() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [meetings, setMeetings] = useState<Meeting[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  // Initialize from the URL so reload / shared links keep the search state.
  const [searchTerm, setSearchTerm] = useState(() => searchParams.get('q') ?? '')
  // Initialize from the URL so reload / shared links keep the tag filter too.
  const [selectedTag, setSelectedTag] = useState<string | null>(
    () => searchParams.get('tag') ?? null
  )

  useEffect(() => {
    fetchMeetings()
      .then(setMeetings)
      .catch((e) => setError(e.message))
  }, [])

  // Mirror the search term and tag filter into the URL querystring
  // (replace = no history spam) so reload / shared links keep both.
  useEffect(() => {
    const params = new URLSearchParams(Array.from(searchParams.entries()))
    if (searchTerm.trim() === '') {
      params.delete('q')
    } else {
      params.set('q', searchTerm)
    }
    if (!selectedTag) {
      params.delete('tag')
    } else {
      params.set('tag', selectedTag)
    }
    const qs = params.toString()
    router.replace(qs ? `/?${qs}` : '/', { scroll: false })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm, selectedTag])

  // 1. Process tags from loaded meetings (persisted first, derived fallback).
  //    De-dupe case-insensitively, keeping the first-seen display casing.
  const allTags = useMemo(() => {
    if (!meetings) return []
    const byKey = new Map<string, string>()
    meetings.forEach((m) => {
      getMeetingTags(m).forEach((tag) => {
        const key = tag.toLowerCase()
        if (!byKey.has(key)) byKey.set(key, tag)
      })
    })
    return Array.from(byKey.values()).sort((a, b) =>
      a.toLowerCase().localeCompare(b.toLowerCase())
    )
  }, [meetings])

  // 2. Filter meetings by search term and selected tag
  const filteredMeetings = useMemo(() => {
    if (!meetings) return []
    return meetings.filter((m) => {
      // Search matching title or body (case-insensitive)
      const matchesSearch =
        searchTerm.trim() === '' ||
        m.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.body.toLowerCase().includes(searchTerm.toLowerCase())

      // Tag matching (case-insensitive so persisted + derived tags align)
      const matchesTag =
        !selectedTag ||
        getMeetingTags(m).some(
          (t) => t.toLowerCase() === selectedTag.toLowerCase()
        )

      return matchesSearch && matchesTag
    })
  }, [meetings, searchTerm, selectedTag])

  if (error) {
    return (
      <div className="bg-red-50/50 border border-red-100 rounded-2xl p-6 text-center max-w-lg mx-auto mt-12">
        <div className="text-red-600 font-semibold mb-2">Đã xảy ra lỗi khi tải dữ liệu</div>
        <p className="text-sm text-slate-500 mb-4">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="bg-red-600 hover:bg-red-700 text-white text-sm font-medium px-4 py-2 rounded-xl transition-all"
        >
          Tải lại trang
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Ghi chú cuộc họp</h1>
          <p className="text-sm text-slate-500 mt-1">Tìm kiếm, lọc và xuất ghi chú cuộc họp dễ dàng.</p>
        </div>
        <div className="text-xs text-slate-400 font-medium md:text-right bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200/50 self-start md:self-auto">
          Tổng số: <span className="text-slate-800 font-bold">{meetings ? meetings.length : 0}</span> cuộc họp
        </div>
      </div>

      {/* Search and Filters Dashboard */}
      <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm space-y-4">
        <div className="relative">
          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </span>
          <input
            type="text"
            placeholder="Tìm kiếm theo tiêu đề hoặc nội dung chi tiết cuộc họp..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50/50 border border-slate-200 rounded-xl pl-11 pr-10 py-3 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white text-sm transition-all"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        {/* Tag Filters */}
        {allTags.length > 0 && (
          <div className="pt-2">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Lọc theo thẻ (Tags)</p>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedTag(null)}
                className={`text-xs px-3 py-1.5 rounded-lg border font-medium transition-all ${
                  !selectedTag
                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                Tất cả
              </button>
              {allTags.map((tag) => {
                const isActive = selectedTag?.toLowerCase() === tag.toLowerCase()
                return (
                  <button
                    key={tag}
                    onClick={() => setSelectedTag(isActive ? null : tag)}
                    className={`text-xs px-3 py-1.5 rounded-lg border font-medium capitalize transition-all ${
                      isActive
                        ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm shadow-indigo-600/10'
                        : `${getTagColorClass(tag)} border-slate-200/60`
                    }`}
                  >
                    #{tag}
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </div>

      {/* Main List / Grid Section */}
      {!meetings ? (
        <SkeletonLoader type="card" count={4} />
      ) : filteredMeetings.length === 0 ? (
        <div className="bg-white rounded-2xl py-16 px-4 border border-slate-100 shadow-sm text-center">
          <div className="h-16 w-16 bg-slate-50 text-slate-400 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-slate-100">
            <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h3 className="text-base font-semibold text-slate-800">Không tìm thấy ghi chú cuộc họp nào</h3>
          <p className="text-sm text-slate-500 mt-1 max-w-xs mx-auto leading-relaxed">
            Không tìm thấy kết quả phù hợp với từ khóa tìm kiếm hoặc bộ lọc hiện tại.
          </p>
          {(searchTerm || selectedTag) && (
            <button
              onClick={() => {
                setSearchTerm('')
                setSelectedTag(null)
              }}
              className="mt-5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-sm transition-all"
            >
              Xóa bộ lọc
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {filteredMeetings.map((m) => {
            const tags = getMeetingTags(m)
            const readTime = calculateReadTime(m.body)
            const snippet = getSnippet(m.body, 120)

            return (
              <div
                key={m.id}
                className="relative bg-white rounded-2xl border border-slate-100 p-6 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between group overflow-hidden"
              >
                {/* Stretched Link for the entire card */}
                <Link
                  href={`/meetings/${m.id}`}
                  className="absolute inset-0 z-0 rounded-2xl"
                  aria-label={`Xem chi tiết cuộc họp ${m.title}`}
                />

                <div className="z-10 pointer-events-none">
                  {/* Card Header: Title & Time */}
                  <div className="flex justify-between items-start gap-4">
                    <h3 className="font-bold text-slate-900 group-hover:text-indigo-600 text-lg transition-colors leading-snug line-clamp-2" title={m.title}>
                      {m.title}
                    </h3>
                  </div>

                  {/* Date Tag */}
                  <div className="text-xs text-slate-400 mt-1.5 flex items-center gap-1">
                    <svg className="h-3.5 w-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span>{formatDate(m.meetingDate)}</span>
                  </div>

                  {/* Body Snippet */}
                  <p className="text-sm text-slate-500 mt-3 leading-relaxed break-words line-clamp-3">
                    {snippet || <span className="italic text-slate-300">Không có nội dung ghi chú.</span>}
                  </p>
                </div>

                {/* Card Footer: Tags & Read time */}
                <div className="relative z-10 mt-5 pt-4 border-t border-slate-50 flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex flex-wrap gap-1 max-w-[70%]">
                    {tags.slice(0, 3).map((tag) => {
                      const isActive = selectedTag?.toLowerCase() === tag.toLowerCase()
                      return (
                      <button
                        key={tag}
                        onClick={(e) => {
                          e.preventDefault()
                          e.stopPropagation()
                          setSelectedTag(isActive ? null : tag)
                        }}
                        className={`relative z-20 text-[10px] px-2 py-0.5 rounded-md border font-semibold tracking-wider capitalize transition-all ${
                          isActive
                            ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                            : getTagColorClass(tag)
                        }`}
                        style={{ pointerEvents: 'auto' }}
                      >
                        #{tag}
                      </button>
                      )
                    })}
                    {tags.length > 3 && (
                      <span className="text-[10px] text-slate-400 font-semibold px-1 py-0.5">
                        +{tags.length - 3}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3 text-xs text-indigo-600 font-semibold">
                    <span className="text-[11px] text-slate-400 flex items-center gap-1 font-normal">
                      <svg className="h-3.5 w-3.5 text-slate-300" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {readTime} phút đọc
                    </span>
                    <span className="group-hover:text-indigo-700 flex items-center gap-0.5 transition-colors">
                      Chi tiết
                      <svg className="h-3 w-3 group-hover:translate-x-0.5 transition-transform duration-200" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                      </svg>
                    </span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default function HomePage() {
  // useSearchParams requires a Suspense boundary in the App Router.
  return (
    <Suspense fallback={<SkeletonLoader type="card" count={4} />}>
      <HomeContent />
    </Suspense>
  )
}
