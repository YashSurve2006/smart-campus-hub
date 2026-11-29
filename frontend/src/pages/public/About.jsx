import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  BarChart3,
  Bell,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  Cpu,
  Database,
  Layers3,
  Lock,
  Radio,
  ShieldCheck,
  Users,
} from 'lucide-react';

const PLATFORM_FACTS = [
  { code: 'ROLES', value: '3 Portals', label: 'Admin, Faculty, and Student interfaces', accent: '#356B9A' },
  { code: 'AUTH', value: 'JWT + RBAC', label: 'Token-verified role-scoped API guards', accent: '#5965B8' },
  { code: 'SYNC', value: 'Socket.IO', label: 'Live notification & announcement channels', accent: '#279B91' },
  { code: 'STORAGE', value: 'MySQL + Files', label: 'Relational academic schema & registry', accent: '#8067B8' },
];

const CORE_PRINCIPLES = [
  {
    icon: Layers3,
    title: 'Unified Academic Operations',
    desc: 'Consolidates attendance registers, CBCS assessment marks, assignment submissions, circulars, and schedules inside one coherent system.',
    accent: '#356B9A',
  },
  {
    icon: ShieldCheck,
    title: 'Role-Scoped Access Control',
    desc: 'Strict server-side middleware separates student self-service, faculty instructional control, and institutional administrative oversight.',
    accent: '#279B91',
  },
  {
    icon: BarChart3,
    title: 'Deterministic Academic Insights',
    desc: 'Uses real attendance records, assessment history, and cohort aggregations rather than fabricated metrics to surface at-risk students.',
    accent: '#8067B8',
  },
];

const CAPABILITIES = [
  { label: 'Real-time notices, alerts, and notification feed via Socket.IO', icon: Bell },
  { label: 'Course-wise faculty attendance roll calls & student percentage alerts', icon: ClipboardCheck },
  { label: 'CBCS marks entry, grade computation, and printable PDF marksheets', icon: Award },
  { label: 'Assignment publishing with attachments and file submission review', icon: BookOpen },
  { label: 'CSV bulk student onboarding and event attendee exports', icon: Users },
  { label: 'Audit log tracking for administrative and security transparency', icon: Lock },
];

const WORKFLOW_STAGES = [
  {
    step: '01',
    title: 'Provision & Enroll',
    desc: 'Administrators configure departments and import or register student and faculty profiles linked to academic terms.',
    accent: '#5965B8',
  },
  {
    step: '02',
    title: 'Daily Teaching & Attendance',
    desc: 'Faculty follow scheduled timetables, mark batch attendance, publish coursework assignments, and post section notices.',
    accent: '#279B91',
  },
  {
    step: '03',
    title: 'Assessment & Publishing',
    desc: 'Examination scores are recorded per course, verified, and released directly to student grade sheets with PDF export.',
    accent: '#356B9A',
  },
  {
    step: '04',
    title: 'Review & Audit',
    desc: 'Cohort analytics highlight attendance or grade risks early while security logs retain a chronological operational record.',
    accent: '#8067B8',
  },
];

const TECH_STACK = [
  { name: 'React 18 + Vite', role: 'Component SPA & client routing', icon: Code2 },
  { name: 'Tailwind CSS', role: 'Consistent institutional design tokens', icon: Layers3 },
  { name: 'Node.js & Express', role: 'REST API & business services', icon: Cpu },
  { name: 'MySQL Relational DB', role: 'Normalized academic data persistence', icon: Database },
  { name: 'Socket.IO', role: 'Bidirectional realtime notifications', icon: Radio },
  { name: 'JWT & bcryptjs', role: 'Stateless auth & password hashing', icon: Lock },
];

export default function About() {
  return (
    <div className="min-h-screen bg-[#F3F5F9] text-[#172B45]">
      {/* Page Hero */}
      <section
        className="relative overflow-hidden text-white"
        style={{ background: 'linear-gradient(135deg, #102238 0%, #172B45 55%, #1E3A5A 100%)' }}
      >
        <div aria-hidden className="pointer-events-none absolute inset-0 dot-grid-light opacity-65" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
          >
            <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[#7EB3DA]">
              About Smart Campus Hub
            </p>
            <h1 className="mt-2 max-w-4xl text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[42px] lg:leading-[1.15]">
              Purpose-built software to replace fragmented university spreadsheets and disconnected portals.
            </h1>
            <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-300">
              Smart Campus Hub is a full-stack academic ERP designed to bring clarity to daily campus
              workflows — linking attendance, examinations, coursework, events, notices, and campus
              resources inside one consistent institutional platform.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-md bg-white px-5 py-2.5 text-sm font-semibold text-[#172B45] shadow-sm transition-all hover:bg-slate-100"
              >
                Open Portal <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center rounded-md border border-white/25 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/15"
              >
                Contact Administration
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-12 px-4 py-10 sm:px-6 lg:px-8">
        {/* Platform Facts */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PLATFORM_FACTS.map((item, i) => (
            <motion.div
              key={item.code}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
              whileHover={{ y: -2 }}
              className="overflow-hidden rounded-lg border border-[#E2E8F0] bg-white shadow-card"
            >
              <div style={{ height: 3, backgroundColor: item.accent }} />
              <div className="p-5">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wider" style={{ color: item.accent }}>
                  {item.code}
                </p>
                <p className="mt-2 text-2xl font-bold text-[#172B45]">{item.value}</p>
                <p className="mt-1 text-xs leading-relaxed text-[#64748B]">{item.label}</p>
              </div>
            </motion.div>
          ))}
        </section>

        {/* Architecture & Checklist */}
        <section className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
          <div className="rounded-lg border border-[#E2E8F0] bg-white p-6 shadow-card">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#356B9A]">
              Operational Scope
            </p>
            <h2 className="mt-1.5 text-2xl font-bold text-[#172B45]">
              Built around real academic responsibilities
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#64748B]">
              Instead of relying on manual circular distribution, isolated Excel sheets, and delayed result
              compilation, every institutional action is logged centrally and surfaced according to user role.
            </p>

            <div className="mt-6 divide-y divide-[#E2E8F0] rounded-lg border border-[#E2E8F0]">
              {CAPABILITIES.map((cap) => {
                const Icon = cap.icon;
                return (
                  <div key={cap.label} className="flex items-center gap-3 px-4 py-3 hover:bg-[#F6F7FA]">
                    <Icon className="h-4 w-4 shrink-0 text-[#356B9A]" />
                    <span className="flex-1 text-sm text-[#172B45]">{cap.label}</span>
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#27845D]" />
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-4">
            {CORE_PRINCIPLES.map((p, i) => {
              const Icon = p.icon;
              return (
                <motion.div
                  key={p.title}
                  initial={{ opacity: 0, x: 12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08 }}
                  className="rounded-lg border border-[#E2E8F0] bg-white p-5 shadow-card"
                  style={{ borderLeft: `3px solid ${p.accent}` }}
                >
                  <div className="flex items-start gap-3.5">
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border"
                      style={{
                        backgroundColor: `${p.accent}14`,
                        borderColor: `${p.accent}30`,
                        color: p.accent,
                      }}
                    >
                      <Icon className="h-4.5 w-4.5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-[#172B45]">{p.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-[#64748B]">{p.desc}</p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* Workflow Timeline */}
        <section>
          <div className="mb-5">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#356B9A]">
              Academic Lifecycle
            </p>
            <h2 className="mt-1 text-2xl font-bold text-[#172B45]">How modules work together</h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW_STAGES.map((stage, i) => (
              <motion.div
                key={stage.step}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.07 }}
                whileHover={{ y: -3 }}
                className="overflow-hidden rounded-lg border border-[#E2E8F0] bg-white p-5 shadow-card"
                style={{ borderTop: `3px solid ${stage.accent}` }}
              >
                <span
                  className="inline-block rounded border px-2 py-0.5 font-mono text-xs font-bold"
                  style={{
                    backgroundColor: `${stage.accent}12`,
                    borderColor: `${stage.accent}30`,
                    color: stage.accent,
                  }}
                >
                  STAGE {stage.step}
                </span>
                <h3 className="mt-3 text-base font-bold text-[#172B45]">{stage.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#64748B]">{stage.desc}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Technology Stack */}
        <section className="rounded-lg border border-[#E2E8F0] bg-white p-6 shadow-card">
          <div className="border-b border-[#E2E8F0] pb-4">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#356B9A]">
              Engineering Stack
            </p>
            <h2 className="mt-1 text-xl font-bold text-[#172B45]">Core technologies powering the system</h2>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {TECH_STACK.map((tech) => {
              const Icon = tech.icon;
              return (
                <div
                  key={tech.name}
                  className="flex items-start gap-3 rounded-lg border border-[#E2E8F0] bg-[#F6F7FA] p-4 transition-colors hover:border-[#C5D9EB] hover:bg-white"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#C5D9EB] bg-[#EAF3FB] text-[#356B9A]">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#172B45]">{tech.name}</p>
                    <p className="mt-0.5 text-xs text-[#64748B]">{tech.role}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Bottom Institutional Band */}
        <section
          className="relative flex flex-col justify-between gap-4 overflow-hidden rounded-xl p-6 text-white sm:flex-row sm:items-center sm:p-8"
          style={{ background: 'linear-gradient(135deg, #102238 0%, #172B45 60%, #1E3A5A 100%)' }}
        >
          <div aria-hidden className="pointer-events-none absolute inset-0 dot-grid-light opacity-50" />
          <div className="relative z-10">
            <h2 className="text-xl font-bold text-white">Explore the live portal workflows</h2>
            <p className="mt-1 text-sm text-slate-300">
              Sign in with your institutional account or create a Student or Faculty profile to begin.
            </p>
          </div>
          <div className="relative z-10 flex shrink-0 flex-wrap gap-3">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-md bg-white px-4 py-2.5 text-sm font-semibold text-[#172B45] hover:bg-slate-100"
            >
              Get Started <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center rounded-md border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/15"
            >
              Contact Us
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
