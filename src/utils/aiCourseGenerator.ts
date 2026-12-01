import { CourseDocument } from '@/types/course';

/**
 * Generates a full structured, multi-module interactive course directly from a user prompt,
 * training outline, or SOP text without requiring external API keys.
 */
export function generateCourseFromPrompt(
  promptText: string,
  titleInput?: string,
  accentColor = '#FF8400'
): CourseDocument {
  const clean = promptText.trim();
  const lines = clean
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const derivedTitle =
    (titleInput || '').trim() ||
    (lines[0] && lines[0].length < 85 ? lines[0].replace(/^[#*-]+\s*/, '') : 'AI-Generated Interactive Certification');

  const keyPoints = lines.slice(0, 6);
  const ts = Date.now();

  return {
    id: `course-ai-${ts}`,
    code: `CF-AI-${String(ts).slice(-3)}`,
    title: derivedTitle,
    subtitle: `Auto-structured interactive course generated from: "${clean.slice(0, 90)}${clean.length > 90 ? '...' : ''}"`,
    category: 'AI Generated Course',
    author: 'Toshit Kumar Chauhan',
    accentColor,
    darkColor: '#0F172A',
    passingScorePct: 80,
    enableCertificate: true,
    scormVersion: '1.2',
    variables: [
      { id: `v-xp-${ts}`, name: 'learner_xp', type: 'number', initialValue: '0', description: 'Scenario & Quiz points' },
      { id: `v-ack-${ts}`, name: 'gate_signed', type: 'boolean', initialValue: 'false', description: 'Module 1 sign-off gate' },
    ],
    rules: [
      {
        id: `rule-${ts}`,
        variableName: 'gate_signed',
        operator: '===',
        targetValue: 'true',
        action: 'unlock_lesson',
        targetLessonId: `les-2-${ts}`,
        message: 'Unlock Hands-on Practice & Quiz once overview sign-off completes.',
      },
    ],
    lessons: [
      {
        id: `les-1-${ts}`,
        section: 'Module 01 • Core Foundations',
        title: `1.1 Understanding ${derivedTitle.slice(0, 36)}`,
        durationMins: 5,
        blocks: [
          {
            id: `b-h-${ts}`,
            type: 'hero_text',
            title: `Overview: ${derivedTitle}`,
            body:
              lines.length > 1
                ? lines.join('\n\n')
                : `This interactive module translates "${clean}" into hands-on walkthroughs, active recall flashcards, and scenario checks for rapid learner mastery.`,
            callout: `Key Focus: Master ${keyPoints[0] || derivedTitle} before advancing to applied scenarios.`,
          },
          {
            id: `b-p-${ts}`,
            type: 'process',
            title: 'Guided Workflow Steps',
            steps: (keyPoints.length >= 2 ? keyPoints : ['Assess Requirements & Safety', 'Execute Core Procedure', 'Verify Output & Sign Off']).map(
              (pt, idx) => ({
                id: `ps-${ts}-${idx}`,
                title: `Step 0${idx + 1}`,
                summary: pt.replace(/^[-*\d.)\s]+/, ''),
                tip: 'Confirm completion criteria cleanly before moving forward.',
              })
            ),
          },
          {
            id: `b-g-${ts}`,
            type: 'sop_gate',
            title: 'Foundation Readiness Check',
            severity: 'CAUTION',
            gateStatement: `Confirm you have reviewed all core concepts for ${derivedTitle} before entering the decision drill.`,
            acknowledgementLabel: 'I have reviewed the workflow steps and readiness criteria.',
          },
        ],
      },
      {
        id: `les-2-${ts}`,
        section: 'Module 02 • Practice & Certification',
        title: '2.1 Scenario Simulation, Recall Cards & Exam',
        durationMins: 7,
        blocks: [
          {
            id: `b-fc-${ts}`,
            type: 'flashcards',
            title: 'Active Recall Flashcards',
            flashcards: [
              {
                id: `fc-1-${ts}`,
                tag: 'CORE',
                front: `Primary Objective of ${derivedTitle}`,
                back: keyPoints[0] || clean.slice(0, 140),
              },
              {
                id: `fc-2-${ts}`,
                tag: 'CHECK',
                front: 'Required Verification Gate',
                back: keyPoints[1] || 'Always validate status & tolerance indicators before completion.',
              },
            ],
          },
          {
            id: `b-sc-${ts}`,
            type: 'scenario',
            title: 'Applied Decision Scenario',
            characterName: 'Operations Lead',
            characterRole: 'Quality & Safety Reviewer',
            situation: `During live execution of "${derivedTitle}", an unexpected exception occurs mid-process. How should you proceed?`,
            choices: [
              {
                id: `sc-a-${ts}`,
                label: 'Pause execution safely, verify diagnostic indicators, and follow documented recovery order.',
                outcomeTitle: 'Verified Best Practice (+50 XP)',
                outcomeFeedback: 'Consistent adherence to verification gates prevents cascading errors.',
                isOptimal: true,
                xpDelta: 50,
              },
              {
                id: `sc-b-${ts}`,
                label: 'Skip verification checks to save time and force completion.',
                outcomeTitle: 'Compliance Risk (-20 XP)',
                outcomeFeedback: 'Bypassing verification introduces quality and safety failures.',
                isOptimal: false,
                xpDelta: -20,
              },
            ],
          },
          {
            id: `b-qz-${ts}`,
            type: 'quiz',
            title: 'Final Knowledge Check',
            passingScorePct: 80,
            questions: [
              {
                id: `q-1-${ts}`,
                prompt: `What ensures reliable execution in "${derivedTitle}"?`,
                options: [
                  'Following verified sequential steps and passing readiness gates',
                  'Bypassing safety & quality validations under load',
                  'Ignoring telemetry warnings',
                ],
                correctIndex: 0,
                rationale: 'Sequential steps plus verification gates ensure repeatable, audit-ready results.',
              },
            ],
          },
        ],
      },
    ],
    updatedAt: new Date().toISOString(),
  };
}
