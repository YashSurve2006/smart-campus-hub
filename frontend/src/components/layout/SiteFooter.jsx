import { Link } from 'react-router-dom';
import { GraduationCap, Mail, MapPin, Phone } from 'lucide-react';

export function SiteFooter() {
  return (
    <footer
      className="relative overflow-hidden border-t border-[#1E3A5A] text-slate-200"
      style={{ background: 'linear-gradient(180deg, #172B45 0%, #102238 100%)' }}
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 dot-grid-light opacity-30" />

      <div className="relative z-10 mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#356B9A] text-white shadow-sm">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">Smart Campus Hub</p>
              <p className="font-mono text-[10px] uppercase tracking-wider text-slate-300">
                University ERP System
              </p>
            </div>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-slate-300">
            Unified academic operations, attendance, assignments, CBCS results, and statistical analytics for modern institutions.
          </p>
        </div>

        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#7EB3DA]">
            Navigation
          </p>
          <ul className="mt-4 space-y-2.5 text-sm">
            {[
              { to: '/', label: 'Home' },
              { to: '/about', label: 'Platform & Architecture' },
              { to: '/contact', label: 'Contact & Support' },
              { to: '/login', label: 'Portal Sign In' },
              { to: '/register', label: 'Account Registration' },
            ].map(({ to, label }) => (
              <li key={to}>
                <Link to={to} className="text-slate-300 transition-colors hover:text-white">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#7EB3DA]">
            Core Modules
          </p>
          <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
            <li>Role-Based Portals (Student / Faculty / Admin)</li>
            <li>Slot-Linked Attendance Tracking</li>
            <li>CBCS Results &amp; Marksheet Export</li>
            <li>Assignment Lifecycle &amp; Grading</li>
            <li>Statistical Academic Intelligence</li>
          </ul>
        </div>

        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#7EB3DA]">
            Institution Desk
          </p>
          <div className="mt-4 space-y-3 text-sm text-slate-300">
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 shrink-0 text-[#7EB3DA]" />
              <a href="mailto:support@smartcampushub.edu" className="hover:text-white">
                support@smartcampushub.edu
              </a>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 shrink-0 text-[#7EB3DA]" />
              <span className="font-mono text-xs">+91 22 4000 1200</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-[#7EB3DA]" />
              <span>Academic IT Block, Campus Main Road</span>
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10 border-t border-white/10 bg-[#0B1828]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-slate-300 sm:flex-row sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} Smart Campus Hub. Institutional Academic Platform.</p>
          <p className="font-mono text-[11px] text-slate-400">
            React 18 · Express · MySQL · Socket.IO
          </p>
        </div>
      </div>
    </footer>
  );
}
