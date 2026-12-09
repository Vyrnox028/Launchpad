import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  FileText,
  HelpCircle,
  MessageSquareHeart,
  Paperclip,
  Rocket,
  Search,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { HELP_FAQS } from '../data/socialData';
import { useSound } from '../hooks/useSound';
import { FeedbackSubmission } from '../types/launchpad';

/* 1. HELP CENTER PAGE */
export const HelpCenterPage: React.FC<{ onGoFeedback: () => void; onOpenShortcuts: () => void }> = ({
  onGoFeedback,
  onOpenShortcuts,
}) => {
  const { play } = useSound();
  const [query, setQuery] = useState('');
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return HELP_FAQS;
    return HELP_FAQS.filter(
      (f) =>
        f.q.toLowerCase().includes(q) ||
        f.a.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <div className="space-y-6 pb-10">
      <div className="glass-surface rounded-3xl border border-slate-200/90 bg-white/85 p-5 sm:p-6 dark:border-slate-800/90 dark:bg-slate-900/75 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold flex items-center gap-2">
              <HelpCircle className="w-6 h-6 text-[#22D3EE]" />
              <span>Help Center & Knowledge Base</span>
            </h1>
            <p className="mt-1 text-xs text-slate-900/70 dark:text-[#94A3B8]">
              Answers on match transparency, Privacy Vault controls, Sound Lab, and verified organisers.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onOpenShortcuts}
              className="min-h-[38px] rounded-xl border border-slate-900/15 px-3.5 text-xs font-semibold dark:border-white/15"
            >
              Keyboard Shortcuts (?)
            </button>
            <button
              type="button"
              onClick={onGoFeedback}
              className="aurora-cta-bg min-h-[38px] rounded-xl px-4 text-xs font-semibold text-white"
            >
              Send Feedback
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-slate-900/15 bg-white px-3 dark:border-white/10 dark:bg-white/5 max-w-md">
          <Search className="w-4 h-4 text-[#22D3EE]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search help articles..."
            className="w-full min-h-[40px] bg-transparent text-xs focus:outline-none"
          />
        </div>
      </div>

      <div className="space-y-2.5">
        {filtered.map((faq, idx) => {
          const open = openIdx === idx;
          return (
            <div
              key={faq.q}
              className="glass-surface rounded-2xl border border-slate-200/90 bg-white/85 dark:border-slate-800/90 dark:bg-slate-900/75 overflow-hidden"
            >
              <button
                type="button"
                onClick={() => {
                  play('tap');
                  setOpenIdx(open ? null : idx);
                }}
                className="w-full flex items-center justify-between gap-3 p-4 text-left text-sm font-bold"
              >
                <span>
                  <span className="mr-2 text-[11px] font-semibold uppercase text-[#22D3EE]">
                    [{faq.category}]
                  </span>
                  {faq.q}
                </span>
                <ChevronDown className={`w-4 h-4 shrink-0 transition ${open ? 'rotate-180' : ''}`} />
              </button>
              {open && (
                <div className="px-4 pb-4 text-xs leading-relaxed text-slate-900/75 dark:text-slate-300">
                  {faq.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* 2. FEEDBACK PAGE */
interface FeedbackPageProps {
  submissions: FeedbackSubmission[];
  onSubmitFeedback: (item: FeedbackSubmission) => void;
}

export const FeedbackPage: React.FC<FeedbackPageProps> = ({
  submissions,
  onSubmitFeedback,
}) => {
  const { play } = useSound();
  const [rating, setRating] = useState(5);
  const [category, setCategory] = useState('Feature Idea');
  const [message, setMessage] = useState('');
  const [screenshotName, setScreenshotName] = useState<string | undefined>();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    play('badge');
    onSubmitFeedback({
      id: `fb-${Date.now()}`,
      rating,
      category,
      message: message.trim(),
      screenshotName,
      createdAtISO: new Date().toISOString(),
    });
    setMessage('');
    setScreenshotName(undefined);
  };

  return (
    <div className="space-y-6 pb-10">
      <div className="glass-surface rounded-3xl border border-slate-200/90 bg-white/85 p-5 sm:p-6 dark:border-slate-800/90 dark:bg-slate-900/75">
        <h1 className="font-display text-2xl font-bold flex items-center gap-2">
          <MessageSquareHeart className="w-6 h-6 text-[#EC4899]" />
          <span>Shape Launchpad 2.0</span>
        </h1>
        <p className="mt-1 text-xs text-slate-900/70 dark:text-[#94A3B8]">
          Rate your experience, request new city hubs or Sound Lab synths, or flag an issue.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="glass-surface rounded-3xl border border-slate-200/90 bg-white/85 p-6 dark:border-slate-800/90 dark:bg-slate-900/75 space-y-4 max-w-2xl"
      >
        <div>
          <div className="text-xs font-semibold mb-2">Experience Rating</div>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => {
                  play('chipSelect');
                  setRating(star);
                }}
                className={`p-2 rounded-xl border ${
                  rating >= star
                    ? 'border-[#FACC15] bg-[#FACC15]/15 text-[#FACC15]'
                    : 'border-slate-200/80 dark:border-white/10 opacity-45'
                }`}
              >
                <Star className={`w-5 h-5 ${rating >= star ? 'fill-current' : ''}`} />
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div>
            <label className="block font-semibold mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full min-h-[40px] rounded-xl border border-slate-900/15 bg-white px-3 dark:border-white/15 dark:bg-[#0F172E]"
            >
              <option>Feature Idea</option>
              <option>Theme & Visuals</option>
              <option>Sound Engine</option>
              <option>Matching Accuracy</option>
              <option>Bug Report</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold mb-1">Attach Screenshot (Optional)</label>
            <label className="min-h-[40px] flex items-center gap-2 rounded-xl border border-dashed border-slate-900/20 px-3 text-xs cursor-pointer dark:border-white/20">
              <Paperclip className="w-3.5 h-3.5 text-[#22D3EE]" />
              <span className="truncate">{screenshotName || 'Choose PNG / JPG file...'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setScreenshotName(e.target.files?.[0]?.name)}
                className="hidden"
              />
            </label>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">Your Notes</label>
          <textarea
            rows={4}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Tell us what feels awesome or what you'd like improved..."
            className="w-full rounded-xl border border-slate-900/15 bg-white p-3 text-xs dark:border-white/15 dark:bg-white/5"
          />
        </div>

        <button
          type="submit"
          className="aurora-cta-bg min-h-[42px] rounded-xl px-5 text-xs font-semibold text-white"
        >
          Submit Feedback
        </button>
      </form>

      {submissions.length > 0 && (
        <div className="space-y-2.5 max-w-2xl">
          <h2 className="font-display text-sm font-bold opacity-75">Submitted Feedback History</h2>
          {submissions.map((s) => (
            <div
              key={s.id}
              className="glass-surface rounded-2xl border border-slate-200/90 bg-white/80 p-4 text-xs dark:border-white/10 dark:bg-slate-900/70"
            >
              <div className="flex items-center justify-between font-bold">
                <span>
                  {s.category} · {'★'.repeat(s.rating)}
                </span>
                <span className="opacity-60">{new Date(s.createdAtISO).toLocaleDateString()}</span>
              </div>
              <p className="mt-1 opacity-85">{s.message}</p>
              {s.screenshotName && (
                <div className="mt-1 text-[11px] text-[#22D3EE]">Attachment: {s.screenshotName}</div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/* 3. LEGAL & SAFETY CHARTER PAGE */
export const LegalPage: React.FC = () => {
  const { play } = useSound();
  const [tab, setTab] = useState<'privacy' | 'terms' | 'safety'>('privacy');

  return (
    <div className="space-y-6 pb-10">
      <div className="glass-surface rounded-3xl border border-slate-200/90 bg-white/85 p-5 sm:p-6 dark:border-slate-800/90 dark:bg-slate-900/75 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold flex items-center gap-2">
            <FileText className="w-6 h-6 text-[#2DD4BF]" />
            <span>Privacy Charter, Terms & Safety</span>
          </h1>
          <p className="mt-1 text-xs text-slate-900/70 dark:text-[#94A3B8]">
            Clear, human-readable guarantees—zero hidden data brokers.
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-slate-900/5 p-1 dark:bg-white/5">
          {(
            [
              { id: 'privacy', label: 'Privacy Policy' },
              { id: 'terms', label: 'Terms of Use' },
              { id: 'safety', label: 'Event Safety' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                play('tick');
                setTab(t.id);
              }}
              className={`min-h-[36px] rounded-lg px-3.5 text-xs font-semibold ${
                tab === t.id ? 'aurora-cta-bg text-white' : 'opacity-70'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="glass-surface rounded-3xl border border-slate-200/90 bg-white/85 p-6 dark:border-slate-800/90 dark:bg-slate-900/75 space-y-3 text-sm leading-relaxed text-slate-900/80 dark:text-slate-300">
        {tab === 'privacy' && (
          <>
            <h2 className="font-display text-lg font-bold flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#2DD4BF]" /> Local-First Privacy Architecture
            </h2>
            <p>
              Launchpad stores your profile, interests, skills, collection boards, and saved tickets directly on your device. No third-party ad networks ever inspect your browsing trail.
            </p>
            <p>
              When registering for any opportunity, our Registration Privacy Preview displays every exact field the organiser receives before confirmation. You retain full export and wipe rights in Settings.
            </p>
          </>
        )}
        {tab === 'terms' && (
          <>
            <h2 className="font-display text-lg font-bold">Community & Organiser Terms</h2>
            <p>
              Organisers submitting opportunities commit to accurate pricing disclosure, transparent refund terms for paid workshops, and zero unsolicited outreach outside confirmed event updates.
            </p>
          </>
        )}
        {tab === 'safety' && (
          <>
            <h2 className="font-display text-lg font-bold">In-Person & Online Event Safety Guidelines</h2>
            <p>
              All physical listings highlight verified venues with public transit access and clear capacity limits. Flag any listing with misleading terms using the one-tap Report button on its detail modal.
            </p>
          </>
        )}
      </div>
    </div>
  );
};

/* 4. 404 LOST ASTRONAUT PAGE */
export const NotFoundPage: React.FC<{ onBackHome: () => void }> = ({ onBackHome }) => {
  const { play } = useSound();
  return (
    <div className="glass-surface rounded-3xl border border-slate-200/90 bg-white/85 p-10 text-center dark:border-slate-800/90 dark:bg-slate-900/75 space-y-4">
      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[#7C3AED]/20 to-[#22D3EE]/20 text-4xl">
        👩‍🚀
      </div>
      <h1 className="font-display text-2xl font-bold">404 · Drifted Out of Orbit</h1>
      <p className="mx-auto max-w-md text-xs leading-relaxed opacity-75">
        That sector of the Aurora Launch chart doesn’t exist yet. Let’s fire thrusters back to Mission Control!
      </p>
      <button
        type="button"
        onClick={() => {
          play('warp');
          onBackHome();
        }}
        className="aurora-cta-bg min-h-[44px] inline-flex items-center gap-2 rounded-xl px-5 text-xs font-semibold text-white"
      >
        <Rocket className="w-4 h-4" />
        <span>Return to Home Base</span>
      </button>
    </div>
  );
};
