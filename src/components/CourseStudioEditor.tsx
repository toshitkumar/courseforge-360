'use client';

import React, { useState } from 'react';
import { BlockType, CourseBlock, CourseDocument, CourseLesson } from '@/types/course';
import { BLOCK_CATALOG, createStarterBlock } from '@/data/courseTemplates';
import InteractiveBlockRenderer from '@/components/InteractiveBlockRenderer';
import {
  ArrowDown,
  ArrowUp,
  ImagePlus,
  Layers,
  MapPin,
  Plus,
  Settings2,
  Trash2,
  Eye,
} from 'lucide-react';

interface CourseStudioEditorProps {
  course: CourseDocument;
  onChange: (updated: CourseDocument) => void;
}

export default function CourseStudioEditor({ course, onChange }: CourseStudioEditorProps) {
  const [selectedLessonId, setSelectedLessonId] = useState<string>(course.lessons[0]?.id || '');
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [editingBlockId, setEditingBlockId] = useState<string | null>(
    course.lessons[0]?.blocks[0]?.id || null
  );

  const activeLesson =
    course.lessons.find((l) => l.id === selectedLessonId) || course.lessons[0];

  const updateCourse = <K extends keyof CourseDocument>(key: K, val: CourseDocument[K]) => {
    onChange({ ...course, [key]: val, updatedAt: new Date().toISOString() });
  };

  const updateLesson = (lessonId: string, patch: Partial<CourseLesson>) => {
    updateCourse(
      'lessons',
      course.lessons.map((l) => (l.id === lessonId ? { ...l, ...patch } : l))
    );
  };

  const addLesson = () => {
    const num = course.lessons.length + 1;
    const fresh: CourseLesson = {
      id: `les-${Date.now()}`,
      section: `Module 0${num}`,
      title: `${num}.1 New Interactive Lesson`,
      durationMins: 5,
      blocks: [createStarterBlock('hero_text'), createStarterBlock('process')],
    };
    updateCourse('lessons', [...course.lessons, fresh]);
    setSelectedLessonId(fresh.id);
    setEditingBlockId(fresh.blocks[0].id);
  };

  const deleteLesson = (id: string) => {
    if (course.lessons.length <= 1) return;
    const rem = course.lessons.filter((l) => l.id !== id);
    updateCourse('lessons', rem);
    setSelectedLessonId(rem[0].id);
  };

  const addBlock = (type: BlockType) => {
    if (!activeLesson) return;
    const blk = createStarterBlock(type);
    updateLesson(activeLesson.id, { blocks: [...activeLesson.blocks, blk] });
    setEditingBlockId(blk.id);
  };

  const updateBlock = (blockId: string, patch: Partial<CourseBlock>) => {
    if (!activeLesson) return;
    updateLesson(activeLesson.id, {
      blocks: activeLesson.blocks.map((b) => (b.id === blockId ? { ...b, ...patch } : b)),
    });
  };

  const moveBlock = (idx: number, dir: -1 | 1) => {
    if (!activeLesson) return;
    const next = [...activeLesson.blocks];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    updateLesson(activeLesson.id, { blocks: next });
  };

  const removeBlock = (blockId: string) => {
    if (!activeLesson) return;
    updateLesson(activeLesson.id, {
      blocks: activeLesson.blocks.filter((b) => b.id !== blockId),
    });
  };

  const inputCls =
    'w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-[#FF8400] focus:outline-none';
  const lblCls = 'block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1';

  return (
    <div className="flex-1 flex flex-col lg:flex-row overflow-hidden h-full">
      {/* LEFT: Lesson Outline & 11-Block Editor */}
      <div className="w-full lg:w-[46%] xl:w-[44%] bg-white border-r border-slate-200 flex flex-col h-full overflow-hidden">
        <div className="px-4 py-2.5 bg-[#0F172A] text-white flex items-center justify-between gap-2 shrink-0">
          <div className="min-w-0">
            <div className="text-xs font-extrabold flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-[#FF8400]" />
              Unified Block + Slide Studio
            </div>
            <div className="text-[10px] text-slate-400 font-mono truncate">
              {course.code} • {course.lessons.length} Lessons • SCORM {course.scormVersion}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowSettings((v) => !v)}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-[11px] font-bold cursor-pointer border ${
              showSettings
                ? 'bg-[#FF8400] text-white border-[#FF8400]'
                : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
            }`}
          >
            <Settings2 className="w-3.5 h-3.5" />
            Course Settings
          </button>
        </div>

        {/* Lesson Pills */}
        <div className="px-3 py-2 bg-slate-100 border-b border-slate-200 space-y-2 shrink-0">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-600">
              Lessons ({course.lessons.length})
            </span>
            <button
              type="button"
              onClick={addLesson}
              className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#FF8400] hover:bg-[#E06D00] text-white text-[10.5px] font-bold cursor-pointer"
            >
              <Plus className="w-3 h-3" /> Add Lesson
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {course.lessons.map((l, idx) => {
              const active = l.id === activeLesson?.id && !showSettings;
              return (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => {
                    setSelectedLessonId(l.id);
                    setShowSettings(false);
                  }}
                  className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-bold flex items-center gap-1.5 cursor-pointer ${
                    active
                      ? 'bg-[#0F172A] text-white border-[#FF8400]'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-[#FF8400]'
                  }`}
                >
                  <span className="font-mono text-[#FF8400]">L{idx + 1}</span>
                  <span className="truncate max-w-[130px]">{l.title}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Studio Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {showSettings ? (
            <div className="space-y-3">
              <div>
                <label className={lblCls}>Course Title</label>
                <input
                  type="text"
                  value={course.title}
                  onChange={(e) => updateCourse('title', e.target.value)}
                  className={`${inputCls} font-bold`}
                />
              </div>
              <div>
                <label className={lblCls}>Subtitle / Learning Promise</label>
                <textarea
                  rows={2}
                  value={course.subtitle}
                  onChange={(e) => updateCourse('subtitle', e.target.value)}
                  className={inputCls}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={lblCls}>Course Code</label>
                  <input
                    type="text"
                    value={course.code}
                    onChange={(e) => updateCourse('code', e.target.value)}
                    className={`${inputCls} font-mono`}
                  />
                </div>
                <div>
                  <label className={lblCls}>Author</label>
                  <input
                    type="text"
                    value={course.author}
                    onChange={(e) => updateCourse('author', e.target.value)}
                    className={inputCls}
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className={lblCls}>Accent Color</label>
                  <input
                    type="color"
                    value={course.accentColor}
                    onChange={(e) => updateCourse('accentColor', e.target.value)}
                    className="w-full h-8 rounded cursor-pointer border border-slate-300"
                  />
                </div>
                <div>
                  <label className={lblCls}>Passing Score %</label>
                  <input
                    type="number"
                    min={50}
                    max={100}
                    value={course.passingScorePct}
                    onChange={(e) => updateCourse('passingScorePct', Number(e.target.value) || 80)}
                    className={`${inputCls} font-mono font-bold`}
                  />
                </div>
                <div>
                  <label className={lblCls}>Default SCORM</label>
                  <select
                    value={course.scormVersion}
                    onChange={(e) => updateCourse('scormVersion', e.target.value as '1.2' | '2004')}
                    className={inputCls}
                  >
                    <option value="1.2">SCORM 1.2</option>
                    <option value="2004">SCORM 2004</option>
                  </select>
                </div>
              </div>
              <label className="flex items-center gap-2 p-2.5 rounded-lg bg-slate-50 border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={course.enableCertificate}
                  onChange={(e) => updateCourse('enableCertificate', e.target.checked)}
                  className="w-4 h-4 accent-[#FF8400]"
                />
                <span className="text-xs font-bold text-slate-800">
                  Issue Printable Completion Certificate when Passed
                </span>
              </label>
            </div>
          ) : activeLesson ? (
            <>
              {/* Active Lesson Info */}
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-extrabold uppercase text-[#FF8400]">
                    Lesson Details
                  </span>
                  {course.lessons.length > 1 && (
                    <button
                      type="button"
                      onClick={() => deleteLesson(activeLesson.id)}
                      className="text-[10.5px] font-semibold text-red-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" /> Delete Lesson
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-12 gap-2">
                  <div className="col-span-5">
                    <label className={lblCls}>Section Tag</label>
                    <input
                      type="text"
                      value={activeLesson.section}
                      onChange={(e) => updateLesson(activeLesson.id, { section: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div className="col-span-5">
                    <label className={lblCls}>Lesson Title</label>
                    <input
                      type="text"
                      value={activeLesson.title}
                      onChange={(e) => updateLesson(activeLesson.id, { title: e.target.value })}
                      className={`${inputCls} font-semibold`}
                    />
                  </div>
                  <div className="col-span-2">
                    <label className={lblCls}>Mins</label>
                    <input
                      type="number"
                      min={1}
                      value={activeLesson.durationMins}
                      onChange={(e) =>
                        updateLesson(activeLesson.id, { durationMins: Number(e.target.value) || 5 })
                      }
                      className={inputCls}
                    />
                  </div>
                </div>
              </div>

              {/* Block Palette — 11 Interactive Blocks */}
              <div className="space-y-2">
                <div className={lblCls}>Add Interactive Learning Block (Beats Rise + Storyline)</div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                  {BLOCK_CATALOG.map((item) => (
                    <button
                      key={item.type}
                      type="button"
                      onClick={() => addBlock(item.type)}
                      title={item.description}
                      className="p-2 rounded-lg border border-slate-200 hover:border-[#FF8400] hover:bg-orange-50/40 bg-white text-left transition-all cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[11px] font-extrabold text-slate-900 truncate">
                          + {item.label}
                        </span>
                        <span className="text-[8.5px] font-mono font-bold px-1 py-0.5 rounded bg-slate-100 text-[#FF8400]">
                          {item.badge}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Active Lesson Blocks Stack */}
              <div className="space-y-2.5 pt-2 border-t border-slate-200">
                <div className={lblCls}>
                  Lesson Blocks ({activeLesson.blocks.length}) — Click to customize
                </div>
                {activeLesson.blocks.map((blk, idx) => {
                  const isOpen = editingBlockId === blk.id;
                  return (
                    <div
                      key={blk.id}
                      className={`rounded-xl border transition-colors ${
                        isOpen ? 'border-[#FF8400] bg-white shadow-sm' : 'border-slate-200 bg-slate-50/70'
                      }`}
                    >
                      <div className="px-3 py-2 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingBlockId(isOpen ? null : blk.id)}
                          className="flex items-center gap-2 min-w-0 text-left flex-1 cursor-pointer"
                        >
                          <span className="text-[9.5px] font-mono font-black uppercase px-1.5 py-0.5 rounded bg-[#0F172A] text-[#FF8400] shrink-0">
                            {blk.type.replace('_', ' ')}
                          </span>
                          <span className="text-xs font-bold text-slate-900 truncate">{blk.title}</span>
                        </button>
                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => moveBlock(idx, -1)}
                            className="p-1 text-slate-400 hover:text-slate-900 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveBlock(idx, 1)}
                            className="p-1 text-slate-400 hover:text-slate-900 cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeBlock(blk.id)}
                            className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {isOpen && (
                        <div className="p-3 pt-2 border-t border-slate-200 space-y-2.5">
                          <div>
                            <label className={lblCls}>Block Title</label>
                            <input
                              type="text"
                              value={blk.title}
                              onChange={(e) => updateBlock(blk.id, { title: e.target.value })}
                              className={`${inputCls} font-semibold`}
                            />
                          </div>

                          {blk.type === 'hero_text' && (
                            <>
                              <div>
                                <label className={lblCls}>Body Copy</label>
                                <textarea
                                  rows={3}
                                  value={blk.body || ''}
                                  onChange={(e) => updateBlock(blk.id, { body: e.target.value })}
                                  className={inputCls}
                                />
                              </div>
                              <div>
                                <label className={lblCls}>Key Takeaway Callout</label>
                                <input
                                  type="text"
                                  value={blk.callout || ''}
                                  onChange={(e) => updateBlock(blk.id, { callout: e.target.value })}
                                  className={inputCls}
                                />
                              </div>
                            </>
                          )}

                          {blk.type === 'hotspot' && (
                            <div className="space-y-2">
                              <div className="flex items-center justify-between gap-2">
                                <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-[#FF8400] text-white text-[10.5px] font-bold cursor-pointer">
                                  <ImagePlus className="w-3.5 h-3.5" /> Upload Custom Diagram
                                  <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(e) => {
                                      const f = e.target.files?.[0];
                                      if (!f) return;
                                      const r = new FileReader();
                                      r.onload = () => updateBlock(blk.id, { hotspotImageUrl: String(r.result || '') });
                                      r.readAsDataURL(f);
                                    }}
                                  />
                                </label>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateBlock(blk.id, {
                                      hotspotPins: [
                                        ...(blk.hotspotPins || []),
                                        {
                                          id: `pin-${Date.now()}`,
                                          xPct: 50,
                                          yPct: 50,
                                          badge: String((blk.hotspotPins?.length || 0) + 1).padStart(2, '0'),
                                          label: 'New Component Hotspot',
                                          description: 'Inspect and verify tolerance before dispatch.',
                                        },
                                      ],
                                    })
                                  }
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#FF8400] text-white text-[10.5px] font-bold cursor-pointer"
                                >
                                  <MapPin className="w-3 h-3" /> Add Pin
                                </button>
                              </div>
                              {(blk.hotspotPins || []).map((pin) => (
                                <div key={pin.id} className="p-2 rounded bg-slate-50 border border-slate-200 space-y-1.5">
                                  <div className="grid grid-cols-12 gap-1.5">
                                    <input
                                      type="text"
                                      value={pin.label}
                                      onChange={(e) =>
                                        updateBlock(blk.id, {
                                          hotspotPins: blk.hotspotPins?.map((p) =>
                                            p.id === pin.id ? { ...p, label: e.target.value } : p
                                          ),
                                        })
                                      }
                                      className={`${inputCls} col-span-6 font-semibold`}
                                    />
                                    <input
                                      type="number"
                                      min={5}
                                      max={95}
                                      value={pin.xPct}
                                      onChange={(e) =>
                                        updateBlock(blk.id, {
                                          hotspotPins: blk.hotspotPins?.map((p) =>
                                            p.id === pin.id ? { ...p, xPct: Number(e.target.value) } : p
                                          ),
                                        })
                                      }
                                      title="X %"
                                      className={`${inputCls} col-span-3 font-mono`}
                                    />
                                    <input
                                      type="number"
                                      min={5}
                                      max={95}
                                      value={pin.yPct}
                                      onChange={(e) =>
                                        updateBlock(blk.id, {
                                          hotspotPins: blk.hotspotPins?.map((p) =>
                                            p.id === pin.id ? { ...p, yPct: Number(e.target.value) } : p
                                          ),
                                        })
                                      }
                                      title="Y %"
                                      className={`${inputCls} col-span-3 font-mono`}
                                    />
                                  </div>
                                  <input
                                    type="text"
                                    value={pin.description}
                                    onChange={(e) =>
                                      updateBlock(blk.id, {
                                        hotspotPins: blk.hotspotPins?.map((p) =>
                                          p.id === pin.id ? { ...p, description: e.target.value } : p
                                        ),
                                      })
                                    }
                                    className={inputCls}
                                  />
                                </div>
                              ))}
                            </div>
                          )}

                          {blk.type === 'code_lab' && (
                            <div>
                              <label className={lblCls}>Editable Starter JS Code</label>
                              <textarea
                                rows={4}
                                value={blk.starterCode || ''}
                                onChange={(e) => updateBlock(blk.id, { starterCode: e.target.value })}
                                className={`${inputCls} font-mono`}
                              />
                            </div>
                          )}

                          {blk.type === 'scenario' && (
                            <>
                              <div>
                                <label className={lblCls}>Scenario Situation</label>
                                <textarea
                                  rows={2}
                                  value={blk.situation || ''}
                                  onChange={(e) => updateBlock(blk.id, { situation: e.target.value })}
                                  className={inputCls}
                                />
                              </div>
                            </>
                          )}

                          {blk.type === 'sop_gate' && (
                            <>
                              <div>
                                <label className={lblCls}>Safety Gate Statement</label>
                                <textarea
                                  rows={2}
                                  value={blk.gateStatement || ''}
                                  onChange={(e) => updateBlock(blk.id, { gateStatement: e.target.value })}
                                  className={inputCls}
                                />
                              </div>
                            </>
                          )}

                          {blk.type === 'quiz' && (
                            <div className="space-y-2">
                              {(blk.questions || []).map((q, qi) => (
                                <div key={q.id} className="p-2 rounded bg-slate-50 border border-slate-200 space-y-1.5">
                                  <input
                                    type="text"
                                    value={q.prompt}
                                    onChange={(e) =>
                                      updateBlock(blk.id, {
                                        questions: blk.questions?.map((item) =>
                                          item.id === q.id ? { ...item, prompt: e.target.value } : item
                                        ),
                                      })
                                    }
                                    placeholder={`Question ${qi + 1}`}
                                    className={`${inputCls} font-semibold`}
                                  />
                                </div>
                              ))}
                              <button
                                type="button"
                                onClick={() =>
                                  updateBlock(blk.id, {
                                    questions: [
                                      ...(blk.questions || []),
                                      {
                                        id: `q-${Date.now()}`,
                                        prompt: 'New multiple-choice question?',
                                        options: ['Correct Answer', 'Distractor A', 'Distractor B'],
                                        correctIndex: 0,
                                        rationale: 'Clear verification rationale.',
                                      },
                                    ],
                                  })
                                }
                                className="px-2.5 py-1 rounded bg-[#FF8400] text-white text-[10.5px] font-bold cursor-pointer"
                              >
                                + Add Quiz Question
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          ) : null}
        </div>
      </div>

      {/* RIGHT: Real-Time Interactive Preview */}
      <div className="hidden lg:flex lg:w-[54%] xl:w-[56%] flex-col h-full bg-slate-100 overflow-hidden">
        <div className="h-10 bg-white border-b border-slate-200 px-4 flex items-center justify-between text-xs shrink-0">
          <div className="flex items-center gap-2 font-bold text-slate-700 truncate">
            <Eye className="w-3.5 h-3.5 text-[#FF8400]" />
            <span>Live Interactive Lesson Preview — {activeLesson?.title}</span>
          </div>
          <span className="text-[10.5px] font-mono text-slate-500">
            Click blocks to test learner experience
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {activeLesson && (
            <div className="max-w-3xl mx-auto space-y-4">
              <div
                className="rounded-xl p-5 text-white shadow-sm"
                style={{ backgroundColor: course.darkColor, borderBottom: `4px solid ${course.accentColor}` }}
              >
                <div className="text-[10.5px] font-mono uppercase tracking-widest" style={{ color: course.accentColor }}>
                  {activeLesson.section}
                </div>
                <h2 className="text-xl font-extrabold mt-1">{activeLesson.title}</h2>
              </div>

              {activeLesson.blocks.map((blk) => (
                <InteractiveBlockRenderer key={blk.id} block={blk} accentColor={course.accentColor} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
