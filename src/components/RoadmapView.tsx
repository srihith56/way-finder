import React, { useState } from 'react';
import { Loader2, Plus, RefreshCw, Trash2 } from 'lucide-react';
import type {
  CompanionWorkspace,
  Milestone,
  MilestonePhase,
  MilestoneStatus,
  SkillLevel,
} from '../types.ts';

interface RoadmapViewProps {
  workspace: CompanionWorkspace;
  isGenerating: boolean;
  error: string | null;
  onUpdateMilestoneStatus: (id: string, status: MilestoneStatus) => void;
  onAddMilestone: (milestone: Omit<Milestone, 'id' | 'status'>) => void;
  onDeleteMilestone: (id: string) => void;
  onUpdateSkillLevel: (id: string, level: SkillLevel) => void;
  onRegenerateRoadmap: (adaptationNote: string) => Promise<void>;
}

const PHASE_LABELS: Record<'all' | MilestonePhase, string> = {
  all: 'All Phases',
  foundation: '01. Foundation',
  portfolio: '02. Portfolio & Proof',
  readiness: '03. Readiness & Outreach',
};

const SKILL_LEVEL_LABELS: Record<SkillLevel, string> = {
  exploring: 'Exploring',
  practicing: 'Practicing',
  project_ready: 'Project-Ready',
  interview_ready: 'Interview-Ready',
};

export function RoadmapView({
  workspace,
  isGenerating,
  error,
  onUpdateMilestoneStatus,
  onAddMilestone,
  onDeleteMilestone,
  onUpdateSkillLevel,
  onRegenerateRoadmap,
}: RoadmapViewProps) {
  const [phaseFilter, setPhaseFilter] = useState<'all' | MilestonePhase>('all');
  const [showAddForm, setShowAddForm] = useState(false);
  const [adaptationNote, setAdaptationNote] = useState('');

  const [newTitle, setNewTitle] = useState('');
  const [newPhase, setNewPhase] = useState<MilestonePhase>('portfolio');
  const [newHours, setNewHours] = useState(8);
  const [newWeek, setNewWeek] = useState('Next 2 weeks');
  const [newDeliverable, setNewDeliverable] = useState('');

  const { profile, milestones, skills } = workspace;

  const filteredMilestones =
    phaseFilter === 'all'
      ? milestones
      : milestones.filter((m) => m.phase === phaseFilter);

  const totalHours = filteredMilestones.reduce(
    (sum, m) => sum + m.estimatedHours,
    0
  );
  const completedHours = filteredMilestones
    .filter((m) => m.status === 'completed')
    .reduce((sum, m) => sum + m.estimatedHours, 0);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDeliverable.trim()) return;
    onAddMilestone({
      title: newTitle.trim(),
      phase: newPhase,
      estimatedHours: Number(newHours) || 6,
      targetWeek: newWeek.trim() || 'Upcoming',
      deliverable: newDeliverable.trim(),
    });
    setNewTitle('');
    setNewDeliverable('');
    setShowAddForm(false);
  };

  const handleAdaptSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onRegenerateRoadmap(adaptationNote.trim());
    setAdaptationNote('');
  };

  return (
    <div className="space-y-8">
      {/* Header & AI Adaptation Bar */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">
              Adaptive Career Roadmap
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              {profile.targetRole} · Planned at{' '}
              <span className="font-mono tabular-nums">{profile.weeklyHours}h/week</span> ·{' '}
              <span className="font-mono tabular-nums">
                {completedHours}h / {totalHours}h
              </span>{' '}
              completed in view
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Milestone</span>
          </button>
        </div>

        {/* AI Roadmap Re-balance Form */}
        <form
          onSubmit={handleAdaptSubmit}
          className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row gap-3"
        >
          <input
            type="text"
            value={adaptationNote}
            onChange={(e) => setAdaptationNote(e.target.value)}
            placeholder="Need to adapt? e.g. 'Midterms reduced my time to 4 hrs/wk' or 'Focus more on system design'"
            className="flex-1 px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
          />
          <button
            type="submit"
            disabled={isGenerating}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Adapting Plan...</span>
              </>
            ) : (
              <>
                <RefreshCw className="w-4 h-4" />
                <span>
                  {adaptationNote.trim()
                    ? 'Adapt Roadmap'
                    : 'Generate Tailored Roadmap'}
                </span>
              </>
            )}
          </button>
        </form>

        {error && (
          <div className="p-3.5 bg-red-50 border border-red-200 rounded-lg text-sm text-red-800">
            {error}
          </div>
        )}

        {/* Inline Add Milestone Form */}
        {showAddForm && (
          <form
            onSubmit={handleAddSubmit}
            className="pt-4 border-t border-slate-100 grid grid-cols-1 md:grid-cols-12 gap-4"
          >
            <div className="md:col-span-6">
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Milestone Title
              </label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. Ship portfolio case study #2"
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>

            <div className="md:col-span-3">
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Phase
              </label>
              <select
                value={newPhase}
                onChange={(e) => setNewPhase(e.target.value as MilestonePhase)}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
              >
                <option value="foundation">Foundation</option>
                <option value="portfolio">Portfolio & Proof</option>
                <option value="readiness">Readiness & Outreach</option>
              </select>
            </div>

            <div className="md:col-span-3 grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Est. Hours
                </label>
                <input
                  type="number"
                  min={1}
                  max={80}
                  value={newHours}
                  onChange={(e) => setNewHours(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Target Window
                </label>
                <input
                  type="text"
                  value={newWeek}
                  onChange={(e) => setNewWeek(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>
            </div>

            <div className="md:col-span-9">
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Concrete Deliverable
              </label>
              <input
                type="text"
                required
                value={newDeliverable}
                onChange={(e) => setNewDeliverable(e.target.value)}
                placeholder="e.g. Live deployed demo + README explaining architecture trade-offs"
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>

            <div className="md:col-span-3 flex items-end justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-3.5 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
              >
                Save Milestone
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Segmented Phase Filter + Milestones List */}
      <section className="space-y-4">
        <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
          {(['all', 'foundation', 'portfolio', 'readiness'] as const).map(
            (phase) => (
              <button
                key={phase}
                type="button"
                onClick={() => setPhaseFilter(phase)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  phaseFilter === phase
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {PHASE_LABELS[phase]}
              </button>
            )
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          {filteredMilestones.length === 0 ? (
            <div className="p-8 text-center space-y-3">
              <p className="text-sm text-slate-600">
                No milestones in this phase yet. Generate a tailored roadmap above or add a milestone manually.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-medium text-slate-500 bg-slate-50/70">
                    <th className="py-3 px-5">Milestone & Deliverable</th>
                    <th className="py-3 px-4 whitespace-nowrap">Phase</th>
                    <th className="py-3 px-4 whitespace-nowrap">Window</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">
                      Effort
                    </th>
                    <th className="py-3 px-4 whitespace-nowrap">Status</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">
                      Remove
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filteredMilestones.map((m) => (
                    <tr
                      key={m.id}
                      className="hover:bg-slate-50/70 transition-colors"
                    >
                      <td className="py-3.5 px-5 min-w-[280px]">
                        <p
                          className={`font-medium ${
                            m.status === 'completed'
                              ? 'line-through text-slate-400'
                              : 'text-slate-900'
                          }`}
                        >
                          {m.title}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {m.deliverable}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600 capitalize whitespace-nowrap">
                        {m.phase}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600 whitespace-nowrap">
                        {m.targetWeek}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-xs text-slate-700 whitespace-nowrap">
                        {m.estimatedHours}h
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <select
                          aria-label={`Status for ${m.title}`}
                          value={m.status}
                          onChange={(e) =>
                            onUpdateMilestoneStatus(
                              m.id,
                              e.target.value as MilestoneStatus
                            )
                          }
                          className={`px-2.5 py-1 text-xs font-medium rounded-md border cursor-pointer ${
                            m.status === 'completed'
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                              : m.status === 'in_progress'
                                ? 'bg-blue-50 border-blue-200 text-blue-800'
                                : 'bg-white border-slate-200 text-slate-700'
                          }`}
                        >
                          <option value="not_started">Not Started</option>
                          <option value="in_progress">In Progress</option>
                          <option value="completed">Completed</option>
                        </select>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onDeleteMilestone(m.id)}
                          aria-label={`Delete ${m.title}`}
                          className="p-1.5 text-slate-400 hover:text-red-600 rounded transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {/* Skill & Readiness Map */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">
            Skill & Readiness Map
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Track real proof behind each competency needed for {profile.targetRole}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          {skills.length === 0 ? (
            <div className="p-6 text-sm text-slate-600">
              Generate a tailored roadmap above to populate the key competencies for your target role.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-medium text-slate-500 bg-slate-50/70">
                    <th className="py-3 px-5">Competency</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Current Proof</th>
                    <th className="py-3 px-4">Next Practice</th>
                    <th className="py-3 px-4 whitespace-nowrap">Readiness</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {skills.map((skill) => (
                    <tr
                      key={skill.id}
                      className="hover:bg-slate-50/70 transition-colors"
                    >
                      <td className="py-3.5 px-5 font-medium text-slate-900 whitespace-nowrap">
                        {skill.name}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-500 whitespace-nowrap">
                        {skill.category}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600 min-w-[200px]">
                        {skill.evidence || 'Not yet demonstrated'}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-700 min-w-[220px]">
                        {skill.nextPractice}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <select
                          aria-label={`Readiness level for ${skill.name}`}
                          value={skill.level}
                          onChange={(e) =>
                            onUpdateSkillLevel(
                              skill.id,
                              e.target.value as SkillLevel
                            )
                          }
                          className={`px-2.5 py-1 text-xs font-medium rounded-md border cursor-pointer ${
                            skill.level === 'interview_ready' ||
                            skill.level === 'project_ready'
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                              : skill.level === 'practicing'
                                ? 'bg-blue-50 border-blue-200 text-blue-800'
                                : 'bg-white border-slate-200 text-slate-700'
                          }`}
                        >
                          {Object.entries(SKILL_LEVEL_LABELS).map(
                            ([val, label]) => (
                              <option key={val} value={val}>
                                {label}
                              </option>
                            )
                          )}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
