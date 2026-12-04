import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  BatteryCharging,
  CheckCircle2,
  Download,
  Flame,
  HelpCircle,
  Loader2,
  Plus,
  Trash2,
  Upload,
  UserPlus,
} from 'lucide-react';
import type {
  CompanionWorkspace,
  EnergyMood,
  InsightCategory,
  StudentProfile,
} from '../types.ts';

interface ProfileViewProps {
  workspace: CompanionWorkspace;
  isRebuilding: boolean;
  onSaveProfile: (
    updated: StudentProfile,
    rebuildRoadmap: boolean
  ) => Promise<void>;
  onAddInsight: (category: InsightCategory, text: string) => void;
  onDeleteInsight: (id: string) => void;
  onLoadPreset: (presetKey: string) => void;
  onOpenSetup: () => void;
  onImportWorkspace: (next: CompanionWorkspace) => void;
}

const MOOD_META: Record<
  EnergyMood,
  { label: string; colorClass: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  energized: {
    label: 'Energized',
    colorClass: 'text-emerald-700',
    Icon: Flame,
  },
  steady: {
    label: 'Steady',
    colorClass: 'text-blue-700',
    Icon: BatteryCharging,
  },
  stuck: {
    label: 'Stuck',
    colorClass: 'text-amber-700',
    Icon: HelpCircle,
  },
  overwhelmed: {
    label: 'Overwhelmed',
    colorClass: 'text-red-700',
    Icon: AlertTriangle,
  },
};

export function ProfileView({
  workspace,
  isRebuilding,
  onSaveProfile,
  onAddInsight,
  onDeleteInsight,
  onLoadPreset,
  onOpenSetup,
  onImportWorkspace,
}: ProfileViewProps) {
  const { profile, checkIns, insights } = workspace;

  const [form, setForm] = useState<StudentProfile>(profile);
  const [strengthsText, setStrengthsText] = useState(
    profile.strengths.join('\n')
  );
  const [blockersText, setBlockersText] = useState(
    profile.currentBlockers.join('\n')
  );
  const [savedNotice, setSavedNotice] = useState(false);

  const [newInsightCat, setNewInsightCat] =
    useState<InsightCategory>('goal_clarification');
  const [newInsightText, setNewInsightText] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Sync local form state when switching student presets
  React.useEffect(() => {
    setForm(profile);
    setStrengthsText(profile.strengths.join('\n'));
    setBlockersText(profile.currentBlockers.join('\n'));
  }, [profile]);

  const buildUpdatedProfile = (): StudentProfile => ({
    ...form,
    strengths: strengthsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean),
    currentBlockers: blockersText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean),
  });

  const handleSave = async (rebuild: boolean) => {
    const updated = buildUpdatedProfile();
    await onSaveProfile(updated, rebuild);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleInsightSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newInsightText.trim()) return;
    onAddInsight(newInsightCat, newInsightText.trim());
    setNewInsightText('');
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(workspace, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wayfinder-${profile.name.toLowerCase().replace(/\s+/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as CompanionWorkspace;
      if (!parsed?.profile?.name || !Array.isArray(parsed.milestones)) {
        throw new Error('This file does not match a valid Wayfinder export.');
      }
      onImportWorkspace(parsed);
    } catch (err) {
      setImportError(
        err instanceof Error ? err.message : 'Unable to read JSON file.'
      );
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-8">
      {/* Top Action Strip: Switch Tracks or Create Your Own */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">
            Student Profile & Companion Memory
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Keep your background, capacity, and reflections current so Wayfinder’s advice stays personal.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenSetup}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>New Student Setup</span>
          </button>
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Export JSON</span>
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>Import JSON</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportFile}
            className="hidden"
          />
        </div>
      </section>

      {importError && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-sm text-red-800">
          {importError}
        </div>
      )}

      {/* Sample Student Presets */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
        <h2 className="text-sm font-semibold text-slate-900">
          Explore Sample Student Journeys
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {[
            {
              key: 'robotics',
              name: 'Maya Lin',
              desc: 'Junior · Computer Engineering → Embedded Systems',
            },
            {
              key: 'design',
              name: 'Devon Brooks',
              desc: 'Sophomore · Cognitive Science → Product Designer',
            },
            {
              key: 'biotech',
              name: 'Priya Nair',
              desc: 'Senior · Bioengineering → Computational Biology',
            },
          ].map((preset) => {
            const active = profile.name === preset.name;
            return (
              <button
                key={preset.key}
                type="button"
                onClick={() => onLoadPreset(preset.key)}
                className={`text-left p-4 rounded-lg border transition-colors cursor-pointer ${
                  active
                    ? 'border-blue-700 bg-blue-50/40'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <p className="text-sm font-semibold text-slate-900">
                  {preset.name}
                </p>
                <p className="text-xs text-slate-500 mt-1">{preset.desc}</p>
              </button>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Profile Form */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <h2 className="text-lg font-semibold text-slate-900">
            Identity, Goal & Schedule
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Student Name
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Current Academic Stage
              </label>
              <input
                type="text"
                value={form.stage}
                onChange={(e) => setForm({ ...form, stage: e.target.value })}
                placeholder="e.g. Junior · Computer Science"
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Target Career Goal
              </label>
              <input
                type="text"
                value={form.targetRole}
                onChange={(e) =>
                  setForm({ ...form, targetRole: e.target.value })
                }
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Target Timeline
              </label>
              <input
                type="text"
                value={form.targetTimeline}
                onChange={(e) =>
                  setForm({ ...form, targetTimeline: e.target.value })
                }
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Academic Background & Experience
            </label>
            <textarea
              rows={2}
              value={form.majorOrBackground}
              onChange={(e) =>
                setForm({ ...form, majorOrBackground: e.target.value })
              }
              className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Realistic Weekly Capacity:{' '}
                <span className="font-mono tabular-nums text-slate-900">
                  {form.weeklyHours} hrs/week
                </span>
              </label>
              <input
                type="range"
                min={2}
                max={30}
                value={form.weeklyHours}
                onChange={(e) =>
                  setForm({ ...form, weeklyHours: Number(e.target.value) })
                }
                className="w-full accent-blue-700 mt-2 cursor-pointer"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                How You Learn Best
              </label>
              <input
                type="text"
                value={form.learningStyle}
                onChange={(e) =>
                  setForm({ ...form, learningStyle: e.target.value })
                }
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Strengths (one per line)
              </label>
              <textarea
                rows={3}
                value={strengthsText}
                onChange={(e) => setStrengthsText(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Current Blockers (one per line)
              </label>
              <textarea
                rows={3}
                value={blockersText}
                onChange={(e) => setBlockersText(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-emerald-700 flex items-center gap-1.5 min-h-[20px]">
              {savedNotice && (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Profile saved to your workspace</span>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={isRebuilding}
                onClick={() => handleSave(false)}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Save Changes
              </button>
              <button
                type="button"
                disabled={isRebuilding}
                onClick={() => handleSave(true)}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isRebuilding && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Save & Rebuild Roadmap</span>
              </button>
            </div>
          </div>
        </section>

        {/* Companion Insights & Memory */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Companion Memory Log
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Notes Wayfinder keeps in mind during every mentoring session
            </p>
          </div>

          <form onSubmit={handleInsightSubmit} className="space-y-2.5">
            <div className="flex gap-2">
              <select
                value={newInsightCat}
                onChange={(e) =>
                  setNewInsightCat(e.target.value as InsightCategory)
                }
                className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg"
              >
                <option value="goal_clarification">Goal Note</option>
                <option value="strength">Strength</option>
                <option value="blocker">Blocker</option>
                <option value="learning_style">Learning Style</option>
                <option value="interest">Interest</option>
              </select>
              <input
                type="text"
                value={newInsightText}
                onChange={(e) => setNewInsightText(e.target.value)}
                placeholder="Add something important to remember..."
                className="flex-1 px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
              />
              <button
                type="submit"
                aria-label="Add insight"
                className="px-3 py-2 text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </form>

          {insights.length === 0 ? (
            <p className="text-sm text-slate-500">
              No saved observations yet. Add a note above or chat with your mentor.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {insights.map((ins) => (
                <li
                  key={ins.id}
                  className="py-3 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-slate-500 capitalize">
                      {ins.category.replace('_', ' ')} · {ins.source} ·{' '}
                      <span className="font-mono tabular-nums">
                        {ins.createdAt.slice(0, 10)}
                      </span>
                    </p>
                    <p className="text-sm text-slate-800 mt-0.5">{ins.text}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteInsight(ins.id)}
                    aria-label="Delete memory note"
                    className="p-1 text-slate-400 hover:text-red-600 shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Reflection & Check-in Timeline */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Check-In & Coaching History
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Every logged session, energy signal, and personalized next micro-step
          </p>
        </div>

        {checkIns.length === 0 ? (
          <p className="text-sm text-slate-500">
            No check-ins logged yet. Click “Log Check-in” in the header whenever you finish a study block.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {checkIns.map((entry) => {
              const meta = MOOD_META[entry.mood] || MOOD_META.steady;
              const MoodIcon = meta.Icon;
              return (
                <article key={entry.id} className="py-4 space-y-2">
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    <span className="font-mono tabular-nums font-medium text-slate-700">
                      {entry.createdAt.slice(0, 10)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={`inline-flex items-center gap-1 font-medium ${meta.colorClass}`}
                    >
                      <MoodIcon className="w-3.5 h-3.5" />
                      <span>{meta.label}</span>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {entry.hoursLogged}h logged
                    </span>
                  </div>

                  <p className="text-sm text-slate-900">
                    <span className="font-medium">Accomplished: </span>
                    {entry.accomplishment}
                  </p>
                  {entry.blocker && (
                    <p className="text-sm text-slate-600">
                      <span className="font-medium text-slate-700">
                        Blocker:{' '}
                      </span>
                      {entry.blocker}
                    </p>
                  )}
                  <div className="pt-2 text-sm text-slate-700 bg-slate-50 rounded-lg p-3.5 space-y-1">
                    <p>{entry.coachNote}</p>
                    <p className="text-xs font-medium text-blue-700">
                      Next micro-step: {entry.nextMicroStep}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
