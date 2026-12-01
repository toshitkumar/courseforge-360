'use client';

import React from 'react';
import { CourseDocument, CourseVariable, CourseVariableRule } from '@/types/course';
import { GitBranch, Plus, Trash2, Variable, ArrowRight } from 'lucide-react';

interface BranchingLogicViewProps {
  course: CourseDocument;
  onChange: (updated: CourseDocument) => void;
}

export default function BranchingLogicView({ course, onChange }: BranchingLogicViewProps) {
  const addVariable = () => {
    const v: CourseVariable = {
      id: `var-${Date.now()}`,
      name: `custom_flag_${course.variables.length + 1}`,
      type: 'boolean',
      initialValue: 'false',
      description: 'Tracks custom interaction state across slides and blocks',
    };
    onChange({ ...course, variables: [...course.variables, v] });
  };

  const addRule = () => {
    const r: CourseVariableRule = {
      id: `rule-${Date.now()}`,
      variableName: course.variables[0]?.name || 'learner_xp',
      operator: '>=',
      targetValue: '50',
      action: 'unlock_lesson',
      targetLessonId: course.lessons[course.lessons.length - 1]?.id,
      message: 'Unlock target module when learner reaches condition threshold.',
    };
    onChange({ ...course, rules: [...course.rules, r] });
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-100">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="bg-[#0F172A] text-white rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4 border-b-4 border-b-[#FF8400]">
          <div>
            <div className="text-xs font-mono uppercase tracking-widest text-[#FF8400] flex items-center gap-1.5">
              <GitBranch className="w-4 h-4" /> Storyline-Class Triggers &amp; Adaptive Logic
            </div>
            <h2 className="text-xl font-extrabold mt-1">Course Variables &amp; Conditional Branching</h2>
            <p className="text-xs text-slate-300 mt-1">
              Define persistent learner state variables and adaptive rules that unlock modules, jump paths, or issue credentials automatically.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={addVariable}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold cursor-pointer border border-slate-700"
            >
              <Plus className="w-4 h-4 text-[#FF8400]" /> Add Variable
            </button>
            <button
              type="button"
              onClick={addRule}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FF8400] hover:bg-[#E06D00] text-xs font-bold cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add Trigger Rule
            </button>
          </div>
        </div>

        {/* Variables Card */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3">
          <div className="text-xs font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
            <Variable className="w-4 h-4 text-[#FF8400]" /> Tracked Course Variables ({course.variables.length})
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {course.variables.map((v) => (
              <div key={v.id} className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={v.name}
                    onChange={(e) =>
                      onChange({
                        ...course,
                        variables: course.variables.map((x) => (x.id === v.id ? { ...x, name: e.target.value } : x)),
                      })
                    }
                    className="flex-1 rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-mono font-bold text-slate-900"
                  />
                  <select
                    value={v.type}
                    onChange={(e) =>
                      onChange({
                        ...course,
                        variables: course.variables.map((x) =>
                          x.id === v.id ? { ...x, type: e.target.value as CourseVariable['type'] } : x
                        ),
                      })
                    }
                    className="rounded border border-slate-300 bg-white px-2 py-1 text-xs font-semibold"
                  >
                    <option value="number">number</option>
                    <option value="boolean">boolean</option>
                    <option value="string">string</option>
                  </select>
                  <input
                    type="text"
                    value={v.initialValue}
                    onChange={(e) =>
                      onChange({
                        ...course,
                        variables: course.variables.map((x) =>
                          x.id === v.id ? { ...x, initialValue: e.target.value } : x
                        ),
                      })
                    }
                    className="w-20 rounded border border-slate-300 bg-white px-2 py-1 text-xs font-mono"
                    title="Initial value"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onChange({ ...course, variables: course.variables.filter((x) => x.id !== v.id) })
                    }
                    className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <input
                  type="text"
                  value={v.description}
                  onChange={(e) =>
                    onChange({
                      ...course,
                      variables: course.variables.map((x) => (x.id === v.id ? { ...x, description: e.target.value } : x)),
                    })
                  }
                  className="w-full rounded border border-slate-200 bg-white px-2.5 py-1 text-[11px] text-slate-600"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Trigger Rules Matrix */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3">
          <div className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
            Conditional Branching Rules ({course.rules.length})
          </div>
          {course.rules.map((r) => (
            <div key={r.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center gap-2">
              <span className="text-[10.5px] font-mono font-extrabold px-2 py-0.5 rounded bg-[#0F172A] text-[#FF8400]">
                IF
              </span>
              <select
                value={r.variableName}
                onChange={(e) =>
                  onChange({
                    ...course,
                    rules: course.rules.map((x) => (x.id === r.id ? { ...x, variableName: e.target.value } : x)),
                  })
                }
                className="rounded border border-slate-300 bg-white px-2 py-1 text-xs font-mono font-bold"
              >
                {course.variables.map((v) => (
                  <option key={v.id} value={v.name}>
                    {v.name}
                  </option>
                ))}
              </select>
              <select
                value={r.operator}
                onChange={(e) =>
                  onChange({
                    ...course,
                    rules: course.rules.map((x) =>
                      x.id === r.id ? { ...x, operator: e.target.value as CourseVariableRule['operator'] } : x
                    ),
                  })
                }
                className="rounded border border-slate-300 bg-white px-2 py-1 text-xs font-mono"
              >
                <option value=">=">&gt;=</option>
                <option value="<=">&lt;=</option>
                <option value="===">===</option>
                <option value="!=">!=</option>
              </select>
              <input
                type="text"
                value={r.targetValue}
                onChange={(e) =>
                  onChange({
                    ...course,
                    rules: course.rules.map((x) => (x.id === r.id ? { ...x, targetValue: e.target.value } : x)),
                  })
                }
                className="w-20 rounded border border-slate-300 bg-white px-2 py-1 text-xs font-mono font-bold"
              />
              <ArrowRight className="w-4 h-4 text-[#FF8400]" />
              <select
                value={r.action}
                onChange={(e) =>
                  onChange({
                    ...course,
                    rules: course.rules.map((x) =>
                      x.id === r.id ? { ...x, action: e.target.value as CourseVariableRule['action'] } : x
                    ),
                  })
                }
                className="rounded border border-slate-300 bg-white px-2 py-1 text-xs font-bold text-slate-900"
              >
                <option value="unlock_lesson">Unlock Lesson</option>
                <option value="jump_to_lesson">Jump to Lesson</option>
                <option value="award_badge">Award Certificate / Badge</option>
                <option value="show_remedial">Show Remedial Coaching</option>
              </select>
              <input
                type="text"
                value={r.message}
                onChange={(e) =>
                  onChange({
                    ...course,
                    rules: course.rules.map((x) => (x.id === r.id ? { ...x, message: e.target.value } : x)),
                  })
                }
                className="flex-1 min-w-[200px] rounded border border-slate-300 bg-white px-2.5 py-1 text-xs"
              />
              <button
                type="button"
                onClick={() => onChange({ ...course, rules: course.rules.filter((x) => x.id !== r.id) })}
                className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
