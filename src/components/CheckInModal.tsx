import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BatteryCharging,
  Flame,
  HelpCircle,
  Loader2,
  X,
} from 'lucide-react';
import type { CheckInEntry, EnergyMood, StudentProfile } from '../types.ts';

interface CheckInModalProps {
  isOpen: boolean;
  profile: StudentProfile;
  isSubmitting: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (data: {
    mood: EnergyMood;
    hoursLogged: number;
    accomplishment: string;
    blocker: string;
  }) => Promise<CheckInEntry | null>;
}

const MOOD_OPTIONS: Array<{
  value: EnergyMood;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
}> = [
  { value: 'energized', label: 'Energized', Icon: Flame },
  { value: 'steady', label: 'Steady', Icon: BatteryCharging },
  { value: 'stuck', label: 'Stuck', Icon: HelpCircle },
  { value: 'overwhelmed', label: 'Overwhelmed', Icon: AlertTriangle },
];

export function CheckInModal({
  isOpen,
  profile,
  isSubmitting,
  error,
  onClose,
  onSubmit,
}: CheckInModalProps) {
  const [mood, setMood] = useState<EnergyMood>('steady');
  const [hoursLogged, setHoursLogged] = useState(4);
  const [accomplishment, setAccomplishment] = useState('');
  const [blocker, setBlocker] = useState('');
  const [result, setResult] = useState<CheckInEntry | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setResult(null);
      setAccomplishment('');
      setBlocker('');
      setMood('steady');
      setHoursLogged(4);
    }
  }, [isOpen]);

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
    if (!accomplishment.trim()) return;
    const created = await onSubmit({
      mood,
      hoursLogged,
      accomplishment: accomplishment.trim(),
      blocker: blocker.trim(),
    });
    if (created) {
      setResult(created);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkin-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-lg shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-4">
          <div>
            <h2
              id="checkin-modal-title"
              className="text-lg font-semibold text-slate-900"
            >
              Log Progress Check-In
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {profile.name} · {profile.targetRole}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {result ? (
          <div className="p-6 space-y-4">
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2.5">
              <p className="text-xs font-semibold text-slate-500">
                Wayfinder’s Coaching Response
              </p>
              <p className="text-sm leading-relaxed text-slate-800">
                {result.coachNote}
              </p>
              <p className="text-xs font-medium text-blue-700 pt-1">
                Next micro-step: {result.nextMicroStep}
              </p>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-2">
                How are you feeling about your progress right now?
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {MOOD_OPTIONS.map(({ value, label, Icon }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setMood(value)}
                    className={`flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                      mood === value
                        ? 'bg-blue-50 border-blue-600 text-blue-800'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Hours invested since last check-in:{' '}
                <span className="font-mono tabular-nums text-slate-900">
                  {hoursLogged}h
                </span>
              </label>
              <input
                type="range"
                min={0.5}
                max={25}
                step={0.5}
                value={hoursLogged}
                onChange={(e) => setHoursLogged(Number(e.target.value))}
                className="w-full accent-blue-700 cursor-pointer"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                What did you accomplish or learn?
              </label>
              <textarea
                required
                rows={3}
                value={accomplishment}
                onChange={(e) => setAccomplishment(e.target.value)}
                placeholder="e.g. Finished debugging my API endpoints and wrote unit tests for auth..."
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Anything blocking you or competing for your time? (optional)
              </label>
              <textarea
                rows={2}
                value={blocker}
                onChange={(e) => setBlocker(e.target.value)}
                placeholder="e.g. Two midterms next week, or unsure how to scope my project README..."
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
              />
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800">
                {error}
              </div>
            )}

            <div className="pt-2 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting || !accomplishment.trim()}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-50 rounded-lg transition-colors cursor-pointer"
              >
                {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>
                  {isSubmitting ? 'Getting Guidance...' : 'Save & Get Coaching'}
                </span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
