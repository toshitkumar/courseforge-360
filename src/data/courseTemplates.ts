import { BlockType, CourseBlock, CourseDocument } from '@/types/course';

export const BLOCK_CATALOG: {
  type: BlockType;
  label: string;
  badge: string;
  description: string;
}[] = [
  { type: 'hero_text', label: 'Rich Narrative', badge: 'Rise+', description: 'Structured lesson text + highlight takeaway box' },
  { type: 'process', label: 'Process Stepper', badge: 'Interactive', description: 'Numbered interactive slide walkthrough' },
  { type: 'hotspot', label: 'Labeled Hotspot', badge: 'Visual', description: 'Click-to-place X/Y pins on robot/system diagrams' },
  { type: 'flashcards', label: '3D Flip Cards', badge: 'Memory', description: 'Two-sided 3D flip cards with mastery tracking' },
  { type: 'accordion', label: 'Accordion', badge: 'Expand', description: 'Collapsible multi-item knowledge reveal' },
  { type: 'tabs', label: 'Reference Tabs', badge: 'Compare', description: 'Tabbed specs or mode comparisons' },
  { type: 'sorting', label: 'Category Sort', badge: 'Game', description: 'Interactive Safe vs Unsafe bucket classification' },
  { type: 'scenario', label: 'Branching Scenario', badge: 'Storyline+', description: 'Character decision simulation with XP & feedback' },
  { type: 'code_lab', label: 'Live Code Lab', badge: 'Beyond 360', description: 'Runnable HTML/JS sandbox inside the lesson' },
  { type: 'sop_gate', label: 'Safety Sign-Off', badge: 'Compliance', description: 'Mandatory hazard acknowledgement gate' },
  { type: 'quiz', label: 'Graded Quiz', badge: 'Assessment', description: 'Multi-question scored exam with rationale' },
];

export function createStarterBlock(type: BlockType): CourseBlock {
  const id = `blk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  switch (type) {
    case 'hero_text':
      return {
        id,
        type,
        title: 'Key Concept Overview',
        body: 'Write clear, learner-focused explanations here. Break complex technical concepts into concise, actionable paragraphs.',
        callout: 'Key Takeaway: Always connect theory with real-world hands-on verification.',
      };
    case 'process':
      return {
        id,
        type,
        title: 'Step-by-Step Procedure Walkthrough',
        steps: [
          { id: `${id}-s1`, title: 'Step 01 — Prepare Workspace', summary: 'Verify safety zone and tools before initiating.', tip: 'Double-check visual indicators first.' },
          { id: `${id}-s2`, title: 'Step 02 — Execute Core Action', summary: 'Follow standard sequence and confirm telemetry.', tip: 'Log reading inside dashboard.' },
          { id: `${id}-s3`, title: 'Step 03 — Validate & Hand Off', summary: 'Confirm green status indicator before exiting.', tip: 'Capture sign-off timestamp.' },
        ],
      };
    case 'accordion':
      return {
        id,
        type,
        title: 'Deep-Dive Technical Reference',
        accordionItems: [
          { id: `${id}-a1`, title: 'Primary Architecture', content: 'Detailed architectural explanation and subsystem breakdown.' },
          { id: `${id}-a2`, title: 'Escalation Triggers', content: 'When telemetry exceeds tolerance, escalate cleanly to L2 Engineering.' },
        ],
      };
    case 'tabs':
      return {
        id,
        type,
        title: 'System Modes Comparison',
        tabItems: [
          { id: `${id}-t1`, label: 'Auto Mode', heading: 'Autonomous Fleet Dispatch', body: 'Robots navigate via floor fiducials and LiDAR obstacle avoidance.' },
          { id: `${id}-t2`, label: 'Manual Jog', heading: 'Controlled Technician Recovery', body: 'Speed capped at 0.3 m/s with dead-man switch active.' },
        ],
      };
    case 'flashcards':
      return {
        id,
        type,
        title: 'Rapid Concept Flashcards',
        flashcards: [
          { id: `${id}-f1`, tag: 'SAFETY', front: 'Class 1 Safety LiDAR Field', back: 'Stops the AMR before physical bumper contact when an obstacle enters the protective zone.' },
          { id: `${id}-f2`, tag: 'LOTO', front: 'Trapped Interlock Key Rule', back: 'Remove the gate key and keep it in your personal pocket until exiting the auto-zone.' },
        ],
      };
    case 'hotspot':
      return {
        id,
        type,
        title: 'Interactive Diagram Inspection',
        hotspotPreset: 'amr-robot',
        hotspotPins: [
          { id: `${id}-p1`, xPct: 24, yPct: 48, badge: '01', label: '2D Safety LiDAR Scanner', description: '360-degree laser obstacle field monitor; clean with lint-free microfiber + IPA.' },
          { id: `${id}-p2`, xPct: 52, yPct: 28, badge: '02', label: 'Heavy-Duty Lifting Turntable', description: 'Lifts Mobile Storage Units (MSUs) up to 1,600 kg combined payload.' },
          { id: `${id}-p3`, xPct: 79, yPct: 58, badge: '03', label: 'Mushroom E-Stop & Blue Reset', description: 'Depress red E-Stop before contact; twist & hold Blue Reset 2s to re-induct.' },
        ],
      };
    case 'sorting':
      return {
        id,
        type,
        title: 'Sort: Approved Action vs Prohibited Hazard',
        categoryALabel: 'Safe Practice',
        categoryBLabel: 'Never Do',
        sortingItems: [
          { id: `${id}-si1`, text: 'Apply personal LOTO padlock on perimeter gate', category: 'A' },
          { id: `${id}-si2`, text: 'Climb over moving conveyor to reach stalled bot', category: 'B' },
          { id: `${id}-si3`, text: 'Verify zero motion before touching drive wheels', category: 'A' },
          { id: `${id}-si4`, text: 'Drag metal carts across floor 2D QR fiducials', category: 'B' },
        ],
      };
    case 'scenario':
      return {
        id,
        type,
        title: 'Field Decision Simulation',
        characterName: 'Aarav (Lead Site FSE)',
        characterRole: 'Warehouse Floor Command',
        situation: 'An AMR triggers ERR-LIDAR-402 mid-aisle while 4 active bots are queuing behind it. What is your immediate first move?',
        choices: [
          { id: `${id}-c1`, label: 'Pause target aisle in GreyMatter™ & apply gate LOTO before walking in.', outcomeTitle: 'Optimal ISO 3691-4 Response!', outcomeFeedback: 'Isolating the zone stops traffic safely before physical inspection.', isOptimal: true, xpDelta: 50 },
          { id: `${id}-c2`, label: 'Dash straight into the live aisle to wipe the lens quickly.', outcomeTitle: 'Critical Safety Violation!', outcomeFeedback: 'Entering an active unpaused AMR zone creates a severe crush hazard.', isOptimal: false, xpDelta: -20 },
        ],
      };
    case 'code_lab':
      return {
        id,
        type,
        title: 'Interactive Logic & Telemetry Lab',
        codeLanguage: 'javascript',
        starterCode: `// Simulate AMR Safety Zone Speed & Fault Evaluation\nconst lidarClear = true;\nconst batteryPct = 42;\nconst lotoKeyRemoved = false;\n\nconst canDispatch = lidarClear && batteryPct > 20 && !lotoKeyRemoved;\nreturn { status: canDispatch ? "READY_AUTO_RUN" : "SAFE_HOLD", batteryPct };`,
        expectedHint: 'Change lotoKeyRemoved to true to verify SAFE_HOLD lock behavior.',
      };
    case 'sop_gate':
      return {
        id,
        type,
        title: 'Mandatory Compliance Gate',
        severity: 'DANGER',
        gateStatement: 'Loaded Ranger™ GTP units exceed 1,600 kg mass. Confirm PPE & Zone Isolation before continuing.',
        acknowledgementLabel: 'I confirm mandatory PPE is worn and perimeter interlock rules are understood.',
      };
    case 'quiz':
      return {
        id,
        type,
        title: 'Knowledge Assessment',
        passingScorePct: 80,
        questions: [
          {
            id: `${id}-q1`,
            prompt: 'Which indicator confirms neighboring AMRs have yielded outside a Soft Zone Pause?',
            options: [
              'Status switches to solid Amber/Paused with 0.0 m/s zone velocity',
              'Red flashing strobe inside the aisle',
              'Manual horn sound only',
            ],
            correctIndex: 0,
            rationale: 'GreyMatter™ and perimeter gate PLC confirm safe deceleration via Amber/Paused + Solid Green gate lamp.',
          },
        ],
      };
  }
}

export const COURSE_TEMPLATES: CourseDocument[] = [
  {
    id: 'course-amr-cert',
    code: 'CF-AMR-101',
    title: 'GreyOrange Ranger™ GTP Safety & Recovery Certification',
    subtitle: 'Interactive Operator Course combining Hotspot Inspection, Branching Scenarios, Live Code Telemetry & SCORM/xAPI Assessment',
    category: 'Industrial Robotics & Safety',
    author: 'Toshit Kumar Chauhan',
    accentColor: '#FF8400',
    darkColor: '#0F172A',
    passingScorePct: 80,
    enableCertificate: true,
    scormVersion: '1.2',
    variables: [
      { id: 'v-xp', name: 'learner_xp', type: 'number', initialValue: '0', description: 'Points earned from optimal scenario & quiz answers' },
      { id: 'v-ppe', name: 'ppe_verified', type: 'boolean', initialValue: 'false', description: 'Mandatory safety gate acknowledgement state' },
      { id: 'v-score', name: 'final_score', type: 'number', initialValue: '0', description: 'Graded certification percentage' },
    ],
    rules: [
      {
        id: 'r-unlock-exam',
        variableName: 'ppe_verified',
        operator: '===',
        targetValue: 'true',
        action: 'unlock_lesson',
        targetLessonId: 'les-amr-3',
        message: 'Unlock Final Certification Exam once Safety Gate is signed.',
      },
      {
        id: 'r-badge',
        variableName: 'final_score',
        operator: '>=',
        targetValue: '80',
        action: 'award_badge',
        message: 'Issue L2 Certified Robotics Operator Certificate upon >= 80% score.',
      },
    ],
    lessons: [
      {
        id: 'les-amr-1',
        section: 'Module 01 • Robot Anatomy & Safety',
        title: '1.1 Ranger™ GTP Hardware Hotspots & Interlocks',
        durationMins: 6,
        blocks: [
          {
            id: 'b-amr-hero',
            type: 'hero_text',
            title: 'Why Zero-Harm Robotics Training Matters',
            body: 'GreyOrange Ranger™ GTP Gen-4 Autonomous Mobile Robots carry heavy Mobile Storage Units (MSUs) at high warehouse throughput speeds. Before stepping inside an active auto-zone, every technician must master hardware E-Stops, LiDAR fields, and trapped-key LOTO gates.',
            callout: 'Compliance Standard: ISO 3691-4:2023 · ANSI/RIA R15.08 · OSHA 1910.147',
          },
          {
            id: 'b-amr-hot',
            type: 'hotspot',
            title: 'Interactive Ranger™ GTP Subsystem Inspection (Click Each Pin)',
            hotspotPreset: 'amr-robot',
            hotspotPins: [
              { id: 'hp1', xPct: 22, yPct: 48, badge: '01', label: 'Class 1 Safety LiDAR Window', description: 'Scans 360° floor plane. Wipe polycarbonate window gently with lint-free microfiber + 70% IPA.' },
              { id: 'hp2', xPct: 51, yPct: 27, badge: '02', label: 'Central Scissor Lifting Deck', description: 'Pinch & shear hazard zone! Keep hands and tools clear whenever chassis is energized.' },
              { id: 'hp3', xPct: 79, yPct: 58, badge: '03', label: 'Red E-Stop & Blue Reset', description: 'Push Mushroom E-Stop before touching wheels; twist clockwise & hold Blue Reset 2s after clearance.' },
              { id: 'hp4', xPct: 50, yPct: 82, badge: '04', label: 'Downward QR Fiducial Camera', description: 'Reads floor 2D navigation barcodes. Never drag sharp pallets across floor QR tiles.' },
            ],
          },
          {
            id: 'b-amr-gate',
            type: 'sop_gate',
            title: 'Mandatory Pre-Entry Safety Gate',
            severity: 'DANGER',
            gateStatement: 'Entering an active grid without a Soft Zone Pause and trapped interlock key violates ISO 3691-4 isolation rules.',
            acknowledgementLabel: 'I verify I have all 4 mandatory PPE items and will isolate the zone before entry.',
          },
        ],
      },
      {
        id: 'les-amr-2',
        section: 'Module 02 • Floor Scenarios & Telemetry',
        title: '2.1 Live Aisle Recovery Simulation & Rule Check',
        durationMins: 8,
        blocks: [
          {
            id: 'b-amr-proc',
            type: 'process',
            title: '7-Step Auto-Zone Recovery Flow',
            steps: [
              { id: 'ps1', title: 'Identify & Pause in GreyMatter™', summary: 'Trigger Soft Zone Pause with 2-tile buffer around target aisle.', tip: 'Wait for Amber/Paused telemetry.' },
              { id: 'ps2', title: 'Gate Interlock & Personal LOTO', summary: 'Press Access Request, wait for solid GREEN gate lamp, pocket trapped key.', tip: 'Lock your personal padlock on hasp.' },
              { id: 'ps3', title: 'Chassis E-Stop & Inspect Optics', summary: 'Approach from front-quarter, press E-Stop, inspect wheels, LiDAR & floor QR.', tip: 'Never push a loaded MSU manually.' },
              { id: 'ps4', title: 'Blue Reset & Clear Fence', summary: 'Release E-Stop, hold Blue Reset 2s, verify 0 humans inside, reset gate.', tip: 'Confirm Bot State = IDLE / ONLINE.' },
            ],
          },
          {
            id: 'b-amr-scen',
            type: 'scenario',
            title: 'Branching Floor Scenario: Mid-Aisle LiDAR Fault',
            characterName: 'Meera Nair (EHS Shift Lead)',
            characterRole: 'Auto-Zone Operations Control',
            situation: 'Bot RGTP-0482 has stopped at coordinate (X:14, Y:09) with ERR-LIDAR-402 and loose stretch-wrap around its right wheel. Nearby bots are rerouting slowly. What do you execute first?',
            choices: [
              { id: 'sc1', label: 'Pause the target aisle + 2-tile buffer in GreyMatter™, then lock the perimeter gate with personal LOTO.', outcomeTitle: '100% Compliant Execution (+50 XP)', outcomeFeedback: 'Correct! Software zoning + hardware trapped-key LOTO guarantees zero robot movement before entry.', isOptimal: true, xpDelta: 50 },
              { id: 'sc2', label: 'Ask a coworker to watch for other bots while you quickly pull the shrink-wrap out.', outcomeTitle: 'Safety Breach (-20 XP)', outcomeFeedback: 'Human spotters do not replace hardware PLC safety interlocks under ISO 3691-4.', isOptimal: false, xpDelta: -20 },
            ],
          },
          {
            id: 'b-amr-sort',
            type: 'sorting',
            title: 'Quick Drill: Classify Approved vs Prohibited Actions',
            categoryALabel: 'Approved Safe Practice',
            categoryBLabel: 'Critical Violation',
            sortingItems: [
              { id: 'so1', text: 'Keep trapped interlock key inside technician pocket', category: 'A' },
              { id: 'so2', text: 'Push a tilted 1,400 kg MSU back into alignment by hand', category: 'B' },
              { id: 'so3', text: 'Confirm Battery SoC > 20% in telemetry before Auto-Run', category: 'A' },
              { id: 'so4', text: 'Leave tools staged inside the bot drive lane', category: 'B' },
            ],
          },
          {
            id: 'b-amr-code',
            type: 'code_lab',
            title: 'Telemetry Dispatch Gate Lab (Editable Live JS)',
            codeLanguage: 'javascript',
            starterCode: `// Edit parameters and hit Run Simulation!\nconst zoneSafeStop = true;\nconst trappedKeyInPocket = false;\nconst activeFaults = 0;\nconst batterySoC = 78;\n\nconst allowedAutoDispatch = zoneSafeStop && !trappedKeyInPocket && activeFaults === 0 && batterySoC > 20;\nreturn { allowedAutoDispatch, batterySoC, gateStatus: trappedKeyInPocket ? "LOTO_LOCKED" : "CLOSED" };`,
            expectedHint: 'Test activeFaults = 1 or batterySoC = 15 to verify the dispatch interlock blocks Auto-Run.',
          },
        ],
      },
      {
        id: 'les-amr-3',
        section: 'Module 03 • Final Certification',
        title: '3.1 Operator Mastery Cards & Final Assessment',
        durationMins: 5,
        blocks: [
          {
            id: 'b-amr-cards',
            type: 'flashcards',
            title: 'Quick Fault Code Review Cards',
            flashcards: [
              { id: 'fc1', tag: 'ERR-LIDAR-402', front: 'Protective Field Triggered', back: 'Clean polycarbonate LiDAR window with lint-free microfiber & check diagnostic contour.' },
              { id: 'fc2', tag: 'ERR-NAV-118', front: 'Localization Lost', back: 'Clean downward camera lens & inspect floor 2D QR fiducial sticker for scuffs.' },
              { id: 'fc3', tag: 'ERR-BMS-509', front: 'Battery Drop / CAN Timeout', back: 'Check Anderson power connector; escort bot in manual jog for battery swap.' },
            ],
          },
          {
            id: 'b-amr-quiz',
            type: 'quiz',
            title: 'L2 Robotics Safety Certification Exam',
            passingScorePct: 80,
            questions: [
              {
                id: 'qq1',
                prompt: 'Which two items must be completed BEFORE physically contacting a faulted Ranger™ GTP inside the zone?',
                options: [
                  'Soft Zone Pause + Trapped-Key Gate LOTO + Local Red Mushroom E-Stop',
                  'Only flashing the Blue Reset button',
                  'Unplugging the charging dock breaker',
                ],
                correctIndex: 0,
                rationale: 'Both zone-level isolation (GreyMatter™ + LOTO) and local chassis E-Stop lock electromagnetic brakes safely.',
              },
              {
                id: 'qq2',
                prompt: 'How long should you press and hold the illuminated BLUE Reset button after twisting E-Stop clockwise?',
                options: ['0.2 seconds', '2 seconds until self-test chime completes', '15 seconds'],
                correctIndex: 1,
                rationale: 'Holding the Blue Reset button for 2 seconds triggers the self-test chime and pulsing GREEN/BLUE Ready state.',
              },
            ],
          },
        ],
      },
    ],
    updatedAt: '2026-12-01T10:00:00Z',
  },
  {
    id: 'course-ai-agents',
    code: 'CF-AI-202',
    title: 'Multi-Agent AI & Full-Stack Automation Bootcamp',
    subtitle: 'Interactive Technical Course with Tabs, Live JavaScript Agent Simulation, Flashcards & Assessment',
    category: 'Generative AI & Engineering',
    author: 'Toshit Kumar Chauhan',
    accentColor: '#6366F1',
    darkColor: '#0F172A',
    passingScorePct: 75,
    enableCertificate: true,
    scormVersion: '2004',
    variables: [
      { id: 'v-ai-xp', name: 'learner_xp', type: 'number', initialValue: '0', description: 'Simulation mastery points' },
    ],
    rules: [],
    lessons: [
      {
        id: 'les-ai-1',
        section: 'Module 01 • Agent Orchestration',
        title: '1.1 ReAct Loops, MCP & Tool Calling Architecture',
        durationMins: 7,
        blocks: [
          {
            id: 'b-ai-hero',
            type: 'hero_text',
            title: 'From Prompting to Deterministic Agent Workflows',
            body: 'Modern autonomous AI systems combine structured Reasoning + Action loops with strict typed tool schemas and verification gates rather than single-turn prompt guesses.',
            callout: 'Engineering Rule: Verify every tool output before chaining downstream writes.',
          },
          {
            id: 'b-ai-tabs',
            type: 'tabs',
            title: 'Agent Design Patterns Comparison',
            tabItems: [
              { id: 't1', label: 'Single Agent', heading: 'Single Context ReAct Agent', body: 'Ideal for linear workflows with 3–8 tools where shared context stays small and focused.' },
              { id: 't2', label: 'Orchestrator + Workers', heading: 'Fan-Out Subagent Swarm', body: 'Coordinator splits independent files/tasks across isolated workers and aggregates verified outputs.' },
              { id: 't3', label: 'MCP Bridge', heading: 'Model Context Protocol', body: 'Standardizes external tool schemas (DB, Browser, Docs) cleanly across LLM runtimes.' },
            ],
          },
          {
            id: 'b-ai-code',
            type: 'code_lab',
            title: 'Interactive Tool Verification Sandbox',
            codeLanguage: 'javascript',
            starterCode: `const checks = { tscPassed: true, buildPassed: true, e2ePassed: 16 };\nconst readyToDeploy = checks.tscPassed && checks.buildPassed && checks.e2ePassed >= 16;\nreturn { readyToDeploy, report: readyToDeploy ? "SAFE_TO_DEPLOY" : "BLOCKED" };`,
            expectedHint: 'Simulate a failed check by setting buildPassed = false.',
          },
          {
            id: 'b-ai-quiz',
            type: 'quiz',
            title: 'Agent Architecture Check',
            passingScorePct: 75,
            questions: [
              {
                id: 'aq1',
                prompt: 'What prevents multi-agent pipelines from cascading hallucinations?',
                options: [
                  'Explicit typed schemas + post-action verification gates',
                  'Removing error logs completely',
                  'Disabling all tool timeouts',
                ],
                correctIndex: 0,
                rationale: 'Typed tool contracts plus verification assertions catch broken intermediate outputs immediately.',
              },
            ],
          },
        ],
      },
    ],
    updatedAt: '2026-12-01T10:00:00Z',
  },
];

export function createBlankCourse(): CourseDocument {
  const id = `course-${Date.now()}`;
  return {
    id,
    code: `CF-${String(Math.floor(100 + Math.random() * 900))}`,
    title: 'New Interactive Course',
    subtitle: 'Built with CourseForge 360 Unified Authoring Studio',
    category: 'Technical Training',
    author: 'Toshit Kumar Chauhan',
    accentColor: '#FF8400',
    darkColor: '#0F172A',
    passingScorePct: 80,
    enableCertificate: true,
    scormVersion: '1.2',
    variables: [
      { id: `v-${Date.now()}`, name: 'learner_xp', type: 'number', initialValue: '0', description: 'Learner points' },
    ],
    rules: [],
    lessons: [
      {
        id: `les-${Date.now()}`,
        section: 'Module 01 • Introduction',
        title: '1.1 Welcome & Key Objectives',
        durationMins: 5,
        blocks: [createStarterBlock('hero_text'), createStarterBlock('flashcards'), createStarterBlock('quiz')],
      },
    ],
    updatedAt: new Date().toISOString(),
  };
}
