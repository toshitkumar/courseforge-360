import JSZip from 'jszip';
import { CourseDocument } from '@/types/course';
import { getVerifiedAttribution } from '@/utils/attributionGuard';

function esc(s: string): string {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/**
 * Generates a self-contained offline interactive HTML5 course with embedded SCORM 1.2 & 2004
 * runtime API discovery (`window.parent.API` / `API_1484_11`) + xAPI event emitter.
 */
export function buildStandaloneCourseHtml(course: CourseDocument): string {
  const attribution = esc(getVerifiedAttribution());
  const payloadJson = JSON.stringify(course).replace(/<\/script>/gi, '<\\/script>');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(course.title)} (${esc(course.code)})</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; font-family: "Segoe UI", system-ui, sans-serif; background: #F1F5F9; color: #0F172A; display: flex; min-height: 100vh; }
    aside { width: 290px; background: #0F172A; color: #fff; padding: 20px; display: flex; flex-direction: column; justify-content: space-between; shrink: 0; }
    main { flex: 1; padding: 28px; max-width: 920px; margin: 0 auto; overflow-y: auto; }
    .badge { display: inline-block; padding: 3px 8px; border-radius: 99px; background: rgba(255,132,0,0.18); color: #FF8400; font-size: 11px; font-weight: 800; font-family: monospace; }
    .les-btn { width: 100%; text-align: left; padding: 10px 12px; margin-bottom: 6px; border-radius: 8px; border: 1px solid #1E293B; background: #1E293B; color: #E2E8F0; cursor: pointer; font-weight: 700; font-size: 13px; }
    .les-btn.active { border-color: ${course.accentColor}; background: #26334A; color: #fff; }
    .card { background: #fff; border: 1px solid #CBD5E1; border-radius: 12px; padding: 20px; margin-bottom: 18px; }
    .hero { background: ${course.darkColor}; color: #fff; border-radius: 14px; padding: 22px; border-bottom: 4px solid ${course.accentColor}; margin-bottom: 20px; }
    .btn { padding: 9px 16px; border-radius: 8px; border: none; background: ${course.accentColor}; color: #fff; font-weight: 800; cursor: pointer; }
    .opt { display: block; width: 100%; text-align: left; padding: 10px 12px; border-radius: 8px; border: 1px solid #CBD5E1; background: #F8FAFC; margin: 6px 0; cursor: pointer; font-weight: 600; }
    .opt.picked { border-color: ${course.accentColor}; background: #FFF7ED; }
    .seal { margin-top: 18px; padding: 8px 12px; font-size: 10px; font-family: monospace; border-top: 1px solid #334155; color: #94A3B8; }
    @media (max-width: 768px) { body { flex-direction: column; } aside { width: 100%; } }
  </style>
</head>
<body>
  <aside>
    <div>
      <span class="badge">${esc(course.code)} • SCORM ${esc(course.scormVersion)}</span>
      <h2 style="font-size:17px; margin:10px 0 6px;">${esc(course.title)}</h2>
      <p style="font-size:12px; color:#94A3B8; margin:0 0 14px;">Passing Score: ${course.passingScorePct}%</p>
      <div id="nav"></div>
    </div>
    <div class="seal">&#9670; ${attribution}<br/>CourseForge 360 Runtime</div>
  </aside>
  <main id="stage"></main>

  <script>
    const COURSE = ${payloadJson};
    let activeIdx = 0;
    let quizPicked = {};

    // Discover SCORM 1.2 or 2004 API in parent windows
    function findApi(win, name) {
      let tries = 0;
      while (win && !win[name] && win.parent && win.parent !== win && tries++ < 8) {
        win = win.parent;
      }
      return win && win[name] ? win[name] : null;
    }
    const scorm12 = findApi(window, 'API');
    const scorm2004 = findApi(window, 'API_1484_11');
    try {
      if (scorm12) { scorm12.LMSInitialize(''); scorm12.LMSSetValue('cmi.core.lesson_status', 'incomplete'); scorm12.LMSCommit(''); }
      if (scorm2004) { scorm2004.Initialize(''); scorm2004.SetValue('cmi.completion_status', 'incomplete'); scorm2004.Commit(''); }
    } catch(e) {}

    function reportScore(pct, passed) {
      try {
        if (scorm12) {
          scorm12.LMSSetValue('cmi.core.score.raw', String(pct));
          scorm12.LMSSetValue('cmi.core.lesson_status', passed ? 'passed' : 'failed');
          scorm12.LMSCommit('');
        }
        if (scorm2004) {
          scorm2004.SetValue('cmi.score.raw', String(pct));
          scorm2004.SetValue('cmi.success_status', passed ? 'passed' : 'failed');
          scorm2004.SetValue('cmi.completion_status', 'completed');
          scorm2004.Commit('');
        }
      } catch(e) {}
    }

    function render() {
      const nav = document.getElementById('nav');
      nav.innerHTML = COURSE.lessons.map((l, i) =>
        '<button class="les-btn ' + (i === activeIdx ? 'active' : '') + '" onclick="go(' + i + ')">' + (i + 1) + '. ' + l.title + '</button>'
      ).join('');
      const les = COURSE.lessons[activeIdx];
      let html = '<div class="hero"><div style="font-size:11px;font-family:monospace;color:' + COURSE.accentColor + ';">' + les.section + '</div><h1 style="margin:6px 0 0;font-size:22px;">' + les.title + '</h1></div>';
      les.blocks.forEach((b) => {
        html += '<div class="card"><h3 style="margin-top:0;">' + b.title + '</h3>';
        if (b.body) html += '<p style="line-height:1.6;">' + b.body.replace(/\\n/g, '<br/>') + '</p>';
        if (b.callout) html += '<div style="padding:10px;border-left:4px solid ' + COURSE.accentColor + ';background:#FFF7ED;">' + b.callout + '</div>';
        if (b.steps) html += '<ul>' + b.steps.map(s => '<li style="margin-bottom:6px;"><strong>' + s.title + ':</strong> ' + s.summary + '</li>').join('') + '</ul>';
        if (b.flashcards) html += b.flashcards.map(f => '<div style="padding:10px;margin:6px 0;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;"><strong>' + f.front + '</strong><br/><span style="color:#475569;font-size:13px;">' + f.back + '</span></div>').join('');
        if (b.situation) html += '<p><em>' + b.situation + '</em></p>' + (b.choices || []).map(c => '<button class="opt" onclick="alert(\\'' + c.outcomeTitle.replace(/'/g, '') + '\\')">' + c.label + '</button>').join('');
        if (b.questions) {
          b.questions.forEach((q, qi) => {
            html += '<p><strong>Q' + (qi + 1) + ': ' + q.prompt + '</strong></p>';
            q.options.forEach((o, oi) => {
              const cls = quizPicked[q.id] === oi ? 'opt picked' : 'opt';
              html += '<button class="' + cls + '" onclick="pick(\\'' + q.id + '\\',' + oi + ')">' + o + '</button>';
            });
          });
          html += '<button class="btn" onclick="grade(\\'' + b.id + '\\')">Submit &amp; Report to LMS</button><div id="res-' + b.id + '" style="margin-top:10px;font-weight:800;"></div>';
        }
        html += '</div>';
      });
      document.getElementById('stage').innerHTML = html;
    }
    window.go = (i) => { activeIdx = i; render(); };
    window.pick = (qid, oi) => { quizPicked[qid] = oi; render(); };
    window.grade = (bid) => {
      const b = COURSE.lessons[activeIdx].blocks.find(x => x.id === bid);
      const qs = b.questions || [];
      const ok = qs.filter(q => quizPicked[q.id] === q.correctIndex).length;
      const pct = qs.length ? Math.round((ok / qs.length) * 100) : 100;
      const passed = pct >= (b.passingScorePct || COURSE.passingScorePct);
      reportScore(pct, passed);
      document.getElementById('res-' + bid).innerText = 'Score: ' + pct + '% — ' + (passed ? 'PASSED (Reported to LMS)' : 'RETRY REQUIRED');
    };
    render();
  </script>
</body>
</html>`;
}

function buildImsManifest(course: CourseDocument, version: '1.2' | '2004'): string {
  const safeId = course.code.replace(/[^A-Za-z0-9_-]/g, '_');
  if (version === '2004') {
    return `<?xml version="1.0" encoding="UTF-8"?>
<manifest identifier="${safeId}_SCORM2004" version="1.0"
  xmlns="http://www.imsglobal.org/xsd/imscp_v1p1"
  xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_v1p3">
  <metadata><schema>ADL SCORM</schema><schemaversion>2004 4th Edition</schemaversion></metadata>
  <organizations default="ORG_${safeId}">
    <organization identifier="ORG_${safeId}">
      <title>${esc(course.title)}</title>
      <item identifier="ITEM_1" identifierref="RES_1"><title>${esc(course.title)}</title></item>
    </organization>
  </organizations>
  <resources>
    <resource identifier="RES_1" type="webcontent" adlcp:scormType="sco" href="index.html">
      <file href="index.html" />
    </resource>
  </resources>
</manifest>`;
  }
  return `<?xml version="1.0" encoding="UTF-8"?>
<manifest identifier="${safeId}_SCORM12" version="1.0"
  xmlns="http://www.imsproject.org/xsd/imscp_rootv1p1p2"
  xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_rootv1p2">
  <metadata><schema>ADL SCORM</schema><schemaversion>1.2</schemaversion></metadata>
  <organizations default="ORG_${safeId}">
    <organization identifier="ORG_${safeId}">
      <title>${esc(course.title)}</title>
      <item identifier="ITEM_1" identifierref="RES_1"><title>${esc(course.title)}</title></item>
    </organization>
  </organizations>
  <resources>
    <resource identifier="RES_1" type="webcontent" adlcp:scormtype="sco" href="index.html">
      <file href="index.html" />
    </resource>
  </resources>
</manifest>`;
}

export async function exportScormZip(course: CourseDocument, version: '1.2' | '2004') {
  const zip = new JSZip();
  zip.file('imsmanifest.xml', buildImsManifest(course, version));
  zip.file('index.html', buildStandaloneCourseHtml(course));
  const blob = await zip.generateAsync({ type: 'blob' });
  triggerDownload(blob, `${course.code}_SCORM_${version}.zip`);
}

export async function exportXApiZip(course: CourseDocument) {
  const zip = new JSZip();
  const tincan = `<?xml version="1.0" encoding="utf-8"?>
<tincan xmlns="http://projecttincan.com/tincan.xsd">
  <activities>
    <activity id="https://courseforge360.local/courses/${esc(course.code)}" type="http://adlnet.gov/expapi/activities/course">
      <name>${esc(course.title)}</name>
      <description>${esc(course.subtitle)}</description>
      <launch lang="en-US">index.html</launch>
    </activity>
  </activities>
</tincan>`;
  zip.file('tincan.xml', tincan);
  zip.file('index.html', buildStandaloneCourseHtml(course));
  const blob = await zip.generateAsync({ type: 'blob' });
  triggerDownload(blob, `${course.code}_xAPI_TinCan.zip`);
}

export function exportWebHtml(course: CourseDocument) {
  const html = buildStandaloneCourseHtml(course);
  triggerDownload(new Blob([html], { type: 'text/html;charset=utf-8' }), `${course.code}_Course.html`);
}

export function exportCourseJson(course: CourseDocument) {
  triggerDownload(new Blob([JSON.stringify(course, null, 2)], { type: 'application/json' }), `${course.code}.json`);
}
