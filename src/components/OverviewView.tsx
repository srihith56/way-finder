import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  Compass,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import type { CompanionWorkspace, MilestoneStatus } from '../types.ts';

interface OverviewViewProps {
  workspace: CompanionWorkspace;
  onNavigate: (tab: 'overview' | 'mentor' | 'roadmap' | 'profile') => void;
  onAskMentorPrompt: (prompt: string) => void;
  onCycleMilestoneStatus: (id: string, nextStatus: MilestoneStatus) => void;
  onRefreshUnderstanding: () => Promise<void>;
  isRefreshingSummary: boolean;
  onOpenCheckIn: () => void;
  onOpenSetup: () => void;
}

const STUDY_IMAGE_PATH = '/src/assets/images/wayfinder_study_horizon_1796312482204.jpg';

const STATUS_LABEL: Record<MilestoneStatus, string> = {
  not_started: 'Not Started',
  in_progress: 'In Progress',
  completed: 'Completed',
};

const MOOD_LABEL: Record<string, string> = {
  energized: 'Energized',
  steady: 'Steady',
  stuck: 'Stuck',
  overwhelmed: 'Overwhelmed',
};

export function OverviewView({
  workspace,
  onNavigate,
  onAskMentorPrompt,
  onCycleMilestoneStatus,
  onRefreshUnderstanding,
  isRefreshingSummary,
  onOpenCheckIn,
  onOpenSetup,
}: OverviewViewProps) {
  const [imageError, setImageError] = useState(false);
  const [quickPrompt, setQuickPrompt] = useState('');

  const { profile, milestones, skills, checkIns, insights } = workspace;

  const completedCount = milestones.filter((m) => m.status === 'completed').length;
  const inProgressMilestones = milestones.filter((m) => m.status === 'in_progress');
  const upcomingMilestones = milestones
    .filter((m) => m.status !== 'completed')
    .slice(0, 4);
  const totalLoggedHours = checkIns.reduce((acc, c) => acc + c.hoursLogged, 0);
  const projectReadySkills = skills.filter(
    (s) => s.level === 'project_ready' || s.level === 'interview_ready'
  ).length;
  const latestCheckIn = checkIns[0];

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickPrompt.trim()) return;
    onAskMentorPrompt(quickPrompt.trim());
    setQuickPrompt('');
  };

  return (
    <div className="space-y-8">
      {/* Hero Split: Student Goal Horizon + Editorial Image */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 lg:p-8 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
              <span>{profile.name}</span>
              <span aria-hidden="true">·</span>
              <span>{profile.stage}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{profile.weeklyHours} hrs/week</span>
              <span aria-hidden="true">·</span>
              <span>{profile.targetTimeline}</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 text-balance max-w-2xl">
              Guiding you toward {profile.targetRole}
            </h1>

            <p className="text-[15px] leading-relaxed text-slate-600 max-w-[65ch]">
              {profile.weeklyFocusTip}
            </p>
          </div>

          <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('mentor')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Talk with Mentor</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onOpenSetup}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Personalize My Goal</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
          <div className="relative h-56 lg:h-full min-h-[220px] bg-slate-100">
            {!imageError ? (
              <img
                src={STUDY_IMAGE_PATH}
                alt="Sunlit study desk with open notebook and compass overlooking a university campus"
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 bg-gradient-to-br from-slate-100 to-slate-200 text-slate-600">
                <Compass className="w-8 h-8 mb-2 text-blue-700" />
                <span className="text-sm font-medium text-slate-800">
                  {profile.targetRole}
                </span>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/25 to-transparent flex flex-col justify-end p-5">
              <p className="text-xs font-medium text-slate-200">
                Current Active Milestone
              </p>
              <p className="mt-1 text-base font-semibold text-white leading-snug">
                {inProgressMilestones[0]?.title ||
                  upcomingMilestones[0]?.title ||
                  'Ready to generate your roadmap'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Column Full-Width Progress Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Milestones Completed</p>
          <p className="mt-2 text-2xl font-semibold font-mono tabular-nums text-slate-900">
            {completedCount} / {milestones.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {inProgressMilestones.length} active right now
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Hours Logged</p>
          <p className="mt-2 text-2xl font-semibold font-mono tabular-nums text-slate-900">
            {totalLoggedHours.toFixed(1)}h
          </p>
          <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
            Target {profile.weeklyHours}h/week
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Skills Project-Ready</p>
          <p className="mt-2 text-2xl font-semibold font-mono tabular-nums text-slate-900">
            {projectReadySkills} / {skills.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Tracked in readiness map
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Recent Check-In Mood</p>
          <p className="mt-2 text-2xl font-semibold text-slate-900">
            {latestCheckIn ? MOOD_LABEL[latestCheckIn.mood] || latestCheckIn.mood : 'None yet'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {checkIns.length} reflection{checkIns.length === 1 ? '' : 's'} saved
          </p>
        </div>
      </section>

      {/* Main 2-Column Workspace */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Action Queue + Quick Mentor + Latest Reflection */}
        <div className="lg:col-span-7 space-y-6">
          {/* Quick Mentor Input */}
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between gap-4 mb-3">
              <h2 className="text-lg font-semibold text-slate-900">
                Ask Your Career Companion
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('mentor')}
                className="text-xs font-medium text-blue-700 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                Open full thread
              </button>
            </div>

            <form onSubmit={handleQuickSubmit} className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={quickPrompt}
                onChange={(e) => setQuickPrompt(e.target.value)}
                placeholder={`Ask anything about ${profile.targetRole}...`}
                className="flex-1 px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
              />
              <button
                type="submit"
                className="px-4 py-2.5 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Ask Mentor
              </button>
            </form>

            {workspace.suggestedPrompts.length > 0 && (
              <div className="mt-4 pt-3 border-t border-slate-100 space-y-1.5">
                <p className="text-xs text-slate-500">Suggested questions for you</p>
                <div className="flex flex-col gap-1.5">
                  {workspace.suggestedPrompts.slice(0, 3).map((prompt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => onAskMentorPrompt(prompt)}
                      className="text-left text-sm text-slate-700 hover:text-blue-700 py-1 flex items-center justify-between gap-3 group cursor-pointer"
                    >
                      <span className="truncate">{prompt}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-700 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Upcoming Milestones */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Next Steps on Your Roadmap
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Sized for {profile.weeklyHours} hours per week
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('roadmap')}
                className="text-xs font-medium text-blue-700 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                View all ({milestones.length})
              </button>
            </div>

            {upcomingMilestones.length === 0 ? (
              <div className="p-6 text-center space-y-3">
                <p className="text-sm text-slate-600">
                  {milestones.length === 0
                    ? 'No milestones mapped yet. Generate a custom roadmap tailored to your goal.'
                    : 'Every milestone on your current roadmap is complete.'}
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('roadmap')}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
                >
                  Open Roadmap
                </button>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {upcomingMilestones.map((m) => {
                  const nextStatus: MilestoneStatus =
                    m.status === 'not_started' ? 'in_progress' : 'completed';
                  return (
                    <li
                      key={m.id}
                      className="px-6 py-4 flex items-start justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <button
                          type="button"
                          onClick={() => onCycleMilestoneStatus(m.id, nextStatus)}
                          aria-label={`Advance status for ${m.title}`}
                          className="mt-0.5 text-slate-400 hover:text-blue-700 transition-colors cursor-pointer shrink-0"
                        >
                          {m.status === 'in_progress' ? (
                            <Clock className="w-5 h-5 text-blue-700" />
                          ) : (
                            <Circle className="w-5 h-5" />
                          )}
                        </button>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-900">
                            {m.title}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {m.deliverable}
                          </p>
                          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                            <span className="capitalize">{m.phase}</span>
                            <span aria-hidden="true">·</span>
                            <span>{m.targetWeek}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">
                              {m.estimatedHours}h
                            </span>
                            <span aria-hidden="true">·</span>
                            <span
                              className={
                                m.status === 'in_progress'
                                  ? 'text-blue-700 font-medium'
                                  : 'text-slate-500'
                              }
                            >
                              {STATUS_LABEL[m.status]}
                            </span>
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onCycleMilestoneStatus(m.id, 'completed')}
                        className="text-xs font-medium text-slate-600 hover:text-emerald-700 px-2.5 py-1.5 rounded-md hover:bg-emerald-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Complete
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Latest Check-in */}
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between gap-4 mb-3">
              <h2 className="text-lg font-semibold text-slate-900">
                Latest Check-In & Guidance
              </h2>
              <button
                type="button"
                onClick={onOpenCheckIn}
                className="text-xs font-medium text-blue-700 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                Log new check-in
              </button>
            </div>

            {latestCheckIn ? (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono tabular-nums">
                    {latestCheckIn.createdAt.slice(0, 10)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Energy: {MOOD_LABEL[latestCheckIn.mood]}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {latestCheckIn.hoursLogged}h logged
                  </span>
                </div>
                <p className="text-sm text-slate-800">
                  <span className="font-medium">Accomplished: </span>
                  {latestCheckIn.accomplishment}
                </p>
                <div className="pt-3 border-t border-slate-100 space-y-2">
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {latestCheckIn.coachNote}
                  </p>
                  <p className="text-xs font-medium text-blue-700">
                    Recommended next step: {latestCheckIn.nextMicroStep}
                  </p>
                </div>
              </div>
            ) : (
              <div className="py-2 space-y-2">
                <p className="text-sm text-slate-600">
                  No reflections logged yet. Quick check-ins help Wayfinder spot when you feel stuck or overloaded and adjust your pace.
                </p>
                <button
                  type="button"
                  onClick={onOpenCheckIn}
                  className="px-3.5 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
                >
                  Log First Check-In
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Living Student Understanding */}
        <aside className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                What Wayfinder Understands
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Updates as you chat, reflect, and finish work
              </p>
            </div>
            <button
              type="button"
              onClick={onRefreshUnderstanding}
              disabled={isRefreshingSummary}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isRefreshingSummary ? 'animate-spin' : ''}`}
              />
              <span>{isRefreshingSummary ? 'Refreshing' : 'Refresh'}</span>
            </button>
          </div>

          <p className="text-[15px] leading-relaxed text-slate-700">
            {profile.understandingSummary}
          </p>

          <div className="pt-4 border-t border-slate-100 space-y-4">
            <div>
              <h3 className="text-xs font-semibold text-slate-500">
                Background & Learning Rhythm
              </h3>
              <p className="mt-1 text-sm text-slate-800">{profile.majorOrBackground}</p>
              <p className="mt-1 text-xs text-slate-500">
                Prefers: {profile.learningStyle}
              </p>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-slate-500">
                Core Strengths
              </h3>
              <ul className="mt-1.5 space-y-1">
                {profile.strengths.map((s, idx) => (
                  <li
                    key={idx}
                    className="text-sm text-slate-700 flex items-center gap-2"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-slate-500">
                Active Friction & Blockers
              </h3>
              <ul className="mt-1.5 space-y-1.5">
                {profile.currentBlockers.length > 0 ? (
                  profile.currentBlockers.map((b, idx) => (
                    <li key={idx} className="text-sm text-slate-700">
                      • {b}
                    </li>
                  ))
                ) : (
                  <li className="text-sm text-slate-500">No blockers listed</li>
                )}
              </ul>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between gap-2 mb-2">
                <h3 className="text-xs font-semibold text-slate-500">
                  Companion Memory ({insights.length})
                </h3>
                <button
                  type="button"
                  onClick={() => onNavigate('profile')}
                  className="text-xs font-medium text-blue-700 hover:underline cursor-pointer"
                >
                  Edit profile
                </button>
              </div>
              {insights.length > 0 ? (
                <ul className="space-y-2.5">
                  {insights.slice(0, 4).map((ins) => (
                    <li
                      key={ins.id}
                      className="text-sm text-slate-700 pb-2 border-b border-slate-100 last:border-b-0 last:pb-0"
                    >
                      <span className="block text-[11px] font-medium text-slate-500 capitalize">
                        {ins.category.replace('_', ' ')} · {ins.source}
                      </span>
                      <span className="mt-0.5 block">{ins.text}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-slate-500">
                  As you talk with your mentor, key observations about your strengths and goals appear here.
                </p>
              )}
            </div>
          </div>
        </aside>
      </section>
    </div>
  );
}
