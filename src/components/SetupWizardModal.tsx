import React, { useEffect, useState } from 'react';
import { Loader2, X } from 'lucide-react';

interface SetupWizardModalProps {
  isOpen: boolean;
  isSubmitting: boolean;
  error: string | null;
  onClose: () => void;
  onCreateStudent: (input: {
    name: string;
    stage: string;
    majorOrBackground: string;
    targetRole: string;
    targetTimeline: string;
    weeklyHours: number;
    learningStyle: string;
    strengths: string[];
    currentBlockers: string[];
  }) => Promise<void>;
}

export function SetupWizardModal({
  isOpen,
  isSubmitting,
  error,
  onClose,
  onCreateStudent,
}: SetupWizardModalProps) {
  const [name, setName] = useState('');
  const [stage, setStage] = useState('');
  const [majorOrBackground, setMajorOrBackground] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [targetTimeline, setTargetTimeline] = useState('Summer 2027 Internship');
  const [weeklyHours, setWeeklyHours] = useState(8);
  const [learningStyle, setLearningStyle] = useState(
    'Building small real projects and getting feedback'
  );
  const [strengthsRaw, setStrengthsRaw] = useState('');
  const [blockersRaw, setBlockersRaw] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !targetRole.trim()) return;
    await onCreateStudent({
      name: name.trim(),
      stage: stage.trim() || 'University Student',
      majorOrBackground:
        majorOrBackground.trim() || 'Exploring foundational coursework',
      targetRole: targetRole.trim(),
      targetTimeline: targetTimeline.trim() || 'Next 6 months',
      weeklyHours,
      learningStyle: learningStyle.trim(),
      strengths: strengthsRaw
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      currentBlockers: blockersRaw
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="setup-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl shadow-xl overflow-hidden max-h-[92vh] flex flex-col">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-4">
          <div>
            <h2
              id="setup-modal-title"
              className="text-lg font-semibold text-slate-900"
            >
              Personalize Wayfinder for You
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Tell Wayfinder where you are starting from and where you want to go.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close setup modal"
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-6 space-y-4 overflow-y-auto"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Your Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Jordan Patel"
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Current Year & Major
              </label>
              <input
                type="text"
                required
                value={stage}
                onChange={(e) => setStage(e.target.value)}
                placeholder="e.g. Sophomore · Data Science"
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Target Career Goal
              </label>
              <input
                type="text"
                required
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="e.g. Machine Learning Engineer"
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Target Timeline
              </label>
              <input
                type="text"
                value={targetTimeline}
                onChange={(e) => setTargetTimeline(e.target.value)}
                placeholder="e.g. Summer 2027 Internships"
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              What courses, clubs, or projects have you done so far?
            </label>
            <textarea
              rows={2}
              value={majorOrBackground}
              onChange={(e) => setMajorOrBackground(e.target.value)}
              placeholder="e.g. Intro Python, linear algebra, built a small campus dining app in React..."
              className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Weekly Hours You Can Protect:{' '}
                <span className="font-mono tabular-nums text-slate-900">
                  {weeklyHours}h/week
                </span>
              </label>
              <input
                type="range"
                min={2}
                max={25}
                value={weeklyHours}
                onChange={(e) => setWeeklyHours(Number(e.target.value))}
                className="w-full accent-blue-700 mt-2 cursor-pointer"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Preferred Learning Style
              </label>
              <input
                type="text"
                value={learningStyle}
                onChange={(e) => setLearningStyle(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Strengths (comma-separated)
              </label>
              <input
                type="text"
                value={strengthsRaw}
                onChange={(e) => setStrengthsRaw(e.target.value)}
                placeholder="e.g. Curious, fast writer, Python"
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Biggest Worry / Blocker (comma-separated)
              </label>
              <input
                type="text"
                value={blockersRaw}
                onChange={(e) => setBlockersRaw(e.target.value)}
                placeholder="e.g. No internship yet, overwhelmed by where to start"
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800">
              {error}
            </div>
          )}

          <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !name.trim() || !targetRole.trim()}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-50 rounded-lg transition-colors cursor-pointer"
            >
              {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>
                {isSubmitting
                  ? 'Building Your Roadmap...'
                  : 'Create Profile & Build Roadmap'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
