import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Award,
  CalendarCheck,
  Check,
  Coins,
  Copy,
  Flame,
  Gift,
  Megaphone,
  MessageCircle,
  Sparkles,
  Target,
  UserPlus,
  Wallet,
} from 'lucide-react';
import { formatCurrencyAmount, pointsToCurrencyInr } from '../data/earningData';
import { useSettings } from '../context/SettingsContext';
import { useSound } from '../hooks/useSound';
import { CurrencyCode, UserProfile, WalletTransaction } from '../types/launchpad';

interface WalletPageProps {
  profile: UserProfile;
  currency: CurrencyCode;
  transactions: WalletTransaction[];
  reducedMotion: boolean;
  onChangeCurrency: (currency: CurrencyCode) => void;
  onOpenRewardsStore: () => void;
  onOpenLeaderboard: () => void;
  onOpenMyEvents: () => void;
  onClaimDailyCheckIn: () => void;
  onCopyReferralLink: () => void;
  onSimulateFriendJoin: () => void;
  onToast: (msg: string) => void;
}

type TxFilter = 'all' | 'earn' | 'spend';

export const WalletPage: React.FC<WalletPageProps> = ({
  profile,
  currency,
  transactions,
  reducedMotion,
  onChangeCurrency,
  onOpenRewardsStore,
  onOpenLeaderboard,
  onOpenMyEvents,
  onClaimDailyCheckIn,
  onCopyReferralLink,
  onSimulateFriendJoin,
  onToast,
}) => {
  const { formatDate } = useSettings();
  const { play } = useSound();
  const [txFilter, setTxFilter] = useState<TxFilter>('all');
  const [copiedRef, setCopiedRef] = useState(false);

  const totalEarned = useMemo(
    () =>
      transactions
        .filter((tx) => tx.type === 'earn')
        .reduce((acc, tx) => acc + Math.abs(tx.amountPoints), 0),
    [transactions]
  );

  const totalSpent = useMemo(
    () =>
      transactions
        .filter((tx) => tx.type === 'spend')
        .reduce((acc, tx) => acc + Math.abs(tx.amountPoints), 0),
    [transactions]
  );

  const filteredTx = useMemo(() => {
    if (txFilter === 'all') return transactions;
    return transactions.filter((tx) => tx.type === txFilter);
  }, [transactions, txFilter]);

  const referralCount = profile.referralCount ?? profile.referralHistory?.length ?? 0;
  const referralEarnedPoints = referralCount * 50;
  const referralUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/?ref=${profile.referralCode}`
      : `/?ref=${profile.referralCode}`;

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    `Join me on Launchpad to discover verified hackathons, paid bounties & internships! Use my referral link for +50 Launch Points: ${referralUrl}`
  )}`;

  const todayKey = new Date().toISOString().slice(0, 10);
  const checkedInToday = profile.lastCheckInDate === todayKey;

  const handleCopyInvite = async () => {
    play('save');
    try {
      await navigator.clipboard.writeText(referralUrl);
    } catch {
      // Clipboard fallback ignored
    }
    setCopiedRef(true);
    onCopyReferralLink();
    window.setTimeout(() => setCopiedRef(false), 2000);
  };

  const getCategoryIcon = (cat: WalletTransaction['category']) => {
    switch (cat) {
      case 'mission':
        return <Target className="w-4 h-4 text-[#22D3EE]" />;
      case 'referral':
        return <UserPlus className="w-4 h-4 text-[#EC4899]" />;
      case 'attendance':
        return <CalendarCheck className="w-4 h-4 text-[#2DD4BF]" />;
      case 'streak':
        return <Flame className="w-4 h-4 text-[#F97316]" />;
      case 'ambassador':
        return <Megaphone className="w-4 h-4 text-[#A855F7]" />;
      case 'bounty':
        return <Coins className="w-4 h-4 text-[#10B981]" />;
      case 'reward':
      default:
        return <Gift className="w-4 h-4 text-[#FACC15]" />;
    }
  };

  const cardMotion = reducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 12 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.25, ease: [0.16, 1, 0.3, 1] as const },
      };

  return (
    <div className="space-y-7 pb-12">
      {/* Header + Currency Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Wallet className="w-6 h-6 text-[#22D3EE]" />
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              Launchpad Wallet
            </h1>
          </div>
          <p className="mt-1 text-sm text-slate-900/70 dark:text-[#94A3B8]">
            Track your Launch Points balance, referral rewards, and full earning history.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Switchable Currency Toggle */}
          <div
            role="group"
            aria-label="Select display currency"
            className="inline-flex rounded-xl border border-slate-200/90 bg-white/85 p-1 dark:border-white/15 dark:bg-slate-900/75"
          >
            {(['INR', 'USD'] as CurrencyCode[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => {
                  play('tabSwitch');
                  onChangeCurrency(code);
                  onToast(`Currency switched to ${code}`);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition whitespace-nowrap ${
                  currency === code
                    ? 'aurora-cta-bg text-white shadow-sm'
                    : 'text-slate-900/70 hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:text-white'
                }`}
              >
                {code === 'INR' ? 'INR ₹' : 'USD $'}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              play('cardOpen');
              onOpenRewardsStore();
            }}
            className="aurora-cta-bg min-h-[40px] inline-flex items-center gap-2 rounded-xl px-4 text-xs font-semibold text-white shadow-md hover:brightness-110 transition whitespace-nowrap"
          >
            <Gift className="w-4 h-4" />
            <span>Open Rewards Store</span>
          </button>
        </div>
      </div>

      {/* Balance Hero + Stats */}
      <motion.section
        {...cardMotion}
        className="glass-surface relative overflow-hidden rounded-3xl border border-[#22D3EE]/30 bg-white/85 p-6 sm:p-7 backdrop-blur-xl dark:border-[#22D3EE]/25 dark:bg-slate-900/75"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-6 space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FACC15]/15 px-3 py-1 text-[11px] font-bold text-[#A16207] dark:text-[#FACC15]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Available Rewards Balance</span>
            </span>
            <div className="flex flex-wrap items-baseline gap-3 pt-1">
              <span className="font-display font-mono-tabular text-4xl sm:text-5xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                {profile.points.toLocaleString()}
              </span>
              <span className="text-sm font-bold text-[#CA8A04] dark:text-[#FACC15]">
                Launch Points
              </span>
            </div>
            <p className="text-xs text-slate-900/70 dark:text-[#94A3B8]">
              Estimated voucher & perk value:{' '}
              <strong className="font-mono-tabular text-[#0D9488] dark:text-[#2DD4BF]">
                {formatCurrencyAmount(pointsToCurrencyInr(profile.points), currency)}
              </strong>{' '}
              ({currency})
            </p>
          </div>

          <div className="lg:col-span-6 grid grid-cols-3 gap-3">
            <div className="rounded-2xl border border-slate-200/80 bg-white/75 p-4 dark:border-white/10 dark:bg-white/[0.04]">
              <div className="flex items-center gap-1 text-[11px] font-semibold text-[#0D9488] dark:text-[#2DD4BF]">
                <ArrowDownLeft className="w-3.5 h-3.5" />
                <span>Total Earned</span>
              </div>
              <div className="mt-1 font-display font-mono-tabular text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                +{totalEarned}
              </div>
              <div className="text-[10px] opacity-60">pts logged</div>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white/75 p-4 dark:border-white/10 dark:bg-white/[0.04]">
              <div className="flex items-center gap-1 text-[11px] font-semibold text-[#CA8A04] dark:text-[#FACC15]">
                <ArrowUpRight className="w-3.5 h-3.5" />
                <span>Redeemed</span>
              </div>
              <div className="mt-1 font-display font-mono-tabular text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                {totalSpent}
              </div>
              <div className="text-[10px] opacity-60">pts spent</div>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white/75 p-4 dark:border-white/10 dark:bg-white/[0.04]">
              <div className="flex items-center gap-1 text-[11px] font-semibold text-[#F97316]">
                <Flame className="w-3.5 h-3.5" />
                <span>Streak</span>
              </div>
              <div className="mt-1 font-display font-mono-tabular text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                {profile.streakDays}d
              </div>
              <div className="text-[10px] opacity-60">active run</div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* How to Earn Card */}
      <section className="glass-surface rounded-3xl border border-slate-200/90 bg-white/85 p-5 sm:p-6 dark:border-slate-800/90 dark:bg-slate-900/70 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              How to Earn Launch Points
            </h2>
            <p className="text-xs text-slate-900/65 dark:text-[#94A3B8]">
              Four fast tracks to stack points for themes, verified credentials, and partner coupons.
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#2DD4BF]/12 px-3 py-1 text-[11px] font-bold text-[#0D9488] dark:text-[#2DD4BF]">
            <Award className="w-3.5 h-3.5" />
            Instant Credits
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="rounded-2xl border border-slate-200/80 bg-white/75 p-4 dark:border-white/10 dark:bg-white/[0.03] flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-center justify-between">
                <Target className="w-5 h-5 text-[#22D3EE]" />
                <span className="font-mono-tabular text-xs font-bold text-[#0891B2] dark:text-[#22D3EE]">
                  +20 to +45 pts
                </span>
              </div>
              <h3 className="mt-2 font-display text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                Complete Missions
              </h3>
              <p className="mt-1 text-xs text-slate-900/70 dark:text-[#94A3B8]">
                Clear daily challenges and milestone quests in the Leaderboard hub.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                play('tap');
                onOpenLeaderboard();
              }}
              className="min-h-[34px] rounded-xl border border-slate-900/15 px-3 text-xs font-semibold text-[#0F172A] hover:border-[#22D3EE] dark:border-white/15 dark:text-[#F8FAFC]"
            >
              View Missions
            </button>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white/75 p-4 dark:border-white/10 dark:bg-white/[0.03] flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-center justify-between">
                <UserPlus className="w-5 h-5 text-[#EC4899]" />
                <span className="font-mono-tabular text-xs font-bold text-[#EC4899]">
                  +50 pts / friend
                </span>
              </div>
              <h3 className="mt-2 font-display text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                Referrals
              </h3>
              <p className="mt-1 text-xs text-slate-900/70 dark:text-[#94A3B8]">
                Share your invite link on WhatsApp — earn when each friend joins Launchpad.
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopyInvite}
              className="min-h-[34px] rounded-xl border border-slate-900/15 px-3 text-xs font-semibold text-[#0F172A] hover:border-[#EC4899] dark:border-white/15 dark:text-[#F8FAFC]"
            >
              {copiedRef ? 'Invite Copied!' : 'Copy Invite Link'}
            </button>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white/75 p-4 dark:border-white/10 dark:bg-white/[0.03] flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-center justify-between">
                <CalendarCheck className="w-5 h-5 text-[#2DD4BF]" />
                <span className="font-mono-tabular text-xs font-bold text-[#0D9488] dark:text-[#2DD4BF]">
                  +35 to +50 pts
                </span>
              </div>
              <h3 className="mt-2 font-display text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                Attend Events
              </h3>
              <p className="mt-1 text-xs text-slate-900/70 dark:text-[#94A3B8]">
                Check in via QR pass or mark events completed to unlock verified certificates.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                play('tap');
                onOpenMyEvents();
              }}
              className="min-h-[34px] rounded-xl border border-slate-900/15 px-3 text-xs font-semibold text-[#0F172A] hover:border-[#2DD4BF] dark:border-white/15 dark:text-[#F8FAFC]"
            >
              Open My Events
            </button>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white/75 p-4 dark:border-white/10 dark:bg-white/[0.03] flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-center justify-between">
                <Flame className="w-5 h-5 text-[#F97316]" />
                <span className="font-mono-tabular text-xs font-bold text-[#F97316]">
                  +15 to +200 pts
                </span>
              </div>
              <h3 className="mt-2 font-display text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                Daily Streaks
              </h3>
              <p className="mt-1 text-xs text-slate-900/70 dark:text-[#94A3B8]">
                Check in daily and unlock milestone bonuses at 3, 7, and 30 consecutive days.
              </p>
            </div>
            <button
              type="button"
              disabled={checkedInToday}
              onClick={onClaimDailyCheckIn}
              className="aurora-cta-bg min-h-[34px] rounded-xl px-3 text-xs font-semibold text-white disabled:opacity-45"
            >
              {checkedInToday ? 'Checked In Today' : 'Claim Daily +15 pts'}
            </button>
          </div>
        </div>
      </section>

      {/* Referral Earnings Card + Transaction History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Referral Earnings */}
        <section className="lg:col-span-5 glass-surface rounded-3xl border border-slate-200/90 bg-white/85 p-5 sm:p-6 dark:border-slate-800/90 dark:bg-slate-900/70 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-[#EC4899]" />
              <h2 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                Referral Earnings
              </h2>
            </div>
            <span className="font-mono-tabular text-xs font-bold text-[#0D9488] dark:text-[#2DD4BF]">
              +{referralEarnedPoints} pts earned
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-slate-200/80 bg-white/70 p-3 dark:border-white/10 dark:bg-white/[0.03]">
              <div className="text-[11px] opacity-65">Friends Joined</div>
              <div className="font-display font-mono-tabular text-2xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                {referralCount}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-white/70 p-3 dark:border-white/10 dark:bg-white/[0.03]">
              <div className="text-[11px] opacity-65">Bonus Value</div>
              <div className="font-display font-mono-tabular text-2xl font-bold text-[#EC4899]">
                {formatCurrencyAmount(pointsToCurrencyInr(referralEarnedPoints), currency)}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-slate-900/[0.03] p-3 text-xs dark:border-white/10 dark:bg-white/[0.04]">
            <div className="text-[10px] font-bold uppercase tracking-wider opacity-60">
              Your Unique Invite Link
            </div>
            <div className="mt-1 truncate font-mono-tabular font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              {referralUrl}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopyInvite}
              className="min-h-[38px] flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-900/15 bg-white px-3 text-xs font-semibold text-[#0F172A] dark:border-white/15 dark:bg-white/5 dark:text-[#F8FAFC] whitespace-nowrap"
            >
              {copiedRef ? <Check className="w-3.5 h-3.5 text-[#2DD4BF]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedRef ? 'Copied' : 'Copy Link'}</span>
            </button>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => play('tap')}
              className="min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#10B981] px-3.5 text-xs font-semibold text-white hover:brightness-110 whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={onSimulateFriendJoin}
              className="aurora-cta-bg min-h-[38px] w-full inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold text-white hover:brightness-110"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Friend Joins (+50 pts)</span>
            </button>
          </div>

          {/* Friends Joined List */}
          <div className="space-y-2 pt-2 border-t border-slate-200/80 dark:border-white/10">
            <div className="text-xs font-semibold text-slate-900/70 dark:text-[#94A3B8]">
              Recent Referral Signups
            </div>
            {(profile.referralHistory || []).length === 0 ? (
              <p className="text-xs opacity-65">No friends have joined via your link yet.</p>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {(profile.referralHistory || []).map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between rounded-xl border border-slate-200/70 bg-white/70 px-3 py-2 text-xs dark:border-white/10 dark:bg-white/[0.03]"
                  >
                    <div>
                      <div className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                        {entry.friendName}
                      </div>
                      <div className="text-[11px] opacity-65">
                        {entry.city} · {formatDate(entry.joinedAtISO)}
                      </div>
                    </div>
                    <span className="font-mono-tabular font-bold text-[#0D9488] dark:text-[#2DD4BF]">
                      +{entry.bonusPoints} pts
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Transaction History */}
        <section className="lg:col-span-7 glass-surface rounded-3xl border border-slate-200/90 bg-white/85 p-5 sm:p-6 dark:border-slate-800/90 dark:bg-slate-900/70 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                Transaction History
              </h2>
              <p className="text-xs text-slate-900/65 dark:text-[#94A3B8]">
                Every point earned and reward redeemed across Launchpad.
              </p>
            </div>

            <div className="inline-flex rounded-xl bg-slate-900/5 p-1 dark:bg-white/5 text-xs">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'earn', label: 'Earned' },
                  { id: 'spend', label: 'Redeemed' },
                ] as { id: TxFilter; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    play('tabSwitch');
                    setTxFilter(tab.id);
                  }}
                  className={`rounded-lg px-3 py-1.5 font-semibold transition ${
                    txFilter === tab.id
                      ? 'bg-white text-[#0F172A] shadow-sm dark:bg-[#0EA5E9] dark:text-white'
                      : 'text-slate-900/65 dark:text-[#94A3B8]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {filteredTx.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300/80 p-8 text-center text-xs text-slate-900/60 dark:border-white/15 dark:text-[#94A3B8]">
              No transactions in this filter yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-900/10 dark:divide-white/10 max-h-[420px] overflow-y-auto pr-1">
              {filteredTx.map((tx) => {
                const isEarn = tx.type === 'earn';
                return (
                  <div key={tx.id} className="flex items-center justify-between gap-3 py-3 text-xs">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-900/[0.05] dark:bg-white/[0.06]">
                        {getCategoryIcon(tx.category)}
                      </div>
                      <div className="min-w-0">
                        <div className="font-semibold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                          {tx.title}
                        </div>
                        <div className="text-[11px] text-slate-900/60 dark:text-[#94A3B8] truncate">
                          {formatDate(tx.timestampISO)}
                          {tx.meta ? ` · ${tx.meta}` : ''}
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span
                        className={`font-mono-tabular text-sm font-bold ${
                          isEarn
                            ? 'text-[#0D9488] dark:text-[#2DD4BF]'
                            : 'text-[#EA580C] dark:text-[#FB923C]'
                        }`}
                      >
                        {isEarn ? `+${Math.abs(tx.amountPoints)}` : `-${Math.abs(tx.amountPoints)}`} pts
                      </span>
                      <div className="text-[10px] opacity-60 capitalize">{tx.category}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
