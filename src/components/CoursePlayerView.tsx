'use client';

import React, { useState } from 'react';
import { CourseDocument, LmsStatement } from '@/types/course';
import InteractiveBlockRenderer from '@/components/InteractiveBlockRenderer';
import ProtectedAttribution from '@/components/ProtectedAttribution';
import {
  Activity,
  Award,
  CheckCircle2,
  ChevronRight,
  Printer,
  Sparkles,
  User,
} from 'lucide-react';

interface CoursePlayerViewProps {
  course: CourseDocument;
}

export default function CoursePlayerView({ course }: CoursePlayerViewProps) {
  const [learnerName, setLearnerName] = useState<string>('Toshit Kumar Chauhan');
  const [activeLessonIdx, setActiveLessonIdx] = useState<number>(0);
  const [completedBlocks, setCompletedBlocks] = useState<Record<string, boolean>>({});
  const [xp, setXp] = useState<number>(0);
  const [lastQuizScore, setLastQuizScore] = useState<number | null>(null);
  const [showCertificate, setShowCertificate] = useState<boolean>(false);
  const [statements, setStatements] = useState<LmsStatement[]>([
    {
      id: 'init-1',
      timestamp: new Date().toLocaleTimeString(),
      protocol: course.scormVersion === '2004' ? 'SCORM 2004' : 'SCORM 1.2',
      verb: 'initialized',
      key: 'cmi.core.lesson_status',
      value: 'incomplete',
    },
  ]);

  const activeLesson = course.lessons[activeLessonIdx] || course.lessons[0];
  const totalBlocks = course.lessons.reduce((acc, l) => acc + l.blocks.length, 0);
  const doneCount = Object.keys(completedBlocks).filter((k) => completedBlocks[k]).length;
  const pct = totalBlocks > 0 ? Math.min(100, Math.round((doneCount / totalBlocks) * 100)) : 0;

  const emitStatement = (verb: string, key: string, value: string, xpGain = 0) => {
    if (xpGain !== 0) setXp((p) => Math.max(0, p + xpGain));
    const entry: LmsStatement = {
      id: `st-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      timestamp: new Date().toLocaleTimeString(),
      protocol: verb === 'experienced' || verb === 'interacted' ? 'xAPI' : course.scormVersion === '2004' ? 'SCORM 2004' : 'SCORM 1.2',
      verb,
      key,
      value,
    };
    setStatements((prev) => [entry, ...prev].slice(0, 30));
  };

  const handleBlockCompleted = (blockId: string, scorePct?: number) => {
    setCompletedBlocks((p) => ({ ...p, [blockId]: true }));
    if (typeof scorePct === 'number') {
      setLastQuizScore(scorePct);
    }
  };

  const isLessonComplete = (lessonId: string) => {
    const les = course.lessons.find((l) => l.id === lessonId);
    if (!les || les.blocks.length === 0) return false;
    return les.blocks.every((b) => completedBlocks[b.id]);
  };

  const qualifiesForCert =
    course.enableCertificate &&
    (pct >= 100 || (lastQuizScore !== null && lastQuizScore >= course.passingScorePct));

  return (
    <div className="flex-1 flex flex-col lg:flex-row overflow-hidden h-full bg-slate-100">
      {/* Left Student Curriculum Sidebar */}
      <aside className="no-print w-full lg:w-72 xl:w-80 bg-[#0F172A] text-white border-r border-slate-800 flex flex-col shrink-0">
        <div className="p-4 border-b border-slate-800 space-y-3">
          <div>
            <div className="text-[10px] font-mono uppercase tracking-widest text-[#FF8400]">
              {course.code} • LIVE COURSE PLAYER
            </div>
            <h2 className="text-sm font-extrabold mt-0.5 leading-snug">{course.title}</h2>
          </div>

          <div className="flex items-center gap-2 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5">
            <User className="w-3.5 h-3.5 text-[#FF8400]" />
            <input
              type="text"
              value={learnerName}
              onChange={(e) => setLearnerName(e.target.value)}
              placeholder="Learner Name"
              className="w-full bg-transparent text-xs font-semibold text-white focus:outline-none"
            />
          </div>

          {/* Progress Bar + XP */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-bold">
              <span className="text-slate-300">Course Progress: {pct}%</span>
              <span className="text-[#FF8400] font-mono flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> {xp} XP
              </span>
            </div>
            <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{ width: `${pct}%`, backgroundColor: course.accentColor }}
              />
            </div>
          </div>
        </div>

        {/* Lesson List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
          {course.lessons.map((l, idx) => {
            const active = idx === activeLessonIdx && !showCertificate;
            const done = isLessonComplete(l.id);
            return (
              <button
                key={l.id}
                type="button"
                onClick={() => {
                  setActiveLessonIdx(idx);
                  setShowCertificate(false);
                  emitStatement('experienced', `lesson.${l.id}`, l.title, 0);
                }}
                className={`w-full text-left p-3 rounded-xl border transition-all flex items-start justify-between gap-2 cursor-pointer ${
                  active
                    ? 'bg-slate-800 border-[#FF8400] text-white'
                    : 'bg-slate-900/50 border-slate-800 text-slate-300 hover:bg-slate-800/70'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-[9.5px] font-mono uppercase text-[#FF8400]">{l.section}</div>
                  <div className="text-xs font-bold mt-0.5 leading-snug">{l.title}</div>
                </div>
                {done ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-slate-500 shrink-0 mt-1" />
                )}
              </button>
            );
          })}

          {course.enableCertificate && (
            <button
              type="button"
              onClick={() => setShowCertificate(true)}
              className={`w-full text-left p-3 rounded-xl border transition-all flex items-center justify-between gap-2 cursor-pointer mt-3 ${
                showCertificate
                  ? 'bg-[#FF8400] text-white border-[#FF8400]'
                  : qualifiesForCert
                  ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-200 hover:bg-emerald-900/50'
                  : 'bg-slate-900/40 border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-extrabold">
                <Award className="w-4 h-4" />
                Completion Certificate
              </div>
              <span className="text-[10px] font-mono">
                {qualifiesForCert ? 'UNLOCKED' : 'PREVIEW'}
              </span>
            </button>
          )}
        </div>
      </aside>

      {/* Center Interactive Learning Stage */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          {showCertificate ? (
            <div className="max-w-3xl mx-auto space-y-4">
              <div className="no-print flex justify-between items-center">
                <button
                  type="button"
                  onClick={() => setShowCertificate(false)}
                  className="text-xs font-bold text-slate-600 hover:text-[#FF8400] cursor-pointer"
                >
                  ← Back to Course
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#FF8400] text-white text-xs font-extrabold cursor-pointer"
                >
                  <Printer className="w-4 h-4" /> Print / Save Certificate PDF
                </button>
              </div>

              <div className="print-cert bg-white rounded-2xl border-4 border-[#0F172A] p-8 sm:p-10 shadow-2xl text-center space-y-5 relative overflow-hidden">
                <div className="absolute inset-3 border-2 border-[#FF8400]/60 rounded-xl pointer-events-none" />
                <div className="text-xs font-mono font-bold uppercase tracking-[0.25em] text-[#FF8400]">
                  Official CourseForge 360 Certification
                </div>
                <h1 className="text-2xl sm:text-3xl font-black text-[#0F172A]">
                  CERTIFICATE OF COMPLETION
                </h1>
                <p className="text-xs uppercase tracking-widest text-slate-500">
                  This certifies that
                </p>
                <div className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] border-b-2 border-[#FF8400] inline-block px-6 pb-1">
                  {learnerName || 'Authorized Learner'}
                </div>
                <p className="text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
                  has successfully completed the interactive program{' '}
                  <strong className="text-slate-900">{course.title}</strong> ({course.code})
                </p>
                <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto pt-3 text-xs">
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                    <div className="text-slate-400 font-bold uppercase text-[9.5px]">Assessment Score</div>
                    <div className="font-black text-base text-emerald-700 mt-0.5">
                      {lastQuizScore !== null ? `${lastQuizScore}%` : `${pct}% Done`}
                    </div>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                    <div className="text-slate-400 font-bold uppercase text-[9.5px]">XP Earned</div>
                    <div className="font-black text-base text-[#FF8400] mt-0.5">{xp} XP</div>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                    <div className="text-slate-400 font-bold uppercase text-[9.5px]">Issue Date</div>
                    <div className="font-bold text-slate-900 mt-1">
                      {new Date().toLocaleDateString()}
                    </div>
                  </div>
                </div>
                <div className="pt-4 flex flex-col items-center">
                  <ProtectedAttribution variant="certificate" />
                  <div className="text-[10px] text-slate-400 font-mono mt-1">
                    SCORM {course.scormVersion} / xAPI Verified Transcript
                  </div>
                </div>
              </div>
            </div>
          ) : (
            activeLesson && (
              <div className="max-w-3xl mx-auto space-y-5">
                <div
                  className="rounded-2xl p-6 text-white shadow-md"
                  style={{ backgroundColor: course.darkColor, borderBottom: `4px solid ${course.accentColor}` }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono uppercase tracking-widest" style={{ color: course.accentColor }}>
                      {activeLesson.section}
                    </span>
                    <span className="text-[11px] font-mono text-slate-300">
                      ~{activeLesson.durationMins} mins
                    </span>
                  </div>
                  <h1 className="text-xl sm:text-2xl font-black mt-1">{activeLesson.title}</h1>
                </div>

                {activeLesson.blocks.map((blk) => (
                  <InteractiveBlockRenderer
                    key={blk.id}
                    block={blk}
                    accentColor={course.accentColor}
                    onEmitEvent={emitStatement}
                    onBlockCompleted={handleBlockCompleted}
                  />
                ))}

                <div className="flex items-center justify-between pt-4 pb-6">
                  <button
                    type="button"
                    disabled={activeLessonIdx === 0}
                    onClick={() => setActiveLessonIdx((i) => Math.max(0, i - 1))}
                    className="px-4 py-2 rounded-lg bg-white border border-slate-300 text-xs font-bold text-slate-700 disabled:opacity-40 cursor-pointer"
                  >
                    ← Previous Lesson
                  </button>
                  {activeLessonIdx < course.lessons.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => setActiveLessonIdx((i) => i + 1)}
                      className="px-5 py-2 rounded-lg text-white text-xs font-extrabold cursor-pointer shadow-sm"
                      style={{ backgroundColor: course.accentColor }}
                    >
                      Continue to Next Lesson →
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setShowCertificate(true);
                        emitStatement('completed', 'cmi.core.lesson_status', 'completed', 20);
                      }}
                      className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold cursor-pointer shadow-sm"
                    >
                      <Award className="w-4 h-4" /> Finish &amp; View Certificate
                    </button>
                  )}
                </div>
              </div>
            )
          )}
        </div>

        {/* Bottom Live Telemetry SCORM / xAPI Event Debugger */}
        <div className="no-print h-32 bg-[#090D16] text-slate-200 border-t border-slate-800 flex flex-col shrink-0">
          <div className="px-4 py-1.5 bg-[#0F172A] border-b border-slate-800 flex items-center justify-between text-[10.5px]">
            <span className="font-mono font-bold text-[#FF8400] flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5" />
              LIVE SCORM / xAPI TELEMETRY STREAM ({statements.length} events)
            </span>
            <span className="font-mono text-slate-400">cmi.core.score.raw = {lastQuizScore ?? '--'}</span>
          </div>
          <div className="flex-1 overflow-y-auto px-4 py-1.5 space-y-1 font-mono text-[10.5px]">
            {statements.map((s) => (
              <div key={s.id} className="flex items-center gap-2 text-slate-300 truncate">
                <span className="text-slate-500">{s.timestamp}</span>
                <span className="px-1.5 py-0.2 rounded bg-slate-800 text-[#FF8400] font-bold">{s.protocol}</span>
                <span className="text-emerald-400">{s.verb}</span>
                <span className="text-sky-300">{s.key}</span>
                <span>=</span>
                <span className="text-white truncate">{s.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
