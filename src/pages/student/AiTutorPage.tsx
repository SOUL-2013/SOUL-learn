import React, { useState } from 'react';
import { Bot, Copy, Plus, Send, ThumbsDown, ThumbsUp, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useWorkspace } from '../../context/WorkspaceContext';
import { useToast } from '../../context/ToastContext';
import { SUBJECTS_LIST } from '../../data/sampleCurriculum';
import type { AiConversation, AiMessage, LanguageType } from '../../types/soul';
import { PageHeader } from '../../components/ui/StateViews';

export function AiTutorPage() {
  const { studentProfile } = useAuth();
  const { aiConversations, setAiConversations, platformSettings } = useWorkspace();
  const { showToast } = useToast();

  const [activeId, setActiveId] = useState<string | null>(aiConversations[0]?.id || null);
  const [language, setLanguage] = useState<LanguageType>(studentProfile?.preferredLanguage || 'English');
  const [subject, setSubject] = useState('Physical Science');
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const activeConv = aiConversations.find((c) => c.id === activeId) || null;

  const startNewConversation = () => {
    const conv: AiConversation = {
      id: `conv_${Date.now()}`,
      title: `${subject} Study Session`,
      language,
      messages: [],
      updatedAt: new Date().toISOString(),
    };
    setAiConversations((prev) => [conv, ...prev]);
    setActiveId(conv.id);
    setErrorBanner(null);
  };

  const clearCurrentConversation = () => {
    if (!activeConv) return;
    setAiConversations((prev) =>
      prev.map((c) => (c.id === activeConv.id ? { ...c, messages: [], updatedAt: new Date().toISOString() } : c))
    );
    setErrorBanner(null);
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast('Copied response', 'info');
    } catch {
      showToast('Clipboard unavailable', 'error');
    }
  };

  const setFeedback = (msgId: string, fb: 'helpful' | 'unhelpful') => {
    if (!activeConv) return;
    setAiConversations((prev) =>
      prev.map((c) =>
        c.id === activeConv.id
          ? {
              ...c,
              messages: c.messages.map((m) => (m.id === msgId ? { ...m, feedback: fb } : m)),
            }
          : c
      )
    );
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || sending) return;
    if (!platformSettings.aiTutorEnabled) {
      setErrorBanner('SOUL AI Tutor is currently disabled by platform administrators.');
      return;
    }

    setErrorBanner(null);
    let targetConv = activeConv;
    if (!targetConv) {
      targetConv = {
        id: `conv_${Date.now()}`,
        title: trimmed.slice(0, 42),
        language,
        messages: [],
        updatedAt: new Date().toISOString(),
      };
      setAiConversations((prev) => [targetConv!, ...prev]);
      setActiveId(targetConv.id);
    }

    const userMsg: AiMessage = {
      id: `msg_u_${Date.now()}`,
      role: 'user',
      content: trimmed,
      createdAt: new Date().toISOString(),
    };

    const nextMessages = [...targetConv.messages, userMsg];
    setAiConversations((prev) =>
      prev.map((c) =>
        c.id === targetConv!.id
          ? {
              ...c,
              title: c.messages.length === 0 ? trimmed.slice(0, 42) : c.title,
              messages: nextMessages,
              updatedAt: new Date().toISOString(),
            }
          : c
      )
    );
    setInput('');
    setSending(true);

    try {
      const res = await fetch('/api/ai/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: nextMessages.slice(-8).map((m) => ({ role: m.role, content: m.content })),
          language,
          board: studentProfile?.board || 'WBBSE',
          classLevel: studentProfile?.classLevel || 10,
          subject,
        }),
      });
      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) {
        setErrorBanner(data.error || 'Unable to reach SOUL AI Tutor.');
        return;
      }

      const aiMsg: AiMessage = {
        id: `msg_a_${Date.now()}`,
        role: 'assistant',
        content: data.reply,
        createdAt: new Date().toISOString(),
        feedback: null,
      };
      setAiConversations((prev) =>
        prev.map((c) =>
          c.id === targetConv!.id
            ? { ...c, messages: [...c.messages, aiMsg], updatedAt: new Date().toISOString() }
            : c
        )
      );
    } catch {
      setErrorBanner('Network error while connecting to /api/ai/tutor.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        kicker="SOUL AI Tutor"
        title="Concept Tutor in English, Bengali & Hindi"
        description="Ask step-by-step math, science, grammar, or programming questions. Powered securely via server-side Gemini API."
        actions={
          <button
            type="button"
            onClick={startNewConversation}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            New Conversation
          </button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Conversation History */}
        <aside className="rounded-2xl border border-slate-200 bg-white p-4 lg:col-span-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="space-y-3">
            <div>
              <label htmlFor="ai-lang" className="block text-xs font-medium text-slate-500">Response Language</label>
              <select
                id="ai-lang"
                value={language}
                onChange={(e) => setLanguage(e.target.value as LanguageType)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="English">English</option>
                <option value="Bengali">Bengali (বাংলা)</option>
                <option value="Hindi">Hindi (हिन्दी)</option>
              </select>
            </div>
            <div>
              <label htmlFor="ai-subj" className="block text-xs font-medium text-slate-500">Subject Focus</label>
              <select
                id="ai-subj"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                {SUBJECTS_LIST.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-5 border-t border-slate-200 pt-4 dark:border-slate-800">
            <p className="text-xs font-semibold text-slate-500">Chat History</p>
            {aiConversations.length === 0 ? (
              <p className="mt-2 text-xs text-slate-500">No conversations yet. Ask a question to begin.</p>
            ) : (
              <div className="mt-2 space-y-1.5">
                {aiConversations.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setActiveId(c.id)}
                    className={`w-full truncate rounded-lg px-3 py-2 text-left text-xs font-medium ${
                      c.id === activeId
                        ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                        : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    {c.title}
                  </button>
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* Chat Area */}
        <div className="flex min-h-[480px] flex-col rounded-2xl border border-slate-200 bg-white lg:col-span-8 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
              <Bot className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              {activeConv?.title || 'SOUL AI Study Session'}
            </div>
            {activeConv && activeConv.messages.length > 0 && (
              <button
                type="button"
                onClick={clearCurrentConversation}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-rose-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear
              </button>
            )}
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto p-5">
            {(!activeConv || activeConv.messages.length === 0) && (
              <div className="space-y-3 py-6 text-center">
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  Ask a concept question in {language}
                </p>
                <p className="mx-auto max-w-md text-xs text-slate-500 dark:text-slate-400">
                  Try: “Explain why violet light deviates more than red light in a prism” or “Show step-by-step how to solve x² − 5x + 6 = 0”.
                </p>
                <div className="flex flex-wrap justify-center gap-2 pt-2">
                  {[
                    'Explain dispersion of white light step by step',
                    'Solve x² - 5x + 6 = 0 with explanation',
                    'বাংলায় সালোকসংশ্লেষ প্রক্রিয়া বোঝাও',
                  ].map((sample) => (
                    <button
                      key={sample}
                      type="button"
                      onClick={() => setInput(sample)}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-700 hover:border-blue-400 dark:border-slate-700 dark:text-slate-300"
                    >
                      {sample}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeConv?.messages.map((msg) => (
              <div
                key={msg.id}
                className={`rounded-xl p-4 text-sm ${
                  msg.role === 'user'
                    ? 'ml-8 bg-blue-600 text-white'
                    : 'mr-8 border border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200'
                }`}
              >
                <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                {msg.role === 'assistant' && (
                  <div className="mt-3 flex items-center gap-3 border-t border-slate-200 pt-2 text-xs text-slate-500 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => void handleCopy(msg.content)}
                      className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                    >
                      <Copy className="h-3.5 w-3.5" /> Copy
                    </button>
                    <button
                      type="button"
                      aria-label="Mark helpful"
                      onClick={() => setFeedback(msg.id, 'helpful')}
                      className={`inline-flex items-center gap-1 ${msg.feedback === 'helpful' ? 'text-emerald-600 font-semibold' : ''}`}
                    >
                      <ThumbsUp className="h-3.5 w-3.5" /> Helpful
                    </button>
                    <button
                      type="button"
                      aria-label="Mark unhelpful"
                      onClick={() => setFeedback(msg.id, 'unhelpful')}
                      className={`inline-flex items-center gap-1 ${msg.feedback === 'unhelpful' ? 'text-rose-600 font-semibold' : ''}`}
                    >
                      <ThumbsDown className="h-3.5 w-3.5" /> Needs clarity
                    </button>
                  </div>
                )}
              </div>
            ))}

            {sending && (
              <div className="mr-8 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-950">
                Preparing a step-by-step explanation...
              </div>
            )}

            {errorBanner && (
              <div
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200"
              >
                {errorBanner}
              </div>
            )}
          </div>

          <form
            onSubmit={handleSend}
            className="flex items-center gap-3 border-t border-slate-200 p-4 dark:border-slate-800"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Ask SOUL AI Tutor in ${language}...`}
              aria-label="Ask SOUL AI Tutor"
              className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              Ask
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
