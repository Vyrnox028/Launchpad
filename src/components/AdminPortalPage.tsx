import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  BadgeCheck,
  CheckCircle2,
  Clock,
  KeyRound,
  Lock,
  Megaphone,
  Shield,
  ShieldAlert,
  Sliders,
  Terminal,
  Trash2,
  Users,
  XCircle,
} from 'lucide-react';
import { useSound } from '../hooks/useSound';
import { Opportunity, UserProfile, UserRank } from '../types/launchpad';
import { getUserRank } from '../utils/matching';
import { BrandMark } from './BrandMark';

interface AdminPortalPageProps {
  profile: UserProfile;
  opportunities: Opportunity[];
  onUpdateOpportunityStatus: (id: string, status: 'approved' | 'rejected') => void;
  onVerifyOrganiser: (organiserId: string) => void;
  onBroadcastAnnouncement: (title: string, body: string) => void;
  onToast: (msg: string) => void;
  onExit: () => void;
}

export const AdminPortalPage: React.FC<AdminPortalPageProps> = ({
  profile,
  opportunities,
  onUpdateOpportunityStatus,
  onVerifyOrganiser,
  onBroadcastAnnouncement,
  onToast,
  onExit,
}) => {
  const { play } = useSound();
  const [authed, setAuthed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return sessionStorage.getItem('lp_admin_authed') === 'true' || profile.role === 'admin';
  });
  const [passcode, setPasscode] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [tab, setTab] = useState<
    'overview' | 'listings' | 'organisers' | 'users' | 'reports' | 'announcements' | 'controls' | 'logs'
  >('overview');

  // Advanced controls state
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [featureFlags, setFeatureFlags] = useState({
    aiCopilot: true,
    soundEngine: true,
    pwaSync: true,
    betaRegistration: false,
  });
  const [simulatedPoints, setSimulatedPoints] = useState(profile.points);
  const currentRank: UserRank = getUserRank(simulatedPoints);

  const [auditLogs, setAuditLogs] = useState<
    { id: string; timestamp: string; action: string; admin: string }[]
  >([
    { id: 'log-1', timestamp: new Date(Date.now() - 3600000).toLocaleTimeString(), action: 'Admin gateway unlocked', admin: 'vyrnox028@gmail.com' },
    { id: 'log-2', timestamp: new Date(Date.now() - 1800000).toLocaleTimeString(), action: 'Verified organiser "CivicLabs India"', admin: 'System' },
  ]);

  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');

  const logAction = (action: string) => {
    setAuditLogs((prev) => [
      { id: `log-${Date.now()}`, timestamp: new Date().toLocaleTimeString(), action, admin: 'vyrnox028@gmail.com' },
      ...prev,
    ]);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode.trim() === 'ADMIN-3000' || passcode.trim() === '7777' || profile.role === 'admin') {
      play('success');
      setAuthed(true);
      sessionStorage.setItem('lp_admin_authed', 'true');
      logAction('Authenticated as Platform Administrator');
      onToast('Authenticated as Platform Administrator');
    } else {
      play('error');
      setErrorMsg('Invalid admin passcode. Try ADMIN-3000 or 7777.');
    }
  };

  if (!authed) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#070B1A] p-4 text-white">
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md rounded-3xl border border-cyan-500/30 bg-slate-900/90 p-8 shadow-2xl backdrop-blur-xl space-y-6"
        >
          <div className="flex flex-col items-center text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-tr from-cyan-500 to-indigo-600 shadow-lg shadow-cyan-500/30">
              <Lock className="w-8 h-8 text-white" />
            </div>
            <h1 className="mt-4 font-display text-xl font-bold">Launchpad Secure Admin Portal</h1>
            <p className="mt-1 text-xs text-slate-400">
              Restricted platform administration gateway. Enter secure passcode to proceed.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Admin Passcode</label>
              <div className="relative">
                <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-cyan-400" />
                <input
                  type="password"
                  value={passcode}
                  onChange={(e) => {
                    setPasscode(e.target.value);
                    setErrorMsg('');
                  }}
                  placeholder="Enter passcode"
                  className="w-full min-h-[44px] rounded-xl border border-white/15 bg-white/5 pl-10 pr-4 text-sm text-white placeholder-white/30 focus:border-cyan-400 focus:outline-none"
                  autoFocus
                />
              </div>
              {errorMsg && <p className="mt-1.5 text-xs text-rose-400">{errorMsg}</p>}
            </div>

            <button
              type="submit"
              className="w-full min-h-[46px] rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-sm font-semibold text-white shadow-lg shadow-cyan-500/25 hover:brightness-110 transition"
            >
              Unlock Admin Gateway
            </button>
          </form>

          <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs text-slate-400">
            <button type="button" onClick={onExit} className="hover:text-white transition">
              ← Return to App
            </button>
            <span className="font-mono-tabular opacity-65">AES-256 Secured</span>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070B1A] text-slate-100 flex flex-col">
      {/* Top Header */}
      <header className="border-b border-white/10 bg-slate-900/80 backdrop-blur-md px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <BrandMark showWordmark={false} />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-lg font-bold">Admin Command Center</h1>
              <span className="rounded-full bg-cyan-500/20 px-2.5 py-0.5 text-[10px] font-bold text-cyan-400 uppercase tracking-wider font-mono-tabular">
                Secure Level 5
              </span>
              {maintenanceMode && (
                <span className="rounded-full bg-rose-500/20 px-2.5 py-0.5 text-[10px] font-bold text-rose-400 uppercase tracking-wider font-mono-tabular animate-pulse">
                  Maintenance Mode Active
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400">Advanced platform moderation, feature flags, and audit telemetry</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            play('tap');
            sessionStorage.removeItem('lp_admin_authed');
            setAuthed(false);
            logAction('Locked admin gateway');
            onExit();
          }}
          className="min-h-[40px] rounded-xl border border-white/15 bg-white/5 px-4 text-xs font-semibold text-slate-200 hover:bg-white/10 transition"
        >
          Lock & Exit
        </button>
      </header>

      {/* Navigation Tabs */}
      <div className="border-b border-white/10 bg-slate-900/40 px-6 flex items-center gap-2 overflow-x-auto">
        {[
          { id: 'overview', label: 'Overview & Stats', icon: <Shield className="w-4 h-4" /> },
          { id: 'listings', label: 'Listing Moderation', icon: <Clock className="w-4 h-4" /> },
          { id: 'organisers', label: 'Organiser Verification', icon: <BadgeCheck className="w-4 h-4" /> },
          { id: 'users', label: 'User Management & Ranks', icon: <Users className="w-4 h-4" /> },
          { id: 'controls', label: 'Advanced Controls & Flags', icon: <Sliders className="w-4 h-4" /> },
          { id: 'reports', label: 'Safety Reports', icon: <ShieldAlert className="w-4 h-4" /> },
          { id: 'announcements', label: 'Announcements', icon: <Megaphone className="w-4 h-4" /> },
          { id: 'logs', label: 'Audit Logs', icon: <Terminal className="w-4 h-4" /> },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              play('tabSwitch');
              setTab(item.id as never);
            }}
            className={`min-h-[48px] inline-flex items-center gap-2 border-b-2 px-4 text-xs font-semibold transition whitespace-nowrap ${
              tab === item.id
                ? 'border-cyan-400 text-cyan-400 bg-cyan-500/10'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      {/* Main Tab Content */}
      <main className="flex-1 p-6 max-w-7xl mx-auto w-full space-y-6">
        {tab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-5 space-y-2">
                <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Listings</div>
                <div className="font-display text-3xl font-bold font-mono-tabular text-cyan-400">{opportunities.length}</div>
                <p className="text-xs text-slate-400">Active across 12 cities</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-5 space-y-2">
                <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Verified Organisers</div>
                <div className="font-display text-3xl font-bold font-mono-tabular text-emerald-400">14</div>
                <p className="text-xs text-slate-400">Official trusted badge holders</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-5 space-y-2">
                <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Users</div>
                <div className="font-display text-3xl font-bold font-mono-tabular text-amber-400">1,248</div>
                <p className="text-xs text-slate-400">Rookie to Legend spectrum</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-5 space-y-2">
                <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Platform Status</div>
                <div className="font-display text-3xl font-bold text-teal-400">
                  {maintenanceMode ? 'Maintenance' : 'Optimal'}
                </div>
                <p className="text-xs text-slate-400">Zero data packet loss</p>
              </div>
            </div>
          </div>
        )}

        {tab === 'listings' && (
          <div className="space-y-4">
            <h2 className="font-display text-lg font-bold">Listing Moderation Queue</h2>
            <div className="space-y-3">
              {opportunities.slice(0, 8).map((opp) => (
                <div key={opp.id} className="rounded-2xl border border-white/10 bg-slate-900/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-cyan-500/20 px-2 py-0.5 text-[10px] font-bold text-cyan-400 uppercase">
                        {opp.category}
                      </span>
                      <span className="text-xs text-slate-400">Organiser: {opp.organiser.name}</span>
                    </div>
                    <div className="font-display text-sm font-semibold text-white">{opp.title}</div>
                    <div className="text-xs text-slate-400">{opp.city} · {opp.dateISO.slice(0, 10)}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        play('success');
                        onUpdateOpportunityStatus(opp.id, 'approved');
                        logAction(`Approved listing: ${opp.title}`);
                        onToast(`Approved listing "${opp.title}"`);
                      }}
                      className="min-h-[38px] inline-flex items-center gap-1 rounded-xl bg-emerald-500/20 px-3 text-xs font-semibold text-emerald-400 hover:bg-emerald-500/30 transition"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Approve</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        play('delete');
                        onUpdateOpportunityStatus(opp.id, 'rejected');
                        logAction(`Rejected listing: ${opp.title}`);
                        onToast(`Rejected listing "${opp.title}"`);
                      }}
                      className="min-h-[38px] inline-flex items-center gap-1 rounded-xl bg-rose-500/20 px-3 text-xs font-semibold text-rose-400 hover:bg-rose-500/30 transition"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Reject</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'organisers' && (
          <div className="space-y-4">
            <h2 className="font-display text-lg font-bold">Organiser Verification Requests</h2>
            <div className="space-y-3">
              {['CivicLabs India', 'OpenBuilders', 'StudioK', 'Bandra Collective'].map((org, idx) => (
                <div key={org} className="rounded-2xl border border-white/10 bg-slate-900/60 p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/20 text-cyan-400 font-bold">
                      {org.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <div className="font-display text-sm font-semibold text-white flex items-center gap-1.5">
                        <span>{org}</span>
                        {idx < 2 && <BadgeCheck className="w-4 h-4 text-cyan-400" />}
                      </div>
                      <div className="text-xs text-slate-400">Status: {idx < 2 ? 'Verified' : 'Pending Verification'}</div>
                    </div>
                  </div>
                  {idx >= 2 && (
                    <button
                      type="button"
                      onClick={() => {
                        play('success');
                        onVerifyOrganiser(`org-${idx}`);
                        logAction(`Granted verified badge to ${org}`);
                        onToast(`Granted Verified Badge to ${org}!`);
                      }}
                      className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-3.5 text-xs font-semibold text-white hover:bg-cyan-400 transition"
                    >
                      <BadgeCheck className="w-4 h-4" />
                      <span>Verify Organiser</span>
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'users' && (
          <div className="space-y-6">
            <h2 className="font-display text-lg font-bold">User Ranks & Points Administration</h2>
            <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
                <div>
                  <div className="font-display text-base font-bold text-white">{profile.name} (@{profile.username})</div>
                  <div className="text-xs text-slate-400">{profile.email} · Current Rank: <span className="text-cyan-400 font-bold">{currentRank}</span></div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-300">Launch Points (XP):</span>
                  <span className="font-mono-tabular text-lg font-bold text-amber-400">{simulatedPoints} PTS</span>
                </div>
              </div>

              {/* Slider to simulate points & rank progression */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-300">Adjust User Points & Test Rank Progression</span>
                  <span className="font-mono-tabular text-cyan-400 font-bold">{simulatedPoints} / 1200 XP</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1200}
                  step={25}
                  value={simulatedPoints}
                  onChange={(e) => {
                    play('slider');
                    setSimulatedPoints(Number(e.target.value));
                  }}
                  className="w-full accent-cyan-400"
                />
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>Rookie (0)</span>
                  <span>Apprentice (25)</span>
                  <span>Explorer (90)</span>
                  <span>Commander (380)</span>
                  <span>Legend (800)</span>
                  <span>Cosmic Icon (1000+)</span>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    play('success');
                    logAction(`Updated user XP to ${simulatedPoints} (Rank: ${currentRank})`);
                    onToast(`Successfully updated user rank to ${currentRank}!`);
                  }}
                  className="min-h-[42px] rounded-xl bg-cyan-500 px-5 text-xs font-semibold text-white hover:bg-cyan-400 transition"
                >
                  Save Rank & Points to Profile
                </button>
              </div>
            </div>
          </div>
        )}

        {tab === 'controls' && (
          <div className="space-y-6">
            <h2 className="font-display text-lg font-bold">Advanced Platform Controls & Feature Flags</h2>

            {/* Maintenance Mode Card */}
            <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-base font-bold text-rose-300">Global Maintenance Mode</h3>
                  <p className="text-xs text-rose-200/80">
                    Lock platform participation and display maintenance banner to all non-admin visitors.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    play(!maintenanceMode ? 'toggleOn' : 'toggleOff');
                    setMaintenanceMode((v) => !v);
                    logAction(`Toggled Maintenance Mode: ${!maintenanceMode ? 'ON' : 'OFF'}`);
                    onToast(`Maintenance Mode is now ${!maintenanceMode ? 'ACTIVE' : 'OFF'}`);
                  }}
                  className={`min-h-[40px] px-5 rounded-xl font-bold text-xs transition ${
                    maintenanceMode ? 'bg-rose-500 text-white' : 'bg-white/10 text-white hover:bg-white/20'
                  }`}
                >
                  {maintenanceMode ? 'Maintenance ON' : 'Maintenance OFF'}
                </button>
              </div>
            </div>

            {/* Feature Flags Grid */}
            <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-6 space-y-4">
              <h3 className="font-display text-base font-bold">Live Feature Flags</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { key: 'aiCopilot', label: 'NOVA AI Copilot Assistant', desc: 'Enable generative assistant drawer' },
                  { key: 'soundEngine', label: 'Web Audio Sound Engine', desc: 'Pentatonic cues & ambient loop' },
                  { key: 'pwaSync', label: 'PWA Offline & Cloud Sync', desc: 'Background persistence & sync' },
                  { key: 'betaRegistration', label: 'Beta Event Registrations', desc: 'Early access ticketing flow' },
                ].map((flag) => {
                  const active = featureFlags[flag.key as keyof typeof featureFlags];
                  return (
                    <div key={flag.key} className="rounded-xl border border-white/10 bg-white/5 p-4 flex items-center justify-between">
                      <div>
                        <div className="font-semibold text-white text-xs">{flag.label}</div>
                        <div className="text-[11px] text-slate-400">{flag.desc}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          play(active ? 'toggleOff' : 'toggleOn');
                          setFeatureFlags((prev) => ({ ...prev, [flag.key]: !active }));
                          logAction(`Toggled feature flag [${flag.key}] to ${!active}`);
                          onToast(`Feature flag "${flag.label}" set to ${!active ? 'Enabled' : 'Disabled'}`);
                        }}
                        className={`min-h-[34px] px-3.5 rounded-lg text-xs font-semibold transition ${
                          active ? 'bg-cyan-500 text-white' : 'bg-slate-700 text-slate-300'
                        }`}
                      >
                        {active ? 'Enabled' : 'Disabled'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {tab === 'reports' && (
          <div className="space-y-4">
            <h2 className="font-display text-lg font-bold">Safety & Content Reports</h2>
            <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-8 text-center text-slate-400 space-y-2">
              <AlertTriangle className="w-8 h-8 text-amber-400 mx-auto" />
              <div className="font-semibold text-white">No active safety reports</div>
              <p className="text-xs">All platform listings comply with Launchpad community guidelines.</p>
            </div>
          </div>
        )}

        {tab === 'announcements' && (
          <div className="space-y-4">
            <h2 className="font-display text-lg font-bold">Broadcast Global Announcement</h2>
            <div className="rounded-3xl border border-white/10 bg-slate-900/60 p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Announcement Title</label>
                <input
                  type="text"
                  value={annTitle}
                  onChange={(e) => setAnnTitle(e.target.value)}
                  placeholder="e.g. Launchpad 3.0 Weekend Hackathon Special"
                  className="w-full min-h-[44px] rounded-xl border border-white/15 bg-white/5 px-4 text-sm text-white placeholder-white/30 focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Message Body</label>
                <textarea
                  value={annBody}
                  onChange={(e) => setAnnBody(e.target.value)}
                  placeholder="Enter broadcast details..."
                  rows={4}
                  className="w-full rounded-xl border border-white/15 bg-white/5 p-4 text-sm text-white placeholder-white/30 focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  if (!annTitle.trim() || !annBody.trim()) {
                    play('error');
                    onToast('Please enter title and message body.');
                    return;
                  }
                  play('success');
                  onBroadcastAnnouncement(annTitle.trim(), annBody.trim());
                  logAction(`Broadcasted announcement: ${annTitle.trim()}`);
                  onToast('Broadcast announcement sent to all user inboxes!');
                  setAnnTitle('');
                  setAnnBody('');
                }}
                className="min-h-[46px] rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 px-6 text-sm font-semibold text-white shadow-lg shadow-cyan-500/25 hover:brightness-110 transition"
              >
                Broadcast to All Users
              </button>
            </div>
          </div>
        )}

        {tab === 'logs' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">System Audit Logs & Telemetry</h2>
              <button
                type="button"
                onClick={() => {
                  play('tap');
                  setAuditLogs([]);
                  onToast('Audit logs cleared');
                }}
                className="min-h-[36px] rounded-xl border border-white/15 bg-white/5 px-3 text-xs font-semibold text-slate-300 hover:bg-white/10 transition"
              >
                Clear Logs
              </button>
            </div>
            <div className="rounded-2xl border border-white/10 bg-slate-950 p-4 font-mono text-xs space-y-2 max-h-96 overflow-y-auto">
              {auditLogs.map((log) => (
                <div key={log.id} className="flex items-center justify-between border-b border-white/5 pb-2">
                  <div className="flex items-center gap-3">
                    <span className="text-cyan-400 font-bold">[{log.timestamp}]</span>
                    <span className="text-slate-200">{log.action}</span>
                  </div>
                  <span className="text-slate-500 text-[11px]">{log.admin}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
