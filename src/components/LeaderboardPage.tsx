import React, { useMemo } from 'react';
import {
  Award,
  Check,
  Flame,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import { BADGE_DEFINITIONS } from '../data/categories';
import { LeaderboardMember, MOCK_LEADERBOARD } from '../data/socialData';
import { useSound } from '../hooks/useSound';
import { ChallengeItem, UserProfile } from '../types/launchpad';

interface LeaderboardPageProps {
  profile: UserProfile;
  challenges: ChallengeItem[];
  onClaimChallenge: (challengeId: string) => void;
}

export const LeaderboardPage: React.FC<LeaderboardPageProps> = ({
  profile,
  challenges,
  onClaimChallenge,
}) => {
  const { play } = useSound();

  const rankedRows = useMemo(() => {
    const you: LeaderboardMember = {
      rank: 0,
      name: `${profile.name} (You)`,
      city: profile.city,
      topInterest: profile.interests[0] || 'Tech',
      points: profile.points,
      streakDays: profile.streakDays,
      badgesCount: profile.unlockedBadges.length,
      isCurrentUser: true,
    };
    const merged = [...MOCK_LEADERBOARD, you].sort((a, b) => b.points - a.points);
    return merged.map((entry, idx) => ({ ...entry, rank: idx + 1 }));
  }, [profile]);

  const yourRow = rankedRows.find((r) => r.isCurrentUser);

  return (
    <div className="space-y-6 pb-10">
      <div className="glass-surface rounded-3xl border border-slate-200/90 bg-white/85 p-5 sm:p-6 dark:border-slate-800/90 dark:bg-slate-900/75 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold flex items-center gap-2">
            <Trophy className="w-6 h-6 text-[#FACC15]" />
            <span>Community Leaderboard & Challenges</span>
          </h1>
          <p className="mt-1 text-xs text-slate-900/70 dark:text-[#94A3B8]">
            Earn Launch Points by maintaining streaks, exploring verified events, and helping community circles.
          </p>
        </div>

        {yourRow && (
          <div className="rounded-2xl border border-[#FACC15]/40 bg-[#FACC15]/10 px-4 py-2.5 text-xs">
            <span className="opacity-75">Current Rank: </span>
            <strong className="font-mono-tabular text-sm text-[#CA8A04] dark:text-[#FACC15]">
              #{yourRow.rank} · {profile.points} pts
            </strong>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Leaderboard Table */}
        <section className="lg:col-span-7 glass-surface rounded-3xl border border-slate-200/90 bg-white/85 p-5 dark:border-slate-800/90 dark:bg-slate-900/75 space-y-3">
          <h2 className="font-display text-lg font-bold">Season Standings</h2>
          <div className="space-y-2">
            {rankedRows.map((row) => (
              <div
                key={row.name}
                className={`flex items-center justify-between gap-3 rounded-2xl border p-3.5 text-xs transition ${
                  row.isCurrentUser
                    ? 'border-[#22D3EE] bg-[#22D3EE]/12 ring-1 ring-[#22D3EE]/35'
                    : 'border-slate-200/80 bg-slate-900/[0.02] dark:border-white/10 dark:bg-white/[0.03]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl font-mono-tabular font-bold ${
                      row.rank === 1
                        ? 'bg-[#FACC15] text-[#0F172A]'
                        : row.rank === 2
                        ? 'bg-slate-300 text-[#0F172A]'
                        : row.rank === 3
                        ? 'bg-amber-600 text-white'
                        : 'bg-slate-900/10 dark:bg-white/10'
                    }`}
                  >
                    #{row.rank}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate font-bold">{row.name}</div>
                    <div className="text-[11px] opacity-70">
                      {row.city} · {row.topInterest} · {row.badgesCount} badges
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0 font-mono-tabular">
                  <span className="inline-flex items-center gap-1 text-[#F97316]">
                    <Flame className="w-3.5 h-3.5" />
                    {row.streakDays}d
                  </span>
                  <span className="font-bold text-[#0D9488] dark:text-[#2DD4BF] text-sm">
                    {row.points} pts
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Weekly Challenges & Badges */}
        <div className="lg:col-span-5 space-y-5">
          <section className="glass-surface rounded-3xl border border-slate-200/90 bg-white/85 p-5 dark:border-slate-800/90 dark:bg-slate-900/75 space-y-3">
            <h2 className="font-display text-lg font-bold flex items-center gap-2">
              <Zap className="w-4 h-4 text-[#EC4899]" />
              <span>Weekly Launch Quests</span>
            </h2>
            <div className="space-y-3">
              {challenges.map((ch) => {
                const ready = ch.progress >= ch.target && !ch.claimed;
                const pct = Math.min(100, Math.round((ch.progress / ch.target) * 100));
                return (
                  <div
                    key={ch.id}
                    className="rounded-2xl border border-slate-200/80 bg-slate-900/[0.02] p-3.5 dark:border-white/10 dark:bg-white/[0.03] space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2 text-xs">
                      <div>
                        <div className="font-bold">{ch.title}</div>
                        <div className="opacity-70">{ch.description}</div>
                      </div>
                      <span className="font-mono-tabular font-bold text-[#FACC15] shrink-0">
                        +{ch.rewardPoints} pts
                      </span>
                    </div>

                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-900/10 dark:bg-white/10">
                      <div className="aurora-cta-bg h-full rounded-full" style={{ width: `${pct}%` }} />
                    </div>

                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-mono-tabular opacity-75">
                        {ch.progress}/{ch.target} complete
                      </span>
                      {ch.claimed ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#2DD4BF]">
                          <Check className="w-3.5 h-3.5" /> Claimed
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={!ready}
                          onClick={() => {
                            play('badge');
                            onClaimChallenge(ch.id);
                          }}
                          className="aurora-cta-bg rounded-lg px-3 py-1 font-semibold text-white disabled:opacity-35"
                        >
                          {ready ? 'Claim Reward' : 'In Progress'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="glass-surface rounded-3xl border border-slate-200/90 bg-white/85 p-5 dark:border-slate-800/90 dark:bg-slate-900/75 space-y-3">
            <h2 className="font-display text-lg font-bold flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#2DD4BF]" />
              <span>Badge Vault</span>
            </h2>
            <div className="space-y-2">
              {BADGE_DEFINITIONS.map((b) => {
                const unlocked =
                  profile.unlockedBadges.includes(b.id) || profile.points >= b.pointsRequired;
                const progress = Math.min(100, Math.round((profile.points / b.pointsRequired) * 100));
                return (
                  <div
                    key={b.id}
                    className={`rounded-xl border p-3 text-xs ${
                      unlocked ? 'border-[#2DD4BF]/40 bg-[#2DD4BF]/10' : 'border-slate-200/80 dark:border-white/10 opacity-75'
                    }`}
                  >
                    <div className="flex items-center justify-between font-bold">
                      <span className="inline-flex items-center gap-1.5">
                        <Award className={`w-4 h-4 ${unlocked ? 'text-[#FACC15]' : 'opacity-50'}`} />
                        {b.name}
                      </span>
                      <span className="font-mono-tabular">{unlocked ? 'Unlocked' : `${progress}%`}</span>
                    </div>
                    <p className="mt-0.5 text-[11px] opacity-75">{b.description}</p>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
