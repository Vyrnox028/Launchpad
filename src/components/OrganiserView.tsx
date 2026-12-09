import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  BadgeCheck,
  CheckCircle2,
  Clock,
  Eye,
  Lock,
  PlusCircle,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { CITIES, EVENT_TYPES, INTEREST_CATEGORIES } from '../data/categories';
import { t } from '../i18n/translations';
import {
  EventMode,
  EventType,
  InterestCategory,
  LanguageCode,
  Opportunity,
  RegistrationRecord,
} from '../types/launchpad';

interface OrganiserViewProps {
  opportunities: Opportunity[];
  registrations: RegistrationRecord[];
  language: LanguageCode;
  onCreateOpportunity: (opp: Opportunity) => void;
  onVerifyCustomOrganiser: (oppId: string) => void;
  onSelectOpportunity: (id: string) => void;
}

export const OrganiserView: React.FC<OrganiserViewProps> = ({
  opportunities,
  registrations,
  language,
  onCreateOpportunity,
  onVerifyCustomOrganiser,
  onSelectOpportunity,
}) => {
  const [showForm, setShowForm] = useState(false);

  const [orgName, setOrgName] = useState('Aurora Makers Chapter');
  const [orgBio, setOrgBio] = useState(
    'Community-run builder collective hosting weekend design & engineering workshops.'
  );
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<InterestCategory>('Tech');
  const [eventType, setEventType] = useState<EventType>('workshop');
  const [mode, setMode] = useState<EventMode>('in-person');
  const [city, setCity] = useState('Bengaluru');
  const [venue, setVenue] = useState('');
  const [isFree, setIsFree] = useState(true);
  const [priceLabel, setPriceLabel] = useState('Free');
  const [totalSpots, setTotalSpots] = useState(60);
  const [skillsInput, setSkillsInput] = useState('React, Figma');
  const [summary, setSummary] = useState('');
  const [description, setDescription] = useState('');

  // Organiser's managed listings = user-created listings + 2 sample org listings for rich analytics
  const managedListings = useMemo(() => {
    const userCreated = opportunities.filter((o) => o.isUserCreated);
    const featuredOrg = opportunities.slice(0, 3);
    return [...userCreated, ...featuredOrg];
  }, [opportunities]);

  const chartData = useMemo(() => {
    return managedListings.slice(0, 5).map((opp) => ({
      name: opp.title.length > 16 ? `${opp.title.slice(0, 15)}…` : opp.title,
      Views: opp.viewsCount,
      Registrations: opp.registeredCount,
    }));
  }, [managedListings]);

  const totalViews = managedListings.reduce((acc, o) => acc + o.viewsCount, 0);
  const totalRegs = managedListings.reduce((acc, o) => acc + o.registeredCount, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !summary.trim()) return;

    const cityObj = CITIES.find((c) => c.name === city) || CITIES[0];
    const now = Date.now();
    const opp: Opportunity = {
      id: `opp-custom-${now}`,
      title: title.trim(),
      summary: summary.trim(),
      description: description.trim() || summary.trim(),
      category,
      eventType,
      mode,
      city,
      venue: mode === 'online' ? 'Online Live Session' : venue.trim() || `${city} Community Hub`,
      lat: cityObj.lat,
      lng: cityObj.lng,
      dateISO: new Date(now + 5 * 24 * 3600 * 1000).toISOString(),
      deadlineISO: new Date(now + 3 * 24 * 3600 * 1000).toISOString(),
      postedAtISO: new Date(now).toISOString(),
      isFree,
      priceLabel: isFree ? 'Free' : priceLabel || '₹299',
      requiredSkills: skillsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      requirements: ['Open to curious learners'],
      learningTips: {},
      totalSpots: Math.max(5, totalSpots),
      registeredCount: 1,
      viewsCount: 14,
      beginnerFriendly: true,
      organiser: {
        id: `org-custom-${now}`,
        name: orgName.trim() || 'Community Organiser',
        verified: false,
        verificationStatus: 'pending',
        rating: 5.0,
        pastEventsCount: 1,
        bio: orgBio.trim(),
        city,
      },
      isUserCreated: true,
    };

    onCreateOpportunity(opp);
    setTitle('');
    setSummary('');
    setDescription('');
    setVenue('');
    setShowForm(false);
  };

  return (
    <div className="space-y-7 pb-10">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
            {t(language, 'organiserStudio')}
          </h1>
          <p className="mt-1 text-sm text-slate-900/70 dark:text-[#94A3B8]">
            Only genuine, verified organisers can publish to public feeds. Registrant privacy is enforced automatically.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="aurora-cta-bg min-h-[46px] inline-flex items-center gap-2 rounded-2xl px-5 text-xs font-semibold text-white shadow-md whitespace-nowrap"
        >
          <PlusCircle className="w-4 h-4" />
          <span>{showForm ? 'Close Form' : t(language, 'postOpportunity')}</span>
        </button>
      </div>

      {/* Post Opportunity Form with Verification-Pending Flow */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="glass-surface rounded-3xl border border-[#7C3AED]/30 bg-white/90 p-5 sm:p-7 backdrop-blur-xl dark:border-[#22D3EE]/30 dark:bg-slate-900/70 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              Submit Opportunity for Verification
            </h2>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#CA8A04] dark:text-[#FACC15]">
              <Clock className="w-3.5 h-3.5" />
              New listings enter Verification Pending
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-900/70 dark:text-[#94A3B8]">
                Organiser / Collective Name
              </label>
              <input
                type="text"
                required
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                className="mt-1.5 w-full min-h-[42px] rounded-xl border border-slate-900/15 bg-white px-3 text-sm text-[#0F172A] dark:border-slate-700/90 dark:bg-white/5 dark:text-[#F8FAFC]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-900/70 dark:text-[#94A3B8]">
                Opportunity Title
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Zero-to-Prototype Design Jam"
                className="mt-1.5 w-full min-h-[42px] rounded-xl border border-slate-900/15 bg-white px-3 text-sm text-[#0F172A] dark:border-slate-700/90 dark:bg-white/5 dark:text-[#F8FAFC]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-900/70 dark:text-[#94A3B8]">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as InterestCategory)}
                className="mt-1.5 w-full min-h-[42px] rounded-xl border border-slate-900/15 bg-white px-3 text-sm text-[#0F172A] dark:border-slate-700/90 dark:bg-[#0F172A] dark:text-[#F8FAFC]"
              >
                {INTEREST_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.id}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-900/70 dark:text-[#94A3B8]">
                Format
              </label>
              <select
                value={eventType}
                onChange={(e) => setEventType(e.target.value as EventType)}
                className="mt-1.5 w-full min-h-[42px] rounded-xl border border-slate-900/15 bg-white px-3 text-sm text-[#0F172A] dark:border-slate-700/90 dark:bg-[#0F172A] dark:text-[#F8FAFC]"
              >
                {EVENT_TYPES.map((et) => (
                  <option key={et.id} value={et.id}>
                    {et.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-900/70 dark:text-[#94A3B8]">
                City & Mode
              </label>
              <div className="mt-1.5 flex gap-2">
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="flex-1 min-h-[42px] rounded-xl border border-slate-900/15 bg-white px-3 text-sm text-[#0F172A] dark:border-slate-700/90 dark:bg-[#0F172A] dark:text-[#F8FAFC]"
                >
                  {CITIES.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <select
                  value={mode}
                  onChange={(e) => setMode(e.target.value as EventMode)}
                  className="min-h-[42px] rounded-xl border border-slate-900/15 bg-white px-3 text-sm text-[#0F172A] dark:border-slate-700/90 dark:bg-[#0F172A] dark:text-[#F8FAFC]"
                >
                  <option value="in-person">In-person</option>
                  <option value="online">Online</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-900/70 dark:text-[#94A3B8]">
                Venue / Link Label
              </label>
              <input
                type="text"
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                placeholder={mode === 'online' ? 'Zoom / Live Stream' : 'Koramangala Makerspace'}
                className="mt-1.5 w-full min-h-[42px] rounded-xl border border-slate-900/15 bg-white px-3 text-sm text-[#0F172A] dark:border-slate-700/90 dark:bg-white/5 dark:text-[#F8FAFC]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-900/70 dark:text-[#94A3B8]">
                Required Skills (comma-separated)
              </label>
              <input
                type="text"
                value={skillsInput}
                onChange={(e) => setSkillsInput(e.target.value)}
                className="mt-1.5 w-full min-h-[42px] rounded-xl border border-slate-900/15 bg-white px-3 text-sm text-[#0F172A] dark:border-slate-700/90 dark:bg-white/5 dark:text-[#F8FAFC]"
              />
            </div>

            <div className="flex items-end gap-3">
              <div className="flex-1">
                <label className="block text-xs font-semibold text-slate-900/70 dark:text-[#94A3B8]">
                  Spots
                </label>
                <input
                  type="number"
                  min={5}
                  max={1000}
                  value={totalSpots}
                  onChange={(e) => setTotalSpots(Number(e.target.value))}
                  className="mt-1.5 w-full min-h-[42px] rounded-xl border border-slate-900/15 bg-white px-3 text-sm text-[#0F172A] dark:border-slate-700/90 dark:bg-white/5 dark:text-[#F8FAFC]"
                />
              </div>
              <label className="inline-flex min-h-[42px] items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFree}
                  onChange={(e) => {
                    setIsFree(e.target.checked);
                    if (e.target.checked) setPriceLabel('Free');
                  }}
                  className="h-4 w-4 accent-[#0EA5E9]"
                />
                <span>Free entry</span>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-900/70 dark:text-[#94A3B8]">
              One-line Summary
            </label>
            <input
              type="text"
              required
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="A crisp pitch explaining who should join and what they will build."
              className="mt-1.5 w-full min-h-[42px] rounded-xl border border-slate-900/15 bg-white px-3 text-sm text-[#0F172A] dark:border-slate-700/90 dark:bg-white/5 dark:text-[#F8FAFC]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-900/70 dark:text-[#94A3B8]">
              Full Details & Organiser Bio
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Schedule, mentorship, and what participants walk away with..."
              className="mt-1.5 w-full rounded-xl border border-slate-900/15 bg-white p-3 text-sm text-[#0F172A] dark:border-slate-700/90 dark:bg-white/5 dark:text-[#F8FAFC]"
            />
          </div>

          <button
            type="submit"
            className="aurora-cta-bg min-h-[46px] rounded-xl px-6 text-sm font-semibold text-white shadow-md"
          >
            Submit Listing (Verification Pending)
          </button>
        </form>
      )}

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-surface rounded-2xl border border-slate-200/90 bg-white/85 p-5 dark:border-slate-800/90 dark:bg-slate-900/70">
          <div className="text-xs font-semibold text-slate-900/65 dark:text-[#94A3B8]">
            Active Listings
          </div>
          <div className="mt-1 font-display font-mono-tabular text-3xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
            {managedListings.length}
          </div>
        </div>
        <div className="glass-surface rounded-2xl border border-slate-200/90 bg-white/85 p-5 dark:border-slate-800/90 dark:bg-slate-900/70">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900/65 dark:text-[#94A3B8]">
            <Eye className="w-3.5 h-3.5 text-[#22D3EE]" />
            <span>Total Discovery Views</span>
          </div>
          <div className="mt-1 font-display font-mono-tabular text-3xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
            {totalViews.toLocaleString()}
          </div>
        </div>
        <div className="glass-surface rounded-2xl border border-slate-200/90 bg-white/85 p-5 dark:border-slate-800/90 dark:bg-slate-900/70">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900/65 dark:text-[#94A3B8]">
            <Users className="w-3.5 h-3.5 text-[#2DD4BF]" />
            <span>Total Registrations</span>
          </div>
          <div className="mt-1 font-display font-mono-tabular text-3xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
            {totalRegs.toLocaleString()}
          </div>
        </div>
      </div>

      {/* Recharts Analytics Chart */}
      <section className="glass-surface rounded-3xl border border-slate-200/90 bg-white/85 p-5 sm:p-6 dark:border-slate-800/90 dark:bg-slate-900/70">
        <h2 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
          Views vs. Registrations by Listing
        </h2>
        <div className="mt-4 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 12, left: -12, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(165,180,252,0.15)" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94A3B8' }} />
              <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#070B14',
                  borderColor: 'rgba(255,255,255,0.15)',
                  borderRadius: '12px',
                  color: '#F8FAFC',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="Views" fill="#7C3AED" radius={[6, 6, 0, 0]} />
              <Bar dataKey="Registrations" fill="#2DD4BF" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Posted Listings with Verification Flow */}
      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
          Managed Opportunities
        </h2>
        <div className="space-y-3">
          {managedListings.map((opp) => (
            <div
              key={opp.id}
              className="glass-surface flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white/85 p-4 dark:border-slate-800/90 dark:bg-slate-900/70"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectOpportunity(opp.id)}
                    className="font-display text-base font-bold text-[#0F172A] dark:text-[#F8FAFC] hover:underline text-left"
                  >
                    {opp.title}
                  </button>
                  {opp.organiser.verified ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D9488] dark:text-[#2DD4BF]">
                      <BadgeCheck className="w-4 h-4" />
                      Verified
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#CA8A04] dark:text-[#FACC15]">
                      <ShieldAlert className="w-4 h-4" />
                      Verification Pending
                    </span>
                  )}
                </div>
                <div className="mt-1 text-xs text-slate-900/65 dark:text-[#94A3B8]">
                  {opp.city} · {opp.category} ·{' '}
                  <span className="font-mono-tabular">
                    {opp.registeredCount}/{opp.totalSpots} registered
                  </span>{' '}
                  · <span className="font-mono-tabular">{opp.viewsCount} views</span>
                </div>
              </div>

              {!opp.organiser.verified && (
                <button
                  type="button"
                  onClick={() => onVerifyCustomOrganiser(opp.id)}
                  className="min-h-[40px] shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-[#0D9488] px-3.5 text-xs font-semibold text-white"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Complete Verification</span>
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Consented Registrant View */}
      <section className="glass-surface rounded-3xl border border-slate-200/90 bg-white/85 p-5 sm:p-6 dark:border-slate-800/90 dark:bg-slate-900/70">
        <div className="flex items-center gap-2">
          <Lock className="w-4 h-4 text-[#2DD4BF]" />
          <h2 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
            Consented Registrant Log
          </h2>
        </div>
        <p className="mt-1 text-xs text-slate-900/70 dark:text-[#94A3B8]">
          Fields withheld by participants remain masked here to uphold Privacy by Design.
        </p>

        {registrations.length === 0 ? (
          <p className="mt-4 text-xs text-slate-900/60 dark:text-[#94A3B8]">
            No registrations recorded yet. Register for any opportunity to see the privacy-filtered organiser record appear here.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200/90 text-slate-900/60 dark:border-slate-800/90 dark:text-[#94A3B8]">
                  <th className="py-2 pr-4">Participant</th>
                  <th className="py-2 pr-4">Opportunity</th>
                  <th className="py-2 pr-4">Email</th>
                  <th className="py-2 pr-4">Phone</th>
                  <th className="py-2">Skills Shared</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/10 dark:divide-white/10">
                {registrations.map((reg) => (
                  <tr key={reg.id} className="text-[#0F172A] dark:text-slate-200">
                    <td className="py-2.5 pr-4 font-semibold">
                      <span>{reg.sharedFields.name} ({reg.sharedFields.city})</span>
                      {reg.priorityBoosted && (
                        <span className="ml-2 text-[11px] font-bold text-[#CA8A04] dark:text-[#FACC15]">
                          Priority Pass
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 pr-4">{reg.opportunityTitle}</td>
                    <td className="py-2.5 pr-4">
                      {reg.sharedFields.email || (
                        <span className="text-slate-900/45 dark:text-[#94A3B8]/60">Withheld by user</span>
                      )}
                    </td>
                    <td className="py-2.5 pr-4">
                      {reg.sharedFields.phone || (
                        <span className="text-slate-900/45 dark:text-[#94A3B8]/60">Withheld by user</span>
                      )}
                    </td>
                    <td className="py-2.5">
                      {reg.sharedFields.skills.length > 0
                        ? reg.sharedFields.skills.join(', ')
                        : 'Withheld'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
