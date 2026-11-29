import { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';
import {
  Search,
  Filter,
  Plus,
  Edit,
  Trash2,
  Eye,
  CheckCircle,
  XCircle,
  FileText,
  Clock,
  AlertTriangle,
  Users,
} from 'lucide-react';
import {
  getAssignments,
  createAssignment,
  updateAssignment,
  deleteAssignment,
  publishAssignment,
  closeAssignment,
  getAssignmentSubmissions,
  gradeSubmission,
} from '../../services/assignmentsApi';
import { PageHeader } from '../../components/ui/PageHeader';
import { GlassCard } from '../../components/ui/GlassCard';
import { Button } from '../../components/ui/Button';
import { Skeleton } from '../../components/ui/Skeleton';
import { Modal } from '../../components/ui/Modal';
import { EmptyState } from '../../components/ui/EmptyState';
import { AssignmentStatusBadge } from '../../components/assignments/AssignmentStatusBadge';
import { AssignmentFormModal } from '../../components/assignments/AssignmentFormModal';

const statuses = [
  { id: '', label: 'All Statuses' },
  { id: 'draft', label: 'Draft' },
  { id: 'published', label: 'Published' },
  { id: 'active', label: 'Active' },
  { id: 'expired', label: 'Expired' },
  { id: 'closed', label: 'Closed' },
];

function getDeadlineUrgency(dueDate) {
  const now = new Date();
  const due = new Date(dueDate);
  const diffMs = due - now;
  const diffHrs = diffMs / (1000 * 60 * 60);
  if (diffMs < 0) return { label: 'Overdue', cls: 'text-[#C74646] bg-[#FBEFEF] border-[#EBBDBD]', icon: AlertTriangle };
  if (diffHrs < 24) return { label: 'Due Today', cls: 'text-[#9A6B16] bg-[#FDF6E9] border-[#F0D9A8]', icon: Clock };
  if (diffHrs < 72) return { label: 'Due Soon', cls: 'text-[#D69E36] bg-[#FDF6E9] border-[#F0D9A8]', icon: Clock };
  return null;
}

function AssignmentCard({ assignment: a, onEdit, onDelete, onPublish, onClose, onViewSubmissions, index }) {
  const urgency = getDeadlineUrgency(a.due_date);
  const UrgencyIcon = urgency?.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.06 }}
      whileHover={{ y: -2 }}
    >
      <GlassCard className="flex flex-col justify-between overflow-hidden transition-shadow hover:shadow-elevated">
        {/* Urgency stripe */}
        {urgency && (
          <div className={`flex items-center gap-2 border-b px-4 py-2 ${urgency.cls}`}>
            {UrgencyIcon && <UrgencyIcon className="h-3.5 w-3.5" />}
            <span className="text-xs font-semibold">{urgency.label}</span>
          </div>
        )}

        <div className="p-5">
          {/* Status + Submission badge row */}
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <AssignmentStatusBadge status={a.status} />
            {a.submission_count > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#C5D9EB] bg-[#EAF3FB] px-2 py-0.5 font-mono text-xs font-semibold text-[#356B9A]">
                <Users className="h-3 w-3" />
                {a.submission_count} submission{a.submission_count !== 1 ? 's' : ''}
              </span>
            )}
          </div>

          <h2 className="text-base font-semibold text-[#172B45] leading-snug">{a.title}</h2>
          <p className="mt-1.5 line-clamp-2 text-sm text-[#475569]">{a.description}</p>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 font-mono text-xs text-[#64748B]">
              <Clock className="h-3.5 w-3.5" />
              Due: {new Date(a.due_date).toLocaleString()}
            </div>
            <span className="rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 font-mono text-xs text-[#172B45]">
              Max: {a.max_marks} marks
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-2 border-t border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3">
          <Button size="xs" variant="outline" icon={Eye} onClick={() => onViewSubmissions(a)}>
            Submissions
          </Button>
          {a.status === 'draft' && (
            <Button size="xs" variant="secondary" icon={CheckCircle} onClick={() => onPublish(a, true)}>
              Publish
            </Button>
          )}
          {(a.status === 'published' || a.status === 'active') && (
            <>
              <Button size="xs" variant="outline" icon={XCircle} onClick={() => onPublish(a, false)}>
                Unpublish
              </Button>
              <Button size="xs" variant="outline" onClick={() => onClose(a)}>
                Close
              </Button>
            </>
          )}
          <Button size="xs" variant="ghost" icon={Edit} onClick={() => onEdit(a)}>Edit</Button>
          <Button size="xs" variant="danger" icon={Trash2} onClick={() => onDelete(a.id)}>Delete</Button>
        </div>
      </GlassCard>
    </motion.div>
  );
}

export default function FacultyAssignmentsPage() {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [editAssignment, setEditAssignment] = useState(null);
  const [submissionsModal, setSubmissionsModal] = useState(null);
  const [gradingSubmission, setGradingSubmission] = useState(null);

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

  const handleCreate = async (data) => {
    const response = await createAssignment(data);
    load();
    return response.data;
  };

  const handleUpdate = async (data) => {
    await updateAssignment(editAssignment.id, data);
    setEditAssignment(null);
    load();
  };

  const handleDelete = async (assignmentId) => {
    if (!confirm('Are you sure you want to delete this assignment?')) return;
    await deleteAssignment(assignmentId);
    toast.success('Assignment deleted');
    load();
  };

  const handlePublish = async (assignment, publish) => {
    await publishAssignment(assignment.id, publish);
    toast.success(`Assignment ${publish ? 'published' : 'unpublished'}`);
    load();
  };

  const handleClose = async (assignment) => {
    await closeAssignment(assignment.id);
    toast.success('Assignment closed');
    load();
  };

  const openSubmissions = async (assignment) => {
    try {
      const res = await getAssignmentSubmissions(assignment.id);
      setSubmissionsModal({ ...assignment, submissions: res.data || [] });
    } catch {
      toast.error('Failed to load submissions');
    }
  };

  const handleGrade = async () => {
    if (!gradingSubmission) return;
    try {
      await gradeSubmission(gradingSubmission.id, {
        marksObtained: gradingSubmission.marks,
        remarks: gradingSubmission.remarks,
      });
      toast.success('Submission graded');
      setGradingSubmission(null);
      if (submissionsModal) openSubmissions(submissionsModal);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save grade');
    }
  };

  const draftCount = assignments.filter((a) => a.status === 'draft').length;
  const activeCount = assignments.filter((a) => a.status === 'active' || a.status === 'published').length;
  const totalSubs = assignments.reduce((sum, a) => sum + (a.submission_count || 0), 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >
      <PageHeader
        breadcrumb="Faculty · Coursework"
        title="Assignment Management"
        subtitle="Create coursework tasks, attach reference files, publish deadlines, and grade student submissions."
        actions={
          <Button size="sm" icon={Plus} onClick={() => setCreateOpen(true)}>
            New Assignment
          </Button>
        }
      />

      {/* Quick Stats Strip */}
      {!loading && assignments.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Active / Published', value: activeCount, color: '#356B9A', bg: '#EAF3FB' },
            { label: 'Drafts', value: draftCount, color: '#D69E36', bg: '#FDF6E9' },
            { label: 'Total Submissions', value: totalSubs, color: '#279B91', bg: '#EAF6F4' },
          ].map((s) => (
            <div key={s.label} className="rounded-xl border border-[#E2E8F0] bg-white px-4 py-3 shadow-card">
              <p className="font-mono text-2xl font-bold" style={{ color: s.color }}>{s.value}</p>
              <p className="text-xs text-[#64748B]">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Filter Bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-card sm:flex-row sm:items-center">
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
              <option key={s.id} value={s.id}>{s.label}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-44" />
          <Skeleton className="h-44" />
        </div>
      ) : assignments.length ? (
        <div className="grid gap-4 md:grid-cols-2">
          {assignments.map((a, i) => (
            <AssignmentCard
              key={a.id}
              assignment={a}
              index={i}
              onEdit={setEditAssignment}
              onDelete={handleDelete}
              onPublish={handlePublish}
              onClose={handleClose}
              onViewSubmissions={openSubmissions}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={FileText}
          title="No assignments found"
          description="Create your first assignment or adjust your status filter."
        />
      )}

      <AssignmentFormModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onSubmit={handleCreate}
      />

      <AssignmentFormModal
        open={!!editAssignment}
        initialData={editAssignment}
        onClose={() => setEditAssignment(null)}
        onSubmit={handleUpdate}
      />

      {/* Submissions Modal */}
      <Modal
        open={!!submissionsModal}
        onClose={() => setSubmissionsModal(null)}
        title={`Submissions: ${submissionsModal?.title || ''}`}
        size="xl"
      >
        {submissionsModal && (
          <div className="space-y-3">
            {submissionsModal.submissions.length === 0 ? (
              <p className="py-8 text-center text-sm text-[#64748B]">No submissions received yet.</p>
            ) : (
              submissionsModal.submissions.map((sub) => (
                <div
                  key={sub.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#172B45]">
                      {sub.student_first_name} {sub.student_last_name}
                      {sub.student_code && (
                        <span className="ml-2 font-mono text-xs font-normal text-[#64748B]">
                          ({sub.student_code})
                        </span>
                      )}
                    </p>
                    <p className="mt-0.5 text-xs text-[#64748B]">
                      Status: <span className="font-medium capitalize text-[#172B45]">{sub.status.replace('_', ' ')}</span>
                      {sub.graded_at && ` · Graded ${new Date(sub.graded_at).toLocaleString()}`}
                    </p>
                    {sub.marks_obtained !== null && (
                      <p className="mt-1 font-mono text-xs font-semibold text-[#27845D]">
                        Marks: {sub.marks_obtained} / {submissionsModal.max_marks}
                      </p>
                    )}
                  </div>
                  <Button
                    size="xs"
                    variant="primary"
                    onClick={() =>
                      setGradingSubmission({
                        ...sub,
                        marks: sub.marks_obtained ?? '',
                        remarks: sub.remarks || '',
                      })
                    }
                  >
                    Grade Submission
                  </Button>
                </div>
              ))
            )}
          </div>
        )}
      </Modal>

      {/* Grade Modal */}
      <Modal
        open={!!gradingSubmission}
        onClose={() => setGradingSubmission(null)}
        title="Grade Student Submission"
      >
        {gradingSubmission && (
          <div className="space-y-4">
            <div>
              <label className="ent-label">
                Marks Obtained (Max {submissionsModal?.max_marks || 100})
              </label>
              <input
                type="number"
                min="0"
                max={submissionsModal?.max_marks || 100}
                value={gradingSubmission.marks}
                onChange={(e) =>
                  setGradingSubmission((s) => ({ ...s, marks: Number(e.target.value) }))
                }
                className="ent-input font-mono"
              />
            </div>
            <div>
              <label className="ent-label">Evaluation Remarks (optional)</label>
              <textarea
                value={gradingSubmission.remarks}
                onChange={(e) =>
                  setGradingSubmission((s) => ({ ...s, remarks: e.target.value }))
                }
                rows={3}
                className="ent-textarea"
              />
            </div>
            <div className="flex justify-end gap-2 border-t border-[#E2E8F0] pt-3">
              <Button variant="outline" onClick={() => setGradingSubmission(null)}>Cancel</Button>
              <Button onClick={handleGrade}>Save Grade</Button>
            </div>
          </div>
        )}
      </Modal>
    </motion.div>
  );
}
