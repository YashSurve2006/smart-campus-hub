import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  LogIn,
  Mail,
  ShieldCheck,
  Radio,
} from 'lucide-react';
import api from '../../services/api';
import { useAuthStore } from '../../store/authStore';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const setAuth = useAuthStore((s) => s.setAuth);
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname;

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { email, password });
      setAuth(data.user, data.token);
      toast.success('Welcome back!');
      const role = data.user.role;
      const target =
        from ||
        (role === 'admin'
          ? '/admin/dashboard'
          : role === 'faculty'
            ? '/faculty/dashboard'
            : '/student/dashboard');
      navigate(target, { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen flex-col justify-between bg-[#F3F5F9] px-4 py-6 sm:px-6 overflow-x-hidden">
      <div aria-hidden className="pointer-events-none fixed inset-0 dot-grid opacity-45" />

      {/* Top Bar */}
      <div className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-md border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#172B45] shadow-card transition-all hover:border-[#CBD5E1] hover:bg-[#F6F7FA]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Home
        </Link>
        <span className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#64748B] shadow-card">
          <Lock className="h-3 w-3 text-[#356B9A]" />
          Portal Sign-In
        </span>
      </div>

      {/* Main Centered Split Card */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 mx-auto my-8 w-full max-w-5xl overflow-hidden rounded-xl border border-[#CBD5E1] bg-white"
        style={{ boxShadow: 'var(--shadow-prominent)' }}
      >
        <div className="grid md:grid-cols-[0.95fr_1.15fr]">
          {/* Left Institutional Panel */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex flex-col justify-between overflow-hidden p-8 text-white sm:p-10"
            style={{ background: 'linear-gradient(145deg, #102238 0%, #172B45 55%, #1E3A5A 100%)' }}
          >
            <div aria-hidden className="pointer-events-none absolute inset-0 dot-grid-light opacity-65" />
            <div
              aria-hidden
              className="pointer-events-none absolute -bottom-16 -right-16 h-60 w-60 opacity-[0.14]"
              style={{ background: 'radial-gradient(circle, #279B91, transparent 65%)' }}
            />

            <div className="relative z-10">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/20 bg-[#356B9A] shadow-md">
                  <GraduationCap className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="text-base font-bold tracking-tight text-white">Smart Campus Hub</p>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-slate-300">
                    Academic ERP Platform
                  </p>
                </div>
              </div>

              <h2 className="mt-8 text-2xl font-bold leading-snug text-white">
                Unified access for students, faculty, and administration.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                Sign in with your institutional credentials. The portal routes your session directly to your authorized academic workspace.
              </p>

              <ul className="mt-7 space-y-3 text-xs text-slate-200">
                {[
                  'Attendance registers, timetables, and CBCS grade cards',
                  'Assignment submissions, notices, and campus events',
                  'Role-scoped API guards & live Socket.IO sync',
                ].map((item, idx) => (
                  <motion.li
                    key={item}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 + idx * 0.08 }}
                    className="flex items-start gap-2.5"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#89D4CD]" />
                    <span>{item}</span>
                  </motion.li>
                ))}
              </ul>
            </div>

            <div className="relative z-10 mt-8 flex items-center justify-between border-t border-white/15 pt-4 font-mono text-[11px] text-slate-300">
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#89D4CD]" />
                JWT Protected Session
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-400">
                <Radio className="h-3.5 w-3.5 text-[#7EB3DA]" />
                RBAC
              </span>
            </div>
          </motion.div>

          {/* Right Form Panel */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="p-7 sm:p-10 lg:p-12"
          >
            <div className="border-b border-[#E2E8F0] pb-5">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#356B9A]">
                Institutional Authentication
              </p>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#172B45]">Sign in to portal</h1>
              <p className="mt-1 text-sm text-[#64748B]">
                Enter your registered university email address and password.
              </p>
            </div>

            <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
              <div>
                <label
                  htmlFor="login-email"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#64748B]"
                >
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                  <input
                    id="login-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@campus.edu"
                    className="ent-input !pl-10"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#64748B]"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="ent-input !pl-10 !pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] transition-colors hover:text-[#172B45]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <label className="inline-flex cursor-pointer items-center gap-2 text-[#64748B]">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <span>Keep session active on this device</span>
                </label>
              </div>

              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-md bg-gradient-to-r from-[#172B45] to-[#2B5880] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:shadow-md disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Signing in...
                  </>
                ) : (
                  <>
                    <LogIn className="h-4 w-4" />
                    Sign In
                  </>
                )}
              </motion.button>
            </form>

            <div className="mt-6 border-t border-[#E2E8F0] pt-5 text-center text-xs text-[#64748B]">
              New to the campus portal?{' '}
              <Link to="/register" className="font-semibold text-[#356B9A] hover:underline">
                Create an academic account
              </Link>
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Footer note */}
      <p className="relative z-10 text-center font-mono text-[11px] text-[#64748B]">
        Smart Campus Hub · Authorized Institutional Access Only
      </p>
    </div>
  );
}
