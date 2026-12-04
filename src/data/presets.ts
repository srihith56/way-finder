import type { CompanionWorkspace } from '../types.ts';

export const STUDENT_PRESETS: Record<string, CompanionWorkspace> = {
  robotics: {
    profile: {
      id: 'preset_maya',
      name: 'Maya Lin',
      stage: 'Junior · Computer Engineering',
      majorOrBackground:
        'B.S. Computer Engineering (3.6 GPA), strong in C/C++ coursework, building club rover telemetry.',
      targetRole: 'Embedded Systems Engineer (Aerospace / Robotics)',
      targetTimeline: 'Summer 2027 Internship & Fall 2027 Recruiting',
      weeklyHours: 8,
      learningStyle: 'Hands-on hardware debugging first, theory second',
      strengths: ['C pointers & memory layout', 'PCB bring-up', 'Calm under lab deadlines'],
      currentBlockers: [
        'Unsure how to present school club work as production-grade firmware experience',
        'Limited RTOS experience beyond bare-metal interrupts',
      ],
      understandingSummary:
        'Maya learns fastest when building physical systems and tracing signals on hardware rather than reading abstract textbooks. Her C fundamentals are solid, so the fastest leverage toward aerospace internships is shipping one well-documented FreeRTOS telemetry project and tightening her behavioral stories around club trade-offs.',
      weeklyFocusTip:
        'Spend two 90-minute blocks porting your rover sensor loop to FreeRTOS tasks before touching interview prep.',
    },
    milestones: [
      {
        id: 'ms_1',
        title: 'Master bare-metal STM32 UART & SPI driver fundamentals',
        phase: 'foundation',
        status: 'completed',
        estimatedHours: 10,
        targetWeek: 'Weeks 1–2',
        deliverable: 'Clean register-level SPI driver tested with logic analyzer',
        completedAt: '2026-11-18T18:00:00.000Z',
      },
      {
        id: 'ms_2',
        title: 'Port rover telemetry loop to FreeRTOS with deterministic timing',
        phase: 'portfolio',
        status: 'in_progress',
        estimatedHours: 14,
        targetWeek: 'Weeks 3–4',
        deliverable: 'GitHub repo with task diagram, latency measurements, and README',
      },
      {
        id: 'ms_3',
        title: 'Build CAN-bus fault-injection test harness',
        phase: 'portfolio',
        status: 'not_started',
        estimatedHours: 12,
        targetWeek: 'Weeks 5–6',
        deliverable: 'Automated test log proving packet recovery under bus noise',
      },
      {
        id: 'ms_4',
        title: 'Rewrite resume bullets around quantified latency & reliability',
        phase: 'readiness',
        status: 'not_started',
        estimatedHours: 4,
        targetWeek: 'Week 7',
        deliverable: '1-page engineering resume reviewed with career center',
      },
      {
        id: 'ms_5',
        title: 'Complete 4 embedded C bit-manipulation & concurrency mock drills',
        phase: 'readiness',
        status: 'not_started',
        estimatedHours: 8,
        targetWeek: 'Weeks 8–9',
        deliverable: 'Annotated whiteboard notes on volatile, ISR safety, and ring buffers',
      },
      {
        id: 'ms_6',
        title: 'Send 6 targeted alumni outreach notes to aerospace firmware engineers',
        phase: 'readiness',
        status: 'not_started',
        estimatedHours: 4,
        targetWeek: 'Week 10',
        deliverable: '6 personalized messages referencing shared hardware projects',
      },
    ],
    skills: [
      {
        id: 'sk_1',
        name: 'Embedded C / Memory Safety',
        category: 'Core Firmware',
        level: 'project_ready',
        evidence: 'Bare-metal STM32 SPI driver & rover sensor board',
        nextPractice: 'Practice lock-free ring buffer implementation without dynamic allocation',
      },
      {
        id: 'sk_2',
        name: 'RTOS Scheduling & Synchronization',
        category: 'Systems',
        level: 'practicing',
        evidence: 'Currently migrating rover loop to FreeRTOS queues',
        nextPractice: 'Profile task jitter using GPIO toggle and logic analyzer',
      },
      {
        id: 'sk_3',
        name: 'Communication Protocols (SPI / I2C / CAN)',
        category: 'Hardware Bring-Up',
        level: 'practicing',
        evidence: 'Debugged IMU clock stretching in robotics lab',
        nextPractice: 'Document CAN frame arbitration and error-passive handling',
      },
      {
        id: 'sk_4',
        name: 'Technical Storytelling & Trade-Offs',
        category: 'Career Readiness',
        level: 'exploring',
        evidence: 'Drafted initial club project summary',
        nextPractice: 'Write a 2-minute explanation of why you chose DMA over polling',
      },
    ],
    checkIns: [
      {
        id: 'ci_1',
        createdAt: '2026-11-29T19:30:00.000Z',
        mood: 'steady',
        hoursLogged: 7.5,
        accomplishment:
          'Got the STM32 SPI DMA transfer running cleanly without dropping IMU samples at 400Hz.',
        blocker:
          'Exams next week are squeezing lab time, and FreeRTOS mutex priority inversion confused me.',
        coachNote:
          'Shipping a clean 400Hz DMA loop is real firmware engineering—most juniors stay stuck in blocking polling loops. With exams coming up, protect your grades first and keep firmware work to light reading.',
        nextMicroStep:
          'Spend 25 minutes sketching your 3 FreeRTOS tasks and which queue passes IMU frames, then pause until after midterms.',
      },
    ],
    insights: [
      {
        id: 'ins_1',
        category: 'learning_style',
        text: 'Retains RTOS concepts fastest when pairing oscilloscope/logic-analyzer traces with short code experiments.',
        createdAt: '2026-11-20T10:00:00.000Z',
        source: 'mentor',
      },
      {
        id: 'ins_2',
        category: 'strength',
        text: 'Strong hardware debugging instincts—prefers isolating electrical vs firmware faults systematically.',
        createdAt: '2026-11-25T14:00:00.000Z',
        source: 'checkin',
      },
    ],
    messages: [
      {
        id: 'msg_welcome',
        role: 'assistant',
        createdAt: '2026-12-01T09:00:00.000Z',
        content:
          'Welcome back, Maya. Based on your last check-in, your 400Hz SPI DMA work is already stronger than typical junior resumes. This week, let’s keep momentum realistic around your exam load: what is the one piece of the FreeRTOS migration or resume framing you want to untangle today?',
      },
    ],
    suggestedPrompts: [
      'Help me turn my 400Hz SPI DMA fix into two strong resume bullets',
      'Explain FreeRTOS priority inheritance in plain firmware terms',
      'I only have 4 hours this week because of exams—adapt my focus',
    ],
  },

  design: {
    profile: {
      id: 'preset_devon',
      name: 'Devon Brooks',
      stage: 'Sophomore · Cognitive Science & HCI',
      majorOrBackground:
        'B.A. Cognitive Science, campus transit redesign volunteer, proficient in Figma.',
      targetRole: 'Product Designer (Climate & Civic Tech)',
      targetTimeline: 'Spring 2027 Portfolio Review',
      weeklyHours: 6,
      learningStyle: 'Visual critique and rapid user interviews over long lectures',
      strengths: ['User interview empathy', 'Systems thinking', 'Crisp visual typography'],
      currentBlockers: [
        'Case studies feel too descriptive instead of showing hard design trade-offs',
        'Needs comfort reading basic front-end constraints',
      ],
      understandingSummary:
        'Devon naturally connects human psychology to product structure, especially in civic and sustainability problems. The main leap from sophomore coursework to standout product design internships is showing messy decision trade-offs and measurable usability validation in two tight case studies.',
      weeklyFocusTip:
        'Run three 15-minute hallway usability tests on your campus transit prototype before polishing UI pixels.',
    },
    milestones: [
      {
        id: 'ds_1',
        title: 'Audit campus shuttle pain points with 6 student rider interviews',
        phase: 'foundation',
        status: 'completed',
        estimatedHours: 6,
        targetWeek: 'Weeks 1–2',
        deliverable: 'Synthesized affinity map with top 3 rider friction moments',
        completedAt: '2026-11-22T15:00:00.000Z',
      },
      {
        id: 'ds_2',
        title: 'Prototype accessible delay-alert flow in Figma with edge states',
        phase: 'portfolio',
        status: 'in_progress',
        estimatedHours: 10,
        targetWeek: 'Weeks 3–4',
        deliverable: 'Interactive prototype covering offline, late-night, and transfer states',
      },
      {
        id: 'ds_3',
        title: 'Draft trade-off-driven Case Study #1 (1,000 words max)',
        phase: 'portfolio',
        status: 'not_started',
        estimatedHours: 8,
        targetWeek: 'Weeks 5–6',
        deliverable: 'Published web case study highlighting 2 rejected concepts and why',
      },
      {
        id: 'ds_4',
        title: 'Practice 2 live 30-minute app critiques with design peers',
        phase: 'readiness',
        status: 'not_started',
        estimatedHours: 4,
        targetWeek: 'Week 7',
        deliverable: 'Structured critique rubric covering hierarchy, affordance, and copy',
      },
    ],
    skills: [
      {
        id: 'dsk_1',
        name: 'Qualitative User Research',
        category: 'Discovery',
        level: 'project_ready',
        evidence: '6 campus shuttle interviews synthesized',
        nextPractice: 'Turn interview quotes into 3 testable problem statements',
      },
      {
        id: 'dsk_2',
        name: 'Interaction & Edge-State Flows',
        category: 'Product Craft',
        level: 'practicing',
        evidence: 'Building transit delay alert prototype',
        nextPractice: 'Design empty, error, and screen-reader focus states',
      },
      {
        id: 'dsk_3',
        name: 'Portfolio Trade-Off Storytelling',
        category: 'Communication',
        level: 'exploring',
        evidence: 'Draft outline started',
        nextPractice: 'Cut backstory by 50% and lead with the hardest constraint',
      },
    ],
    checkIns: [
      {
        id: 'dci_1',
        createdAt: '2026-11-30T17:15:00.000Z',
        mood: 'energized',
        hoursLogged: 6,
        accomplishment: 'Completed all 6 rider interviews and spotted a huge gap in late-night stop signage.',
        blocker: 'Not sure how to structure the case study without sounding like a class assignment.',
        coachNote:
          'Finding the late-night signage gap directly from riders is exactly what separates real research from guesswork. Lead your case study with that discovery and show how it changed your flow.',
        nextMicroStep:
          'Write a 4-sentence headline summary stating the problem, constraint, decision, and result.',
      },
    ],
    insights: [
      {
        id: 'dins_1',
        category: 'interest',
        text: 'Deeply motivated by public-interest software where accessibility and clarity directly help everyday people.',
        createdAt: '2026-11-24T11:00:00.000Z',
        source: 'mentor',
      },
    ],
    messages: [
      {
        id: 'dmsg_welcome',
        role: 'assistant',
        createdAt: '2026-12-01T09:00:00.000Z',
        content:
          'Hi Devon. Your campus shuttle research uncovered a real human problem—especially around late-night signage. Want to tighten your case study structure today or walk through edge states for your Figma prototype?',
      },
    ],
    suggestedPrompts: [
      'Critique how I should open my campus transit case study',
      'What edge states do senior designers look for in a student portfolio?',
      'Help me prepare 3 questions to ask a climate-tech designer in an informational chat',
    ],
  },

  biotech: {
    profile: {
      id: 'preset_priya',
      name: 'Priya Nair',
      stage: 'Senior · Bioengineering',
      majorOrBackground:
        'B.S. Bioengineering + Python data minor, wet-lab undergraduate researcher.',
      targetRole: 'Computational Biology Analyst / Bioinformatician',
      targetTimeline: 'Full-Time Graduation Roles (May 2027)',
      weeklyHours: 10,
      learningStyle: 'Replicating published pipelines on public datasets before generalizing',
      strengths: ['Experimental biology intuition', 'Python & Pandas', 'Clear scientific writing'],
      currentBlockers: [
        'Limited exposure to Nextflow/Snakemake workflow tooling used in industry',
        'Uncertain whether to target industry analyst roles or M.S. bridge programs',
      ],
      understandingSummary:
        'Priya brings rare wet-lab fluency alongside growing Python fluency, which makes her strong at spotting biological artifacts in sequencing data. Bridging into full-time computational biology roles hinges on packaging one reproducible RNA-seq pipeline on GitHub and clarifying her industry-vs-grad-school criteria.',
      weeklyFocusTip:
        'Containerize your differential expression notebook so anyone can reproduce your volcano plot in one command.',
    },
    milestones: [
      {
        id: 'bm_1',
        title: 'Reproduce public bulk RNA-seq differential expression analysis',
        phase: 'foundation',
        status: 'completed',
        estimatedHours: 12,
        targetWeek: 'Weeks 1–2',
        deliverable: 'Clean Jupyter notebook with QC metrics and pathway enrichment',
        completedAt: '2026-11-21T16:00:00.000Z',
      },
      {
        id: 'bm_2',
        title: 'Wrap QC + alignment workflow in Snakemake & Conda environment',
        phase: 'portfolio',
        status: 'in_progress',
        estimatedHours: 15,
        targetWeek: 'Weeks 3–5',
        deliverable: 'Reproducible GitHub repository with sample dataset and DAG figure',
      },
      {
        id: 'bm_3',
        title: 'Write 1-page biological interpretation memo for non-computational PIs',
        phase: 'portfolio',
        status: 'not_started',
        estimatedHours: 5,
        targetWeek: 'Week 6',
        deliverable: 'PDF brief translating p-values and fold changes into wet-lab follow-ups',
      },
      {
        id: 'bm_4',
        title: 'Compare 5 entry-level Computational Biologist JDs vs M.S. tracks',
        phase: 'readiness',
        status: 'not_started',
        estimatedHours: 4,
        targetWeek: 'Week 7',
        deliverable: 'Decision matrix with target roles and application deadlines',
      },
    ],
    skills: [
      {
        id: 'bsk_1',
        name: 'Python / R Statistical Genomics',
        category: 'Analysis',
        level: 'project_ready',
        evidence: 'Reproduced bulk RNA-seq differential expression',
        nextPractice: 'Add batch-effect diagnostics and PCA checks',
      },
      {
        id: 'bsk_2',
        name: 'Reproducible Pipelines (Snakemake / Docker)',
        category: 'Engineering',
        level: 'practicing',
        evidence: 'Converting notebook steps into Snakemake rules',
        nextPractice: 'Run workflow end-to-end on a fresh environment',
      },
      {
        id: 'bsk_3',
        name: 'Cross-Disciplinary Translation',
        category: 'Communication',
        level: 'project_ready',
        evidence: 'Weekly lab meeting presentations',
        nextPractice: 'Summarize a computational finding in 3 non-jargon sentences',
      },
    ],
    checkIns: [
      {
        id: 'bci_1',
        createdAt: '2026-11-28T20:00:00.000Z',
        mood: 'stuck',
        hoursLogged: 8,
        accomplishment: 'Got FastQC and STAR alignment rules running locally.',
        blocker: 'Conflicted on whether industry teams even hire B.S. grads without an M.S.',
        coachNote:
          'Getting STAR and FastQC wired into Snakemake is a strong practical milestone. Industry teams do hire B.S. bioinformatics associates when they can trust your reproducibility and biological judgment.',
        nextMicroStep:
          'Run a quick web-grounded search with Wayfinder for entry-level Bioinformatics Associate openings to inspect real degree requirements.',
      },
    ],
    insights: [
      {
        id: 'bins_1',
        category: 'goal_clarification',
        text: 'Weighing immediate biotech industry analyst roles against a 1-year computational biology master’s program.',
        createdAt: '2026-11-26T12:00:00.000Z',
        source: 'checkin',
      },
    ],
    messages: [
      {
        id: 'bmsg_welcome',
        role: 'assistant',
        createdAt: '2026-12-01T09:00:00.000Z',
          content:
            'Good to see you, Priya. Your wet-lab intuition gives you a real edge when interpreting sequencing artifacts. Would you like to map out your Snakemake repo structure or look at real entry-level bioinformatics job requirements today?',
      },
    ],
    suggestedPrompts: [
      'Search real entry-level bioinformatics analyst requirements for B.S. grads',
      'Help me decide between full-time roles now vs an M.S. next fall',
      'Review what makes a Snakemake README stand out to hiring managers',
    ],
  },
};

export function createBlankWorkspace(input: {
  name: string;
  stage: string;
  majorOrBackground: string;
  targetRole: string;
  targetTimeline: string;
  weeklyHours: number;
  learningStyle: string;
  strengths: string[];
  currentBlockers: string[];
}): CompanionWorkspace {
  return {
    profile: {
      id: `student_${Date.now()}`,
      name: input.name,
      stage: input.stage,
      majorOrBackground: input.majorOrBackground,
      targetRole: input.targetRole,
      targetTimeline: input.targetTimeline,
      weeklyHours: input.weeklyHours,
      learningStyle: input.learningStyle,
      strengths: input.strengths,
      currentBlockers: input.currentBlockers,
      understandingSummary: `${input.name} is working from ${input.stage} (${input.majorOrBackground}) toward ${input.targetRole} with ${input.weeklyHours} hours/week available.`,
      weeklyFocusTip: 'Generate your tailored roadmap to set this week’s first concrete focus.',
    },
    milestones: [],
    skills: [],
    checkIns: [],
    insights: [],
    messages: [
      {
        id: `msg_init_${Date.now()}`,
        role: 'assistant',
        createdAt: new Date().toISOString(),
        content: `Welcome, ${input.name}. I have your profile and goal (${input.targetRole}) in context. Ask me anything about your next step, or let me build your custom roadmap.`,
      },
    ],
    suggestedPrompts: [
      'What should I prioritize in my first 2 weeks?',
      'What portfolio project will matter most for my goal?',
      'Help me break my weekly hours into a realistic study rhythm',
    ],
  };
}
