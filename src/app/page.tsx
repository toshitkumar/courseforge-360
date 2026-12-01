'use client';

import React, { useEffect, useState, useRef } from 'react';
import { CourseDocument } from '@/types/course';
import { COURSE_TEMPLATES, createBlankCourse } from '@/data/courseTemplates';
import { generateCourseFromPrompt } from '@/utils/aiCourseGenerator';
import {
  exportCourseJson,
  exportScormZip,
  exportWebHtml,
  exportXApiZip,
} from '@/utils/scormExporter';
import CourseStudioEditor from '@/components/CourseStudioEditor';
import BranchingLogicView from '@/components/BranchingLogicView';
import CoursePlayerView from '@/components/CoursePlayerView';
import PortalLmsPlayer from '@/components/PortalLmsPlayer';
import ProtectedAttribution from '@/components/ProtectedAttribution';
import {
  BookOpen,
  Copy,
  Download,
  FileArchive,
  FileCode2,
  GitBranch,
  GraduationCap,
  Layers,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';

type WorkspaceMode = 'studio' | 'logic' | 'player' | 'portal';

const STORAGE_KEY = 'courseforge_360_courses_v1';

export default function CourseForgeStudioPage() {
  const [courses, setCourses] = useState<CourseDocument[]>(COURSE_TEMPLATES);
  const [activeId, setActiveId] = useState<string>(COURSE_TEMPLATES[0].id);
  const [mode, setMode] = useState<WorkspaceMode>('studio');
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [hydrated, setHydrated] = useState<boolean>(false);
  const [showAiModal, setShowAiModal] = useState<boolean>(false);
  const [aiTitle, setAiTitle] = useState<string>('');
  const [aiPrompt, setAiPrompt] = useState<string>('');
  const [exportNotice, setExportNotice] = useState<string>('');
  const jsonInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CourseDocument[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setCourses(parsed);
          setActiveId(parsed[0].id);
        }
      }
      if (typeof window !== 'undefined' && window.innerWidth < 1024) {
        setSidebarOpen(false);
      }
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(courses));
    } catch {}
  }, [courses, hydrated]);

  const activeCourse = courses.find((c) => c.id === activeId) || courses[0];

  const handleUpdateCourse = (updated: CourseDocument) => {
    setCourses((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
  };

  const handleCreateBlank = () => {
    const fresh = createBlankCourse();
    setCourses((prev) => [fresh, ...prev]);
    setActiveId(fresh.id);
    setMode('studio');
  };

  const handleGenerateAiCourse = () => {
    if (!aiPrompt.trim()) return;
    const generated = generateCourseFromPrompt(aiPrompt, aiTitle);
    setCourses((prev) => [generated, ...prev]);
    setActiveId(generated.id);
    setShowAiModal(false);
    setAiPrompt('');
    setAiTitle('');
    setMode('studio');
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const parsed = JSON.parse(String(r.result || '')) as CourseDocument;
        if (parsed?.title && Array.isArray(parsed.lessons)) {
          const imp: CourseDocument = { ...parsed, id: `course-${Date.now()}` };
          setCourses((prev) => [imp, ...prev]);
          setActiveId(imp.id);
        }
      } catch {
        alert('Invalid CourseForge JSON file.');
      }
    };
    r.readAsText(f);
    e.target.value = '';
  };

  const notifyExport = (msg: string) => {
    setExportNotice(msg);
    setTimeout(() => setExportNotice(''), 2500);
  };

  return (
    <div className="h-screen flex flex-col bg-slate-100 overflow-hidden">
      <div className="no-print shrink-0">
        <ProtectedAttribution variant="top" />
      </div>

      {/* Top Studio Header */}
      <header className="no-print sticky top-0 z-40 bg-[#0F172A] text-white border-b border-slate-800 shadow-md shrink-0">
        <div className="px-3 sm:px-5 h-15 flex items-center justify-between gap-2 max-w-[3840px] mx-auto">
          {/* Left: Sidebar Toggle + Brand */}
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                sidebarOpen
                  ? 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
                  : 'bg-[#FF8400] text-white border-[#FF8400] hover:bg-[#E06D00]'
              }`}
            >
              {sidebarOpen ? <PanelLeftClose className="w-4 h-4" /> : <PanelLeftOpen className="w-4 h-4" />}
              <span className="hidden sm:inline">{sidebarOpen ? 'Hide Courses' : 'Show Courses'}</span>
            </button>

            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-[#FF8400] text-white font-black text-sm flex items-center justify-center shadow-sm shrink-0">
                CF
              </div>
              <div className="hidden xl:block truncate">
                <div className="text-xs font-black tracking-wider uppercase flex items-center gap-1.5">
                  CourseForge <span className="text-[#FF8400]">360</span>
                  <span className="px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 text-[9px] font-mono">
                    SCORM + xAPI
                  </span>
                </div>
                <div className="text-[10px] text-slate-400">
                  Next-Gen Interactive Course &amp; Portal LMS Studio
                </div>
              </div>
            </div>
          </div>

          {/* Center: 4 Workspace Modes */}
          <div className="hidden lg:flex items-center bg-slate-900 p-1 rounded-lg border border-slate-700">
            {(
              [
                { id: 'studio', label: 'Course Studio', icon: <Layers className="w-3.5 h-3.5" /> },
                { id: 'logic', label: 'Branching & Rules', icon: <GitBranch className="w-3.5 h-3.5" /> },
                { id: 'player', label: 'Course Player', icon: <GraduationCap className="w-3.5 h-3.5" /> },
                { id: 'portal', label: 'Portal SCORM LMS', icon: <FileArchive className="w-3.5 h-3.5" /> },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMode(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                  mode === tab.id ? 'bg-[#FF8400] text-white shadow-sm' : 'text-slate-300 hover:text-white'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>

          {/* Right: AI Generator + SCORM / xAPI / Web Exports */}
          <div className="flex items-center gap-1.5 shrink-0">
            {exportNotice && (
              <span className="hidden 2xl:inline text-[10.5px] font-bold text-emerald-400 mr-1">
                {exportNotice}
              </span>
            )}

            <button
              type="button"
              onClick={() => setShowAiModal(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-extrabold shadow-sm cursor-pointer whitespace-nowrap"
              title="Convert SOP, Syllabus or Topic into an Interactive Course"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">AI Co-Pilot</span>
            </button>

            <input ref={jsonInputRef} type="file" accept=".json" onChange={handleImportJson} className="hidden" />
            <button
              type="button"
              onClick={() => jsonInputRef.current?.click()}
              className="hidden md:inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] font-semibold cursor-pointer"
              title="Import Course JSON"
            >
              <Upload className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => exportCourseJson(activeCourse)}
              className="hidden md:inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] font-semibold cursor-pointer"
              title="Export Course JSON"
            >
              <Download className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => {
                exportWebHtml(activeCourse);
                notifyExport('Exported HTML5!');
              }}
              className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] font-bold cursor-pointer"
              title="Export Standalone HTML5 Course"
            >
              <FileCode2 className="w-3.5 h-3.5 text-sky-400" />
              Web
            </button>

            <button
              type="button"
              onClick={async () => {
                await exportXApiZip(activeCourse);
                notifyExport('Exported xAPI .ZIP!');
              }}
              className="hidden md:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] font-bold cursor-pointer"
              title="Export xAPI (Tin Can) .ZIP"
            >
              xAPI
            </button>

            <button
              type="button"
              onClick={async () => {
                await exportScormZip(activeCourse, activeCourse.scormVersion);
                notifyExport(`Exported SCORM ${activeCourse.scormVersion}!`);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FF8400] hover:bg-[#E06D00] text-white text-[11px] font-extrabold shadow-sm cursor-pointer whitespace-nowrap"
              title="Export LMS-Ready SCORM .ZIP Package"
            >
              <FileArchive className="w-3.5 h-3.5" />
              <span>SCORM {activeCourse.scormVersion} .ZIP</span>
            </button>
          </div>
        </div>

        {/* Mobile Mode Switcher */}
        <div className="grid grid-cols-4 lg:hidden border-t border-slate-800 px-2 py-1.5 gap-1 bg-slate-900">
          {(
            [
              { id: 'studio', label: 'Studio' },
              { id: 'logic', label: 'Branching' },
              { id: 'player', label: 'Player' },
              { id: 'portal', label: 'SCORM LMS' },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={`py-1.5 rounded text-[11px] font-bold ${
                mode === m.id ? 'bg-[#FF8400] text-white' : 'text-slate-300'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </header>

      {/* Main Body */}
      <div className="relative flex-1 flex overflow-hidden min-h-0">
        {/* Mobile Backdrop */}
        <div
          onClick={() => setSidebarOpen(false)}
          className={`fixed inset-0 bg-black/50 z-40 lg:hidden transition-opacity ${
            sidebarOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
          }`}
        />

        {/* Sliding Course Library Sidebar */}
        <aside
          className={`no-print sidebar-slide fixed inset-y-0 left-0 z-50 w-[85vw] max-w-[300px] lg:static lg:z-auto lg:max-w-none bg-[#161F33] text-slate-200 flex flex-col border-slate-800 overflow-hidden shrink-0 ${
            sidebarOpen
              ? 'translate-x-0 opacity-100 border-r lg:w-72 xl:w-80'
              : '-translate-x-full opacity-0 border-r-0 pointer-events-none lg:w-0'
          }`}
        >
          <div className="w-[85vw] max-w-[300px] lg:w-72 xl:w-80 flex flex-col h-full shrink-0">
            <div className="p-3.5 border-b border-slate-800 space-y-2">
              <button
                type="button"
                onClick={handleCreateBlank}
                className="w-full py-2.5 px-3 rounded-lg bg-[#FF8400] hover:bg-[#E06D00] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Create New Course
              </button>
            </div>

            <div className="px-3.5 pt-3 pb-1.5 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <span>Course Library ({courses.length})</span>
              <span className="text-[#FF8400]">RISE + STORYLINE+</span>
            </div>

            <div className="flex-1 overflow-y-auto px-2.5 pb-3 space-y-1.5">
              {courses.map((c) => {
                const isAct = c.id === activeCourse.id;
                return (
                  <div
                    key={c.id}
                    onClick={() => {
                      setActiveId(c.id);
                      if (typeof window !== 'undefined' && window.innerWidth < 1024) setSidebarOpen(false);
                    }}
                    className={`group rounded-xl p-3 border transition-all cursor-pointer ${
                      isAct
                        ? 'bg-slate-800 border-[#FF8400] shadow-sm'
                        : 'bg-slate-900/50 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-mono text-[10px] font-bold text-[#FF8400]">{c.code}</span>
                      <div className="flex items-center gap-1">
                        <span className="text-[9.5px] px-1.5 py-0.5 rounded bg-slate-700 text-slate-300 font-mono">
                          SCORM {c.scormVersion}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            const copy: CourseDocument = {
                              ...JSON.parse(JSON.stringify(c)),
                              id: `course-${Date.now()}`,
                              code: `${c.code}-COPY`,
                              title: `${c.title} (Copy)`,
                            };
                            setCourses((p) => [copy, ...p]);
                            setActiveId(copy.id);
                          }}
                          className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-white cursor-pointer"
                          title="Duplicate Course"
                        >
                          <Copy className="w-3 h-3" />
                        </button>
                        {courses.length > 1 && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              const rem = courses.filter((x) => x.id !== c.id);
                              setCourses(rem);
                              if (activeId === c.id) setActiveId(rem[0].id);
                            }}
                            className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-red-400 cursor-pointer"
                            title="Delete Course"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="text-xs font-bold text-white mt-1 line-clamp-2">{c.title}</div>
                    <div className="mt-1.5 flex items-center justify-between text-[10px] text-slate-400">
                      <span className="inline-flex items-center gap-1 truncate">
                        <BookOpen className="w-3 h-3 text-[#FF8400]" />
                        {c.category}
                      </span>
                      <span className="font-mono shrink-0">{c.lessons.length} lessons</span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="p-3 border-t border-slate-800 flex items-center justify-between bg-[#0F172A]">
              <span className="text-[10px] text-slate-400">CourseForge 360 v1</span>
              <button
                type="button"
                onClick={() => {
                  setCourses(COURSE_TEMPLATES);
                  setActiveId(COURSE_TEMPLATES[0].id);
                }}
                className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-slate-400 hover:text-[#FF8400] cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" /> Reset
              </button>
            </div>
          </div>
        </aside>

        {/* Active Workspace Panel */}
        <main className="flex-1 flex overflow-hidden min-w-0">
          {mode === 'studio' && (
            <CourseStudioEditor
              key={activeCourse.id}
              course={activeCourse}
              onChange={handleUpdateCourse}
            />
          )}
          {mode === 'logic' && (
            <BranchingLogicView course={activeCourse} onChange={handleUpdateCourse} />
          )}
          {mode === 'player' && <CoursePlayerView key={activeCourse.id} course={activeCourse} />}
          {mode === 'portal' && <PortalLmsPlayer activeCourse={activeCourse} />}
        </main>
      </div>

      {/* AI Co-Pilot Prompt / SOP-to-Course Modal */}
      {showAiModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 border-t-4 border-t-indigo-600 max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                <Sparkles className="w-5 h-5 text-indigo-600" />
                AI Co-Pilot: SOP / Syllabus → Interactive Course
              </div>
              <button
                type="button"
                onClick={() => setShowAiModal(false)}
                className="p-1 text-slate-400 hover:text-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Course Title
                </label>
                <input
                  type="text"
                  value={aiTitle}
                  onChange={(e) => setAiTitle(e.target.value)}
                  placeholder="e.g. LiDAR Calibration & Safety Interlock Training"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-indigo-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Paste SOP Steps, Topic, or Outline (One line per key step)
                </label>
                <textarea
                  rows={6}
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  placeholder="1. Pause target aisle in GreyMatter Console&#10;2. Apply personal LOTO padlock on perimeter gate&#10;3. Inspect 2D safety LiDAR and clean with IPA&#10;4. Hold Blue Reset for 2s and verify telemetry"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-indigo-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAiModal(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-bold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleGenerateAiCourse}
                className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" /> Generate Interactive Course
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="no-print shrink-0">
        <ProtectedAttribution variant="bottom" />
      </div>
    </div>
  );
}
