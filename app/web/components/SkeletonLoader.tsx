'use client'

interface SkeletonLoaderProps {
  type?: 'card' | 'list' | 'detail'
  count?: number
}

export default function SkeletonLoader({
  type = 'card',
  count = 3,
}: SkeletonLoaderProps) {
  const items = Array.from({ length: count })

  if (type === 'detail') {
    return (
      <div className="animate-pulse space-y-6 bg-white p-8 rounded-2xl border border-slate-100 shadow-sm">
        {/* Title and Action Buttons */}
        <div className="flex justify-between items-start gap-4">
          <div className="h-9 w-2/3 bg-slate-200 rounded-lg"></div>
          <div className="flex gap-2">
            <div className="h-9 w-16 bg-slate-200 rounded-xl"></div>
            <div className="h-9 w-20 bg-slate-200 rounded-xl"></div>
          </div>
        </div>
        
        {/* Date and Tags */}
        <div className="flex gap-3 items-center">
          <div className="h-5 w-24 bg-slate-200 rounded-md"></div>
          <div className="h-5 w-16 bg-slate-200 rounded-md"></div>
        </div>

        <hr className="border-slate-100" />

        {/* Content Body */}
        <div className="space-y-3">
          <div className="h-4 w-full bg-slate-100 rounded-md"></div>
          <div className="h-4 w-11/12 bg-slate-100 rounded-md"></div>
          <div className="h-4 w-4/5 bg-slate-100 rounded-md"></div>
          <div className="h-4 w-full bg-slate-100 rounded-md"></div>
          <div className="h-4 w-5/6 bg-slate-100 rounded-md"></div>
        </div>
      </div>
    )
  }

  if (type === 'list') {
    return (
      <div className="space-y-3">
        {items.map((_, idx) => (
          <div
            key={idx}
            className="animate-pulse flex items-center justify-between p-4 bg-white rounded-xl border border-slate-100 shadow-sm"
          >
            <div className="h-5 w-1/3 bg-slate-200 rounded-md"></div>
            <div className="h-4 w-20 bg-slate-100 rounded-md"></div>
          </div>
        ))}
      </div>
    )
  }

  // default grid cards skeleton
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {items.map((_, idx) => (
        <div
          key={idx}
          className="animate-pulse bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4"
        >
          {/* Header */}
          <div className="flex justify-between items-start gap-4">
            <div className="h-6 w-3/4 bg-slate-200 rounded-md"></div>
            <div className="h-5 w-12 bg-slate-100 rounded-md"></div>
          </div>
          
          {/* Body Snippet */}
          <div className="space-y-2">
            <div className="h-4 w-full bg-slate-100 rounded-md"></div>
            <div className="h-4 w-5/6 bg-slate-100 rounded-md"></div>
          </div>

          {/* Footer Info */}
          <div className="flex items-center justify-between pt-2">
            <div className="flex gap-2">
              <div className="h-5 w-14 bg-slate-100 rounded-md"></div>
              <div className="h-5 w-16 bg-slate-100 rounded-md"></div>
            </div>
            <div className="h-4 w-20 bg-slate-100 rounded-md"></div>
          </div>
        </div>
      ))}
    </div>
  )
}
