import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Loader2, RotateCcw, Send, Sparkles, X } from 'lucide-react';
import { useSound } from '../hooks/useSound';
import { LanguageCode, OpportunityMatch, UserProfile } from '../types/launchpad';

interface CopilotMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  matchedOpportunities?: OpportunityMatch[];
  followUpHint?: string;
  isError?: boolean;
  retryQuery?: string;
}

interface CopilotDrawerProps {
  open: boolean;
  onClose: () => void;
  profile: UserProfile;
  allMatches: OpportunityMatch[];
  language: LanguageCode;
  onSelectOpportunity: (id: string) => void;
}

const SUGGESTED_PROMPTS_EN = [
  'Something beginner-friendly in tech this weekend',
  'Free design workshops near me',
  'High-impact volunteering this week',
  'Remote hackathons or paid internships',
];

const SUGGESTED_PROMPTS_HI = [
  'इस सप्ताहांत टेक में शुरुआती लोगों के लिए कुछ',
  'मेरे शहर में फ्री डिज़ाइन वर्कशॉप',
  'ऑनलाइन हैकथॉन या इंटर्नशिप दिखाएँ',
];

function buildWelcomeText(language: LanguageCode, name: string): string {
  return language === 'hi'
    ? `नमस्ते ${name}! बताइए आप किस तरह का अवसर खोज रहे हैं—जैसे शहर, विषय या सप्ताहांत की योजना।`
    : `Hi ${name}! Describe what you’re looking for in plain language and I’ll find the closest verified opportunities.`;
}

export const CopilotDrawer: React.FC<CopilotDrawerProps> = ({
  open,
  onClose,
  profile,
  allMatches,
  language,
  onSelectOpportunity,
}) => {
  const { play } = useSound();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<CopilotMessage[]>(() => [
    {
      id: 'welcome',
      role: 'assistant',
      text: buildWelcomeText(language, profile.name),
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Keep welcome bubble aligned with language / profile updates
  useEffect(() => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === 'welcome' ? { ...m, text: buildWelcomeText(language, profile.name) } : m
      )
    );
  }, [language, profile.name]);

  // Auto-scroll to newest message or spinner
  useEffect(() => {
    if (open) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages, loading, open]);

  if (!open) return null;

  const handleResetChat = () => {
    if (loading) return;
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        text: buildWelcomeText(language, profile.name),
      },
    ]);
  };

  const sendQuery = async (queryText: string, isRetry = false) => {
    const trimmed = queryText.trim();
    if (!trimmed || loading) return;

    const historyPayload = messages
      .filter((m) => m.id !== 'welcome' && !m.isError)
      .slice(-6)
      .map((m) => ({ role: m.role, text: m.text }));

    if (!isRetry) {
      play('messageSend');
      const userMsg: CopilotMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        text: trimmed,
      };
      setMessages((prev) => [...prev, userMsg]);
      setInput('');
    } else {
      play('tap');
      // Remove previous error bubble before retrying
      setMessages((prev) => prev.filter((m) => !m.isError));
    }

    setLoading(true);

    try {
      const compactCatalog = allMatches.map((m) => ({
        id: m.opportunity.id,
        title: m.opportunity.title,
        category: m.opportunity.category,
        eventType: m.opportunity.eventType,
        city: m.opportunity.city,
        mode: m.opportunity.mode,
        isFree: m.opportunity.isFree,
        dateISO: m.opportunity.dateISO,
        deadlineISO: m.opportunity.deadlineISO,
        requiredSkills: m.opportunity.requiredSkills,
        beginnerFriendly: m.opportunity.beginnerFriendly,
        summary: m.opportunity.summary,
      }));

      const res = await fetch('/api/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: trimmed,
          language,
          history: historyPayload,
          userContext: {
            city: profile.city,
            interests: profile.interests,
            skills: profile.skills,
            preferredMode: profile.preferences.mode,
          },
          opportunities: compactCatalog,
        }),
      });

      const data = (await res.json()) as {
        reply?: string;
        matchedIds?: string[];
        followUpHint?: string;
        error?: string;
      };

      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: 'assistant',
            text: data.error || 'Launch Copilot could not respond right now.',
            isError: true,
            retryQuery: trimmed,
          },
        ]);
        return;
      }

      const matchedOpps = (data.matchedIds || [])
        .map((id) => allMatches.find((m) => m.opportunity.id === id))
        .filter((m): m is OpportunityMatch => Boolean(m));

      play('notification');
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.reply || 'Here are the best matches I found:',
          matchedOpportunities: matchedOpps,
          followUpHint: data.followUpHint,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text: 'Network error reaching Launch Copilot. Please check your connection.',
          isError: true,
          retryQuery: trimmed,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const prompts = language === 'hi' ? SUGGESTED_PROMPTS_HI : SUGGESTED_PROMPTS_EN;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-end bg-black/55 backdrop-blur-sm sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Launch Copilot"
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex h-[85vh] sm:h-[640px] w-full sm:max-w-md flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl border border-slate-900/15 bg-[#F8FAFC] shadow-2xl dark:border-slate-700/90 dark:bg-[#070B14]"
      >
        {/* Header */}
        <div className="aurora-cta-bg flex items-center justify-between px-5 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5" />
            <div>
              <h2 className="font-display text-base font-bold leading-none">Launch Copilot</h2>
              <p className="mt-1 text-[11px] text-white/85">Privacy-first opportunity finder</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {messages.length > 1 && (
              <button
                type="button"
                onClick={handleResetChat}
                disabled={loading}
                className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-full bg-black/20 hover:bg-black/35 disabled:opacity-40"
                aria-label="Clear conversation"
                title="New conversation"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-full bg-black/20 hover:bg-black/35"
              aria-label="Close Copilot"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'aurora-cta-bg text-white'
                    : msg.isError
                    ? 'border border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                    : 'border border-slate-200/90 bg-white text-[#0F172A] dark:border-slate-800/90 dark:bg-slate-900/75 dark:text-[#F8FAFC]'
                }`}
              >
                <p>{msg.text}</p>
                {msg.isError && msg.retryQuery && (
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => sendQuery(msg.retryQuery!, true)}
                    className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>{language === 'hi' ? 'पुनः प्रयास करें' : 'Retry'}</span>
                  </button>
                )}
              </div>

              {/* Tappable opportunity cards inside chat */}
              {msg.matchedOpportunities && msg.matchedOpportunities.length > 0 && (
                <div className="mt-2.5 w-full space-y-2">
                  {msg.matchedOpportunities.map((m) => (
                    <button
                      key={m.opportunity.id}
                      type="button"
                      onClick={() => {
                        play('cardOpen');
                        onClose();
                        onSelectOpportunity(m.opportunity.id);
                      }}
                      className="flex w-full items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white/95 p-3 text-left transition hover:border-[#22D3EE] dark:border-slate-800/90 dark:bg-slate-900/70"
                    >
                      <div className="min-w-0">
                        <div className="text-[11px] font-semibold text-[#0284C7] dark:text-[#38BDF8]">
                          {m.opportunity.category} · {m.opportunity.city} · {m.score}% match
                        </div>
                        <div className="mt-0.5 truncate font-display text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                          {m.opportunity.title}
                        </div>
                        <div className="mt-0.5 text-xs text-slate-900/65 dark:text-[#94A3B8]">
                          {m.opportunity.priceLabel} · {m.opportunity.mode}
                        </div>
                      </div>
                      <ArrowUpRight className="w-4 h-4 shrink-0 text-[#2DD4BF]" />
                    </button>
                  ))}
                </div>
              )}

              {msg.followUpHint && (
                <button
                  type="button"
                  onClick={() => sendQuery(msg.followUpHint!)}
                  className="mt-2 rounded-xl border border-slate-200/90 bg-white/75 px-3 py-1.5 text-xs font-medium text-[#7C3AED] dark:border-slate-800/90 dark:bg-white/5 dark:text-[#22D3EE]"
                >
                  {msg.followUpHint}
                </button>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 text-xs text-slate-900/65 dark:text-[#94A3B8]">
              <Loader2 className="w-4 h-4 animate-spin text-[#22D3EE]" />
              <span>
                {language === 'hi' ? 'अवसर खोजे जा रहे हैं...' : 'Searching opportunities...'}
              </span>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Suggested prompt chips */}
        <div className="border-t border-slate-200/90 px-4 pt-2.5 pb-1 dark:border-slate-800/90">
          <div className="flex gap-2 overflow-x-auto pb-1.5">
            {prompts.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => sendQuery(p)}
                className="shrink-0 rounded-xl border border-slate-200/90 bg-white px-3 py-1.5 text-xs font-medium text-[#0F172A] hover:border-[#7C3AED] dark:border-slate-800/90 dark:bg-white/5 dark:text-[#94A3B8] whitespace-nowrap"
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendQuery(input);
          }}
          className="flex items-center gap-2 p-3.5 pt-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              language === 'hi'
                ? 'अपनी पसंद लिखें...'
                : 'Ask e.g. beginner tech events this weekend...'
            }
            className="min-h-[44px] flex-1 rounded-xl border border-slate-900/15 bg-white px-3.5 text-sm text-[#0F172A] focus:border-[#0EA5E9] focus:outline-none dark:border-slate-700/90 dark:bg-white/5 dark:text-[#F8FAFC]"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="aurora-cta-bg min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl text-white disabled:opacity-40"
            aria-label="Send message"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </motion.div>
    </div>
  );
};
