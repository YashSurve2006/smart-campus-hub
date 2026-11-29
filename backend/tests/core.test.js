import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  safePercent,
  gradeFromPercentage,
  evaluateResult,
  classifyDivision,
  computeSgpa,
  computeCgpa,
} from '../utils/resultCalculator.js';
import {
  linearRegression,
  computeRSquared,
  computeWeightedAverage,
  detectTrend,
} from '../ai/predictionEngine.js';
import { computeRiskScore, computeRiskLevel } from '../ai/analyticsEngine.js';
import {
  generateStudentFeedback,
  generateClassFeedback,
  generateAnomalyAlert,
  generateUniversityInsight,
} from '../ai/feedbackGenerator.js';
import { buildFallbackReply } from '../services/assistant/fallbackReply.js';
import { uploadToCloudinary, deleteFromCloudinary } from '../utils/cloudinaryUpload.js';
import { env } from '../utils/env.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

test('resultCalculator evaluates marks, CBCS grades, SGPA, and CGPA accurately', () => {
  assert.equal(safePercent(85, 100), 85);
  assert.equal(safePercent(50, 0), 0);

  assert.deepEqual(gradeFromPercentage(92), { grade: 'O', gradePoint: 10 });
  assert.deepEqual(gradeFromPercentage(80), { grade: 'A+', gradePoint: 9 });
  assert.deepEqual(gradeFromPercentage(39.9), { grade: 'F', gradePoint: 0 });

  assert.deepEqual(evaluateResult({ marksObtained: 45, totalMarks: 100, passingMarks: 40 }), {
    percentage: 45,
    grade: 'C',
    gradePoint: 5,
    status: 'pass',
  });
  assert.deepEqual(evaluateResult({ marksObtained: 35, totalMarks: 100, passingMarks: 40 }), {
    percentage: 35,
    grade: 'F',
    gradePoint: 0,
    status: 'fail',
  });

  assert.equal(classifyDivision(9.1), 'Distinction');
  assert.equal(classifyDivision(7.8), 'First Class');
  assert.equal(classifyDivision(6.2), 'Second Class');
  assert.equal(classifyDivision(5.1), 'Pass Class');
  assert.equal(classifyDivision(0), 'N/A');

  const sgpaRes = computeSgpa([
    { credits: 4, grade_point: 10 },
    { credits: 3, grade_point: 8 },
  ]);
  assert.deepEqual(sgpaRes, { sgpa: 9.14, totalCredits: 7 });

  const cgpa = computeCgpa([
    { sgpa: 8.5, total_credits: 20 },
    { sgpa: 9.0, total_credits: 20 },
  ]);
  assert.equal(cgpa, 8.75);
});

test('predictionEngine computes linear regression, R^2, weighted average, and trend', () => {
  const xs = [1, 2, 3, 4];
  const ys = [7.0, 7.5, 8.0, 8.5];
  const { slope, intercept } = linearRegression(xs, ys);
  assert.ok(Math.abs(slope - 0.5) < 1e-6);
  assert.ok(Math.abs(intercept - 6.5) < 1e-6);

  const r2 = computeRSquared(xs, ys, slope, intercept);
  assert.ok(Math.abs(r2 - 1) < 1e-6);

  const weighted = computeWeightedAverage([
    { value: 80, weight: 4 },
    { value: 60, weight: 2 },
  ]);
  assert.ok(Math.abs(weighted - 73.3333) < 0.01);

  assert.equal(detectTrend([60, 72]), 'improving');
  assert.equal(detectTrend([80, 68]), 'declining');
  assert.equal(detectTrend([70, 71]), 'stable');
});

test('analyticsEngine computes risk score and severity levels', () => {
  assert.equal(computeRiskScore(3.5, 3, 30), 100);
  assert.equal(computeRiskLevel(3.5, 3, 30), 'critical');
  assert.equal(computeRiskLevel(8.8, 0, 85), 'low');
});

test('feedbackGenerator handles student, class, anomaly, and zero-student university insight', () => {
  const studentMsg = generateStudentFeedback({
    cgpa: 8.2,
    avgPct: 78,
    failCount: 0,
    strongCount: 3,
    trend: 'improving',
    semester: 5,
  });
  assert.match(studentMsg, /Strong academic performance/);
  assert.match(studentMsg, /upward/);

  const classMsg = generateClassFeedback({
    avgPct: 82,
    passRate: 94,
    topperPct: 96,
    weakestPct: 48,
    totalStudents: 60,
  });
  assert.match(classMsg, /Excellent class performance/);

  const alert = generateAnomalyAlert({
    severity: 'critical',
    subject: 'CSE501',
    detail: '40% duplicate scores',
  });
  assert.match(alert, /CRITICAL: \[CSE501\]/);

  const zeroInsight = generateUniversityInsight({
    totalStudents: 0,
    avgCgpa: 0,
    passRate: 0,
    atRiskCount: 0,
    topDept: null,
  });
  assert.equal(zeroInsight.healthScore, 0);
});

test('assistant fallbackReply generates structured cards by intent', () => {
  const ctx = {
    todayClasses: [{ subject_name: 'DBMS', day_of_week: 1, start_time: '09:00', end_time: '10:00', room: 'A101' }],
    recentNotices: [{ title: 'Exam Schedule', created_at: '2026-05-01', priority: 'high' }],
    upcomingEvents: [{ title: 'Tech Fest', starts_at: '2026-05-10', location: 'Auditorium', category: 'academic' }],
    attendanceSummary: { attendancePct: 88, recordedSessions: 25 },
  };

  const tt = buildFallbackReply('Show my timetable', ctx);
  assert.equal(tt.provider, 'context');
  assert.equal(tt.cards[0].type, 'timetable');

  const att = buildFallbackReply('What is my attendance?', ctx);
  assert.equal(att.cards[0].type, 'attendance');
});

test('cloudinaryUpload local fallback writes and deletes file cleanly when Cloudinary is unconfigured', async () => {
  const prevCloud = { ...env.cloudinary };
  env.cloudinary.cloudName = '';
  env.cloudinary.apiKey = '';
  env.cloudinary.apiSecret = '';

  try {
    const buf = Buffer.from('Smart Campus Hub test payload');
    const uploaded = await uploadToCloudinary(buf, 'test-notes.pdf', 'test-suite/assignments');

    assert.match(uploaded.cloudUrl, /^\/api\/files\/local\/test-suite\/assignments\//);
    const localPath = path.join(__dirname, '..', 'uploads', 'local', uploaded.publicId);
    const saved = await fs.readFile(localPath, 'utf8');
    assert.equal(saved, 'Smart Campus Hub test payload');

    await deleteFromCloudinary(uploaded.publicId);
    await assert.rejects(() => fs.access(localPath));
  } finally {
    Object.assign(env.cloudinary, prevCloud);
  }
});
