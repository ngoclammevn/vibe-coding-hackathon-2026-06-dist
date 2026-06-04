import './globals.css'
import type { Metadata } from 'next'
import Link from 'next/link'
import { Inter } from 'next/font/google'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
})

export const metadata: Metadata = {
  title: 'Meeting Notes | Quản lý ghi chú chuyên nghiệp',
  description: 'Hệ thống quản lý và chia sẻ ghi chú cuộc họp hiện đại',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${inter.variable} h-full`} suppressHydrationWarning>
      <body className="font-sans antialiased text-slate-800 bg-slate-50/50 h-full flex flex-col md:flex-row overflow-hidden" suppressHydrationWarning>
        
        {/* Sidebar Nav */}
        <aside className="w-full md:w-64 bg-slate-900 text-slate-300 flex-shrink-0 flex flex-col border-r border-slate-800">
          {/* Logo & Brand */}
          <div className="p-6 border-b border-slate-800 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform duration-200">
                <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <span className="font-bold text-lg text-white tracking-tight group-hover:text-indigo-400 transition-colors">
                MeetingNotes
              </span>
            </Link>
          </div>

          {/* Sidebar Navigation */}
          <div className="flex-1 overflow-y-auto px-4 py-6 space-y-6">
            <div className="space-y-1">
              <Link
                href="/meetings/new"
                className="flex items-center justify-center gap-2 w-full bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-medium px-4 py-3 rounded-xl shadow-md shadow-indigo-600/10 hover:shadow-indigo-600/20 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                </svg>
                Tạo cuộc họp mới
              </Link>
            </div>

            <nav className="space-y-1.5">
              <p className="px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Điều hướng</p>
              <Link
                href="/"
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-800/60 hover:text-white group transition-colors"
              >
                <svg className="h-5 w-5 text-slate-400 group-hover:text-indigo-400 transition-colors" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
                Tất cả ghi chú
              </Link>
            </nav>

            {/* Quick Stats Mockup for Premium Feel */}
            <div className="pt-4 border-t border-slate-800">
              <p className="px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Thông tin</p>
              <div className="bg-slate-800/40 rounded-xl p-4 border border-slate-800/50 space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <span>Trạng thái hệ thống</span>
                  <span className="flex h-2 w-2 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 leading-normal">
                  Dữ liệu được đồng bộ hóa trực tiếp với máy chủ chính.
                </p>
              </div>
            </div>
          </div>

          {/* Sidebar Footer */}
          <div className="p-4 border-t border-slate-800 bg-slate-950/20 text-center text-xs text-slate-500">
            Vibe Coding Hackathon &copy; 2026
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col min-w-0 overflow-y-auto h-full">
          {/* Top Navbar */}
          <header className="bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between sticky top-0 z-10 shadow-sm shadow-slate-100/20">
            <h2 className="text-sm font-medium text-slate-500 hidden md:block">
              Hệ thống Ghi chú Cuộc họp CS & Consulting
            </h2>
            <div className="flex items-center gap-3 ml-auto">
              <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-indigo-100 to-violet-100 text-indigo-700 font-bold text-xs flex items-center justify-center border border-indigo-200">
                CS
              </div>
              <span className="text-sm font-medium text-slate-700">Đội ngũ kỹ sư</span>
            </div>
          </header>

          {/* Children Content */}
          <div className="flex-1 max-w-5xl w-full mx-auto px-6 py-8">
            {children}
          </div>
        </main>
      </body>
    </html>
  )
}

