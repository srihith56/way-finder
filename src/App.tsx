import { useEffect, useState } from 'react';
import { STUDENT_PRESETS, createBlankWorkspace } from './data/presets.ts';
import type {
  CheckInEntry,
  CompanionWorkspace,
  EnergyMood,
  InsightCategory,
  MentorMessage,
  Milestone,
  MilestoneStatus,
  ProposedAction,
  SkillLevel,
  StudentInsight,
  StudentProfile,
} from './types.ts';
import {
  coachCheckIn,
  generateRoadmap,
  sendMentorChat,
  synthesizeProfile,
} from './utils/api.ts';
import { loadWorkspace, saveWorkspace } from './utils/storage.ts';
import { OverviewView } from './components/OverviewView.tsx';
import { MentorView } from './components/MentorView.tsx';
import { RoadmapView } from './components/RoadmapView.tsx';
import { ProfileView } from './components/ProfileView.tsx';
import { CheckInModal } from './components/CheckInModal.tsx';
import { SetupWizardModal } from './components/SetupWizardModal.tsx';

type NavTab = 'overview' | 'mentor' | 'roadmap' | 'profile';

export default function App() {
  const [workspace, setWorkspace] = useState<CompanionWorkspace>(() =>
    loadWorkspace()
  );
  const [activeTab, setActiveTab] = useState<NavTab>('overview');

  const [isSendingChat, setIsSendingChat] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  const [isGeneratingRoadmap, setIsGeneratingRoadmap] = useState(false);
  const [roadmapError, setRoadmapError] = useState<string | null>(null);

  const [isRefreshingSummary, setIsRefreshingSummary] = useState(false);

  const [isCheckInOpen, setIsCheckInOpen] = useState(false);
  const [isSubmittingCheckIn, setIsSubmittingCheckIn] = useState(false);
  const [checkInError, setCheckInError] = useState<string | null>(null);

  const [isSetupOpen, setIsSetupOpen] = useState(false);
  const [isCreatingStudent, setIsCreatingStudent] = useState(false);
  const [setupError, setSetupError] = useState<string | null>(null);

  useEffect(() => {
    saveWorkspace(workspace);
  }, [workspace]);

  const handleSendMessage = async (
    userText: string,
    useWebSearch: boolean
  ): Promise<void> => {
    setChatError(null);
    const userMsg: MentorMessage = {
      id: `msg_u_${Date.now()}`,
      role: 'user',
      content: userText,
      createdAt: new Date().toISOString(),
    };

    const historyBeforeSend = workspace.messages;

    setWorkspace((prev) => ({
      ...prev,
      messages: [...prev.messages, userMsg],
    }));

    setIsSendingChat(true);
    try {
      const data = await sendMentorChat({
        profile: workspace.profile,
        milestones: workspace.milestones,
        skills: workspace.skills,
        checkIns: workspace.checkIns,
        insights: workspace.insights,
        messages: historyBeforeSend,
        userMessage: userText,
        useWebSearch,
      });

      const assistantMsg: MentorMessage = {
        id: `msg_a_${Date.now()}`,
        role: 'assistant',
        content: data.reply,
        createdAt: new Date().toISOString(),
        proposedActions: data.proposedActions,
        sources: data.sources,
      };

      setWorkspace((prev) => ({
        ...prev,
        messages: [...prev.messages, assistantMsg],
      }));
    } catch (err) {
      setChatError(
        err instanceof Error
          ? err.message
          : 'Could not reach the career mentor right now.'
      );
    } finally {
      setIsSendingChat(false);
    }
  };

  const handleAskFromOverview = (prompt: string) => {
    setActiveTab('mentor');
    void handleSendMessage(prompt, false);
  };

  const handleApplyAction = (messageId: string, action: ProposedAction) => {
    setWorkspace((prev) => {
      let nextMilestones = [...prev.milestones];
      let nextInsights = [...prev.insights];
      let nextSkills = [...prev.skills];

      if (action.type === 'add_milestone') {
        const p = action.payload;
        nextMilestones.push({
          id: `ms_${Date.now()}`,
          title: String(p.title ?? 'New milestone'),
          phase: (p.phase as Milestone['phase']) || 'portfolio',
          status: 'not_started',
          estimatedHours: Number(p.estimatedHours ?? 6),
          targetWeek: String(p.targetWeek ?? 'Upcoming'),
          deliverable: String(p.deliverable ?? 'Completed milestone artifact'),
        });
      } else if (action.type === 'complete_milestone') {
        const targetId = String(action.payload.milestoneId ?? '');
        nextMilestones = nextMilestones.map((m) =>
          m.id === targetId
            ? {
                ...m,
                status: 'completed',
                completedAt: new Date().toISOString(),
              }
            : m
        );
      } else if (action.type === 'add_insight') {
        const p = action.payload;
        const newIns: StudentInsight = {
          id: `ins_${Date.now()}`,
          category: (p.category as InsightCategory) || 'goal_clarification',
          text: String(p.text ?? ''),
          createdAt: new Date().toISOString(),
          source: 'mentor',
        };
        nextInsights = [newIns, ...nextInsights];
      } else if (action.type === 'update_skill') {
        const p = action.payload;
        const skillName = String(p.name ?? '');
        const existingIdx = nextSkills.findIndex(
          (s) => s.name.toLowerCase() === skillName.toLowerCase()
        );
        const updatedSkill = {
          id: existingIdx >= 0 ? nextSkills[existingIdx].id : `sk_${Date.now()}`,
          name: skillName,
          category: String(p.category ?? 'Core'),
          level: (p.level as SkillLevel) || 'practicing',
          evidence: String(p.evidence ?? ''),
          nextPractice: String(p.nextPractice ?? ''),
        };
        if (existingIdx >= 0) {
          nextSkills[existingIdx] = updatedSkill;
        } else {
          nextSkills.push(updatedSkill);
        }
      }

      const nextMessages = prev.messages.map((m) => {
        if (m.id !== messageId || !m.proposedActions) return m;
        return {
          ...m,
          proposedActions: m.proposedActions.map((a) =>
            a.id === action.id ? { ...a, applied: true } : a
          ),
        };
      });

      return {
        ...prev,
        milestones: nextMilestones,
        insights: nextInsights,
        skills: nextSkills,
        messages: nextMessages,
      };
    });
  };

  const handleMilestoneStatus = (id: string, nextStatus: MilestoneStatus) => {
    setWorkspace((prev) => ({
      ...prev,
      milestones: prev.milestones.map((m) =>
        m.id === id
          ? {
              ...m,
              status: nextStatus,
              completedAt:
                nextStatus === 'completed'
                  ? new Date().toISOString()
                  : undefined,
            }
          : m
      ),
    }));
  };

  const handleAddMilestone = (input: Omit<Milestone, 'id' | 'status'>) => {
    setWorkspace((prev) => ({
      ...prev,
      milestones: [
        ...prev.milestones,
        {
          ...input,
          id: `ms_${Date.now()}`,
          status: 'not_started',
        },
      ],
    }));
  };

  const handleDeleteMilestone = (id: string) => {
    setWorkspace((prev) => ({
      ...prev,
      milestones: prev.milestones.filter((m) => m.id !== id),
    }));
  };

  const handleUpdateSkillLevel = (id: string, level: SkillLevel) => {
    setWorkspace((prev) => ({
      ...prev,
      skills: prev.skills.map((s) => (s.id === id ? { ...s, level } : s)),
    }));
  };

  const handleRegenerateRoadmap = async (adaptationNote: string) => {
    setRoadmapError(null);
    setIsGeneratingRoadmap(true);
    try {
      const result = await generateRoadmap({
        profile: workspace.profile,
        existingMilestones: workspace.milestones,
        adaptationNote,
      });

      const completedKeepers = workspace.milestones.filter(
        (m) => m.status === 'completed'
      );
      const generatedMilestones: Milestone[] = result.milestones.map(
        (m, idx) => ({
          id: `ms_gen_${Date.now()}_${idx}`,
          title: m.title,
          phase: m.phase,
          status: idx === 0 ? 'in_progress' : 'not_started',
          estimatedHours: m.estimatedHours,
          targetWeek: m.targetWeek,
          deliverable: m.deliverable,
        })
      );

      setWorkspace((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          understandingSummary:
            result.understandingSummary || prev.profile.understandingSummary,
          weeklyFocusTip: result.weeklyFocusTip || prev.profile.weeklyFocusTip,
        },
        milestones: [...completedKeepers, ...generatedMilestones],
        skills: result.skills.map((s, idx) => ({
          id: `sk_gen_${Date.now()}_${idx}`,
          name: s.name,
          category: s.category,
          level: s.level,
          evidence: s.evidence,
          nextPractice: s.nextPractice,
        })),
        suggestedPrompts:
          result.suggestedPrompts?.length > 0
            ? result.suggestedPrompts
            : prev.suggestedPrompts,
      }));
    } catch (err) {
      setRoadmapError(
        err instanceof Error ? err.message : 'Unable to adapt roadmap.'
      );
    } finally {
      setIsGeneratingRoadmap(false);
    }
  };

  const handleRefreshUnderstanding = async () => {
    setIsRefreshingSummary(true);
    try {
      const res = await synthesizeProfile({
        profile: workspace.profile,
        milestones: workspace.milestones,
        skills: workspace.skills,
        checkIns: workspace.checkIns,
        insights: workspace.insights,
      });

      setWorkspace((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          understandingSummary:
            res.understandingSummary || prev.profile.understandingSummary,
          weeklyFocusTip: res.weeklyFocusTip || prev.profile.weeklyFocusTip,
        },
        suggestedPrompts:
          res.suggestedPrompts?.length > 0
            ? res.suggestedPrompts
            : prev.suggestedPrompts,
      }));
    } catch {
      // Keep existing summary cleanly if request fails
    } finally {
      setIsRefreshingSummary(false);
    }
  };

  const handleSubmitCheckIn = async (data: {
    mood: EnergyMood;
    hoursLogged: number;
    accomplishment: string;
    blocker: string;
  }): Promise<CheckInEntry | null> => {
    setCheckInError(null);
    setIsSubmittingCheckIn(true);
    try {
      const res = await coachCheckIn({
        profile: workspace.profile,
        milestones: workspace.milestones,
        mood: data.mood,
        hoursLogged: data.hoursLogged,
        accomplishment: data.accomplishment,
        blocker: data.blocker,
      });

      const entry: CheckInEntry = {
        id: `ci_${Date.now()}`,
        createdAt: new Date().toISOString(),
        mood: data.mood,
        hoursLogged: data.hoursLogged,
        accomplishment: data.accomplishment,
        blocker: data.blocker,
        coachNote: res.coachNote,
        nextMicroStep: res.nextMicroStep,
      };

      setWorkspace((prev) => {
        const nextInsights = [...prev.insights];
        if (res.extractedInsight?.trim()) {
          nextInsights.unshift({
            id: `ins_ci_${Date.now()}`,
            category:
              data.mood === 'stuck' || data.mood === 'overwhelmed'
                ? 'blocker'
                : 'strength',
            text: res.extractedInsight.trim(),
            createdAt: new Date().toISOString(),
            source: 'checkin',
          });
        }
        return {
          ...prev,
          checkIns: [entry, ...prev.checkIns],
          insights: nextInsights,
        };
      });

      return entry;
    } catch (err) {
      setCheckInError(
        err instanceof Error ? err.message : 'Unable to submit check-in.'
      );
      return null;
    } finally {
      setIsSubmittingCheckIn(false);
    }
  };

  const handleSaveProfile = async (
    updated: StudentProfile,
    rebuildRoadmap: boolean
  ) => {
    setWorkspace((prev) => ({
      ...prev,
      profile: updated,
    }));

    if (rebuildRoadmap) {
      setIsGeneratingRoadmap(true);
      try {
        const result = await generateRoadmap({
          profile: updated,
          existingMilestones: workspace.milestones,
          adaptationNote: 'Rebuild roadmap to match updated student profile.',
        });

        const completedKeepers = workspace.milestones.filter(
          (m) => m.status === 'completed'
        );
        setWorkspace((prev) => ({
          ...prev,
          profile: {
            ...updated,
            understandingSummary:
              result.understandingSummary || updated.understandingSummary,
            weeklyFocusTip: result.weeklyFocusTip || updated.weeklyFocusTip,
          },
          milestones: [
            ...completedKeepers,
            ...result.milestones.map((m, idx) => ({
              id: `ms_reb_${Date.now()}_${idx}`,
              title: m.title,
              phase: m.phase,
              status: (idx === 0 ? 'in_progress' : 'not_started') as MilestoneStatus,
              estimatedHours: m.estimatedHours,
              targetWeek: m.targetWeek,
              deliverable: m.deliverable,
            })),
          ],
          skills: result.skills.map((s, idx) => ({
            id: `sk_reb_${Date.now()}_${idx}`,
            name: s.name,
            category: s.category,
            level: s.level,
            evidence: s.evidence,
            nextPractice: s.nextPractice,
          })),
          suggestedPrompts:
            result.suggestedPrompts?.length > 0
              ? result.suggestedPrompts
              : prev.suggestedPrompts,
        }));
        setActiveTab('roadmap');
      } finally {
        setIsGeneratingRoadmap(false);
      }
    }
  };

  const handleCreateCustomStudent = async (input: {
    name: string;
    stage: string;
    majorOrBackground: string;
    targetRole: string;
    targetTimeline: string;
    weeklyHours: number;
    learningStyle: string;
    strengths: string[];
    currentBlockers: string[];
  }) => {
    setSetupError(null);
    setIsCreatingStudent(true);
    const fresh = createBlankWorkspace(input);
    try {
      const result = await generateRoadmap({
        profile: fresh.profile,
        existingMilestones: [],
      });

      const populated: CompanionWorkspace = {
        ...fresh,
        profile: {
          ...fresh.profile,
          understandingSummary:
            result.understandingSummary || fresh.profile.understandingSummary,
          weeklyFocusTip: result.weeklyFocusTip || fresh.profile.weeklyFocusTip,
        },
        milestones: result.milestones.map((m, idx) => ({
          id: `ms_new_${Date.now()}_${idx}`,
          title: m.title,
          phase: m.phase,
          status: idx === 0 ? 'in_progress' : 'not_started',
          estimatedHours: m.estimatedHours,
          targetWeek: m.targetWeek,
          deliverable: m.deliverable,
        })),
        skills: result.skills.map((s, idx) => ({
          id: `sk_new_${Date.now()}_${idx}`,
          name: s.name,
          category: s.category,
          level: s.level,
          evidence: s.evidence,
          nextPractice: s.nextPractice,
        })),
        suggestedPrompts:
          result.suggestedPrompts?.length > 0
            ? result.suggestedPrompts
            : fresh.suggestedPrompts,
      };
      setWorkspace(populated);
      setIsSetupOpen(false);
      setActiveTab('overview');
    } catch (err) {
      setSetupError(
        err instanceof Error
          ? err.message
          : 'Could not generate roadmap for your new profile.'
      );
    } finally {
      setIsCreatingStudent(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element Brand wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Wayfinder
          </button>

          {/* Zone 2: 4 single-line text nav links */}
          <nav
            aria-label="Primary navigation"
            className="flex items-center gap-5 sm:gap-7 overflow-x-auto"
          >
            {(
              [
                { id: 'overview', label: 'Overview' },
                { id: 'mentor', label: 'Mentor' },
                { id: 'roadmap', label: 'Roadmap' },
                { id: 'profile', label: 'Profile' },
              ] as const
            ).map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 border-b-2 cursor-pointer ${
                    isActive
                      ? 'text-slate-900 border-blue-700'
                      : 'text-slate-500 border-transparent hover:text-slate-900 hover:border-slate-300'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setIsCheckInOpen(true)}
              className="px-4 py-2 text-xs sm:text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Log Check-in
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Canvas */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'overview' && (
          <OverviewView
            workspace={workspace}
            onNavigate={setActiveTab}
            onAskMentorPrompt={handleAskFromOverview}
            onCycleMilestoneStatus={handleMilestoneStatus}
            onRefreshUnderstanding={handleRefreshUnderstanding}
            isRefreshingSummary={isRefreshingSummary}
            onOpenCheckIn={() => setIsCheckInOpen(true)}
            onOpenSetup={() => setIsSetupOpen(true)}
          />
        )}

        {activeTab === 'mentor' && (
          <MentorView
            workspace={workspace}
            isSending={isSendingChat}
            error={chatError}
            onSendMessage={handleSendMessage}
            onApplyAction={handleApplyAction}
            onOpenSetup={() => setIsSetupOpen(true)}
          />
        )}

        {activeTab === 'roadmap' && (
          <RoadmapView
            workspace={workspace}
            isGenerating={isGeneratingRoadmap}
            error={roadmapError}
            onUpdateMilestoneStatus={handleMilestoneStatus}
            onAddMilestone={handleAddMilestone}
            onDeleteMilestone={handleDeleteMilestone}
            onUpdateSkillLevel={handleUpdateSkillLevel}
            onRegenerateRoadmap={handleRegenerateRoadmap}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileView
            workspace={workspace}
            isRebuilding={isGeneratingRoadmap}
            onSaveProfile={handleSaveProfile}
            onAddInsight={(category, text) =>
              setWorkspace((prev) => ({
                ...prev,
                insights: [
                  {
                    id: `ins_${Date.now()}`,
                    category,
                    text,
                    createdAt: new Date().toISOString(),
                    source: 'student',
                  },
                  ...prev.insights,
                ],
              }))
            }
            onDeleteInsight={(id) =>
              setWorkspace((prev) => ({
                ...prev,
                insights: prev.insights.filter((i) => i.id !== id),
              }))
            }
            onLoadPreset={(key) => {
              const preset = STUDENT_PRESETS[key];
              if (preset) {
                setWorkspace(preset);
                setChatError(null);
                setRoadmapError(null);
              }
            }}
            onOpenSetup={() => setIsSetupOpen(true)}
            onImportWorkspace={(next) => setWorkspace(next)}
          />
        )}
      </main>

      <CheckInModal
        isOpen={isCheckInOpen}
        profile={workspace.profile}
        isSubmitting={isSubmittingCheckIn}
        error={checkInError}
        onClose={() => setIsCheckInOpen(false)}
        onSubmit={handleSubmitCheckIn}
      />

      <SetupWizardModal
        isOpen={isSetupOpen}
        isSubmitting={isCreatingStudent}
        error={setupError}
        onClose={() => setIsSetupOpen(false)}
        onCreateStudent={handleCreateCustomStudent}
      />
    </div>
  );
}
