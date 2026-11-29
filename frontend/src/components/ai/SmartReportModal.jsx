import { useEffect, useState } from 'react';
import { X, Download, FileText, Loader2, CheckCircle2 } from 'lucide-react';
import { generateAIReport } from '../../services/aiAnalyticsApi';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

function downloadPdfBlob(blob, filename) {
  const url = window.URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.URL.revokeObjectURL(url);
}

function generatePDF({ report, type, departmentName, semester }) {
  const doc = new jsPDF({ orientation: 'portrait', format: 'a4' });
  const pw = doc.internal.pageSize.getWidth();

  doc.setFillColor(23, 43, 69); // #172B45 Navy
  doc.rect(0, 0, pw, 36, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text('SMART CAMPUS HUB — INSTITUTIONAL ACADEMIC INTELLIGENCE', pw / 2, 13, { align: 'center' });
  doc.setFontSize(15);
  doc.text(type === 'moderation' ? 'Moderation Report' : 'Analytics Summary Report', pw / 2, 24, { align: 'center' });
  doc.setTextColor(203, 213, 225);
  doc.setFontSize(8);
  doc.text(
    `Department: ${departmentName || 'All'} | Semester: ${semester} | Generated: ${new Date().toLocaleString()}`,
    pw / 2,
    31,
    { align: 'center' }
  );

  let y = 46;

  if (type === 'moderation' && report?.moderationCandidates?.length) {
    doc.setFillColor(244, 246, 248);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(12, y, pw - 24, 22, 2, 2, 'FD');
    doc.setTextColor(23, 43, 69);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text('MODERATION SUMMARY', 16, y + 8);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    const s = report.summary || {};
    doc.text(
      `Total Subjects: ${s.totalSubjects || 0}  |  Needing Moderation: ${s.subjectsNeedingModeration || 0}  |  Urgent: ${s.urgentCases || 0}  |  Suggested Grace: ${s.recommendedGraceRange || 'N/A'}`,
      16,
      y + 16
    );
    y += 30;

    const tableRows = report.moderationCandidates.map((c) => [
      c.code,
      c.name?.slice(0, 24),
      `${c.avgPercentage}%`,
      `${c.failRate}%`,
      `${c.failCount}/${c.totalEntries}`,
      c.moderationUrgency?.toUpperCase() || 'NONE',
      `+${c.graceSuggestion?.graceMarks || 0}`,
    ]);

    autoTable(doc, {
      startY: y,
      head: [['Code', 'Subject', 'Avg %', 'Fail %', 'Fails', 'Urgency', 'Grace']],
      body: tableRows,
      theme: 'grid',
      headStyles: { fillColor: [23, 43, 69], textColor: [255, 255, 255], fontSize: 8, fontStyle: 'bold' },
      bodyStyles: { textColor: [23, 43, 69], fontSize: 8 },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      styles: { lineColor: [226, 232, 240], lineWidth: 0.3 },
    });
  } else if (report?.rankings?.length) {
    doc.setTextColor(23, 43, 69);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text('DEPARTMENT PERFORMANCE RANKINGS', 14, y);
    y += 4;

    const rankRows = report.rankings.map((r, i) => [
      `#${i + 1}`,
      r.department_name,
      `${r.avg_percentage || 0}%`,
      `${r.avg_cgpa || 0}`,
      `${r.pass_rate || 0}%`,
      r.performanceTier,
    ]);

    autoTable(doc, {
      startY: y,
      head: [['Rank', 'Department', 'Avg %', 'Avg CGPA', 'Pass Rate', 'Tier']],
      body: rankRows,
      theme: 'grid',
      headStyles: { fillColor: [23, 43, 69], textColor: [255, 255, 255], fontSize: 8, fontStyle: 'bold' },
      bodyStyles: { textColor: [23, 43, 69], fontSize: 8 },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      styles: { lineColor: [226, 232, 240], lineWidth: 0.3 },
    });
  }

  const pages = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pages; i += 1) {
    doc.setPage(i);
    doc.setFillColor(244, 246, 248);
    doc.rect(0, doc.internal.pageSize.getHeight() - 12, pw, 12, 'F');
    doc.setTextColor(100, 116, 139);
    doc.setFontSize(7.5);
    doc.text(
      `Smart Campus Hub Institutional Analytics  |  Page ${i} of ${pages}`,
      pw / 2,
      doc.internal.pageSize.getHeight() - 4.5,
      { align: 'center' }
    );
  }

  const filename = `Institutional_${type}_report_sem${semester}_${Date.now()}.pdf`;
  downloadPdfBlob(doc.output('blob'), filename);
  return filename;
}

export function SmartReportModal({ open, onClose, departmentId, semester, departmentName }) {
  const canUseModerationReport = departmentId != null;
  const [reportType, setReportType] = useState(canUseModerationReport ? 'moderation' : 'summary');
  const [status, setStatus] = useState('idle');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!canUseModerationReport && reportType === 'moderation') {
      setReportType('summary');
    }
  }, [canUseModerationReport, reportType]);

  if (!open) return null;

  async function handleGenerate() {
    setStatus('loading');
    setErrorMsg('');
    try {
      const result = await generateAIReport({ departmentId, semester, type: reportType });
      await generatePDF({
        report: result.report,
        type: reportType,
        departmentName,
        semester,
      });
      setStatus('success');
      setTimeout(() => setStatus('idle'), 2500);
    } catch (err) {
      setErrorMsg(err?.response?.data?.message || 'Failed to generate report. Please try again.');
      setStatus('error');
    }
  }

  const REPORT_TYPES = [
    { id: 'moderation', label: 'Moderation Report', desc: 'Grace marks, failure analysis, and subject difficulty' },
    { id: 'summary', label: 'Analytics Summary', desc: 'Department rankings, heatmaps, and risk overview' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-[#0F1F33]/50" onClick={onClose} aria-hidden="true" />

      <div className="relative z-10 w-full max-w-md rounded-lg border border-[#E2E8F0] bg-white p-6 shadow-modal">
        <div className="mb-4 flex items-start justify-between gap-3 border-b border-[#E2E8F0] pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-md border border-[#C5D9EB] bg-[#EFF4F9]">
              <FileText className="h-4 w-4 text-[#356B9A]" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#172B45]">Export Academic Report</h2>
              <p className="font-mono text-xs text-[#64748B]">
                Semester {semester} · {departmentName || 'All Departments'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#172B45]"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mb-5 space-y-2">
          {REPORT_TYPES.map((rt) => {
            const disabled = rt.id === 'moderation' && !canUseModerationReport;
            const active = reportType === rt.id;
            return (
              <button
                key={rt.id}
                type="button"
                onClick={() => !disabled && setReportType(rt.id)}
                disabled={disabled}
                className={`w-full rounded-md border p-3 text-left transition-colors ${
                  active
                    ? 'border-[#356B9A] bg-[#EFF4F9]'
                    : 'border-[#E2E8F0] bg-white hover:bg-[#F8FAFC]'
                } ${disabled ? 'cursor-not-allowed opacity-50' : ''}`}
              >
                <p className="text-sm font-semibold text-[#172B45]">{rt.label}</p>
                <p className="mt-0.5 text-xs text-[#64748B]">{rt.desc}</p>
                {disabled && (
                  <p className="mt-1 text-[11px] text-[#C74646]">
                    Select a specific department to generate moderation reports.
                  </p>
                )}
              </button>
            );
          })}
        </div>

        {status === 'error' && (
          <p className="mb-3 rounded-md border border-[#EBBDBD] bg-[#FBEFEF] px-3 py-2 text-xs text-[#C74646]">
            {errorMsg}
          </p>
        )}

        <button
          type="button"
          onClick={handleGenerate}
          disabled={status === 'loading'}
          className={`flex w-full items-center justify-center gap-2 rounded-md py-2.5 text-sm font-medium transition-colors ${
            status === 'success'
              ? 'border border-[#B7DFCC] bg-[#EBF5F0] text-[#27845D]'
              : 'bg-[#172B45] text-white hover:bg-[#223B5B] disabled:opacity-60'
          }`}
        >
          {status === 'loading' ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Generating PDF…
            </>
          ) : status === 'success' ? (
            <>
              <CheckCircle2 className="h-4 w-4" />
              Report Downloaded
            </>
          ) : (
            <>
              <Download className="h-4 w-4" />
              Download PDF Report
            </>
          )}
        </button>
      </div>
    </div>
  );
}
