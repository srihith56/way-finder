export type MilestonePhase = 'foundation' | 'portfolio' | 'readiness';
export type MilestoneStatus = 'not_started' | 'in_progress' | 'completed';

export interface Milestone {
  id: string;
  title: string;
  phase: MilestonePhase;
  status: MilestoneStatus;
  estimatedHours: number;
  targetWeek: string;
  deliverable: string;
  notes?: string;
  completedAt?: string;
}

export type SkillLevel =
  | 'exploring'
  | 'practicing'
  | 'project_ready'
  | 'interview_ready';

export interface SkillItem {
  id: string;
  name: string;
  category: string;
  level: SkillLevel;
  evidence: string;
  nextPractice: string;
}

export type EnergyMood = 'energized' | 'steady' | 'stuck' | 'overwhelmed';

export interface CheckInEntry {
  id: string;
  createdAt: string;
  mood: EnergyMood;
  hoursLogged: number;
  accomplishment: string;
  blocker: string;
  coachNote: string;
  nextMicroStep: string;
}

export type InsightCategory =
  | 'strength'
  | 'blocker'
  | 'learning_style'
  | 'interest'
  | 'goal_clarification';

export interface StudentInsight {
  id: string;
  category: InsightCategory;
  text: string;
  createdAt: string;
  source: 'mentor' | 'checkin' | 'student';
}

export interface StudentProfile {
  id: string;
  name: string;
  stage: string;
  majorOrBackground: string;
  targetRole: string;
  targetTimeline: string;
  weeklyHours: number;
  learningStyle: string;
  strengths: string[];
  currentBlockers: string[];
  understandingSummary: string;
  weeklyFocusTip: string;
}

export interface ProposedAction {
  id: string;
  type:
    | 'add_milestone'
    | 'complete_milestone'
    | 'add_insight'
    | 'update_skill';
  summary: string;
  applied?: boolean;
  payload: Record<string, unknown>;
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface MentorMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  proposedActions?: ProposedAction[];
  sources?: GroundingSource[];
}

export interface CompanionWorkspace {
  profile: StudentProfile;
  milestones: Milestone[];
  skills: SkillItem[];
  checkIns: CheckInEntry[];
  insights: StudentInsight[];
  messages: MentorMessage[];
  suggestedPrompts: string[];
}
