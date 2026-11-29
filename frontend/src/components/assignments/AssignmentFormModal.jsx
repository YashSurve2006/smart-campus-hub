import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';

export function AssignmentFormModal({ open, onClose, initialData = null, onSubmit }) {
  const [loading, setLoading] = useState(false);
  const [files, setFiles] = useState([]);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    subjectId: '',
    departmentId: '',
    semester: '',
    dueDate: '',
    maxMarks: 100,
    allowLateSubmissions: true,
    latePenaltyPercent: '',
  });

  useEffect(() => {
    setFormData({
      title: initialData?.title || '',
      description: initialData?.description || '',
      subjectId: initialData?.subject_id || '',
      departmentId: initialData?.department_id || '',
      semester: initialData?.semester || '',
      dueDate: initialData?.due_date
        ? new Date(initialData.due_date).toISOString().slice(0, 16)
        : '',
      maxMarks: initialData?.max_marks || 100,
      allowLateSubmissions: initialData?.allow_late_submissions ?? true,
      latePenaltyPercent: initialData?.late_penalty_percent ?? '',
    });
    setFiles([]);
  }, [initialData, open]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const createdAssignment = await onSubmit(formData);
      if (files.length > 0 && createdAssignment?.id) {
        const { uploadAssignmentFiles } = await import('../../services/assignmentsApi');
        await uploadAssignmentFiles(createdAssignment.id, files);
      }
      toast.success(initialData ? 'Assignment updated' : 'Assignment created');
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initialData ? 'Edit Assignment' : 'Create Assignment'}
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="ent-label">Title</label>
          <input
            required
            type="text"
            value={formData.title}
            onChange={(e) => setFormData((d) => ({ ...d, title: e.target.value }))}
            className="ent-input"
            placeholder="e.g., Database Normalization Lab 3"
          />
        </div>

        <div>
          <label className="ent-label">Description & Instructions</label>
          <textarea
            required
            value={formData.description}
            onChange={(e) => setFormData((d) => ({ ...d, description: e.target.value }))}
            rows={4}
            className="ent-textarea"
            placeholder="Provide clear instructions, deliverables, and evaluation criteria..."
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="ent-label">Department ID</label>
            <input
              required
              type="number"
              min="1"
              value={formData.departmentId}
              onChange={(e) => setFormData((d) => ({ ...d, departmentId: Number(e.target.value) }))}
              className="ent-input font-mono"
            />
          </div>
          <div>
            <label className="ent-label">Semester</label>
            <input
              required
              type="number"
              min="1"
              max="12"
              value={formData.semester}
              onChange={(e) => setFormData((d) => ({ ...d, semester: Number(e.target.value) }))}
              className="ent-input font-mono"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="ent-label">Subject ID</label>
            <input
              required
              type="number"
              min="1"
              value={formData.subjectId}
              onChange={(e) => setFormData((d) => ({ ...d, subjectId: Number(e.target.value) }))}
              className="ent-input font-mono"
            />
          </div>
          <div>
            <label className="ent-label">Maximum Marks</label>
            <input
              type="number"
              min="1"
              value={formData.maxMarks}
              onChange={(e) => setFormData((d) => ({ ...d, maxMarks: Number(e.target.value) }))}
              className="ent-input font-mono"
            />
          </div>
        </div>

        <div>
          <label className="ent-label">Due Date & Time</label>
          <input
            required
            type="datetime-local"
            value={formData.dueDate}
            onChange={(e) => setFormData((d) => ({ ...d, dueDate: e.target.value }))}
            className="ent-input font-mono"
          />
        </div>

        <div>
          <label className="ent-label">Attachments (PDF, DOC, DOCX, ZIP)</label>
          <input
            type="file"
            multiple
            accept=".pdf,.doc,.docx,.zip"
            onChange={(e) => setFiles([...(e.target.files || [])])}
            className="w-full text-sm"
          />
          {files.length > 0 && (
            <p className="mt-1.5 font-mono text-xs text-[#64748B]">
              {files.length} file{files.length > 1 ? 's' : ''} selected
            </p>
          )}
        </div>

        <div className="flex items-center gap-2">
          <input
            id="allowLate"
            type="checkbox"
            checked={Boolean(formData.allowLateSubmissions)}
            onChange={(e) => setFormData((d) => ({ ...d, allowLateSubmissions: e.target.checked }))}
          />
          <label htmlFor="allowLate" className="text-sm text-[#172B45]">
            Allow late submissions
          </label>
        </div>

        {formData.allowLateSubmissions && (
          <div>
            <label className="ent-label">Late Penalty (%)</label>
            <input
              type="number"
              min="0"
              max="100"
              value={formData.latePenaltyPercent}
              onChange={(e) =>
                setFormData((d) => ({
                  ...d,
                  latePenaltyPercent: e.target.value ? Number(e.target.value) : '',
                }))
              }
              className="ent-input font-mono"
            />
          </div>
        )}

        <div className="flex justify-end gap-2 border-t border-[#E2E8F0] pt-4">
          <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            {initialData ? 'Save Changes' : 'Create Assignment'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
