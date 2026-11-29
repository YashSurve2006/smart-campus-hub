import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import {
  Building2,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageSquareText,
  Phone,
  Send,
} from 'lucide-react';

const ENQUIRY_TYPES = [
  'General Enquiry',
  'Department Onboarding',
  'Faculty Access',
  'Technical Support',
  'Academic Demo',
];

const SUPPORT_SCOPE = [
  'Role onboarding & account setup assistance',
  'Department, course, and timetable structuring',
  'CSV student bulk import & marksheet verification',
  'Attendance workflows & CBCS grading enquiries',
];

export default function Contact() {
  const [selectedType, setSelectedType] = useState(ENQUIRY_TYPES[0]);
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 600));
    toast.success('Enquiry recorded. Our campus support desk will follow up.');
    setSent(true);
    setSubmitting(false);
  }

  function resetForm() {
    setForm({ name: '', email: '', subject: '', message: '' });
    setSelectedType(ENQUIRY_TYPES[0]);
    setSent(false);
  }

  return (
    <div className="min-h-screen bg-[#F3F5F9] text-[#172B45]">
      {/* Header */}
      <section
        className="relative overflow-hidden text-white"
        style={{ background: 'linear-gradient(135deg, #102238 0%, #172B45 55%, #1E3A5A 100%)' }}
      >
        <div aria-hidden className="pointer-events-none absolute inset-0 dot-grid-light opacity-65" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[#7EB3DA]">
              Campus Support & Administration Desk
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Contact Smart Campus Hub
            </h1>
            <p className="mt-3 max-w-2xl text-base text-slate-300">
              Reach out for academic onboarding, portal access support, technical queries, or institutional
              walkthrough requests.
            </p>
          </motion.div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          {/* Left: Official Contact Information */}
          <div className="space-y-5">
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-card">
              <div className="flex items-center gap-3 border-b border-[#E2E8F0] pb-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#C5D9EB] bg-[#EAF3FB] text-[#356B9A]">
                  <MessageSquareText className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#172B45]">Direct Channels</h2>
                  <p className="text-xs text-[#64748B]">Mon – Sat, Academic Administrative Hours</p>
                </div>
              </div>

              <div className="mt-4 divide-y divide-[#E2E8F0]">
                <a
                  href="mailto:support@smartcampushub.com"
                  className="flex items-start gap-3 py-3.5 transition-colors hover:text-[#356B9A]"
                >
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#356B9A]" />
                  <div>
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                      Email
                    </p>
                    <p className="text-sm font-semibold text-[#172B45]">support@smartcampushub.com</p>
                  </div>
                </a>

                <a
                  href="tel:+918850706982"
                  className="flex items-start gap-3 py-3.5 transition-colors hover:text-[#356B9A]"
                >
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#356B9A]" />
                  <div>
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                      Telephone
                    </p>
                    <p className="font-mono text-sm font-semibold text-[#172B45]">+91 8850706982</p>
                  </div>
                </a>

                <div className="flex items-start gap-3 py-3.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#356B9A]" />
                  <div>
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                      Office Location
                    </p>
                    <p className="text-sm font-semibold text-[#172B45]">
                      Smart Campus Administration Block, Mumbai
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 pt-3.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#356B9A]" />
                  <div>
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                      Desk Hours
                    </p>
                    <p className="text-sm text-[#172B45]">09:00 AM – 05:30 PM IST</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-card">
              <div className="flex items-center gap-2.5 border-b border-[#E2E8F0] pb-3.5">
                <Building2 className="h-4 w-4 text-[#172B45]" />
                <h2 className="text-sm font-bold text-[#172B45]">What We Can Assist With</h2>
              </div>
              <ul className="mt-4 space-y-2.5">
                {SUPPORT_SCOPE.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-[#475569]">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#27845D]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-5 border-t border-[#E2E8F0] pt-4 text-xs text-[#64748B]">
                Already have institutional credentials?{' '}
                <Link to="/login" className="font-semibold text-[#356B9A] hover:underline">
                  Sign in to your portal
                </Link>
              </div>
            </div>
          </div>

          {/* Right: Enquiry Form */}
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-elevated sm:p-8">
            <div className="border-b border-[#E2E8F0] pb-4">
              <h2 className="text-xl font-bold text-[#172B45]">Submit an Enquiry</h2>
              <p className="mt-1 text-sm text-[#64748B]">
                Complete the fields below and select a category to route your message appropriately.
              </p>
            </div>

            {sent ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                className="py-12 text-center"
              >
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[#B7DFCC] bg-[#EBF5F0] text-[#27845D]">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-[#172B45]">Enquiry Submitted</h3>
                <p className="mx-auto mt-1.5 max-w-sm text-sm text-[#64748B]">
                  Thank you, <span className="font-semibold text-[#172B45]">{form.name || 'visitor'}</span>.
                  Your <span className="font-medium">{selectedType}</span> request has been noted.
                </p>
                <button
                  type="button"
                  onClick={resetForm}
                  className="mt-6 rounded-md border border-[#E2E8F0] bg-[#F6F7FA] px-4 py-2 text-sm font-semibold text-[#172B45] hover:bg-white"
                >
                  Send another message
                </button>
              </motion.div>
            ) : (
              <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#64748B]"
                    >
                      Full Name <span className="text-[#C74646]">*</span>
                    </label>
                    <input
                      id="contact-name"
                      required
                      value={form.name}
                      onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                      placeholder="e.g. Dr. Ananya Kulkarni"
                      className="ent-input"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#64748B]"
                    >
                      Email Address <span className="text-[#C74646]">*</span>
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                      placeholder="name@campus.edu"
                      className="ent-input"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#64748B]"
                  >
                    Subject <span className="text-[#C74646]">*</span>
                  </label>
                  <input
                    id="contact-subject"
                    required
                    value={form.subject}
                    onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
                    placeholder="e.g. Department timetable & attendance query"
                    className="ent-input"
                  />
                </div>

                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                    Enquiry Category
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {ENQUIRY_TYPES.map((type) => {
                      const active = selectedType === type;
                      return (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setSelectedType(type)}
                          className={`rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors ${
                            active
                              ? 'border-[#172B45] bg-[#172B45] text-white'
                              : 'border-[#E2E8F0] bg-[#F6F7FA] text-[#64748B] hover:border-[#CBD5E1] hover:text-[#172B45]'
                          }`}
                        >
                          {type}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-msg"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#64748B]"
                  >
                    Message <span className="text-[#C74646]">*</span>
                  </label>
                  <textarea
                    id="contact-msg"
                    rows={5}
                    required
                    value={form.message}
                    onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                    placeholder="Describe your institutional question or request..."
                    className="ent-textarea"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-gradient-to-r from-[#172B45] to-[#2B5880] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:shadow-md disabled:opacity-60 sm:w-auto"
                >
                  <Send className="h-4 w-4" />
                  {submitting ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
