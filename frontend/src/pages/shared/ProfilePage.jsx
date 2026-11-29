import { useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import {
  Activity,
  Camera,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Globe,
  Info,
  Key,
  Lock,
  LogIn,
  Settings,
  Shield,
  User,
  XCircle,
} from 'lucide-react';
import api from '../../services/api';
import { useAuthStore } from '../../store/authStore';
import { Button } from '../../components/ui/Button';
import { PageHeader } from '../../components/ui/PageHeader';

function passwordScore(pw) {
  let s = 0;
  if (pw.length >= 8) s += 1;
  if (pw.length >= 12) s += 1;
  if (/[A-Z]/.test(pw)) s += 1;
  if (/[0-9]/.test(pw)) s += 1;
  if (/[^A-Za-z0-9]/.test(pw)) s += 1;
  return Math.min(s, 4);
}

const PW_META = [
  { label: 'Very Weak', color: '#C74646' },
  { label: 'Weak', color: '#C74646' },
  { label: 'Fair', color: '#D69E36' },
  { label: 'Good', color: '#27845D' },
  { label: 'Strong', color: '#356B9A' },
];

const PW_REQS = [
  { label: 'At least 8 characters', test: (pw) => pw.length >= 8 },
  { label: 'At least 12 characters', test: (pw) => pw.length >= 12 },
  { label: 'One uppercase letter', test: (pw) => /[A-Z]/.test(pw) },
  { label: 'One number', test: (pw) => /[0-9]/.test(pw) },
  { label: 'One special character (!@#$...)', test: (pw) => /[^A-Za-z0-9]/.test(pw) },
];

function activityIcon(action = '') {
  if (action.includes('login')) {
    return { Icon: LogIn, cls: 'border-[#27845D]/30 bg-[#27845D]/10 text-[#27845D]' };
  }
  if (action.includes('password')) {
    return { Icon: Key, cls: 'border-[#D69E36]/30 bg-[#D69E36]/10 text-[#9A6E14]' };
  }
  if (action.includes('avatar')) {
    return { Icon: Camera, cls: 'border-[#356B9A]/30 bg-[#356B9A]/10 text-[#356B9A]' };
  }
  if (action.includes('profile')) {
    return { Icon: Settings, cls: 'border-[#172B45]/25 bg-[#172B45]/5 text-[#172B45]' };
  }
  return { Icon: Activity, cls: 'border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B]' };
}

function relativeTime(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}

export default function ProfilePage() {
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const role = user?.role;

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    specialization: '',
    currentPassword: '',
    newPassword: '',
  });
  const [activity, setActivity] = useState([]);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPw, setSavingPw] = useState(false);
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);

  useEffect(() => {
    if (user) {
      setForm((f) => ({
        ...f,
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        phone: user.phone || '',
        specialization: user.profile?.specialization || '',
      }));
    }
  }, [user]);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get('/users/activity');
        setActivity(data.activity || []);
      } catch {
        // Optional activity history
      }
    })();
  }, []);

  async function refreshMe() {
    const { data } = await api.get('/auth/me');
    setUser(data.user);
  }

  async function saveProfile(e) {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await api.patch('/users/profile', {
        firstName: form.firstName,
        lastName: form.lastName,
        phone: form.phone,
        specialization: role === 'faculty' ? form.specialization : undefined,
      });
      toast.success('Profile updated');
      await refreshMe();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSavingProfile(false);
    }
  }

  async function onAvatar(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('avatar', file);
    try {
      const { data } = await api.post('/users/avatar', fd);
      setUser(data.user);
      toast.success('Avatar updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      e.target.value = '';
    }
  }

  async function changePassword(e) {
    e.preventDefault();
    setSavingPw(true);
    try {
      await api.post('/users/change-password', {
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      toast.success('Password changed');
      setForm((f) => ({ ...f, currentPassword: '', newPassword: '' }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not change password');
    } finally {
      setSavingPw(false);
    }
  }

  const pwScore = useMemo(() => passwordScore(form.newPassword), [form.newPassword]);
  const pwMeta = PW_META[pwScore] || PW_META[0];

  const completionFields = [
    user?.firstName,
    user?.lastName,
    user?.phone,
    user?.avatarUrl,
    user?.profile?.specialization || user?.profile?.departmentName,
  ];
  const completionPct = Math.round(
    (completionFields.filter(Boolean).length / completionFields.length) * 100
  );

  const profileTags = [
    user?.profile?.departmentName,
    user?.profile?.studentCode && `Code: ${user.profile.studentCode}`,
    user?.profile?.employeeCode && `EMP: ${user.profile.employeeCode}`,
    user?.profile?.designation,
    user?.profile?.semester != null && `Sem ${user.profile.semester}`,
  ].filter(Boolean);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        eyebrow="Account Settings"
        title="Profile & Security"
        description="Manage your institutional identity, contact records, password, and recent login activity."
      />

      {/* Identity Overview Sheet */}
      <section className="overflow-hidden rounded-md border border-[#E2E8F0] bg-white">
        <div className="h-2 bg-[#172B45]" />
        <div className="p-6">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
              {/* Avatar */}
              <div className="flex flex-col items-center gap-2">
                <div className="relative h-20 w-20 overflow-hidden rounded-md border border-[#E2E8F0] bg-[#F8FAFC]">
                  {user?.avatarUrl ? (
                    <img
                      src={`${import.meta.env.VITE_API_BASE || ''}${user.avatarUrl}`}
                      alt={`${user.firstName || 'User'} avatar`}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[#94A3B8]">
                      <User className="h-9 w-9" />
                    </div>
                  )}
                </div>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-[11px] font-semibold text-[#172B45] hover:bg-white">
                  <Camera className="h-3 w-3 text-[#356B9A]" />
                  Upload Photo
                  <input type="file" accept="image/*" className="hidden" onChange={onAvatar} />
                </label>
              </div>

              {/* User Details */}
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-bold text-[#172B45]">
                    {user?.firstName} {user?.lastName}
                  </h2>
                  <span className="rounded border border-[#356B9A]/30 bg-[#356B9A]/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#356B9A]">
                    {user?.role}
                  </span>
                </div>

                <p className="mt-1 font-mono text-xs text-[#64748B]">{user?.email}</p>

                {user?.lastLoginAt && (
                  <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-[#64748B]">
                    <Clock className="h-3.5 w-3.5 text-[#356B9A]" />
                    Last login: <span className="font-mono">{new Date(user.lastLoginAt).toLocaleString()}</span>
                  </p>
                )}

                {profileTags.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {profileTags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 font-mono text-[11px] font-medium text-[#172B45]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Profile Completeness */}
            <div className="w-full shrink-0 rounded border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 sm:w-48">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#64748B]">Completeness</span>
                <span className="font-mono font-bold text-[#172B45] tabular-nums">{completionPct}%</span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                <div
                  className="h-full rounded-full bg-[#27845D] transition-all"
                  style={{ width: `${completionPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact & Academic Form */}
      <section className="rounded-md border border-[#E2E8F0] bg-white p-6">
        <div className="flex items-start gap-3 border-b border-[#E2E8F0] pb-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded border border-[#E2E8F0] bg-[#F8FAFC] text-[#172B45]">
            <User className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#172B45]">Contact & Academic Information</h2>
            <p className="text-xs text-[#64748B]">Update your name, contact number, and profile specialization.</p>
          </div>
        </div>

        <form className="mt-5 grid gap-4 sm:grid-cols-2" onSubmit={saveProfile}>
          <div>
            <label htmlFor="firstName" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              First Name
            </label>
            <input
              id="firstName"
              value={form.firstName}
              onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))}
            />
          </div>

          <div>
            <label htmlFor="lastName" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              Last Name
            </label>
            <input
              id="lastName"
              value={form.lastName}
              onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))}
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="phone" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              Phone Number
            </label>
            <input
              id="phone"
              value={form.phone}
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
            />
          </div>

          {role === 'faculty' && (
            <div className="sm:col-span-2">
              <label htmlFor="specialization" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Specialization / Research Focus
              </label>
              <input
                id="specialization"
                value={form.specialization}
                onChange={(e) => setForm((f) => ({ ...f, specialization: e.target.value }))}
              />
            </div>
          )}

          <div className="sm:col-span-2 flex justify-end border-t border-[#E2E8F0] pt-4">
            <Button type="submit" disabled={savingProfile}>
              <CheckCircle2 className="h-4 w-4" />
              {savingProfile ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </section>

      {/* Password & Security */}
      <section className="rounded-md border border-[#E2E8F0] bg-white p-6">
        <div className="flex items-start gap-3 border-b border-[#E2E8F0] pb-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded border border-[#E2E8F0] bg-[#F8FAFC] text-[#172B45]">
            <Shield className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#172B45]">Account Security</h2>
            <p className="text-xs text-[#64748B]">Change your portal password using a strong alphanumeric passphrase.</p>
          </div>
        </div>

        <form className="mt-5 grid gap-4 sm:grid-cols-2" onSubmit={changePassword}>
          <div>
            <label htmlFor="currentPassword" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              Current Password
            </label>
            <div className="relative">
              <input
                id="currentPassword"
                type={showCurrentPw ? 'text' : 'password'}
                value={form.currentPassword}
                onChange={(e) => setForm((f) => ({ ...f, currentPassword: e.target.value }))}
                className="!pr-10"
              />
              <button
                type="button"
                tabIndex={-1}
                onClick={() => setShowCurrentPw((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#172B45]"
              >
                {showCurrentPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="newPassword" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              New Password
            </label>
            <div className="relative">
              <input
                id="newPassword"
                type={showNewPw ? 'text' : 'password'}
                minLength={8}
                value={form.newPassword}
                onChange={(e) => setForm((f) => ({ ...f, newPassword: e.target.value }))}
                className="!pr-10"
              />
              <button
                type="button"
                tabIndex={-1}
                onClick={() => setShowNewPw((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#172B45]"
              >
                {showNewPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            {form.newPassword && (
              <div className="mt-3 space-y-2">
                <div className="flex gap-1">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className="h-1.5 flex-1 rounded-full bg-[#E2E8F0]"
                      style={{ backgroundColor: i <= pwScore ? pwMeta.color : undefined }}
                    />
                  ))}
                </div>
                <div className="flex items-center justify-between text-xs font-semibold" style={{ color: pwMeta.color }}>
                  <span>Strength: {pwMeta.label}</span>
                  <span className="font-mono">{pwScore}/4</span>
                </div>
                <div className="space-y-1">
                  {PW_REQS.map((req) => {
                    const met = req.test(form.newPassword);
                    return (
                      <div
                        key={req.label}
                        className={`flex items-center gap-2 text-xs ${
                          met ? 'text-[#27845D]' : 'text-[#64748B]'
                        }`}
                      >
                        {met ? (
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                        ) : (
                          <XCircle className="h-3.5 w-3.5 shrink-0 opacity-50" />
                        )}
                        <span>{req.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="sm:col-span-2 flex justify-end border-t border-[#E2E8F0] pt-4">
            <Button type="submit" disabled={savingPw}>
              <Lock className="h-4 w-4" />
              {savingPw ? 'Updating...' : 'Update Password'}
            </Button>
          </div>
        </form>

        <div className="mt-4 flex items-start gap-2.5 rounded border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs text-[#64748B]">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#356B9A]" />
          <span>
            Authentication uses signed browser JWT sessions. Changing your password updates credentials for
            future logins across sessions.
          </span>
        </div>
      </section>

      {/* Activity Timeline */}
      <section className="rounded-md border border-[#E2E8F0] bg-white p-6">
        <div className="flex items-start gap-3 border-b border-[#E2E8F0] pb-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded border border-[#E2E8F0] bg-[#F8FAFC] text-[#172B45]">
            <Activity className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#172B45]">Recent Account Activity</h2>
            <p className="text-xs text-[#64748B]">Chronological record of authentication and profile events.</p>
          </div>
        </div>

        {activity.length > 0 ? (
          <div className="mt-4 divide-y divide-[#E2E8F0]">
            {activity.map((a) => {
              const { Icon, cls } = activityIcon(a.action);
              return (
                <div
                  key={`${a.created_at}-${a.action}`}
                  className="flex items-center justify-between gap-4 py-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded border ${cls}`}>
                      <Icon className="h-3.5 w-3.5" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold capitalize text-[#172B45]">
                        {a.action.replace(/_/g, ' ')}
                      </p>
                      {a.ip && (
                        <p className="mt-0.5 flex items-center gap-1 font-mono text-[11px] text-[#64748B]">
                          <Globe className="h-3 w-3" />
                          {a.ip}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="shrink-0 text-right font-mono">
                    <p className="text-xs font-semibold text-[#172B45]">{relativeTime(a.created_at)}</p>
                    <p className="text-[11px] text-[#64748B]">
                      {new Date(a.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-10 text-center">
            <p className="text-sm font-semibold text-[#64748B]">No recent account events logged</p>
            <p className="mt-1 text-xs text-[#94A3B8]">
              Sign-ins and security updates will appear here automatically.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
