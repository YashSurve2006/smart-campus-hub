import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useInView,
  useMotionValue,
  useSpring,
} from 'framer-motion';
import {
  ArrowRight,
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Database,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  GraduationCap,
  Lock,
  MapPin,
  Radio,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserCheck,
  Users,
  Zap,
  ChevronDown,
} from 'lucide-react';
import { SiteFooter } from '../../components/layout/SiteFooter';

/* ─────────────────────── DATA ─────────────────────── */

const ROLE_PREVIEWS = {
  student: {
    id: 'student',
    label: 'Student Portal',
    icon: BookOpen,
    code: 'ROLE // STUDENT',
    color: '#27845D',
    headline: 'Structured academic tracking for every semester',
    summary:
      'Access attendance percentages by subject, weekly class timetables, published CBCS grade cards with PDF marksheet export, assignment uploads, and live campus notices.',
    routes: [
      { label: 'Attendance Register', detail: 'Subject-wise presence, percentage, and 75% threshold status' },
      { label: 'CBCS Results & Marksheet', detail: 'Verified internal/external marks, SGPA/CGPA, and downloadable PDF' },
      { label: 'Assignments & Submissions', detail: 'Due dates, instruction attachments, and file uploads' },
      { label: 'Campus Directory & Events', detail: 'Interactive campus map wayfinding and event registration tickets' },
    ],
  },
  faculty: {
    id: 'faculty',
    label: 'Faculty Workspace',
    icon: UserCheck,
    code: 'ROLE // FACULTY',
    color: '#356B9A',
    headline: 'Streamlined instructional workflows for teaching staff',
    summary:
      'Record session attendance cleanly, enter internal and external examination scores, publish class assignments, manage section notices, and review cohort risk indicators.',
    routes: [
      { label: 'Batch Attendance Entry', detail: 'Course-wise roll call with present, absent, and late statuses' },
      { label: 'Examination Marks Entry', detail: 'Bulk marks recording with automated grade calculation' },
      { label: 'Coursework & Grading', detail: 'Create assignments, collect submissions, and award remarks' },
      { label: 'Cohort Academic Insights', detail: 'Statistical trend and risk identification across taught subjects' },
    ],
  },
  admin: {
    id: 'admin',
    label: 'Administration',
    icon: ShieldCheck,
    code: 'ROLE // ADMIN',
    color: '#D69E36',
    headline: 'Institution-wide governance, imports, and oversight',
    summary:
      'Maintain department directories, import student rosters via CSV, monitor institution-wide attendance and academic analytics, broadcast official notices, and inspect audit logs.',
    routes: [
      { label: 'Student & Faculty Directories', detail: 'Account provisioning, department assignment, and CSV import' },
      { label: 'Institutional Analytics', detail: 'Department distributions, attendance compliance, and score trends' },
      { label: 'Official Broadcasts & Events', detail: 'Role-targeted notices and campus event capacity management' },
      { label: 'Security & Audit Trail', detail: 'Chronological log of administrative, auth, and academic actions' },
    ],
  },
};

const CORE_MODULES = [
  {
    code: 'MOD-01',
    icon: ClipboardCheck,
    title: 'Attendance Management',
    desc: 'Faculty record class-wise attendance across sections while students track live subject percentages and eligibility.',
    accent: '#27845D',
  },
  {
    code: 'MOD-02',
    icon: Award,
    title: 'CBCS Results & Marksheets',
    desc: 'Structured internal and external marks entry with automated grade points, SGPA summaries, and printable PDF transcripts.',
    accent: '#356B9A',
  },
  {
    code: 'MOD-03',
    icon: FileText,
    title: 'Assignments & Submissions',
    desc: 'Publish coursework with supporting files, track submission deadlines, and evaluate student uploads inside one queue.',
    accent: '#D69E36',
  },
  {
    code: 'MOD-04',
    icon: BarChart3,
    title: 'Academic Analytics & Insights',
    desc: 'Data-driven academic summaries and deterministic risk alerts identifying students needing attendance or grade intervention.',
    accent: '#C74646',
  },
  {
    code: 'MOD-05',
    icon: Bell,
    title: 'Official Notices & Events',
    desc: 'Role-scoped circulars with attachments, pinned announcements, event scheduling, registration codes, and CSV attendee lists.',
    accent: '#6366F1',
  },
  {
    code: 'MOD-06',
    icon: MapPin,
    title: 'Campus Map & File Registry',
    desc: 'Interactive campus buildings and POI directory alongside unified storage management for uploaded academic resources.',
    accent: '#0891B2',
  },
];

const ARCHITECTURE_PILLARS = [
  {
    icon: Lock,
    title: 'JWT & Role-Based Guards',
    code: 'AUTH // RBAC',
    detail: 'Dedicated permission scopes separate Student, Faculty, and Admin endpoints cleanly.',
  },
  {
    icon: Radio,
    title: 'Socket.IO Live Sync',
    code: 'WS // REALTIME',
    detail: 'Notices, assignment updates, and notifications propagate across active sessions without reloads.',
  },
  {
    icon: Database,
    title: 'Relational MySQL Core',
    code: 'SQL // STRUCTURED',
    detail: 'Normalized tables linking departments, courses, enrollments, attendance, assessments, and audit records.',
  },
  {
    icon: FileSpreadsheet,
    title: 'CSV & PDF Reporting',
    code: 'EXPORT // DOCS',
    detail: 'Bulk CSV student onboarding, attendee exports, and formal academic marksheet PDF generation.',
  },
];

const STATS = [
  { label: 'Role Portals', value: 3, suffix: '', mono: true },
  { label: 'Core Modules', value: 6, suffix: '', mono: true },
  { label: 'API Endpoints', value: 40, suffix: '+', mono: true },
  { label: 'Realtime Sync', value: null, text: 'Socket.IO', mono: false },
];

/* ─────────────────────── ANIMATION VARIANTS ─────────────────────── */

const fadeUp = {
  hidden: { opacity: 0, y: 32 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: i * 0.08 },
  }),
};

const fadeIn = {
  hidden: { opacity: 0 },
  visible: (i = 0) => ({
    opacity: 1,
    transition: { duration: 0.5, delay: i * 0.08 },
  }),
};

const slideLeft = {
  hidden: { opacity: 0, x: 40 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
};

/* ─────────────────────── ANIMATED COUNTER ─────────────────────── */
function AnimatedCounter({ value, suffix = '' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  const [displayed, setDisplayed] = useState(0);

  useEffect(() => {
    if (!inView || value === null) return;
    let start = 0;
    const duration = 1600;
    const step = 16;
    const increment = value / (duration / step);
    const timer = setInterval(() => {
      start += increment;
      if (start >= value) { setDisplayed(value); clearInterval(timer); }
      else setDisplayed(Math.floor(start));
    }, step);
    return () => clearInterval(timer);
  }, [inView, value]);

  return (
    <span ref={ref} className="tabular-nums">
      {value === null ? '' : displayed}
      {value !== null ? suffix : ''}
    </span>
  );
}

/* ─────────────────────── DOT GRID BACKGROUND ─────────────────────── */
function DotGrid({ className = '' }) {
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-0 ${className}`}
      style={{
        backgroundImage: 'radial-gradient(circle, #356B9A18 1px, transparent 1px)',
        backgroundSize: '28px 28px',
      }}
    />
  );
}

/* ─────────────────────── SECTION WRAPPER ─────────────────────── */
function Section({ children, className = '', id }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  return (
    <motion.section
      id={id}
      ref={ref}
      initial="hidden"
      animate={inView ? 'visible' : 'hidden'}
      className={className}
    >
      {children}
    </motion.section>
  );
}

/* ─────────────────────── MODULE CARD ─────────────────────── */
function ModuleCard({ mod, index }) {
  const Icon = mod.icon;
  return (
    <motion.div
      variants={fadeUp}
      custom={index}
      whileHover={{ y: -4, boxShadow: '0 12px 32px rgba(23,43,69,0.10)' }}
      transition={{ type: 'spring', stiffness: 300, damping: 24 }}
      className="group flex flex-col rounded-md border border-[#E2E8F0] bg-white p-5 cursor-default"
      style={{ willChange: 'transform' }}
    >
      <div className="flex items-center justify-between">
        <div
          className="flex h-10 w-10 items-center justify-center rounded border"
          style={{ borderColor: `${mod.accent}30`, backgroundColor: `${mod.accent}10` }}
        >
          <Icon className="h-5 w-5" style={{ color: mod.accent }} />
        </div>
        <span className="font-mono text-[11px] font-medium text-[#94A3B8]">{mod.code}</span>
      </div>
      <h3 className="mt-4 text-base font-semibold text-[#172B45] group-hover:text-[#356B9A] transition-colors">{mod.title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-[#64748B]">{mod.desc}</p>
      <div
        className="mt-4 h-0.5 w-0 group-hover:w-full transition-all duration-500 rounded-full"
        style={{ backgroundColor: mod.accent }}
      />
    </motion.div>
  );
}

/* ─────────────────────── PILLAR CARD ─────────────────────── */
function PillarCard({ item, index }) {
  const Icon = item.icon;
  return (
    <motion.div
      variants={fadeUp}
      custom={index}
      whileHover={{ y: -3, borderColor: '#356B9A' }}
      transition={{ type: 'spring', stiffness: 300, damping: 22 }}
      className="rounded-md border border-[#E2E8F0] bg-white p-5 cursor-default"
    >
      <div className="flex items-center justify-between">
        <div className="flex h-9 w-9 items-center justify-center rounded border border-[#DBEAFE] bg-[#EFF6FF]">
          <Icon className="h-4 w-4 text-[#356B9A]" />
        </div>
        <span className="font-mono text-[10px] font-semibold text-[#94A3B8]">{item.code}</span>
      </div>
      <h3 className="mt-3 text-sm font-semibold text-[#172B45]">{item.title}</h3>
      <p className="mt-1.5 text-xs leading-relaxed text-[#64748B]">{item.detail}</p>
    </motion.div>
  );
}

/* ─────────────────────── ROLE PREVIEW PANEL ─────────────────────── */
function RolePreviewPanel({ activeRole, setActiveRole }) {
  const preview = ROLE_PREVIEWS[activeRole];
  const RoleIcon = preview.icon;
  return (
    <motion.div
      variants={slideLeft}
      className="rounded-md border border-[#E2E8F0] bg-white overflow-hidden shadow-[0_4px_24px_rgba(23,43,69,0.08)]"
    >
      {/* Header bar */}
      <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#172B45] px-4 py-3 text-white">
        <div className="flex items-center gap-2">
          <GraduationCap className="h-4 w-4 text-slate-300" />
          <span className="text-xs font-semibold tracking-wide">Workspace Explorer</span>
        </div>
        <motion.span
          key={preview.code}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="font-mono text-[10px] text-slate-300"
        >
          {preview.code}
        </motion.span>
      </div>

      {/* Role tabs */}
      <div className="grid grid-cols-3 border-b border-[#E2E8F0] bg-[#F8FAFC] relative">
        {Object.values(ROLE_PREVIEWS).map((r) => {
          const active = r.id === activeRole;
          const RI = r.icon;
          return (
            <button
              key={r.id}
              type="button"
              onClick={() => setActiveRole(r.id)}
              className={`relative flex flex-col items-center gap-1 px-2 py-2.5 text-xs font-semibold transition-colors ${
                active ? 'text-[#172B45]' : 'text-[#64748B] hover:text-[#172B45]'
              }`}
            >
              <RI className={`h-3.5 w-3.5 transition-colors ${active ? 'text-[#172B45]' : 'text-[#94A3B8]'}`} />
              <span>{r.label}</span>
              {active && (
                <motion.div
                  layoutId="roleTab"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#172B45]"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeRole}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.25, ease: 'easeInOut' }}
          className="p-5"
        >
          <div className="flex items-start gap-2 mb-3">
            <div
              className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded"
              style={{ backgroundColor: `${preview.color}15` }}
            >
              <RoleIcon className="h-3.5 w-3.5" style={{ color: preview.color }} />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#172B45]">{preview.headline}</h2>
              <p className="mt-1 text-xs leading-relaxed text-[#64748B]">{preview.summary}</p>
            </div>
          </div>

          <div className="mt-3 divide-y divide-[#E2E8F0] rounded border border-[#E2E8F0]">
            {preview.routes.map((item, i) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.07, duration: 0.3 }}
                className="flex items-start gap-2.5 px-3.5 py-2.5 group hover:bg-[#F8FAFC] transition-colors"
              >
                <CheckCircle2
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 transition-colors"
                  style={{ color: preview.color }}
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#172B45] group-hover:text-[#356B9A] transition-colors">{item.label}</p>
                  <p className="text-[11px] text-[#64748B]">{item.detail}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
}

/* ─────────────────────── MAIN COMPONENT ─────────────────────── */
export default function Landing() {
  const [activeRole, setActiveRole] = useState('student');

  /* Parallax hero scroll */
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 80]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  /* Scroll-down arrow fade */
  const [showScrollHint, setShowScrollHint] = useState(true);
  useEffect(() => {
    const onScroll = () => setShowScrollHint(window.scrollY < 60);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="min-h-screen bg-[#F4F6F8] text-[#172B45] overflow-x-hidden">

      {/* ══════════════════════ HERO ══════════════════════ */}
      <section
        ref={heroRef}
        className="relative min-h-[92vh] flex flex-col justify-center overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #0E1E30 0%, #172B45 50%, #1E3A5A 100%)',
        }}
      >
        {/* Dot grid overlay */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.18]"
          style={{
            backgroundImage: 'radial-gradient(circle, #7EB3DA 1px, transparent 1px)',
            backgroundSize: '32px 32px',
          }}
        />

        {/* Subtle radial highlight — institutional, not neon */}
        <div
          aria-hidden
          className="pointer-events-none absolute top-0 right-0 w-[700px] h-[700px] opacity-[0.07]"
          style={{
            background: 'radial-gradient(circle at 70% 20%, #356B9A, transparent 65%)',
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute bottom-0 left-0 w-[500px] h-[500px] opacity-[0.06]"
          style={{
            background: 'radial-gradient(circle at 20% 80%, #27845D, transparent 60%)',
          }}
        />

        <motion.div
          style={{ y: heroY, opacity: heroOpacity }}
          className="relative z-10 mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
        >
          <div className="grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">

            {/* ── Left Copy ── */}
            <div>
              {/* Badge */}
              <motion.div
                variants={fadeUp} custom={0} initial="hidden" animate="visible"
                className="inline-flex items-center gap-2 rounded border border-[#356B9A]/40 bg-[#172B45]/60 px-3 py-1.5 backdrop-blur-[2px]"
              >
                <Building2 className="h-3.5 w-3.5 text-[#7EB3DA]" />
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#7EB3DA]">
                  Institutional Campus Management Platform
                </span>
              </motion.div>

              {/* Headline */}
              <motion.h1
                variants={fadeUp} custom={1} initial="hidden" animate="visible"
                className="mt-6 text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-[52px] lg:leading-[1.1]"
              >
                Academic administration{' '}
                <span className="text-[#7EB3DA]">and campus operations</span>{' '}
                in one unified workspace.
              </motion.h1>

              <motion.p
                variants={fadeUp} custom={2} initial="hidden" animate="visible"
                className="mt-5 max-w-xl text-base leading-relaxed text-slate-300"
              >
                Smart Campus Hub connects students, faculty, and administrators through structured
                attendance tracking, CBCS assessment publishing, assignment workflows, official notices,
                and real-time institutional reporting.
              </motion.p>

              {/* CTA Buttons */}
              <motion.div
                variants={fadeUp} custom={3} initial="hidden" animate="visible"
                className="mt-8 flex flex-wrap items-center gap-3"
              >
                <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-2 rounded bg-white px-5 py-2.5 text-sm font-semibold text-[#172B45] shadow-[0_2px_12px_rgba(255,255,255,0.15)] transition-all hover:bg-slate-100 hover:shadow-[0_4px_20px_rgba(255,255,255,0.22)]"
                  >
                    Sign In to Portal
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </motion.div>
                <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                  <Link
                    to="/register"
                    className="inline-flex items-center gap-2 rounded border border-slate-500/60 px-5 py-2.5 text-sm font-semibold text-white transition-all hover:border-slate-400 hover:bg-white/8"
                  >
                    Create Account
                  </Link>
                </motion.div>
                <Link
                  to="/about"
                  className="inline-flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium text-[#7EB3DA] hover:text-white transition-colors hover:underline"
                >
                  Platform Architecture
                </Link>
              </motion.div>

              {/* Stats strip */}
              <motion.div
                variants={fadeUp} custom={4} initial="hidden" animate="visible"
                className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4"
              >
                {STATS.map((s, i) => (
                  <motion.div
                    key={s.label}
                    whileHover={{ scale: 1.04 }}
                    className="rounded border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-[2px] text-center"
                  >
                    <p className="font-mono text-xs font-semibold text-slate-400 uppercase tracking-wider">{s.label}</p>
                    <p className="mt-1 text-xl font-bold text-white">
                      {s.text ? (
                        <span className="text-base">{s.text}</span>
                      ) : (
                        <AnimatedCounter value={s.value} suffix={s.suffix} />
                      )}
                    </p>
                  </motion.div>
                ))}
              </motion.div>
            </div>

            {/* ── Right Role Preview Panel ── */}
            <motion.div initial="hidden" animate="visible" variants={slideLeft} transition={{ delay: 0.3 }}>
              <RolePreviewPanel activeRole={activeRole} setActiveRole={setActiveRole} />
            </motion.div>
          </div>
        </motion.div>

        {/* Scroll hint */}
        <AnimatePresence>
          {showScrollHint && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ delay: 2.5, duration: 0.5 }}
              className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-slate-400"
            >
              <span className="font-mono text-[10px] uppercase tracking-widest">Explore</span>
              <motion.div
                animate={{ y: [0, 5, 0] }}
                transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
              >
                <ChevronDown className="h-5 w-5" />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom edge separator */}
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#356B9A]/40 to-transparent" />
      </section>

      {/* ══════════════════════ SECTION LABEL STRIP ══════════════════════ */}
      <div className="border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6 overflow-x-auto py-3 scrollbar-none">
            {['Attendance', 'CBCS Results', 'Assignments', 'Analytics', 'Notices & Events', 'Campus Map'].map((label, i) => (
              <motion.span
                key={label}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06, duration: 0.4 }}
                className="whitespace-nowrap font-mono text-[11px] font-semibold uppercase tracking-wider text-[#64748B] hover:text-[#172B45] cursor-default transition-colors"
              >
                {label}
              </motion.span>
            ))}
          </div>
        </div>
      </div>

      {/* ══════════════════════ CORE MODULES ══════════════════════ */}
      <Section className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <DotGrid className="opacity-40" />

        <motion.div
          variants={fadeUp} custom={0}
          className="flex flex-col justify-between gap-3 border-b border-[#E2E8F0] pb-6 sm:flex-row sm:items-end"
        >
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#356B9A]">
              Implemented Modules
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#172B45] sm:text-3xl">
              Core Academic & Administrative Capabilities
            </h2>
          </div>
          <p className="max-w-sm text-sm text-[#64748B]">
            Every module connects directly to role-guarded backend services and a shared MySQL schema.
          </p>
        </motion.div>

        <div className="relative z-10 mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CORE_MODULES.map((mod, i) => (
            <ModuleCard key={mod.code} mod={mod} index={i} />
          ))}
        </div>
      </Section>

      {/* ══════════════════════ ROLE WORKFLOWS ══════════════════════ */}
      <section className="border-y border-[#E2E8F0] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <Section className="">
            <motion.div variants={fadeUp} custom={0} className="max-w-2xl">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#356B9A]">
                Role-Based Environments
              </p>
              <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#172B45] sm:text-3xl">
                Dedicated views tailored to institutional responsibilities
              </h2>
            </motion.div>

            <div className="mt-8 grid gap-5 lg:grid-cols-3">
              {[
                {
                  icon: BookOpen,
                  role: 'Student Workspace',
                  path: '/student/*',
                  color: '#27845D',
                  items: [
                    'Subject attendance monitor & schedule',
                    'Semester timetable view',
                    'CBCS results & downloadable marksheet PDF',
                    'Assignment queue & file uploads',
                    'Interactive campus building directory',
                  ],
                },
                {
                  icon: UserCheck,
                  role: 'Faculty Workspace',
                  path: '/faculty/*',
                  color: '#356B9A',
                  items: [
                    'Batch attendance recording per course',
                    'Internal & external assessment marks entry',
                    'Assignment creation & submission evaluation',
                    'Teaching schedule & section notices',
                    'Statistical academic risk overview',
                  ],
                },
                {
                  icon: ShieldCheck,
                  role: 'Administration Portal',
                  path: '/admin/*',
                  color: '#D69E36',
                  items: [
                    'Student & faculty account management',
                    'Bulk CSV student roster import',
                    'Institution-wide analytics & audit trail',
                    'Targeted campus notices & event publishing',
                    'File registry & system oversight',
                  ],
                },
              ].map((col, ci) => {
                const Icon = col.icon;
                return (
                  <motion.div
                    key={col.role}
                    variants={fadeUp}
                    custom={ci}
                    whileHover={{ y: -4, boxShadow: '0 12px 32px rgba(23,43,69,0.09)' }}
                    transition={{ type: 'spring', stiffness: 280, damping: 22 }}
                    className="group flex flex-col rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-5 cursor-default"
                  >
                    <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3.5">
                      <div className="flex items-center gap-2.5">
                        <div
                          className="flex h-7 w-7 items-center justify-center rounded"
                          style={{ backgroundColor: `${col.color}18` }}
                        >
                          <Icon className="h-3.5 w-3.5" style={{ color: col.color }} />
                        </div>
                        <h3 className="text-sm font-bold text-[#172B45] group-hover:text-[#356B9A] transition-colors">{col.role}</h3>
                      </div>
                      <span className="font-mono text-[11px] text-[#94A3B8]">{col.path}</span>
                    </div>
                    <ul className="mt-4 space-y-2.5 text-sm text-[#475569]">
                      {col.items.map((pt, pi) => (
                        <motion.li
                          key={pt}
                          initial={{ opacity: 0, x: -8 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          viewport={{ once: true }}
                          transition={{ delay: pi * 0.05 + ci * 0.07, duration: 0.3 }}
                          className="flex items-start gap-2"
                        >
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: col.color }} />
                          <span>{pt}</span>
                        </motion.li>
                      ))}
                    </ul>
                  </motion.div>
                );
              })}
            </div>
          </Section>
        </div>
      </section>

      {/* ══════════════════════ TECH STACK BANNER ══════════════════════ */}
      <div className="border-b border-[#E2E8F0] bg-[#F4F6F8]">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              Technology Stack
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {[
                { label: 'React 18', color: '#61DAFB22', text: '#0369A1' },
                { label: 'Vite', color: '#BD34FE18', text: '#7C3AED' },
                { label: 'Express.js', color: '#00000012', text: '#374151' },
                { label: 'MySQL', color: '#F9731618', text: '#C2410C' },
                { label: 'Socket.IO', color: '#10B98118', text: '#059669' },
                { label: 'JWT', color: '#6366F118', text: '#4338CA' },
                { label: 'Tailwind CSS', color: '#38BDF818', text: '#0369A1' },
              ].map((t) => (
                <motion.span
                  key={t.label}
                  whileHover={{ scale: 1.06 }}
                  className="inline-flex items-center rounded border border-[#E2E8F0] px-2.5 py-1 font-mono text-[11px] font-semibold"
                  style={{ backgroundColor: t.color, color: t.text }}
                >
                  {t.label}
                </motion.span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ══════════════════════ ARCHITECTURE PILLARS ══════════════════════ */}
      <Section className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <motion.div variants={fadeUp} custom={0} className="mb-8">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#356B9A]">
            Technical Architecture
          </p>
          <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#172B45] sm:text-3xl">
            Built on a production-grade foundation
          </h2>
        </motion.div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ARCHITECTURE_PILLARS.map((item, i) => (
            <PillarCard key={item.title} item={item} index={i} />
          ))}
        </div>
      </Section>

      {/* ══════════════════════ CTA BAND ══════════════════════ */}
      <section className="relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #0E1E30 0%, #172B45 60%, #1A3353 100%)' }}>
        {/* Grid overlay */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.12]"
          style={{
            backgroundImage: 'radial-gradient(circle, #7EB3DA 1px, transparent 1px)',
            backgroundSize: '32px 32px',
          }}
        />
        {/* Subtle accent glow */}
        <div
          aria-hidden
          className="pointer-events-none absolute right-0 top-0 h-full w-1/2 opacity-[0.06]"
          style={{ background: 'radial-gradient(ellipse at 80% 50%, #356B9A, transparent 60%)' }}
        />

        <div className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-start justify-between gap-8 sm:flex-row sm:items-center"
          >
            <div className="max-w-2xl">
              <div className="mb-3 inline-flex items-center gap-2 rounded border border-white/10 bg-white/5 px-3 py-1.5">
                <Sparkles className="h-3.5 w-3.5 text-[#7EB3DA]" />
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#7EB3DA]">
                  Ready for campus deployment
                </span>
              </div>
              <h2 className="text-2xl font-bold text-white sm:text-3xl">
                Access your institutional portal or register a new profile.
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                Sign in with existing credentials or create a Student / Faculty account linked to your department.
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap gap-3">
              <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 rounded bg-white px-5 py-2.5 text-sm font-semibold text-[#172B45] shadow-[0_2px_16px_rgba(255,255,255,0.12)] transition-all hover:bg-slate-100 hover:shadow-[0_4px_24px_rgba(255,255,255,0.18)]"
                >
                  Sign In
                </Link>
              </motion.div>
              <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 rounded border border-white/20 px-5 py-2.5 text-sm font-semibold text-white transition-all hover:border-white/40 hover:bg-white/8"
                >
                  Register <ArrowRight className="h-4 w-4" />
                </Link>
              </motion.div>
            </div>
          </motion.div>

          {/* Feature tags row */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="mt-10 flex flex-wrap items-center gap-2 border-t border-white/10 pt-8"
          >
            {[
              { icon: Lock, label: 'JWT Auth' },
              { icon: ShieldCheck, label: 'Role-Based Access' },
              { icon: Radio, label: 'Realtime Sync' },
              { icon: Database, label: 'MySQL Relational' },
              { icon: FileSpreadsheet, label: 'PDF & CSV Export' },
              { icon: Zap, label: 'REST API' },
            ].map(({ icon: Icon, label }) => (
              <span
                key={label}
                className="inline-flex items-center gap-1.5 rounded border border-white/10 bg-white/5 px-3 py-1.5 font-mono text-[11px] font-medium text-slate-300"
              >
                <Icon className="h-3 w-3 text-[#7EB3DA]" />
                {label}
              </span>
            ))}
          </motion.div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
