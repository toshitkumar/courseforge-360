'use client';

import React, { useState } from 'react';
import { CourseBlock } from '@/types/course';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Code2,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  XCircle,
} from 'lucide-react';

interface InteractiveBlockRendererProps {
  block: CourseBlock;
  accentColor: string;
  onEmitEvent?: (verb: string, key: string, value: string, xp?: number) => void;
  onBlockCompleted?: (blockId: string, scorePct?: number) => void;
}

function RobotBlueprintSvg({ accentColor }: { accentColor: string }) {
  return (
    <svg viewBox="0 0 800 420" className="w-full h-auto block bg-[#0B1220] rounded-lg">
      <defs>
        <pattern id="grid40" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1E293B" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="800" height="420" fill="url(#grid40)" />
      {/* Floor Shadow */}
      <ellipse cx="400" cy="355" rx="260" ry="26" fill="#020617" opacity="0.7" />
      {/* AMR Chassis */}
      <rect x="190" y="190" width="420" height="135" rx="22" fill="#1E293B" stroke="#475569" strokeWidth="3" />
      <rect x="206" y="215" width="388" height="22" rx="8" fill={accentColor} />
      {/* Lifting Scissor Turntable */}
      <rect x="255" y="110" width="290" height="24" rx="6" fill="#334155" stroke="#94A3B8" strokeWidth="2" />
      <line x1="300" y1="134" x2="500" y2="190" stroke="#CBD5E1" strokeWidth="8" strokeLinecap="round" />
      <line x1="500" y1="134" x2="300" y2="190" stroke="#CBD5E1" strokeWidth="8" strokeLinecap="round" />
      {/* Safety LiDAR Scanner */}
      <rect x="155" y="200" width="46" height="48" rx="10" fill="#0F172A" stroke={accentColor} strokeWidth="2.5" />
      <path d="M 155 224 Q 90 190 65 224 Q 90 258 155 224" fill={accentColor} opacity="0.22" />
      {/* E-Stop & Blue Reset Console */}
      <rect x="602" y="205" width="42" height="65" rx="8" fill="#0F172A" stroke="#64748B" strokeWidth="2" />
      <circle cx="623" cy="224" r="11" fill="#EF4444" stroke="#FCA5A5" strokeWidth="2" />
      <circle cx="623" cy="252" r="8" fill="#3B82F6" stroke="#93C5FD" strokeWidth="2" />
      {/* Drive Wheels */}
      <circle cx="280" cy="330" r="32" fill="#0F172A" stroke="#94A3B8" strokeWidth="5" />
      <circle cx="520" cy="330" r="32" fill="#0F172A" stroke="#94A3B8" strokeWidth="5" />
      {/* Downward QR Sensor */}
      <rect x="372" y="314" width="56" height="24" rx="4" fill="#38BDF8" opacity="0.85" />
      <text x="24" y="34" fill="#94A3B8" fontSize="13" fontFamily="monospace" fontWeight="bold">
        RANGER™ GTP GEN-4 • INTERACTIVE SUBSYSTEM SCHEMATIC
      </text>
    </svg>
  );
}

export default function InteractiveBlockRenderer({
  block,
  accentColor,
  onEmitEvent,
  onBlockCompleted,
}: InteractiveBlockRendererProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [openAcc, setOpenAcc] = useState<string | null>(block.accordionItems?.[0]?.id || null);
  const [activeTab, setActiveTab] = useState<string>(block.tabItems?.[0]?.id || '');
  const [flippedCards, setFlippedCards] = useState<Record<string, boolean>>({});
  const [activePinId, setActivePinId] = useState<string | null>(block.hotspotPins?.[0]?.id || null);
  const [visitedPins, setVisitedPins] = useState<Record<string, boolean>>({});
  const [sortAnswers, setSortAnswers] = useState<Record<string, 'A' | 'B'>>({});
  const [selectedChoiceId, setSelectedChoiceId] = useState<string | null>(null);
  const [quizSelected, setQuizSelected] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [codeValue, setCodeValue] = useState(block.starterCode || '');
  const [codeOutput, setCodeOutput] = useState<string>('');
  const [gateChecked, setGateChecked] = useState(false);

  const completeBlock = (verb: string, key: string, val: string, xp = 10, score?: number) => {
    onEmitEvent?.(verb, key, val, xp);
    onBlockCompleted?.(block.id, score);
  };

  if (block.type === 'hero_text') {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-lg font-extrabold text-slate-900">{block.title}</h3>
          <button
            type="button"
            onClick={() => completeBlock('experienced', `block.${block.id}`, 'read', 10)}
            className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-emerald-700 border border-slate-200 cursor-pointer shrink-0"
          >
            Mark Read
          </button>
        </div>
        <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">{block.body}</p>
        {block.callout && (
          <div
            className="p-3.5 rounded-r-lg border border-slate-200 bg-orange-50/70 text-xs font-semibold text-slate-800 flex items-start gap-2"
            style={{ borderLeft: `4px solid ${accentColor}` }}
          >
            <Sparkles className="w-4 h-4 shrink-0 mt-0.5" style={{ color: accentColor }} />
            <span>{block.callout}</span>
          </div>
        )}
      </div>
    );
  }

  if (block.type === 'process') {
    const steps = block.steps || [];
    const curr = steps[stepIdx] || steps[0];
    if (!curr) return null;
    return (
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="bg-[#0F172A] text-white px-5 py-3 flex items-center justify-between gap-2">
          <h3 className="text-sm font-extrabold">{block.title}</h3>
          <span className="text-[11px] font-mono font-bold text-[#FF8400]">
            Step {stepIdx + 1} / {steps.length}
          </span>
        </div>
        <div className="p-5 sm:p-6 space-y-4">
          <div className="flex gap-1.5">
            {steps.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStepIdx(idx)}
                className="flex-1 h-2 rounded-full transition-all cursor-pointer"
                style={{ backgroundColor: idx <= stepIdx ? accentColor : '#E2E8F0' }}
              />
            ))}
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="text-xs font-mono font-bold uppercase" style={{ color: accentColor }}>
              Step {String(stepIdx + 1).padStart(2, '0')}
            </div>
            <h4 className="text-base font-extrabold text-slate-900">{curr.title}</h4>
            <p className="text-sm text-slate-700 leading-relaxed">{curr.summary}</p>
            {curr.tip && (
              <div className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-md px-3 py-2">
                <strong>Pro Tip:</strong> {curr.tip}
              </div>
            )}
          </div>
          <div className="flex items-center justify-between">
            <button
              type="button"
              disabled={stepIdx === 0}
              onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-bold text-slate-700 disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" /> Previous
            </button>
            <button
              type="button"
              onClick={() => {
                if (stepIdx < steps.length - 1) {
                  setStepIdx((i) => i + 1);
                } else {
                  completeBlock('completed', `process.${block.id}`, `${steps.length}/${steps.length}`, 25);
                }
              }}
              className="inline-flex items-center gap-1 px-4 py-1.5 rounded-lg text-white text-xs font-bold cursor-pointer"
              style={{ backgroundColor: accentColor }}
            >
              {stepIdx < steps.length - 1 ? (
                <>
                  Next Step <ChevronRight className="w-4 h-4" />
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" /> Complete Walkthrough
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (block.type === 'accordion') {
    const items = block.accordionItems || [];
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3">
        <h3 className="text-base font-extrabold text-slate-900">{block.title}</h3>
        <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg overflow-hidden">
          {items.map((it) => {
            const isOpen = openAcc === it.id;
            return (
              <div key={it.id}>
                <button
                  type="button"
                  onClick={() => {
                    setOpenAcc(isOpen ? null : it.id);
                    completeBlock('interacted', `accordion.${it.id}`, it.title, 5);
                  }}
                  className="w-full px-4 py-3 flex items-center justify-between text-left bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <span className="text-sm font-bold text-slate-900">{it.title}</span>
                  {isOpen ? <ChevronUp className="w-4 h-4 text-[#FF8400]" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
                </button>
                {isOpen && (
                  <div className="px-4 py-3 text-sm text-slate-700 bg-white leading-relaxed">{it.content}</div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (block.type === 'tabs') {
    const tabs = block.tabItems || [];
    const curr = tabs.find((t) => t.id === activeTab) || tabs[0];
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3">
        <h3 className="text-base font-extrabold text-slate-900">{block.title}</h3>
        <div className="flex flex-wrap gap-1.5 border-b border-slate-200 pb-2">
          {tabs.map((t) => {
            const active = curr?.id === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setActiveTab(t.id);
                  completeBlock('interacted', `tab.${t.id}`, t.label, 5);
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer transition-colors ${
                  active ? 'text-white shadow-xs' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
                style={active ? { backgroundColor: accentColor } : undefined}
              >
                {t.label}
              </button>
            );
          })}
        </div>
        {curr && (
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
            <div className="text-sm font-extrabold text-slate-900">{curr.heading}</div>
            <p className="text-sm text-slate-700 leading-relaxed">{curr.body}</p>
          </div>
        )}
      </div>
    );
  }

  if (block.type === 'flashcards') {
    const cards = block.flashcards || [];
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-extrabold text-slate-900">{block.title}</h3>
          <span className="text-[11px] font-mono text-slate-500">Click card to flip</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {cards.map((c) => {
            const flipped = !!flippedCards[c.id];
            return (
              <div
                key={c.id}
                onClick={() => {
                  setFlippedCards((p) => ({ ...p, [c.id]: !p[c.id] }));
                  completeBlock('interacted', `flashcard.${c.id}`, 'flipped', 10);
                }}
                className="perspective-1000 h-44 cursor-pointer"
              >
                <div
                  className={`relative w-full h-full transition-transform duration-500 transform-style-3d ${
                    flipped ? 'rotate-y-180' : ''
                  }`}
                >
                  <div className="absolute inset-0 backface-hidden rounded-xl border-2 border-slate-200 bg-slate-50 p-4 flex flex-col justify-between shadow-xs hover:border-[#FF8400]">
                    <span className="text-[10px] font-mono font-extrabold uppercase px-2 py-0.5 rounded bg-[#0F172A] text-[#FF8400] self-start">
                      {c.tag || 'CONCEPT'}
                    </span>
                    <div className="text-sm font-extrabold text-slate-900 text-center px-2">{c.front}</div>
                    <div className="text-[10px] text-slate-400 text-center">Tap to reveal answer</div>
                  </div>
                  <div
                    className="absolute inset-0 backface-hidden rotate-y-180 rounded-xl p-4 flex flex-col justify-between text-white shadow-md"
                    style={{ backgroundColor: '#0F172A', borderTop: `4px solid ${accentColor}` }}
                  >
                    <span className="text-[10px] font-mono uppercase tracking-wider" style={{ color: accentColor }}>
                      Verified Explanation
                    </span>
                    <div className="text-xs leading-relaxed text-slate-100 text-center px-1">{c.back}</div>
                    <div className="text-[10px] text-slate-400 text-center">Tap to flip back</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (block.type === 'hotspot') {
    const pins = block.hotspotPins || [];
    const activePin = pins.find((p) => p.id === activePinId) || pins[0];
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-extrabold text-slate-900">{block.title}</h3>
          <span className="text-[11px] font-mono font-bold text-[#FF8400]">
            Inspected {Object.keys(visitedPins).length}/{pins.length} pins
          </span>
        </div>
        <div className="relative rounded-xl overflow-hidden border border-slate-300 bg-[#0B1220]">
          {block.hotspotImageUrl ? (
            <img src={block.hotspotImageUrl} alt={block.title} className="w-full max-h-[380px] object-contain mx-auto block" />
          ) : (
            <RobotBlueprintSvg accentColor={accentColor} />
          )}
          {pins.map((pin, idx) => {
            const isAct = activePin?.id === pin.id;
            const visited = !!visitedPins[pin.id];
            return (
              <button
                key={pin.id}
                type="button"
                onClick={() => {
                  setActivePinId(pin.id);
                  const nextVisited = { ...visitedPins, [pin.id]: true };
                  setVisitedPins(nextVisited);
                  completeBlock(
                    'interacted',
                    `hotspot.${pin.id}`,
                    pin.label,
                    15,
                    Object.keys(nextVisited).length >= pins.length ? 100 : undefined
                  );
                }}
                style={{ left: `${pin.xPct}%`, top: `${pin.yPct}%`, backgroundColor: isAct ? accentColor : visited ? '#10B981' : '#0F172A' }}
                className={`-translate-x-1/2 -translate-y-1/2 absolute w-8 h-8 rounded-full text-white text-xs font-black border-2 border-white shadow-lg flex items-center justify-center cursor-pointer transition-transform ${
                  isAct ? 'scale-125 ring-4 ring-white/40 z-20' : 'hover:scale-110 z-10'
                }`}
              >
                {pin.badge || String(idx + 1).padStart(2, '0')}
              </button>
            );
          })}
        </div>
        {activePin && (
          <div className="p-4 rounded-xl bg-slate-50 border-l-4 border border-slate-200 space-y-1" style={{ borderLeftColor: accentColor }}>
            <div className="text-xs font-mono font-bold" style={{ color: accentColor }}>
              PIN {activePin.badge || '01'}
            </div>
            <div className="text-sm font-extrabold text-slate-900">{activePin.label}</div>
            <p className="text-xs text-slate-700 leading-relaxed">{activePin.description}</p>
          </div>
        )}
      </div>
    );
  }

  if (block.type === 'sorting') {
    const items = block.sortingItems || [];
    const correctCount = items.filter((it) => sortAnswers[it.id] === it.category).length;
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-extrabold text-slate-900">{block.title}</h3>
          <span className="text-xs font-mono font-bold text-emerald-700">
            Score: {correctCount}/{items.length}
          </span>
        </div>
        <div className="space-y-2">
          {items.map((it) => {
            const ans = sortAnswers[it.id];
            const isCorrect = ans && ans === it.category;
            return (
              <div
                key={it.id}
                className={`p-3 rounded-lg border flex flex-wrap items-center justify-between gap-2 ${
                  !ans
                    ? 'bg-slate-50 border-slate-200'
                    : isCorrect
                    ? 'bg-emerald-50 border-emerald-300'
                    : 'bg-red-50 border-red-300'
                }`}
              >
                <span className="text-xs font-semibold text-slate-800">{it.text}</span>
                <div className="flex items-center gap-1.5">
                  {(['A', 'B'] as const).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        const next = { ...sortAnswers, [it.id]: cat };
                        setSortAnswers(next);
                        const ok = cat === it.category;
                        completeBlock('answered', `sort.${it.id}`, ok ? 'correct' : 'incorrect', ok ? 15 : 0);
                      }}
                      className={`px-2.5 py-1 rounded text-[11px] font-bold border cursor-pointer ${
                        ans === cat
                          ? cat === 'A'
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-red-600 text-white border-red-600'
                          : 'bg-white text-slate-700 border-slate-300 hover:border-[#FF8400]'
                      }`}
                    >
                      {cat === 'A' ? block.categoryALabel || 'Approved' : block.categoryBLabel || 'Prohibited'}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (block.type === 'scenario') {
    const choices = block.choices || [];
    const chosen = choices.find((c) => c.id === selectedChoiceId);
    return (
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="bg-[#0F172A] text-white px-5 py-3 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-[#FF8400]">
              {block.characterRole || 'Decision Simulation'}
            </div>
            <h3 className="text-sm font-extrabold">{block.title}</h3>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-white/10 text-[11px] font-semibold">
            {block.characterName || 'Supervisor'}
          </span>
        </div>
        <div className="p-5 space-y-4">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 leading-relaxed font-medium">
            &ldquo;{block.situation}&rdquo;
          </div>
          <div className="space-y-2">
            {choices.map((c) => {
              const active = selectedChoiceId === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setSelectedChoiceId(c.id);
                    completeBlock('answered', `scenario.${block.id}`, c.isOptimal ? 'optimal' : 'suboptimal', c.xpDelta);
                  }}
                  className={`w-full text-left p-3.5 rounded-lg border-2 text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? c.isOptimal
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-950'
                        : 'border-red-500 bg-red-50 text-red-950'
                      : 'border-slate-200 bg-white hover:border-[#FF8400] text-slate-800'
                  }`}
                >
                  {c.label}
                </button>
              );
            })}
          </div>
          {chosen && (
            <div
              className={`p-3.5 rounded-lg border text-xs space-y-1 ${
                chosen.isOptimal ? 'bg-emerald-50 border-emerald-300 text-emerald-900' : 'bg-red-50 border-red-300 text-red-900'
              }`}
            >
              <div className="font-extrabold flex items-center gap-1.5">
                {chosen.isOptimal ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <XCircle className="w-4 h-4 text-red-600" />}
                {chosen.outcomeTitle}
              </div>
              <p>{chosen.outcomeFeedback}</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (block.type === 'code_lab') {
    const runCode = () => {
      try {
        // eslint-disable-next-line no-new-func
        const fn = new Function(codeValue);
        const res = fn();
        setCodeOutput(JSON.stringify(res, null, 2));
        completeBlock('completed', `codelab.${block.id}`, 'executed', 30);
      } catch (err) {
        setCodeOutput(`Error: ${err instanceof Error ? err.message : String(err)}`);
      }
    };
    return (
      <div className="bg-[#0F172A] text-white rounded-xl border border-slate-700 overflow-hidden shadow-sm">
        <div className="px-4 py-2.5 bg-[#1E293B] border-b border-slate-700 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-extrabold">
            <Code2 className="w-4 h-4 text-[#FF8400]" />
            {block.title}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCodeValue(block.starterCode || '')}
              className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-700 hover:bg-slate-600 text-[10.5px] font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" /> Reset
            </button>
            <button
              type="button"
              onClick={runCode}
              className="inline-flex items-center gap-1 px-3 py-1 rounded text-[11px] font-extrabold text-white cursor-pointer"
              style={{ backgroundColor: accentColor }}
            >
              <Play className="w-3 h-3" /> Run Simulation
            </button>
          </div>
        </div>
        <div className="p-4 space-y-3">
          <textarea
            rows={5}
            value={codeValue}
            onChange={(e) => setCodeValue(e.target.value)}
            className="w-full rounded-lg bg-[#090D16] border border-slate-700 p-3 font-mono text-xs text-emerald-300 focus:border-[#FF8400] focus:outline-none"
          />
          {block.expectedHint && (
            <div className="text-[11px] text-slate-400">
              <strong className="text-[#FF8400]">Challenge Hint:</strong> {block.expectedHint}
            </div>
          )}
          {codeOutput && (
            <pre className="rounded-lg bg-black/60 border border-emerald-500/40 p-3 font-mono text-xs text-amber-300 overflow-x-auto">
              {codeOutput}
            </pre>
          )}
        </div>
      </div>
    );
  }

  if (block.type === 'sop_gate') {
    const isDanger = block.severity === 'DANGER';
    return (
      <div
        className={`rounded-xl border-2 p-5 space-y-3 ${
          isDanger ? 'bg-red-50/70 border-red-400' : 'bg-amber-50/70 border-amber-400'
        }`}
      >
        <div className="flex items-center gap-2">
          <AlertTriangle className={`w-5 h-5 ${isDanger ? 'text-red-600' : 'text-amber-600'}`} />
          <span className="text-xs font-mono font-black uppercase tracking-wider text-red-700">
            {block.severity || 'SAFETY'} GATE
          </span>
          <h3 className="text-sm font-extrabold text-slate-900">{block.title}</h3>
        </div>
        <p className="text-xs text-slate-800 leading-relaxed">{block.gateStatement}</p>
        <label className="flex items-center gap-2.5 p-3 rounded-lg bg-white border border-slate-300 cursor-pointer hover:border-[#FF8400]">
          <input
            type="checkbox"
            checked={gateChecked}
            onChange={(e) => {
              const ok = e.target.checked;
              setGateChecked(ok);
              completeBlock('verified', `gate.${block.id}`, String(ok), ok ? 25 : 0);
            }}
            className="w-4 h-4 accent-[#FF8400] cursor-pointer"
          />
          <span className="text-xs font-bold text-slate-900">{block.acknowledgementLabel}</span>
        </label>
      </div>
    );
  }

  // quiz
  const questions = block.questions || [];
  const correctQ = questions.filter((q) => quizSelected[q.id] === q.correctIndex).length;
  const pct = questions.length > 0 ? Math.round((correctQ / questions.length) * 100) : 100;
  const passing = block.passingScorePct ?? 80;
  const passed = pct >= passing;

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
      <div className="bg-[#0F172A] text-white px-5 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-extrabold">
          <ShieldCheck className="w-4 h-4 text-[#FF8400]" />
          {block.title}
        </div>
        <span className="text-[11px] font-mono text-slate-300">Pass Threshold: {passing}%</span>
      </div>
      <div className="p-5 space-y-4">
        {questions.map((q, qi) => (
          <div key={q.id} className="space-y-2">
            <div className="text-sm font-bold text-slate-900">
              <span className="font-mono text-[#FF8400] mr-1.5">Q{qi + 1}.</span>
              {q.prompt}
            </div>
            <div className="space-y-1.5">
              {q.options.map((opt, oi) => {
                const picked = quizSelected[q.id] === oi;
                const isRight = oi === q.correctIndex;
                return (
                  <button
                    key={oi}
                    type="button"
                    disabled={quizSubmitted}
                    onClick={() => setQuizSelected((p) => ({ ...p, [q.id]: oi }))}
                    className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${
                      quizSubmitted
                        ? isRight
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                          : picked
                          ? 'bg-red-50 border-red-500 text-red-950'
                          : 'bg-slate-50 border-slate-200 text-slate-500'
                        : picked
                        ? 'border-[#FF8400] bg-orange-50 text-slate-950 ring-2 ring-[#FF8400]/20'
                        : 'bg-white border-slate-200 hover:border-[#FF8400] text-slate-800'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {quizSubmitted && (
              <div className="text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-md px-3 py-2">
                <strong>Rationale:</strong> {q.rationale}
              </div>
            )}
          </div>
        ))}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200">
          {quizSubmitted ? (
            <div className="flex items-center gap-3 w-full justify-between">
              <div
                className={`text-sm font-extrabold flex items-center gap-1.5 ${
                  passed ? 'text-emerald-700' : 'text-red-700'
                }`}
              >
                {passed ? <CheckCircle2 className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
                Score: {pct}% ({passed ? 'PASSED' : 'RETAKE REQUIRED'})
              </div>
              <button
                type="button"
                onClick={() => {
                  setQuizSubmitted(false);
                  setQuizSelected({});
                }}
                className="px-3 py-1.5 rounded-lg bg-slate-800 text-white text-xs font-bold cursor-pointer"
              >
                Retry Quiz
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setQuizSubmitted(true);
                completeBlock(passed ? 'passed' : 'failed', 'cmi.core.score.raw', String(pct), passed ? 60 : 0, pct);
              }}
              className="px-4 py-2 rounded-lg text-white text-xs font-extrabold cursor-pointer"
              style={{ backgroundColor: accentColor }}
            >
              Submit Assessment
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
