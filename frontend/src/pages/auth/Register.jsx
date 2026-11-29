import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-toastify';
import {
  ArrowLeft,
  BadgeCheck,
  BookOpen,
  Briefcase,
  Building2,
  CalendarDays,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Hash,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  User,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import api from '../../services/api';
import { useAuthStore } from '../../store/authStore';

function FieldLabel({ htmlFor, children }) {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#64748B]"
    >
      {children}
    </label>
  );
}

export default function Register() {
  const [role, setRole] = useState('student');
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [form, setForm] = useState({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    phone: '',
    studentCode: '',
    departmentId: '',
    semester: 1,
    enrollmentYear: new Date().getFullYear(),
    employeeCode: '',
    designation: 'Faculty',
  });

  const setAuth = useAuthStore((s) => s.setAuth);
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get('/departments');
        setDepartments(data.departments || []);
        if (data.departments?.[0]) {
          setForm((f) => ({ ...f, departmentId: String(data.departments[0].id) }));
        }
      } catch {
        toast.error('Could not load departments. Is the API running?');
      }
    })();
  }, []);

  function update(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        email: form.email,
        password: form.password,
        firstName: form.firstName,
        lastName: form.lastName,
        phone: form.phone || undefined,
        role,
        departmentId: Number(form.departmentId),
      };
      if (role === 'student') {
        payload.studentCode = form.studentCode;
        payload.semester = Number(form.semester);
        payload.enrollmentYear = Number(form.enrollmentYear);
      } else {
        payload.employeeCode = form.employeeCode;
        payload.designation = form.designation;
      }
      const { data } = await api.post('/auth/register', payload);
      setAuth(data.user, data.token);
      toast.success('Account created successfully!');
      navigate(role === 'faculty' ? '/faculty/dashboard' : '/student/dashboard', { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative min-h-screen bg-[#F3F5F9] px-4 py-6 sm:px-6 overflow-x-hidden">
      <div aria-hidden className="pointer-events-none fixed inset-0 dot-grid opacity-45" />

      {/* Top Navigation */}
      <div className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-md border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#172B45] shadow-card transition-all hover:border-[#CBD5E1] hover:bg-[#F6F7FA]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Home
        </Link>
        <div className="flex items-center gap-2 rounded-md border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs text-[#64748B] shadow-card">
          <span>Already registered?</span>
          <Link to="/login" className="font-semibold text-[#356B9A] hover:underline">
            Sign in
          </Link>
        </div>
      </div>

      {/* Main Split Registration Card */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 mx-auto my-6 max-w-5xl overflow-hidden rounded-xl border border-[#CBD5E1] bg-white"
        style={{ boxShadow: 'var(--shadow-prominent)' }}
      >
        <div className="grid lg:grid-cols-[0.78fr_1.22fr]">
          {/* Left Institutional Guide Panel */}
          <div
            className="relative flex flex-col justify-between overflow-hidden p-7 text-white sm:p-8"
            style={{ background: 'linear-gradient(155deg, #102238 0%, #172B45 55%, #1E3A5A 100%)' }}
          >
            <div aria-hidden className="pointer-events-none absolute inset-0 dot-grid-light opacity-60" />

            <div className="relative z-10">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/20 bg-[#356B9A] shadow-md">
                  <GraduationCap className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="text-base font-bold tracking-tight text-white">Smart Campus Hub</p>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-slate-300">
                    Enrollment Portal
                  </p>
                </div>
              </div>

              <h1 className="mt-7 text-xl font-bold leading-snug text-white">
                Create your institutional academic account.
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                Link your Student or Faculty identity directly to your academic department for immediate access to schedules, records, and notices.
              </p>

              <div className="mt-6 space-y-3">
                {[
                  { title: 'Role-Verified Access', desc: 'Dedicated Student or Faculty workspaces.' },
                  { title: 'Department Sync', desc: 'Timetables and subjects load automatically.' },
                  { title: 'Instant Activation', desc: 'Secure JWT session created upon signup.' },
                ].map((pt) => (
                  <div key={pt.title} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#89D4CD]" />
                    <div>
                      <p className="text-xs font-semibold text-white">{pt.title}</p>
                      <p className="text-[11px] text-slate-300">{pt.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative z-10 mt-8 flex items-center gap-2 border-t border-white/15 pt-4 font-mono text-[11px] text-slate-300">
              <ShieldCheck className="h-4 w-4 text-[#89D4CD]" />
              <span>Department-Linked Onboarding</span>
            </div>
          </div>

          {/* Right Form */}
          <div className="p-6 sm:p-8 lg:p-10">
            {/* Role Selector Cards */}
            <div className="mb-6">
              <FieldLabel>Select Account Role</FieldLabel>
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  {
                    id: 'student',
                    label: 'Student Account',
                    desc: 'Attendance, grades & assignments',
                    icon: BookOpen,
                    accent: '#279B91',
                  },
                  {
                    id: 'faculty',
                    label: 'Faculty Account',
                    desc: 'Roll call, marks entry & notices',
                    icon: UserCheck,
                    accent: '#356B9A',
                  },
                ].map((r) => {
                  const active = role === r.id;
                  const Icon = r.icon;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setRole(r.id)}
                      className={`flex items-start gap-3 rounded-lg border p-3.5 text-left transition-all ${
                        active
                          ? 'border-[#172B45] bg-[#EAF3FB]/60 shadow-sm ring-1 ring-[#172B45]'
                          : 'border-[#E2E8F0] bg-[#F6F7FA] hover:border-[#CBD5E1] hover:bg-white'
                      }`}
                    >
                      <div
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border"
                        style={{
                          backgroundColor: active ? r.accent : '#FFFFFF',
                          borderColor: active ? r.accent : '#E2E8F0',
                          color: active ? '#FFFFFF' : '#64748B',
                        }}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#172B45]">{r.label}</p>
                        <p className="text-[11px] text-[#64748B]">{r.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <form className="space-y-4" onSubmit={handleSubmit}>
              {/* Name */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <FieldLabel htmlFor="reg-fn">First Name</FieldLabel>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                    <input
                      id="reg-fn"
                      required
                      value={form.firstName}
                      onChange={(e) => update('firstName', e.target.value)}
                      placeholder="Yash"
                      className="ent-input !pl-10"
                    />
                  </div>
                </div>
                <div>
                  <FieldLabel htmlFor="reg-ln">Last Name</FieldLabel>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                    <input
                      id="reg-ln"
                      required
                      value={form.lastName}
                      onChange={(e) => update('lastName', e.target.value)}
                      placeholder="Sharma"
                      className="ent-input !pl-10"
                    />
                  </div>
                </div>
              </div>

              {/* Email & Password */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <FieldLabel htmlFor="reg-email">Institutional Email</FieldLabel>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                    <input
                      id="reg-email"
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => update('email', e.target.value)}
                      placeholder="you@campus.edu"
                      className="ent-input !pl-10"
                    />
                  </div>
                </div>

                <div>
                  <FieldLabel htmlFor="reg-password">Password</FieldLabel>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                    <input
                      id="reg-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      value={form.password}
                      onChange={(e) => update('password', e.target.value)}
                      placeholder="Min. 8 characters"
                      className="ent-input !pl-10 !pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#172B45]"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Phone & Department */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <FieldLabel htmlFor="reg-phone">
                    Phone Number <span className="font-normal normal-case text-[#94A3B8]">(optional)</span>
                  </FieldLabel>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                    <input
                      id="reg-phone"
                      value={form.phone}
                      onChange={(e) => update('phone', e.target.value)}
                      placeholder="+91 98765 43210"
                      className="ent-input !pl-10"
                    />
                  </div>
                </div>

                <div>
                  <FieldLabel htmlFor="reg-dept">Department</FieldLabel>
                  <div className="relative">
                    <Building2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                    <select
                      id="reg-dept"
                      required
                      value={form.departmentId}
                      onChange={(e) => update('departmentId', e.target.value)}
                      className="ent-select !pl-10"
                    >
                      {departments.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Role-specific fields */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={role}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="rounded-lg border border-[#E2E8F0] bg-[#F6F7FA] p-4"
                >
                  <p className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#356B9A]">
                    {role === 'student' ? 'Student Academic Record' : 'Faculty Appointment Details'}
                  </p>

                  {role === 'student' ? (
                    <div className="grid gap-4 sm:grid-cols-3">
                      <div>
                        <FieldLabel htmlFor="reg-scode">Student Code</FieldLabel>
                        <div className="relative">
                          <Hash className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                          <input
                            id="reg-scode"
                            required
                            value={form.studentCode}
                            onChange={(e) => update('studentCode', e.target.value)}
                            placeholder="SCH2024001"
                            className="ent-input font-mono !pl-10"
                          />
                        </div>
                      </div>
                      <div>
                        <FieldLabel htmlFor="reg-sem">Semester</FieldLabel>
                        <div className="relative">
                          <BookOpen className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                          <input
                            id="reg-sem"
                            type="number"
                            min={1}
                            max={12}
                            value={form.semester}
                            onChange={(e) => update('semester', e.target.value)}
                            className="ent-input font-mono !pl-10"
                          />
                        </div>
                      </div>
                      <div>
                        <FieldLabel htmlFor="reg-year">Enrollment Year</FieldLabel>
                        <div className="relative">
                          <CalendarDays className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                          <input
                            id="reg-year"
                            type="number"
                            value={form.enrollmentYear}
                            onChange={(e) => update('enrollmentYear', e.target.value)}
                            className="ent-input font-mono !pl-10"
                          />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <FieldLabel htmlFor="reg-ecode">Employee Code</FieldLabel>
                        <div className="relative">
                          <BadgeCheck className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                          <input
                            id="reg-ecode"
                            required
                            value={form.employeeCode}
                            onChange={(e) => update('employeeCode', e.target.value)}
                            placeholder="EMP2024001"
                            className="ent-input font-mono !pl-10"
                          />
                        </div>
                      </div>
                      <div>
                        <FieldLabel htmlFor="reg-desig">Designation</FieldLabel>
                        <div className="relative">
                          <Briefcase className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                          <input
                            id="reg-desig"
                            value={form.designation}
                            onChange={(e) => update('designation', e.target.value)}
                            placeholder="Assistant Professor"
                            className="ent-input !pl-10"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              <div className="pt-2">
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
                      Creating Account...
                    </>
                  ) : (
                    <>
                      <UserPlus className="h-4 w-4" />
                      Create Account
                    </>
                  )}
                </motion.button>
              </div>
            </form>

            <p className="mt-5 border-t border-[#E2E8F0] pt-4 text-center text-xs text-[#64748B]">
              Already have access?{' '}
              <Link to="/login" className="font-semibold text-[#356B9A] hover:underline">
                Sign in to portal
              </Link>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
