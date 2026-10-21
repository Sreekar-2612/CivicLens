import { Link } from 'react-router-dom'
import { Home, Search, MapPin, Sparkles } from 'lucide-react'

export function NotFoundPage() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full text-center space-y-6 bg-white/90 backdrop-blur-md p-8 rounded-3xl border border-[#e2c09c]/60 shadow-md">
        <div className="w-18 h-18 bg-[#021217] text-[#e2c09c] border border-[#e2c09c] rounded-2xl flex items-center justify-center mx-auto shadow-sm">
          <MapPin className="w-9 h-9 text-[#11e852]" />
        </div>

        <div className="space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[#088c2e] px-3 py-1 rounded-full bg-[#f1f3d8] border border-[#e2c09c]">
            Status 404
          </span>
          <h1 className="font-['Plus_Jakarta_Sans'] text-3xl font-extrabold text-[#021217] tracking-tight mt-2">
            Corridor Not Found
          </h1>
          <p className="text-xs sm:text-sm text-[#536267] leading-relaxed">
            The civic page or road project you are looking for has been relocated or does not exist in our public registry.
          </p>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row gap-2.5 justify-center">
          <Link
            to="/"
            className="px-4 py-2.5 rounded-xl bg-[#021217] hover:bg-[#172a30] text-[#f1f3d8] hover:text-[#11e852] font-semibold text-xs border border-[#e2c09c] shadow-xs flex items-center justify-center gap-1.5 transition-all no-underline"
          >
            <Home className="w-4 h-4" /> Return to Home
          </Link>
          <Link
            to="/projects"
            className="px-4 py-2.5 rounded-xl bg-white hover:bg-[#FAF7F0] border border-[#e2c09c] text-[#021217] font-semibold text-xs flex items-center justify-center gap-1.5 transition-all no-underline"
          >
            <Search className="w-4 h-4 text-[#088c2e]" /> Explore Works
          </Link>
          <Link
            to="/assistant"
            className="px-4 py-2.5 rounded-xl bg-[#f1f3d8] hover:bg-[#e2c09c]/40 border border-[#e2c09c] text-[#021217] font-bold text-xs flex items-center justify-center gap-1.5 transition-all no-underline"
          >
            <Sparkles className="w-4 h-4 text-[#088c2e]" /> Ask Assistant
          </Link>
        </div>
      </div>
    </div>
  )
}

