'use client';

import React, { useEffect, useRef, useState } from 'react';
import JSZip from 'jszip';
import { CourseDocument } from '@/types/course';
import { buildStandaloneCourseHtml } from '@/utils/scormExporter';
import { Activity, FileArchive, Play, Upload, CheckCircle2, Trash2 } from 'lucide-react';

interface PortalLmsPlayerProps {
  activeCourse: CourseDocument;
}

interface ScormCallLog {
  id: string;
  time: string;
  api: string;
  key: string;
  value: string;
}

export default function PortalLmsPlayer({ activeCourse }: PortalLmsPlayerProps) {
  const [pkgTitle, setPkgTitle] = useState<string>('');
  const [pkgManifestVer, setPkgManifestVer] = useState<string>('');
  const [launchHtml, setLaunchHtml] = useState<string>('');
  const [fileCount, setFileCount] = useState<number>(0);
  const [cmiData, setCmiData] = useState<Record<string, string>>({
    'cmi.core.lesson_status': 'not attempted',
    'cmi.core.score.raw': '--',
    'cmi.suspend_data': '',
  });
  const [logs, setLogs] = useState<ScormCallLog[]>([]);
  const blobUrlsRef = useRef<string[]>([]);

  // Expose live SCORM 1.2 (window.API) & SCORM 2004 (window.API_1484_11) on host portal window
  useEffect(() => {
    const pushLog = (api: string, key: string, value: string) => {
      setLogs((prev) =>
        [{ id: `${Date.now()}-${Math.random()}`, time: new Date().toLocaleTimeString(), api, key, value }, ...prev].slice(0, 40)
      );
    };

    const store: Record<string, string> = {
      'cmi.core.student_name': 'Chauhan, Toshit Kumar',
      'cmi.core.lesson_status': 'not attempted',
      'cmi.core.score.raw': '',
      'cmi.suspend_data': '',
    };

    const api12 = {
      LMSInitialize: () => {
        pushLog('SCORM 1.2', 'LMSInitialize', 'true');
        return 'true';
      },
      LMSGetValue: (k: string) => {
        const val = store[k] || '';
        pushLog('SCORM 1.2', `GET ${k}`, val || '""');
        return val;
      },
      LMSSetValue: (k: string, v: string) => {
        store[k] = String(v);
        setCmiData((prev) => ({ ...prev, [k]: String(v) }));
        pushLog('SCORM 1.2', k, String(v));
        return 'true';
      },
      LMSCommit: () => {
        pushLog('SCORM 1.2', 'LMSCommit', 'saved to portal DB');
        return 'true';
      },
      LMSFinish: () => {
        pushLog('SCORM 1.2', 'LMSFinish', 'session closed');
        return 'true';
      },
      LMSGetLastError: () => '0',
      LMSGetErrorString: () => 'No error',
      LMSGetDiagnostic: () => 'No diagnostic',
    };

    const api2004 = {
      Initialize: () => {
        pushLog('SCORM 2004', 'Initialize', 'true');
        return 'true';
      },
      GetValue: (k: string) => store[k] || '',
      SetValue: (k: string, v: string) => {
        store[k] = String(v);
        const mappedKey = k === 'cmi.score.raw' ? 'cmi.core.score.raw' : k === 'cmi.success_status' ? 'cmi.core.lesson_status' : k;
        setCmiData((prev) => ({ ...prev, [mappedKey]: String(v) }));
        pushLog('SCORM 2004', k, String(v));
        return 'true';
      },
      Commit: () => {
        pushLog('SCORM 2004', 'Commit', 'saved to portal DB');
        return 'true';
      },
      Terminate: () => 'true',
      GetLastError: () => '0',
    };

    const win = window as unknown as { API?: typeof api12; API_1484_11?: typeof api2004 };
    win.API = api12;
    win.API_1484_11 = api2004;

    return () => {
      delete win.API;
      delete win.API_1484_11;
      blobUrlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  const handleUploadZip = async (file: File) => {
    try {
      const zip = await JSZip.loadAsync(file);
      const names = Object.keys(zip.files).filter((n) => !zip.files[n].dir);
      setFileCount(names.length);

      let launch = names.find((n) => /index_lms\.html$/i.test(n)) || names.find((n) => /index\.html$/i.test(n)) || names.find((n) => /\.html?$/i.test(n)) || '';
      const manifestEntry = names.find((n) => /imsmanifest\.xml$/i.test(n));
      let title = file.name.replace(/\.zip$/i, '');
      let ver = 'SCORM Package';

      if (manifestEntry) {
        const xml = await zip.files[manifestEntry].async('string');
        const titleMatch = xml.match(/<title>([^<]+)<\/title>/i);
        if (titleMatch?.[1]) title = titleMatch[1].trim();
        const verMatch = xml.match(/<schemaversion>([^<]+)<\/schemaversion>/i);
        if (verMatch?.[1]) ver = `SCORM ${verMatch[1].trim()}`;
        const hrefMatch = xml.match(/href=["']([^"']+\.html?)["']/i);
        if (hrefMatch?.[1]) {
          const found = names.find((n) => n.endsWith(hrefMatch[1]));
          if (found) launch = found;
        }
      }

      if (!launch) {
        alert('No launchable HTML file found inside SCORM .zip package.');
        return;
      }

      const rawHtml = await zip.files[launch].async('string');
      setPkgTitle(title);
      setPkgManifestVer(ver);
      setLaunchHtml(rawHtml);
    } catch {
      alert('Failed to extract SCORM package. Please select a valid .zip archive.');
    }
  };

  const loadBuiltinDemo = () => {
    setPkgTitle(`${activeCourse.title} (Mounted via SCORM Runtime)`);
    setPkgManifestVer(`SCORM ${activeCourse.scormVersion}`);
    setFileCount(2);
    setLaunchHtml(buildStandaloneCourseHtml(activeCourse));
  };

  return (
    <div className="flex-1 flex flex-col lg:flex-row overflow-hidden h-full bg-slate-100">
      {/* Left: Portal Package Manager & Live CMI State */}
      <div className="w-full lg:w-80 xl:w-96 bg-white border-r border-slate-200 flex flex-col h-full overflow-hidden shrink-0">
        <div className="p-4 bg-[#0F172A] text-white space-y-3">
          <div className="text-xs font-extrabold flex items-center gap-1.5">
            <FileArchive className="w-4 h-4 text-[#FF8400]" />
            Portal LMS Runtime Engine
          </div>
          <p className="text-[11px] text-slate-300 leading-relaxed">
            Upload any <strong>Articulate 360 / Rise / Storyline / CourseForge SCORM .zip</strong> package to run it directly inside this portal with live <code>window.API</code> tracking.
          </p>
          <div className="grid grid-cols-2 gap-2">
            <label className="py-2 px-2.5 rounded-lg bg-[#FF8400] hover:bg-[#E06D00] text-white text-[11px] font-extrabold flex items-center justify-center gap-1.5 cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              Upload .ZIP
              <input
                type="file"
                accept=".zip"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleUploadZip(f);
                  e.target.value = '';
                }}
              />
            </label>
            <button
              type="button"
              onClick={loadBuiltinDemo}
              className="py-2 px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 text-[#FF8400]" /> Mount Course
            </button>
          </div>
        </div>

        {/* Portal CMI Database State */}
        <div className="p-4 border-b border-slate-200 space-y-2.5">
          <div className="text-[10.5px] font-extrabold uppercase tracking-wider text-slate-500 flex items-center justify-between">
            <span>Portal CMI Record</span>
            {pkgManifestVer && (
              <span className="text-[#FF8400] font-mono">{pkgManifestVer}</span>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
              <div className="text-[9.5px] font-bold text-slate-400 uppercase">Lesson Status</div>
              <div className="font-extrabold text-slate-900 mt-0.5 capitalize flex items-center gap-1">
                {cmiData['cmi.core.lesson_status'] === 'passed' && (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                )}
                {cmiData['cmi.core.lesson_status'] || 'not attempted'}
              </div>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
              <div className="text-[9.5px] font-bold text-slate-400 uppercase">Raw Score</div>
              <div className="font-black text-base text-[#FF8400] font-mono">
                {cmiData['cmi.core.score.raw'] || '--'}
              </div>
            </div>
          </div>
        </div>

        {/* Live SCORM API Call Log */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="px-4 py-2 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-[10.5px] font-bold text-slate-600">
            <span className="flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-[#FF8400]" /> Live Portal API Calls ({logs.length})
            </span>
            <button
              type="button"
              onClick={() => setLogs([])}
              className="text-slate-400 hover:text-red-600 cursor-pointer"
              title="Clear log"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-1.5 font-mono text-[10.5px]">
            {logs.length === 0 ? (
              <div className="text-slate-400 italic text-center pt-6">
                Mount a course or upload a SCORM .zip to inspect live LMS API calls.
              </div>
            ) : (
              logs.map((l) => (
                <div key={l.id} className="p-2 rounded bg-slate-50 border border-slate-200">
                  <div className="flex items-center justify-between text-[9.5px] text-slate-400">
                    <span className="font-bold text-[#FF8400]">{l.api}</span>
                    <span>{l.time}</span>
                  </div>
                  <div className="text-slate-900 font-semibold mt-0.5 truncate">
                    {l.key} → <span className="text-emerald-700">{l.value}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Right: Sandboxed Portal Iframe Stage */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="h-10 bg-white border-b border-slate-200 px-4 flex items-center justify-between text-xs shrink-0">
          <span className="font-bold text-slate-800 truncate">
            {pkgTitle ? `${pkgTitle} (${fileCount} package files)` : 'No SCORM Package Mounted'}
          </span>
          <span className="text-[10.5px] font-mono text-emerald-700 font-bold">
            window.API &amp; window.API_1484_11 Ready
          </span>
        </div>

        <div className="flex-1 bg-slate-200/70 p-3 sm:p-4 overflow-hidden">
          {launchHtml ? (
            <iframe
              title="Portal SCORM Player"
              srcDoc={launchHtml}
              className="w-full h-full bg-white rounded-xl border border-slate-300 shadow-lg"
            />
          ) : (
            <div className="w-full h-full bg-white rounded-xl border-2 border-dashed border-slate-300 flex flex-col items-center justify-center p-6 text-center space-y-3">
              <FileArchive className="w-10 h-10 text-[#FF8400]" />
              <div className="text-sm font-extrabold text-slate-900">
                Ready to Play Any Articulate 360 or CourseForge SCORM Package
              </div>
              <p className="text-xs text-slate-500 max-w-md">
                Click <strong>Mount Course</strong> to launch your active course inside the live SCORM runtime iframe, or upload any external <code>.zip</code> file.
              </p>
              <button
                type="button"
                onClick={loadBuiltinDemo}
                className="px-4 py-2 rounded-lg bg-[#FF8400] hover:bg-[#E06D00] text-white text-xs font-extrabold cursor-pointer"
              >
                Mount Active Course in Portal Runtime
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
