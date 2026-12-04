import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  ExternalLink,
  Globe,
  Loader2,
  Plus,
  Send,
} from 'lucide-react';
import type { CompanionWorkspace, ProposedAction } from '../types.ts';
import { ProseRenderer } from './ProseRenderer.tsx';

interface MentorViewProps {
  workspace: CompanionWorkspace;
  isSending: boolean;
  error: string | null;
  onSendMessage: (message: string, useWebSearch: boolean) => Promise<void>;
  onApplyAction: (messageId: string, action: ProposedAction) => void;
  onOpenSetup: () => void;
}

export function MentorView({
  workspace,
  isSending,
  error,
  onSendMessage,
  onApplyAction,
  onOpenSetup,
}: MentorViewProps) {
  const [input, setInput] = useState('');
  const [useWebSearch, setUseWebSearch] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const { profile, messages, milestones, suggestedPrompts } = workspace;
  const activeMilestone = milestones.find((m) => m.status === 'in_progress') ||
    milestones.find((m) => m.status === 'not_started');

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, isSending]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isSending) return;
    const text = input.trim();
    setInput('');
    await onSendMessage(text, useWebSearch);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Main Conversation Workspace */}
      <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl flex flex-col min-h-[640px] max-h-[calc(100vh-160px)]">
        {/* Thread Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-lg font-semibold text-slate-900">
              Personal Career Mentor
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Grounded in {profile.name}’s profile · {profile.targetRole}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setUseWebSearch((prev) => !prev)}
            className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              useWebSearch
                ? 'bg-blue-50 border-blue-200 text-blue-800'
                : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>
              {useWebSearch ? 'Web search enabled' : 'Include web search'}
            </span>
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${
                msg.role === 'user' ? 'items-end' : 'items-start'
              }`}
            >
              <div className="mb-1.5 flex items-center gap-2 text-xs text-slate-400">
                <span className="font-medium text-slate-600">
                  {msg.role === 'user' ? profile.name : 'Wayfinder'}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {new Date(msg.createdAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>

              {msg.role === 'user' ? (
                <div className="max-w-[85%] bg-slate-900 text-white px-4 py-3 rounded-xl text-[15px] leading-relaxed">
                  {msg.content}
                </div>
              ) : (
                <div className="max-w-[92%] space-y-3">
                  <div className="bg-slate-50 border border-slate-200/80 px-5 py-4 rounded-xl">
                    <ProseRenderer content={msg.content} />
                  </div>

                  {/* Grounding Sources */}
                  {msg.sources && msg.sources.length > 0 && (
                    <div className="px-1 space-y-1">
                      <p className="text-xs font-medium text-slate-500">
                        Web references
                      </p>
                      <div className="flex flex-col gap-1">
                        {msg.sources.map((src, idx) => (
                          <a
                            key={idx}
                            href={src.uri}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs text-blue-700 hover:underline truncate max-w-full"
                          >
                            <ExternalLink className="w-3 h-3 shrink-0" />
                            <span className="truncate">{src.title}</span>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Proposed Workspace Updates from Tool Calls */}
                  {msg.proposedActions && msg.proposedActions.length > 0 && (
                    <div className="space-y-2 pt-1">
                      {msg.proposedActions.map((action) => (
                        <div
                          key={action.id}
                          className="flex items-center justify-between gap-4 px-4 py-3 bg-white border border-slate-200 rounded-lg"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-slate-500 capitalize">
                              Suggested workspace update ·{' '}
                              {action.type.replace('_', ' ')}
                            </p>
                            <p className="text-sm font-medium text-slate-900 mt-0.5">
                              {action.summary}
                            </p>
                          </div>
                          <button
                            type="button"
                            disabled={action.applied}
                            onClick={() => onApplyAction(msg.id, action)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                              action.applied
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default'
                                : 'bg-blue-700 hover:bg-blue-800 text-white'
                            }`}
                          >
                            {action.applied ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                <span>Applied</span>
                              </>
                            ) : (
                              <>
                                <Plus className="w-3.5 h-3.5" />
                                <span>Apply</span>
                              </>
                            )}
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}

          {isSending && (
            <div className="flex items-center gap-2.5 text-sm text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin text-blue-700" />
              <span>Thinking through your roadmap and background...</span>
            </div>
          )}

          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-sm text-red-800">
              {error}
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Suggested Prompts + Input */}
        <div className="p-4 border-t border-slate-100 space-y-3 bg-white rounded-b-xl">
          {suggestedPrompts.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {suggestedPrompts.slice(0, 3).map((prompt, idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={isSending}
                  onClick={() => onSendMessage(prompt, useWebSearch)}
                  className="text-left text-xs text-slate-600 hover:text-blue-700 bg-slate-50 hover:bg-blue-50 border border-slate-200 px-3 py-1.5 rounded-lg transition-colors truncate max-w-xs cursor-pointer disabled:opacity-50"
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex items-end gap-2.5">
            <textarea
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e);
                }
              }}
              placeholder="Share what you worked on, ask for interview prep, or tell me if your schedule changed..."
              className="flex-1 px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white resize-none"
            />
            <button
              type="submit"
              disabled={isSending || !input.trim()}
              className="inline-flex items-center gap-2 px-4 py-2.5 h-[44px] text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Send</span>
            </button>
          </form>
        </div>
      </div>

      {/* Right Context Rail */}
      <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-slate-900">
            Active Mentor Context
          </h2>
          <button
            type="button"
            onClick={onOpenSetup}
            className="text-xs font-medium text-blue-700 hover:underline cursor-pointer"
          >
            Switch / Edit
          </button>
        </div>

        <div className="space-y-4 text-sm">
          <div>
            <p className="text-xs text-slate-500">Goal & Timeline</p>
            <p className="mt-1 font-medium text-slate-900">{profile.targetRole}</p>
            <p className="text-xs text-slate-500 mt-0.5">{profile.targetTimeline}</p>
          </div>

          <div className="pt-3 border-t border-slate-100">
            <p className="text-xs text-slate-500">Weekly Capacity</p>
            <p className="mt-1 font-mono tabular-nums font-medium text-slate-900">
              {profile.weeklyHours} hours/week
            </p>
          </div>

          <div className="pt-3 border-t border-slate-100">
            <p className="text-xs text-slate-500">Current Focus Milestone</p>
            {activeMilestone ? (
              <div className="mt-1 space-y-1">
                <p className="font-medium text-slate-900">
                  {activeMilestone.title}
                </p>
                <p className="text-xs text-slate-500">
                  {activeMilestone.targetWeek} · {activeMilestone.estimatedHours}h
                </p>
              </div>
            ) : (
              <p className="mt-1 text-slate-500">No active milestone selected</p>
            )}
          </div>

          <div className="pt-3 border-t border-slate-100">
            <p className="text-xs text-slate-500">Top Blocker in Memory</p>
            <p className="mt-1 text-slate-700">
              {profile.currentBlockers[0] || 'None noted right now'}
            </p>
          </div>

          <div className="pt-3 border-t border-slate-100">
            <p className="text-xs text-slate-500">How Wayfinder Adapts</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              When you mention a completed task, new constraint, or learning preference, Wayfinder can propose one-click updates right inside the chat so your roadmap stays accurate.
            </p>
          </div>
        </div>
      </aside>
    </div>
  );
}
