import type {
  CheckInEntry,
  GroundingSource,
  MentorMessage,
  Milestone,
  ProposedAction,
  SkillItem,
  StudentInsight,
  StudentProfile,
} from '../types.ts';

async function postJson<TResponse>(
  url: string,
  payload: Record<string, unknown>
): Promise<TResponse> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      (data as { error?: string }).error || `Request failed with status ${res.status}`
    );
  }
  return data as TResponse;
}

export interface MentorChatResponse {
  reply: string;
  proposedActions: ProposedAction[];
  sources: GroundingSource[];
}

export function sendMentorChat(params: {
  profile: StudentProfile;
  milestones: Milestone[];
  skills: SkillItem[];
  checkIns: CheckInEntry[];
  insights: StudentInsight[];
  messages: MentorMessage[];
  userMessage: string;
  useWebSearch: boolean;
}): Promise<MentorChatResponse> {
  return postJson<MentorChatResponse>('/api/mentor/chat', params);
}

export interface RoadmapGenerateResponse {
  understandingSummary: string;
  weeklyFocusTip: string;
  suggestedPrompts: string[];
  milestones: Array<{
    title: string;
    phase: 'foundation' | 'portfolio' | 'readiness';
    estimatedHours: number;
    targetWeek: string;
    deliverable: string;
  }>;
  skills: Array<{
    name: string;
    category: string;
    level: 'exploring' | 'practicing' | 'project_ready' | 'interview_ready';
    evidence: string;
    nextPractice: string;
  }>;
}

export function generateRoadmap(params: {
  profile: StudentProfile;
  existingMilestones: Milestone[];
  adaptationNote?: string;
}): Promise<RoadmapGenerateResponse> {
  return postJson<RoadmapGenerateResponse>('/api/roadmap/generate', params);
}

export interface CheckInCoachResponse {
  coachNote: string;
  nextMicroStep: string;
  extractedInsight: string;
}

export function coachCheckIn(params: {
  profile: StudentProfile;
  milestones: Milestone[];
  mood: string;
  hoursLogged: number;
  accomplishment: string;
  blocker: string;
}): Promise<CheckInCoachResponse> {
  return postJson<CheckInCoachResponse>('/api/checkin/coach', params);
}

export interface ProfileSynthesizeResponse {
  understandingSummary: string;
  weeklyFocusTip: string;
  suggestedPrompts: string[];
}

export function synthesizeProfile(params: {
  profile: StudentProfile;
  milestones: Milestone[];
  skills: SkillItem[];
  checkIns: CheckInEntry[];
  insights: StudentInsight[];
}): Promise<ProfileSynthesizeResponse> {
  return postJson<ProfileSynthesizeResponse>('/api/profile/synthesize', params);
}
