import React, { useMemo, useState } from 'react';
import {
  CalendarCheck,
  CheckCircle2,
  Download,
  Ticket,
  XCircle,
} from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { useSound } from '../hooks/useSound';
import { OpportunityMatch, RegistrationRecord } from '../types/launchpad';
import { downloadOpportunityICS } from '../utils/calendar';
import { QrCodeSvg } from './QrCodeSvg';

interface MyEventsPageProps {
  allMatches: OpportunityMatch[];
  registrations: RegistrationRecord[];
  savedIds: string[];
  onSelectOpportunity: (id: string) => void;
  onCancelRegistration: (regId: string) => void;
  onToast: (msg: string) => void;
}

type EventsTab = 'upcoming' | 'past' | 'saved' | 'cancelled';

export const MyEventsPage: React.FC<MyEventsPageProps> = ({
  allMatches,
  registrations,
  savedIds,
  onSelectOpportunity,
  onCancelRegistration,
  onToast,
}) => {
  const { formatDate } = useSettings();
  const { play } = useSound();
  const [tab, setTab] = useState<EventsTab>('upcoming');

  const matchMap = useMemo(() => {
    const m = new Map<string, OpportunityMatch>();
    allMatches.forEach((item) => m.set(item.opportunity.id, item));
    return m;
  }, [allMatches]);

  const now = Date.now();
  const upcomingRegs = registrations.filter((r) => {
    if (r.status === 'cancelled') return false;
    const m = matchMap.get(r.opportunityId);
    return !m || new Date(m.opportunity.dateISO).getTime() >= now - 86400 * 1000;
  });
  const pastRegs = registrations.filter((r) => {
    if (r.status === 'cancelled') return false;
    const m = matchMap.get(r.opportunityId);
    return m && new Date(m.opportunity.dateISO).getTime() < now - 86400 * 1000;
  });
  const cancelledRegs = registrations.filter((r) => r.status === 'cancelled');
  const savedMatches = allMatches.filter((m) => savedIds.includes(m.opportunity.id));

  const downloadTicketReceipt = (reg: RegistrationRecord) => {
    play('save');
    const code = reg.ticketCode || `LP-${reg.id.slice(-6).toUpperCase()}`;
    const content = [
      'LAUNCHPAD 2.0 · ENTRY PASS',
      '====================================',
      `Ticket Code: ${code}`,
      `Event: ${reg.opportunityTitle}`,
      `Attendee: ${reg.sharedFields.name} (${reg.sharedFields.city})`,
      `Shared Email: ${reg.sharedFields.email || 'Hidden by Privacy Vault'}`,
      `Priority Boost: ${reg.priorityBoosted ? 'Active' : 'Standard'}`,
      `Registered: ${formatDate(reg.registeredAtISO)}`,
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `launchpad-pass-${code}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    onToast(`Downloaded pass ${code}`);
  };

  const renderRegs = (list: RegistrationRecord[], emptyMsg: string, allowCancel = false) => {
    if (list.length === 0) {
      return (
        <div className="glass-surface rounded-3xl border border-slate-200/90 bg-white/80 p-10 text-center dark:border-white/10 dark:bg-slate-900/70">
          <Ticket className="mx-auto w-8 h-8 text-[#22D3EE]" />
          <p className="mt-2 text-sm font-semibold">{emptyMsg}</p>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {list.map((reg) => {
          const m = matchMap.get(reg.opportunityId);
          const ticketCode = reg.ticketCode || `LP-${reg.id.slice(-6).toUpperCase()}`;
          return (
            <div
              key={reg.id}
              className="glass-surface rounded-3xl border border-slate-200/90 bg-white/85 p-5 dark:border-slate-800/90 dark:bg-slate-900/75 flex flex-col sm:flex-row gap-4 justify-between"
            >
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#2DD4BF]/15 px-2.5 py-0.5 font-semibold text-[#0D9488] dark:text-[#2DD4BF]">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {reg.status === 'cancelled' ? 'Cancelled' : 'Confirmed Pass'}
                  </span>
                  {reg.priorityBoosted && (
                    <span className="rounded-full bg-[#FACC15]/20 px-2.5 py-0.5 font-bold text-[#CA8A04] dark:text-[#FACC15]">
                      Priority Pass
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onSelectOpportunity(reg.opportunityId)}
                  className="font-display text-base font-bold text-left hover:text-[#22D3EE]"
                >
                  {reg.opportunityTitle}
                </button>

                {m && (
                  <p className="text-xs opacity-75">
                    {formatDate(m.opportunity.dateISO)} · {m.opportunity.venue}, {m.opportunity.city}
                  </p>
                )}

                <div className="text-[11px] font-mono-tabular opacity-75">
                  Pass ID: {ticketCode} · Shared: {reg.sharedFields.name}
                  {reg.sharedFields.email ? ` · ${reg.sharedFields.email}` : ' · Email protected'}
                </div>

                <div className="flex flex-wrap gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => downloadTicketReceipt(reg)}
                    className="aurora-cta-bg min-h-[36px] inline-flex items-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-white"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Ticket Pass</span>
                  </button>
                  {m && (
                    <button
                      type="button"
                      onClick={() => {
                        play('save');
                        downloadOpportunityICS(m.opportunity);
                      }}
                      className="min-h-[36px] rounded-xl border border-slate-900/15 px-3 text-xs font-semibold dark:border-white/15"
                    >
                      Add .ics
                    </button>
                  )}
                  {allowCancel && (
                    <button
                      type="button"
                      onClick={() => {
                        play('delete');
                        onCancelRegistration(reg.id);
                      }}
                      className="min-h-[36px] inline-flex items-center gap-1 rounded-xl bg-rose-500/15 px-3 text-xs font-semibold text-rose-500 hover:bg-rose-500 hover:text-white transition"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Cancel RSVP</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="flex flex-col items-center justify-center shrink-0">
                <QrCodeSvg value={`LAUNCHPAD:${ticketCode}:${reg.opportunityId}`} size={86} />
                <span className="mt-1 font-mono-tabular text-[10px] opacity-65">{ticketCode}</span>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="space-y-6 pb-10">
      <div className="glass-surface rounded-3xl border border-slate-200/90 bg-white/85 p-5 sm:p-6 dark:border-slate-800/90 dark:bg-slate-900/75 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold flex items-center gap-2">
            <CalendarCheck className="w-6 h-6 text-[#2DD4BF]" />
            <span>My Events & Entry Passes</span>
          </h1>
          <p className="mt-1 text-xs text-slate-900/70 dark:text-[#94A3B8]">
            Verified QR check-in tickets, calendar exports, and RSVP history.
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-slate-900/5 p-1 dark:bg-white/5">
          {(
            [
              { id: 'upcoming', label: `Upcoming (${upcomingRegs.length})` },
              { id: 'past', label: `Past (${pastRegs.length})` },
              { id: 'saved', label: `Saved (${savedMatches.length})` },
              { id: 'cancelled', label: `Cancelled (${cancelledRegs.length})` },
            ] as { id: EventsTab; label: string }[]
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                play('tick');
                setTab(t.id);
              }}
              className={`min-h-[36px] rounded-lg px-3 text-xs font-semibold whitespace-nowrap ${
                tab === t.id ? 'aurora-cta-bg text-white' : 'opacity-75'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'upcoming' && renderRegs(upcomingRegs, 'No upcoming registrations yet — explore your feed!', true)}
      {tab === 'past' && renderRegs(pastRegs, 'No past completed events yet.')}
      {tab === 'cancelled' && renderRegs(cancelledRegs, 'No cancelled registrations.')}
      {tab === 'saved' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {savedMatches.map((m) => (
            <button
              key={m.opportunity.id}
              type="button"
              onClick={() => onSelectOpportunity(m.opportunity.id)}
              className="glass-surface rounded-2xl border border-slate-200/90 bg-white/85 p-4 text-left dark:border-white/10 dark:bg-slate-900/75 hover:border-[#22D3EE]"
            >
              <div className="text-xs font-mono-tabular font-bold text-[#22D3EE]">{m.score}% match</div>
              <div className="mt-1 font-display text-sm font-bold">{m.opportunity.title}</div>
              <div className="mt-1 text-xs opacity-70">
                {formatDate(m.opportunity.dateISO)} · {m.opportunity.city}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
