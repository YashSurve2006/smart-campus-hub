import { User } from 'lucide-react';
import { AIAlertBadge } from './AIAlertBadge';

const RISK_CONFIG = {
  critical: {
    border: 'border-[#EBBDBD] border-l-4 border-l-[#C74646]',
    cgpaColor: 'text-[#C74646]',
  },
  high: {
    border: 'border-[#F0D9A8] border-l-4 border-l-[#D69E36]',
    cgpaColor: 'text-[#9A6B16]',
  },
  medium: {
    border: 'border-[#E2E8F0] border-l-4 border-l-[#356B9A]',
    cgpaColor: 'text-[#356B9A]',
  },
  low: {
    border: 'border-[#E2E8F0]',
    cgpaColor: 'text-[#172B45]',
  },
};

function RiskScoreBar({ score }) {
  const color =
    score >= 60 ? '#C74646' : score >= 35 ? '#D69E36' : score >= 15 ? '#356B9A' : '#27845D';
  return (
    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
      <div
        className="h-full rounded-full transition-all duration-300"
        style={{ width: `${Math.min(100, score)}%`, backgroundColor: color }}
      />
    </div>
  );
}

export function RiskStudentCard({ student }) {
  const riskLevel = student.riskLevel || 'low';
  const cfg = RISK_CONFIG[riskLevel] || RISK_CONFIG.low;

  return (
    <div className={`rounded-lg border bg-white p-4 shadow-card ${cfg.border}`}>
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#E2E8F0] bg-[#F8FAFC]">
          <User className="h-4 w-4 text-[#64748B]" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-semibold text-[#172B45]">
              {student.first_name} {student.last_name}
            </p>
            <AIAlertBadge
              severity={riskLevel === 'critical' ? 'critical' : riskLevel === 'high' ? 'warning' : 'info'}
              label={riskLevel.toUpperCase()}
            />
          </div>

          <p className="mt-0.5 font-mono text-xs text-[#64748B]">
            {student.student_code} · {student.department_name}
          </p>

          <div className="mt-3 grid grid-cols-4 gap-2 border-t border-[#F1F5F9] pt-2.5">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">CGPA</p>
              <p className={`font-mono text-sm font-semibold tabular-nums ${cfg.cgpaColor}`}>
                {Number(student.cgpa || 0).toFixed(2)}
              </p>
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">Avg %</p>
              <p className="font-mono text-sm font-semibold text-[#172B45] tabular-nums">
                {Number(student.avg_percentage || 0).toFixed(1)}%
              </p>
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">Fails</p>
              <p
                className={`font-mono text-sm font-semibold tabular-nums ${
                  Number(student.fail_count) > 0 ? 'text-[#C74646]' : 'text-[#27845D]'
                }`}
              >
                {student.fail_count || 0}
              </p>
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">Sem</p>
              <p className="font-mono text-sm font-semibold text-[#475569] tabular-nums">
                {student.current_semester || '—'}
              </p>
            </div>
          </div>

          <div className="mt-2.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-medium text-[#64748B]">Risk Score</span>
              <span className="font-mono font-semibold text-[#172B45]">{student.riskScore || 0}/100</span>
            </div>
            <RiskScoreBar score={student.riskScore || 0} />
          </div>
        </div>
      </div>
    </div>
  );
}

export function RiskStudentRow({ student }) {
  const riskLevel = student.riskLevel || 'low';

  return (
    <tr className="border-t border-[#E2E8F0] bg-white transition-colors hover:bg-[#F8FAFC]">
      <td className="px-4 py-3">
        <p className="text-sm font-semibold text-[#172B45]">
          {student.first_name} {student.last_name}
        </p>
        <p className="font-mono text-xs text-[#64748B]">{student.student_code}</p>
      </td>
      <td className="px-4 py-3 text-xs text-[#475569]">{student.department_name}</td>
      <td className="px-4 py-3 font-mono text-sm font-semibold tabular-nums">
        <span className={Number(student.cgpa) < 5 ? 'text-[#C74646]' : 'text-[#172B45]'}>
          {Number(student.cgpa || 0).toFixed(2)}
        </span>
      </td>
      <td className="px-4 py-3 font-mono text-sm font-semibold tabular-nums">
        <span className={Number(student.fail_count) > 0 ? 'text-[#C74646]' : 'text-[#27845D]'}>
          {student.fail_count || 0}
        </span>
      </td>
      <td className="px-4 py-3 font-mono text-sm text-[#172B45] tabular-nums">
        {Number(student.avg_percentage || 0).toFixed(1)}%
      </td>
      <td className="px-4 py-3">
        <AIAlertBadge
          severity={riskLevel === 'critical' ? 'critical' : riskLevel === 'high' ? 'warning' : 'info'}
          label={riskLevel.toUpperCase()}
        />
      </td>
    </tr>
  );
}
