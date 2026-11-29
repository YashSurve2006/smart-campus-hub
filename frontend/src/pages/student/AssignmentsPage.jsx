import { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { Search, Filter, FileText, Upload, Clock, Calendar } from 'lucide-react';
import {
  getAssignments,
  getStudentSubmission,
  submitAssignment,
} from '../../services/assignmentsApi';
import { PageHeader } from '../../components/ui/PageHeader';
import { GlassCard } from '../../components/ui/GlassCard';
import { Button } from '../../components/ui/Button';
import { Skeleton } from '../../components/ui/Skeleton';
import { Modal } from '../../components/ui/Modal';
import { EmptyState } from '../../components/ui/EmptyState';
import { AssignmentStatusBadge } from '../../components/assignments/AssignmentStatusBadge';

const statuses = [
  { id: '', label: 'All Statuses' },
  { id: 'published', label: 'Published' },
  { id: 'active', label: 'Active' },
  { id: 'expired', label: 'Expired' },
];

export default function AssignmentsPage() {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [detail, setDetail] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submissionFiles, setSubmissionFiles] = useState([]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAssignments({ search, status: statusFilter || undefined });
      setAssignments(res.data || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load assignments');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    const t = setTimeout(load, search ? 200 : 0);
    return () => clearTimeout(t);
  }, [load]);

  const handleSubmit = async (assignmentId) => {
    if (submissionFiles.length === 0) {
      toast.error('Please select files to upload');
      return;
    }

    setSubmitting(true);
    try {
      await submitAssignment(assignmentId, submissionFiles);
      toast.success('Assignment submitted successfully');
      setSubmissionFiles([]);
      load();
      setDetail(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit assignment');
    } finally {
      setSubmitting(false);
    }
  };

  const openDetail = async (assignment) => {
    setDetail(assignment);
    setSubmissionFiles([]);
    try {
      const submissionRes = await getStudentSubmission(assignment.id);
      if (submissionRes.data) {
        setDetail({ ...assignment, submission: submissionRes.data });
      }
    } catch {
      // No submission yet
    }
  };

  const isOverdue = (dueDate) => new Date(dueDate) < new Date();

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumb="Student · Coursework"
        title="Assignments"
        subtitle="Review active coursework briefs, submit deliverables, and check faculty grades."
      />

      <div className="flex flex-col gap-3 rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-card sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search assignments…"
            className="ent-input pl-9"
          />
        </div>
        <div className="flex items-center gap-2 sm:w-52">
          <Filter className="h-4 w-4 shrink-0 text-[#64748B]" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="ent-select"
          >
            {statuses.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-40" />
          <Skeleton className="h-40" />
        </div>
      ) : assignments.length ? (
        <div className="grid gap-4 md:grid-cols-2">
          {assignments.map((a) => (
            <GlassCard
              key={a.id}
              variant="interactive"
              role="button"
              tabIndex={0}
              onClick={() => openDetail(a)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') openDetail(a);
              }}
              className="p-5"
            >
              <div className="mb-2.5 flex flex-wrap items-center gap-2">
                <AssignmentStatusBadge status={a.status} />
                {a.submission && <span className="status-success uppercase">Submitted</span>}
                {isOverdue(a.due_date) && !a.submission && (
                  <span className="status-danger uppercase">Overdue</span>
                )}
              </div>
              <h2 className="text-base font-semibold text-[#172B45]">{a.title}</h2>
              <p className="mt-1 line-clamp-2 text-sm text-[#475569]">{a.description}</p>
              <div className="mt-3 flex flex-wrap items-center gap-4 border-t border-[#F1F5F9] pt-2.5 font-mono text-xs text-[#64748B]">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" />
                  Due: {new Date(a.due_date).toLocaleString()}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <FileText className="h-3.5 w-3.5" />
                  Max: {a.max_marks} marks
                </span>
              </div>
            </GlassCard>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={FileText}
          title="No assignments found"
          description="No assignments match your current search or status filter."
        />
      )}

      <Modal
        open={!!detail}
        onClose={() => setDetail(null)}
        title={detail?.title || ''}
        size="lg"
      >
        {detail && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <AssignmentStatusBadge status={detail.status} />
              {detail.submission?.status === 'graded' && (
                <span className="status-success font-mono">
                  Graded: {detail.submission.marks_obtained}/{detail.max_marks}
                </span>
              )}
            </div>

            <div className="flex flex-wrap gap-4 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-3 font-mono text-xs text-[#475569]">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-[#356B9A]" />
                Due: {new Date(detail.due_date).toLocaleString()}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <FileText className="h-3.5 w-3.5 text-[#356B9A]" />
                Max Marks: {detail.max_marks}
              </span>
            </div>

            <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#172B45]">
              {detail.description}
            </p>

            {detail.submission && (
              <div className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                  Your Submission
                </p>
                <p className="text-sm text-[#172B45]">
                  Status:{' '}
                  <span className="font-semibold capitalize">
                    {detail.submission.status.replace('_', ' ')}
                  </span>
                </p>
                {detail.submission.marks_obtained !== null && (
                  <p className="mt-1 font-mono text-sm font-semibold text-[#27845D]">
                    Marks: {detail.submission.marks_obtained} / {detail.max_marks}
                  </p>
                )}
                {detail.submission.remarks && (
                  <p className="mt-1 text-sm text-[#475569]">
                    Faculty Remarks: {detail.submission.remarks}
                  </p>
                )}
              </div>
            )}

            {(!detail.submission || detail.status === 'active') && (
              <div className="border-t border-[#E2E8F0] pt-4">
                <label className="ent-label">Upload Submission Files (.pdf, .doc, .docx, .zip)</label>
                <input
                  type="file"
                  multiple
                  accept=".pdf,.doc,.docx,.zip"
                  onChange={(e) => setSubmissionFiles([...(e.target.files || [])])}
                  className="w-full text-sm"
                />
                <div className="mt-4 flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setDetail(null)}>
                    Close
                  </Button>
                  <Button
                    icon={Upload}
                    loading={submitting}
                    onClick={() => handleSubmit(detail.id)}
                    disabled={submitting || submissionFiles.length === 0}
                  >
                    Submit Assignment
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
