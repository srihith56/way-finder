import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  FunctionDeclaration,
  GoogleGenAI,
  ThinkingLevel,
  Type,
} from '@google/genai';
import type {
  CheckInEntry,
  GroundingSource,
  MentorMessage,
  Milestone,
  ProposedAction,
  SkillItem,
  StudentInsight,
  StudentProfile,
} from './src/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '2mb' }));

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not configured. Please set GEMINI_API_KEY in your environment variables.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function buildStudentContextPrompt(params: {
  profile: StudentProfile;
  milestones: Milestone[];
  skills: SkillItem[];
  checkIns: CheckInEntry[];
  insights: StudentInsight[];
}): string {
  const { profile, milestones, skills, checkIns, insights } = params;

  const activeMilestones = milestones
    .filter((m) => m.status !== 'completed')
    .slice(0, 8)
    .map(
      (m) =>
        `- [${m.id}] (${m.phase} · ${m.status} · ${m.estimatedHours}h · ${m.targetWeek}) ${m.title} — Deliverable: ${m.deliverable}`
    )
    .join('\n');

  const completedMilestones = milestones
    .filter((m) => m.status === 'completed')
    .map((m) => `- ${m.title} (${m.phase})`)
    .join('\n');

  const skillSummary = skills
    .map(
      (s) =>
        `- ${s.name} [${s.category}]: ${s.level} (Evidence: ${s.evidence || 'none yet'}; Next: ${s.nextPractice})`
    )
    .join('\n');

  const recentCheckIns = checkIns
    .slice(0, 4)
    .map(
      (c) =>
        `- ${c.createdAt.slice(0, 10)} | Mood: ${c.mood} | Hours: ${c.hoursLogged}h | Done: ${c.accomplishment} | Blocker: ${c.blocker || 'None'}`
    )
    .join('\n');

  const recentInsights = insights
    .slice(0, 10)
    .map((i) => `- (${i.category}) ${i.text}`)
    .join('\n');

  return `
STUDENT PROFILE
- Name: ${profile.name}
- Current Stage: ${profile.stage}
- Background / Major: ${profile.majorOrBackground}
- Target Career Goal: ${profile.targetRole}
- Target Timeline: ${profile.targetTimeline}
- Realistic Weekly Capacity: ${profile.weeklyHours} hours/week
- Learning Style: ${profile.learningStyle}
- Known Strengths: ${profile.strengths.join(', ') || 'Still discovering'}
- Active Blockers: ${profile.currentBlockers.join(', ') || 'None noted'}
- Living Understanding Summary: ${profile.understandingSummary}

ACTIVE & UPCOMING MILESTONES
${activeMilestones || 'No active milestones yet.'}

COMPLETED MILESTONES
${completedMilestones || 'None completed yet.'}

SKILL READINESS MAP
${skillSummary || 'No skills mapped yet.'}

RECENT CHECK-INS
${recentCheckIns || 'No check-ins logged yet.'}

SAVED COMPANION INSIGHTS
${recentInsights || 'No saved insights yet.'}
`.trim();
}

const mentorToolDeclarations: FunctionDeclaration[] = [
  {
    name: 'propose_milestone',
    description:
      'Propose adding a concrete, time-boxed milestone to the student roadmap when the conversation uncovers a specific next project, course module, or preparation step.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        title: {
          type: Type.STRING,
          description: 'Clear, action-oriented milestone title (under 80 chars).',
        },
        phase: {
          type: Type.STRING,
          description: 'One of: foundation, portfolio, readiness',
        },
        estimatedHours: {
          type: Type.NUMBER,
          description: 'Realistic total hours required (e.g. 4 to 25).',
        },
        targetWeek: {
          type: Type.STRING,
          description: 'Timeframe such as "Week 2" or "Weeks 3-4".',
        },
        deliverable: {
          type: Type.STRING,
          description: 'Concrete artifact or proof produced upon completion.',
        },
      },
      required: ['title', 'phase', 'estimatedHours', 'targetWeek', 'deliverable'],
    },
  },
  {
    name: 'record_student_insight',
    description:
      'Save a durable observation about the student (strength, blocker, learning_style, interest, or goal_clarification) when the student reveals something meaningful about themselves.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        category: {
          type: Type.STRING,
          description:
            'One of: strength, blocker, learning_style, interest, goal_clarification',
        },
        text: {
          type: Type.STRING,
          description: 'Concise 1-sentence insight written in warm third or second person.',
        },
      },
      required: ['category', 'text'],
    },
  },
  {
    name: 'mark_milestone_completed',
    description:
      'Mark an existing active milestone as completed when the student explicitly reports finishing it.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        milestoneId: {
          type: Type.STRING,
          description: 'The exact ID of the milestone from ACTIVE & UPCOMING MILESTONES.',
        },
        milestoneTitle: {
          type: Type.STRING,
          description: 'The title of the completed milestone.',
        },
      },
      required: ['milestoneId', 'milestoneTitle'],
    },
  },
  {
    name: 'recommend_skill_update',
    description:
      'Add or update a skill in the student skill readiness map when they demonstrate progress or identify a new competency gap.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        name: {
          type: Type.STRING,
          description: 'Skill or competency name.',
        },
        category: {
          type: Type.STRING,
          description: 'Category such as Core Technical, Systems, Domain, Communication.',
        },
        level: {
          type: Type.STRING,
          description:
            'One of: exploring, practicing, project_ready, interview_ready',
        },
        evidence: {
          type: Type.STRING,
          description: 'Short description of proof or current work.',
        },
        nextPractice: {
          type: Type.STRING,
          description: 'Concrete next practice exercise.',
        },
      },
      required: ['name', 'category', 'level', 'evidence', 'nextPractice'],
    },
  },
];

function extractGroundingSources(response: unknown): GroundingSource[] {
  const resp = response as {
    candidates?: Array<{
      groundingMetadata?: {
        groundingChunks?: Array<{
          web?: { uri?: string; title?: string };
        }>;
      };
    }>;
  };
  const chunks = resp?.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
  const seen = new Set<string>();
  const sources: GroundingSource[] = [];
  for (const chunk of chunks) {
    const uri = chunk.web?.uri;
    const title = chunk.web?.title;
    if (uri && title && !seen.has(uri)) {
      seen.add(uri);
      sources.push({ title, uri });
    }
  }
  return sources.slice(0, 6);
}

function mapFunctionCallToAction(
  name: string,
  args: Record<string, unknown>,
  index: number
): ProposedAction | null {
  const id = `act_${Date.now()}_${index}`;
  if (name === 'propose_milestone') {
    const title = String(args.title ?? 'New milestone');
    const phaseRaw = String(args.phase ?? 'portfolio');
    const phase =
      phaseRaw === 'foundation' ||
      phaseRaw === 'portfolio' ||
      phaseRaw === 'readiness'
        ? phaseRaw
        : 'portfolio';
    return {
      id,
      type: 'add_milestone',
      summary: `Add milestone: ${title}`,
      applied: false,
      payload: {
        title,
        phase,
        estimatedHours: Number(args.estimatedHours ?? 6),
        targetWeek: String(args.targetWeek ?? 'Next 2 weeks'),
        deliverable: String(args.deliverable ?? 'Completed project deliverable'),
      },
    };
  }
  if (name === 'record_student_insight') {
    const categoryRaw = String(args.category ?? 'goal_clarification');
    const validCategories = [
      'strength',
      'blocker',
      'learning_style',
      'interest',
      'goal_clarification',
    ];
    const category = validCategories.includes(categoryRaw)
      ? categoryRaw
      : 'goal_clarification';
    const text = String(args.text ?? '');
    if (!text) return null;
    return {
      id,
      type: 'add_insight',
      summary: `Remember insight (${category.replace('_', ' ')}): ${text}`,
      applied: false,
      payload: { category, text },
    };
  }
  if (name === 'mark_milestone_completed') {
    const milestoneId = String(args.milestoneId ?? '');
    const milestoneTitle = String(args.milestoneTitle ?? 'Milestone');
    if (!milestoneId) return null;
    return {
      id,
      type: 'complete_milestone',
      summary: `Mark completed: ${milestoneTitle}`,
      applied: false,
      payload: { milestoneId, milestoneTitle },
    };
  }
  if (name === 'recommend_skill_update') {
    const skillName = String(args.name ?? '');
    if (!skillName) return null;
    return {
      id,
      type: 'update_skill',
      summary: `Update skill: ${skillName} → ${String(args.level ?? 'practicing').replace('_', ' ')}`,
      applied: false,
      payload: {
        name: skillName,
        category: String(args.category ?? 'Core'),
        level: String(args.level ?? 'practicing'),
        evidence: String(args.evidence ?? ''),
        nextPractice: String(args.nextPractice ?? ''),
      },
    };
  }
  return null;
}

function formatApiError(error: unknown): { status: number; message: string } {
  const errObj = error as { status?: number; message?: string };
  const msg = errObj?.message || 'An unexpected error occurred calling the AI mentor.';
  if (msg.includes('GEMINI_API_KEY')) {
    return { status: 400, message: msg };
  }
  if (msg.includes('RESOURCE_EXHAUSTED') || errObj?.status === 429) {
    return {
      status: 429,
      message:
        'Rate limit reached for the Gemini API key. Please wait a moment and try again, or check your quota in Settings > Secrets.',
    };
  }
  if (msg.includes('PERMISSION_DENIED') || msg.includes('API_KEY_INVALID') || errObj?.status === 403) {
    return {
      status: 403,
      message:
        'Gemini API key was rejected. Please verify your API key in the Settings > Secrets panel.',
    };
  }
  return { status: 500, message: msg };
}

app.post('/api/mentor/chat', async (req: Request, res: Response) => {
  try {
    const {
      profile,
      milestones = [],
      skills = [],
      checkIns = [],
      insights = [],
      messages = [],
      userMessage,
      useWebSearch = false,
    } = req.body as {
      profile: StudentProfile;
      milestones: Milestone[];
      skills: SkillItem[];
      checkIns: CheckInEntry[];
      insights: StudentInsight[];
      messages: MentorMessage[];
      userMessage: string;
      useWebSearch?: boolean;
    };

    if (!profile || !userMessage?.trim()) {
      res.status(400).json({ error: 'Student profile and message are required.' });
      return;
    }

    const ai = getGeminiClient();
    const contextBlock = buildStudentContextPrompt({
      profile,
      milestones,
      skills,
      checkIns,
      insights,
    });

    const systemInstruction = `You are Wayfinder, a deeply perceptive, honest, and encouraging personal career companion for a student.

Your core mission:
1. Understand this specific student — their academic background, weekly time constraints (${profile.weeklyHours}h/week), learning style, strengths, anxieties/blockers, and target career goal (${profile.targetRole}).
2. Give concrete, non-generic guidance tailored to where they are right now. Never give vague platitudes ("just network more" or "build projects"). Name exact next steps sized to their real weekly hours.
3. Proactively use your tools when genuinely warranted:
   - Call \`record_student_insight\` when the student shares a new preference, strength, blocker, or clarified goal worth remembering.
   - Call \`propose_milestone\` when you and the student uncover a specific new project or prep step they should add to their roadmap.
   - Call \`mark_milestone_completed\` if they clearly report completing an active milestone (use its exact ID).
   - Call \`recommend_skill_update\` if their skill level or evidence should be updated.
4. Keep your response crisp, structured, and easy to act on (2–4 short paragraphs or focused bullet points). Avoid hype, emojis, or robotic filler.

${contextBlock}`;

    const historyContents = (messages || []).slice(-10).map((m) => ({
      role: m.role === 'user' ? ('user' as const) : ('model' as const),
      parts: [{ text: m.content }],
    }));

    const fullContents = [
      ...historyContents,
      { role: 'user' as const, parts: [{ text: userMessage.trim() }] },
    ];

    const tools: Array<Record<string, unknown>> = useWebSearch
      ? [{ googleSearch: {} }, { functionDeclarations: mentorToolDeclarations }]
      : [{ functionDeclarations: mentorToolDeclarations }];

    const config: Record<string, unknown> = {
      systemInstruction,
      tools,
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
    };

    if (useWebSearch) {
      config.toolConfig = { includeServerSideToolInvocations: true };
    }

    const response1 = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: fullContents,
      config,
    });

    const functionCalls = response1.functionCalls ?? [];
    const proposedActions: ProposedAction[] = [];

    functionCalls.forEach((fc, idx) => {
      const action = mapFunctionCallToAction(
        fc.name ?? '',
        (fc.args as Record<string, unknown>) ?? {},
        idx
      );
      if (action) proposedActions.push(action);
    });

    let replyText = (response1.text ?? '').trim();
    let sources = extractGroundingSources(response1);

    // If the model emitted tool calls without full prose yet, complete the tool roundtrip so the student gets a complete coaching answer.
    if (functionCalls.length > 0 && !replyText) {
      const previousContent = response1.candidates?.[0]?.content;
      if (previousContent) {
        const functionResponseParts = functionCalls.map((fc) => ({
          functionResponse: {
            id: fc.id,
            name: fc.name ?? '',
            response: {
              status: 'proposed_to_student',
              message: 'Recorded as a one-click suggestion card in the student workspace.',
            },
          },
        }));

        const response2 = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: [
            ...fullContents,
            previousContent,
            { role: 'user' as const, parts: functionResponseParts },
          ],
          config,
        });

        replyText = (response2.text ?? '').trim();
        const round2Sources = extractGroundingSources(response2);
        if (round2Sources.length > 0) {
          sources = round2Sources;
        }
      }
    }

    if (!replyText && proposedActions.length > 0) {
      replyText =
        'I have prepared updates to your companion memory and roadmap based on what you shared. Review and apply the suggested updates below, and let me know what you want to tackle first.';
    }

    res.json({
      reply: replyText,
      proposedActions,
      sources,
    });
  } catch (error) {
    const formatted = formatApiError(error);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post('/api/roadmap/generate', async (req: Request, res: Response) => {
  try {
    const { profile, existingMilestones = [], adaptationNote = '' } = req.body as {
      profile: StudentProfile;
      existingMilestones?: Milestone[];
      adaptationNote?: string;
    };

    if (!profile) {
      res.status(400).json({ error: 'Student profile is required.' });
      return;
    }

    const ai = getGeminiClient();

    const completedSummary = existingMilestones
      .filter((m) => m.status === 'completed')
      .map((m) => m.title)
      .join(', ');

    const prompt = `Design a personalized, realistic 3-phase career roadmap and skill readiness map for this student.

Student Name: ${profile.name}
Stage & Background: ${profile.stage} — ${profile.majorOrBackground}
Target Goal: ${profile.targetRole}
Target Timeline: ${profile.targetTimeline}
Weekly Hours Available: ${profile.weeklyHours} hours/week
Learning Style: ${profile.learningStyle}
Strengths: ${profile.strengths.join(', ') || 'None specified'}
Current Blockers: ${profile.currentBlockers.join(', ') || 'None specified'}
Already Completed: ${completedSummary || 'Starting fresh'}
${adaptationNote ? `Adaptation Request from Student: ${adaptationNote}` : ''}

Requirements:
- Generate 6 to 8 specific, concrete milestones across phases: "foundation", "portfolio", and "readiness".
- Size estimatedHours and targetWeek realistically around ${profile.weeklyHours} hours/week.
- Each deliverable must be tangible (e.g., deployed repo, case study, mock interview notes, informational interview outreach), never vague.
- Generate 5 to 6 core competencies for the Skill Readiness Map with honest starting levels and concrete nextPractice tasks.
- Write a warm, perceptive 2-sentence "understandingSummary" capturing what makes this student unique and how the plan fits them, plus a 1-sentence "weeklyFocusTip" and 3 tailored "suggestedPrompts" they might ask next.`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction:
          'You are Wayfinder, an expert academic and career strategist for university and high-school students. Return strictly valid JSON matching the schema.',
        responseMimeType: 'application/json',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            understandingSummary: { type: Type.STRING },
            weeklyFocusTip: { type: Type.STRING },
            suggestedPrompts: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            milestones: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  phase: {
                    type: Type.STRING,
                    description: 'foundation, portfolio, or readiness',
                  },
                  estimatedHours: { type: Type.NUMBER },
                  targetWeek: { type: Type.STRING },
                  deliverable: { type: Type.STRING },
                },
                required: [
                  'title',
                  'phase',
                  'estimatedHours',
                  'targetWeek',
                  'deliverable',
                ],
              },
            },
            skills: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  category: { type: Type.STRING },
                  level: {
                    type: Type.STRING,
                    description:
                      'exploring, practicing, project_ready, or interview_ready',
                  },
                  evidence: { type: Type.STRING },
                  nextPractice: { type: Type.STRING },
                },
                required: ['name', 'category', 'level', 'evidence', 'nextPractice'],
              },
            },
          },
          required: [
            'understandingSummary',
            'weeklyFocusTip',
            'suggestedPrompts',
            'milestones',
            'skills',
          ],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    res.json(parsed);
  } catch (error) {
    const formatted = formatApiError(error);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post('/api/checkin/coach', async (req: Request, res: Response) => {
  try {
    const { profile, milestones = [], mood, hoursLogged, accomplishment, blocker } =
      req.body as {
        profile: StudentProfile;
        milestones: Milestone[];
        mood: string;
        hoursLogged: number;
        accomplishment: string;
        blocker: string;
      };

    if (!profile || !accomplishment?.trim()) {
      res.status(400).json({ error: 'Profile and accomplishment are required.' });
      return;
    }

    const ai = getGeminiClient();
    const activeTitles = milestones
      .filter((m) => m.status !== 'completed')
      .slice(0, 4)
      .map((m) => m.title)
      .join('; ');

    const prompt = `The student just logged a check-in. Respond as their personal career companion.

Student: ${profile.name} (${profile.stage}) aiming for ${profile.targetRole} (${profile.weeklyHours}h/wk capacity).
Current active milestones: ${activeTitles || 'None'}
Check-in Mood/Energy: ${mood}
Hours Logged: ${hoursLogged}h
What they accomplished: ${accomplishment}
What is blocking or worrying them: ${blocker || 'Nothing specified'}

Return JSON with:
- coachNote: 2-3 grounded, empathetic sentences recognizing their real progress and directly addressing their mood/blocker without toxic positivity.
- nextMicroStep: One concrete 20-45 minute task to regain or sustain momentum right now.
- extractedInsight: Either an empty string "" or a concise 1-sentence observation about their pattern, strength, or blocker worth saving to their profile.`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction:
          'You are Wayfinder, an empathetic and practical student career companion. Return strictly JSON.',
        responseMimeType: 'application/json',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            coachNote: { type: Type.STRING },
            nextMicroStep: { type: Type.STRING },
            extractedInsight: { type: Type.STRING },
          },
          required: ['coachNote', 'nextMicroStep', 'extractedInsight'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    res.json(parsed);
  } catch (error) {
    const formatted = formatApiError(error);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post('/api/profile/synthesize', async (req: Request, res: Response) => {
  try {
    const { profile, milestones = [], skills = [], checkIns = [], insights = [] } =
      req.body as {
        profile: StudentProfile;
        milestones: Milestone[];
        skills: SkillItem[];
        checkIns: CheckInEntry[];
        insights: StudentInsight[];
      };

    if (!profile) {
      res.status(400).json({ error: 'Profile is required.' });
      return;
    }

    const ai = getGeminiClient();
    const context = buildStudentContextPrompt({
      profile,
      milestones,
      skills,
      checkIns,
      insights,
    });

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Based on everything known about this student so far, refresh their living understanding summary, weekly focus tip, and 3 high-value prompts they could ask their mentor right now.\n\n${context}`,
      config: {
        systemInstruction:
          'Synthesize a concise, deeply perceptive student portrait. Keep understandingSummary to 2-3 sentences and weeklyFocusTip to 1 actionable sentence.',
        responseMimeType: 'application/json',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            understandingSummary: { type: Type.STRING },
            weeklyFocusTip: { type: Type.STRING },
            suggestedPrompts: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: [
            'understandingSummary',
            'weeklyFocusTip',
            'suggestedPrompts',
          ],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    res.json(parsed);
  } catch (error) {
    const formatted = formatApiError(error);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'API route not found.' });
        return;
      }
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Wayfinder server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
