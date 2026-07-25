import React, { useState } from 'react';
import { 
  Users, 
  Building2, 
  Globe2, 
  Calendar, 
  Send, 
  ShieldCheck, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Plus, 
  ChevronRight,
  TrendingUp,
  Compass,
  Target,
  DollarSign,
  Mail,
  CalendarPlus,
  Sparkles,
  Activity,
  AlertTriangle,
  FileText,
  UserPlus,
  Check,
  Zap,
  ArrowRight
} from 'lucide-react';
import { AppStateStore, Executive } from '../types';
import { calculateProfileCompleteness, getContactHealth, RELATIONSHIP_STAGES } from '../lib/contactUtils';

interface DashboardViewProps {
  state: AppStateStore;
  onNavigateToTab: (tabId: string) => void;
  onClearNotification: (id?: string) => void;
  onSelectExecutive?: (exec: Executive) => void;
  onComposeEmail?: (exec: Executive) => void;
  onScheduleMeeting?: (exec: Executive) => void;
}

export default function DashboardView({ 
  state, 
  onNavigateToTab, 
  onClearNotification,
  onSelectExecutive,
  onComposeEmail,
  onScheduleMeeting
}: DashboardViewProps) {
  const [priorityCategory, setPriorityCategory] = useState<'all' | 'followups' | 'meetings' | 'invitations' | 'deals' | 'verifications' | 'recent'>('all');

  // Stats computation
  const totalExecutives = state.executives.length;
  const verifiedCount = state.executives.filter(e => e.contactStatus === 'Verified').length;
  const verifiedPercentage = totalExecutives > 0 ? Math.round((verifiedCount / totalExecutives) * 100) : 0;
  
  const uniqueCompanies = Array.from(new Set(state.executives.map(e => e.company.trim()))).filter(Boolean).length;
  const upcomingEventsCount = state.events.filter(e => e.status === 'Upcoming').length;

  const totalCompletenessScore = state.executives.reduce((acc, exec) => acc + calculateProfileCompleteness(exec), 0);
  const avgCompleteness = totalExecutives > 0 ? Math.round(totalCompletenessScore / totalExecutives) : 0;

  // Commercial Pipeline Stats
  const allOpps = state.executives.flatMap(e => (e.opportunities || []).map(o => ({ ...o, exec: e })));
  const totalPipelineValue = allOpps.reduce((sum, o) => sum + (o.value || 0), 0);
  const highValueDeals = allOpps.filter(o => o.value >= 50000).sort((a, b) => b.value - a.value);

  // Invitation stats
  const invSent = state.invitations.filter(i => i.status === 'Sent').length;
  const invAccepted = state.invitations.filter(i => i.status === 'Accepted' || i.status === 'Attended').length;
  const invPending = state.invitations.filter(i => i.status === 'Pending' || i.status === 'Draft');

  // Priorities Data Sets
  const today = new Date().toISOString().split('T')[0];
  
  // 1. Overdue & Pending Follow-Ups
  const followUpQueue = state.executives
    .filter(e => Boolean(e.followUpDate))
    .sort((a, b) => (a.followUpDate || '').localeCompare(b.followUpDate || ''));

  const overdueFollowUps = followUpQueue.filter(e => e.followUpDate && e.followUpDate < today);

  // 2. Scheduled Meetings / Interactions
  const scheduledMeetings = state.executives.flatMap(e => 
    (e.interactionHistory || [])
      .filter(i => i.type.toLowerCase().includes('meeting') || i.type.toLowerCase().includes('call') || i.type.toLowerCase().includes('briefing'))
      .map(m => ({ ...m, exec: e }))
  ).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  // 3. Verification & Enrichment Tasks
  const unverifiedProfiles = state.executives
    .filter(e => e.contactStatus !== 'Verified' || calculateProfileCompleteness(e) < 75)
    .sort((a, b) => calculateProfileCompleteness(a) - calculateProfileCompleteness(b));

  // 4. Recently Added Executives
  const recentlyAddedExecutives = [...state.executives]
    .sort((a, b) => b.id.localeCompare(a.id))
    .slice(0, 6);

  // Stage Breakdown
  const stageCounts: Record<string, number> = {};
  RELATIONSHIP_STAGES.forEach(st => { stageCounts[st] = 0; });
  state.executives.forEach(exec => {
    const st = exec.relationshipStage || 'New Contact';
    if (stageCounts[st] !== undefined) stageCounts[st]++;
    else stageCounts['New Contact'] = (stageCounts['New Contact'] || 0) + 1;
  });

  return (
    <div className="space-y-8 animate-[fadeIn_0.4s_ease-out_1]">
      {/* HEADER COMMAND CENTER BANNER */}
      <div className="glass-panel p-6 md:p-8 rounded-2xl border-white/10 relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-2xl">
        <div className="absolute top-[-30%] right-[-10%] w-[350px] h-[350px] rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />
        <div className="space-y-2 max-w-2xl relative z-10">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-cyan-400/10 border border-cyan-400/25 text-cyan-400 text-[10px] font-mono tracking-widest uppercase">
            <Zap className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
            <span>Actionable Executive Command Center</span>
          </div>
          <h2 className="font-display text-2xl md:text-3xl font-extrabold text-white leading-tight">
            DELCA VisionTech <span className="text-cyan-400">Executive Intelligence Hub</span>
          </h2>
          <p className="text-slate-300 text-xs md:text-sm leading-relaxed">
            Central operational hub for managing high-value C-suite relationships, closing active opportunities, clearing pending follow-ups, and managing VIP outreach.
          </p>
        </div>

        {/* QUICK ACTION TOOLBAR */}
        <div className="flex flex-wrap gap-2.5 shrink-0 relative z-10">
          <button 
            onClick={() => onNavigateToTab('executives')}
            className="px-3.5 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-navy-950 font-display font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-cyan-500/20 transition-all flex items-center space-x-1.5"
          >
            <Users className="w-4 h-4" />
            <span>Executive Workspace</span>
          </button>

          <button 
            onClick={() => onNavigateToTab('opportunities')}
            className="px-3.5 py-2.5 bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/30 text-emerald-300 font-display font-semibold text-xs uppercase tracking-wider rounded-xl transition-all flex items-center space-x-1.5"
          >
            <DollarSign className="w-4 h-4 text-emerald-400" />
            <span>Kanban Pipeline</span>
          </button>

          <button 
            onClick={() => onNavigateToTab('matching')}
            className="px-3.5 py-2.5 border border-cyan-400/30 hover:border-cyan-400 bg-white/5 hover:bg-cyan-500/10 text-cyan-300 font-display font-semibold text-xs uppercase tracking-wider rounded-xl transition-all flex items-center space-x-1.5"
          >
            <Compass className="w-4 h-4 text-cyan-400" />
            <span>Executive Matcher</span>
          </button>
        </div>
      </div>

      {/* TODAY'S PRIORITIES PANEL - CENTRAL ACTION HUB */}
      <div className="glass-panel p-6 rounded-2xl border-cyan-500/30 shadow-2xl space-y-6 bg-gradient-to-br from-navy-900/90 via-slate-900/80 to-navy-950">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-cyan-500/20 border border-cyan-500/30 text-cyan-400">
              <Zap className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-display font-extrabold text-xl text-white">Today's Business Priorities</h3>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-cyan-400/20 text-cyan-300 border border-cyan-400/30 font-bold">
                  {overdueFollowUps.length + invPending.length + unverifiedProfiles.length} Urgent Items
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">Direct action workspace — click any item to engage or navigate immediately</p>
            </div>
          </div>

          {/* PRIORITY FILTER PILLS */}
          <div className="flex flex-wrap items-center gap-1.5 bg-navy-950 p-1 rounded-xl border border-white/10 text-xs font-mono">
            <button
              onClick={() => setPriorityCategory('all')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                priorityCategory === 'all' ? 'bg-cyan-500 text-navy-950 font-extrabold shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              All Priorities
            </button>
            <button
              onClick={() => setPriorityCategory('followups')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                priorityCategory === 'followups' ? 'bg-rose-500/30 text-rose-300 border border-rose-500/40 font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              Follow-Ups ({followUpQueue.length})
            </button>
            <button
              onClick={() => setPriorityCategory('meetings')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                priorityCategory === 'meetings' ? 'bg-purple-500/30 text-purple-300 border border-purple-500/40 font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              Meetings ({scheduledMeetings.length})
            </button>
            <button
              onClick={() => setPriorityCategory('invitations')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                priorityCategory === 'invitations' ? 'bg-indigo-500/30 text-indigo-300 border border-indigo-500/40 font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              RSVPs ({invPending.length})
            </button>
            <button
              onClick={() => setPriorityCategory('deals')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                priorityCategory === 'deals' ? 'bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              Deals ({highValueDeals.length})
            </button>
            <button
              onClick={() => setPriorityCategory('verifications')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                priorityCategory === 'verifications' ? 'bg-amber-500/30 text-amber-300 border border-amber-500/40 font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              Data Verification ({unverifiedProfiles.length})
            </button>
          </div>
        </div>

        {/* PRIORITY ACTION CARDS GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* SECTION 1: OVERDUE & SCHEDULED FOLLOW-UPS */}
          {(priorityCategory === 'all' || priorityCategory === 'followups') && (
            <div className="p-4 rounded-xl bg-navy-950/80 border border-white/10 space-y-3 hover:border-cyan-500/30 transition-all flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <div className="flex items-center space-x-2 text-rose-400 font-bold text-xs font-mono">
                    <Clock className="w-4 h-4" />
                    <span>Overdue & Pending Follow-Ups</span>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-rose-500/20 text-rose-300 font-bold">
                    {followUpQueue.length} Active
                  </span>
                </div>

                <div className="mt-3 space-y-2.5">
                  {followUpQueue.slice(0, 3).map(exec => {
                    const isOverdue = exec.followUpDate && exec.followUpDate < today;
                    return (
                      <div 
                        key={exec.id} 
                        className="p-2.5 rounded-lg bg-white/5 border border-white/5 hover:border-cyan-400/40 transition-all space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <button 
                            onClick={() => onSelectExecutive && onSelectExecutive(exec)}
                            className="font-bold text-xs text-white hover:text-cyan-300 truncate text-left max-w-[180px]"
                          >
                            {exec.fullName}
                          </button>
                          <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded ${isOverdue ? 'bg-rose-500/20 text-rose-300' : 'bg-amber-500/20 text-amber-300'}`}>
                            {isOverdue ? 'OVERDUE' : exec.followUpDate}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 truncate">{exec.position} • {exec.company}</p>

                        <div className="flex items-center space-x-2 pt-1 border-t border-white/5">
                          {onComposeEmail && (
                            <button
                              onClick={() => onComposeEmail(exec)}
                              className="px-2.5 py-1 rounded bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 text-[10px] font-bold font-mono flex items-center space-x-1"
                            >
                              <Mail className="w-3 h-3" />
                              <span>Email</span>
                            </button>
                          )}
                          {onScheduleMeeting && (
                            <button
                              onClick={() => onScheduleMeeting(exec)}
                              className="px-2.5 py-1 rounded bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 text-[10px] font-bold font-mono flex items-center space-x-1"
                            >
                              <CalendarPlus className="w-3 h-3" />
                              <span>Meeting</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <button
                onClick={() => onNavigateToTab('executives')}
                className="w-full mt-3 py-2 bg-white/5 hover:bg-white/10 text-cyan-300 font-mono text-[11px] rounded-lg text-center flex items-center justify-center space-x-1 border border-white/5"
              >
                <span>View Executive Directory ({totalExecutives})</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          )}

          {/* SECTION 2: SCHEDULED MEETINGS & BRIEFINGS */}
          {(priorityCategory === 'all' || priorityCategory === 'meetings') && (
            <div className="p-4 rounded-xl bg-navy-950/80 border border-white/10 space-y-3 hover:border-purple-500/30 transition-all flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <div className="flex items-center space-x-2 text-purple-400 font-bold text-xs font-mono">
                    <Calendar className="w-4 h-4" />
                    <span>Executive Briefings & Meetings</span>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-purple-500/20 text-purple-300 font-bold">
                    {scheduledMeetings.length} Scheduled
                  </span>
                </div>

                <div className="mt-3 space-y-2.5">
                  {scheduledMeetings.slice(0, 3).map(meet => (
                    <div 
                      key={meet.id}
                      className="p-2.5 rounded-lg bg-white/5 border border-white/5 hover:border-purple-400/40 transition-all space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <button 
                          onClick={() => onSelectExecutive && onSelectExecutive(meet.exec)}
                          className="font-bold text-xs text-white hover:text-purple-300 truncate text-left max-w-[180px]"
                        >
                          {meet.exec.fullName}
                        </button>
                        <span className="text-[9px] font-mono text-purple-300">{new Date(meet.timestamp).toLocaleDateString()}</span>
                      </div>
                      <p className="text-[11px] text-slate-300 line-clamp-1">{meet.type}: {meet.content}</p>
                      
                      <div className="pt-1 flex justify-end">
                        <button
                          onClick={() => onSelectExecutive && onSelectExecutive(meet.exec)}
                          className="text-[10px] font-mono text-cyan-400 hover:underline flex items-center space-x-1"
                        >
                          <span>Generate Executive Portfolio</span>
                          <ChevronRight className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={() => onNavigateToTab('events')}
                className="w-full mt-3 py-2 bg-white/5 hover:bg-white/10 text-purple-300 font-mono text-[11px] rounded-lg text-center flex items-center justify-center space-x-1 border border-white/5"
              >
                <span>Open Calendar & Event Scheduler</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          )}

          {/* SECTION 3: PENDING VIP INVITATIONS & RSVPs */}
          {(priorityCategory === 'all' || priorityCategory === 'invitations') && (
            <div className="p-4 rounded-xl bg-navy-950/80 border border-white/10 space-y-3 hover:border-indigo-500/30 transition-all flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <div className="flex items-center space-x-2 text-indigo-400 font-bold text-xs font-mono">
                    <Send className="w-4 h-4" />
                    <span>Pending Invitations & RSVPs</span>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-indigo-500/20 text-indigo-300 font-bold">
                    {invPending.length} Pending
                  </span>
                </div>

                <div className="mt-3 space-y-2.5">
                  {invPending.length === 0 ? (
                    <p className="text-slate-500 text-xs italic py-4 font-mono text-center">No pending invitation RSVPs.</p>
                  ) : (
                    invPending.slice(0, 3).map(inv => {
                      const targetExec = state.executives.find(e => e.id === inv.executiveId);
                      const targetEvt = state.events.find(e => e.id === inv.eventId);
                      return (
                        <div key={inv.id} className="p-2.5 rounded-lg bg-white/5 border border-white/5 space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-white truncate">{targetExec?.fullName || 'VIP Guest'}</span>
                            <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300">{inv.status}</span>
                          </div>
                          <p className="text-[11px] text-slate-400 truncate">Event: {targetEvt?.name || 'VIP Summit'}</p>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              <button
                onClick={() => onNavigateToTab('invitations')}
                className="w-full mt-3 py-2 bg-white/5 hover:bg-white/10 text-indigo-300 font-mono text-[11px] rounded-lg text-center flex items-center justify-center space-x-1 border border-white/5"
              >
                <span>Manage VIP Outreach Workspace</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          )}

          {/* SECTION 4: ACTIVE BUSINESS OPPORTUNITIES */}
          {(priorityCategory === 'all' || priorityCategory === 'deals') && (
            <div className="p-4 rounded-xl bg-navy-950/80 border border-white/10 space-y-3 hover:border-emerald-500/30 transition-all flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <div className="flex items-center space-x-2 text-emerald-400 font-bold text-xs font-mono">
                    <DollarSign className="w-4 h-4" />
                    <span>High-Value Business Deals</span>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/20 text-emerald-300 font-bold">
                    ${(totalPipelineValue / 1000).toFixed(0)}k Pipeline
                  </span>
                </div>

                <div className="mt-3 space-y-2.5">
                  {highValueDeals.slice(0, 3).map(opp => (
                    <div 
                      key={opp.id}
                      className="p-2.5 rounded-lg bg-white/5 border border-white/5 hover:border-emerald-400/40 transition-all space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-white truncate max-w-[170px]">{opp.title}</span>
                        <span className="text-xs font-bold font-mono text-emerald-400">${opp.value.toLocaleString()}</span>
                      </div>
                      <p className="text-[11px] text-slate-400 truncate">{opp.exec.fullName} ({opp.exec.company}) • Stage: <strong className="text-cyan-300">{opp.stage}</strong></p>
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={() => onNavigateToTab('opportunities')}
                className="w-full mt-3 py-2 bg-white/5 hover:bg-white/10 text-emerald-300 font-mono text-[11px] rounded-lg text-center flex items-center justify-center space-x-1 border border-white/5"
              >
                <span>Open Commercial Kanban Board</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          )}

          {/* SECTION 5: PROFILE VERIFICATION & DATA ENRICHMENT */}
          {(priorityCategory === 'all' || priorityCategory === 'verifications') && (
            <div className="p-4 rounded-xl bg-navy-950/80 border border-white/10 space-y-3 hover:border-amber-500/30 transition-all flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <div className="flex items-center space-x-2 text-amber-400 font-bold text-xs font-mono">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Data Verification & Enrichment</span>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-amber-500/20 text-amber-300 font-bold">
                    {unverifiedProfiles.length} Incomplete
                  </span>
                </div>

                <div className="mt-3 space-y-2.5">
                  {unverifiedProfiles.slice(0, 3).map(exec => {
                    const completeness = calculateProfileCompleteness(exec);
                    return (
                      <div 
                        key={exec.id}
                        className="p-2.5 rounded-lg bg-white/5 border border-white/5 hover:border-amber-400/40 transition-all space-y-1.5"
                      >
                        <div className="flex items-center justify-between">
                          <button 
                            onClick={() => onSelectExecutive && onSelectExecutive(exec)}
                            className="font-bold text-xs text-white hover:text-amber-300 truncate text-left max-w-[180px]"
                          >
                            {exec.fullName}
                          </button>
                          <span className="text-[9px] font-mono text-amber-300">{completeness}% Complete</span>
                        </div>
                        <p className="text-[11px] text-slate-400 truncate">{exec.company} • Status: {exec.contactStatus}</p>

                        <div className="pt-1 flex justify-end">
                          <button
                            onClick={() => onSelectExecutive && onSelectExecutive(exec)}
                            className="text-[10px] font-mono text-amber-300 hover:underline flex items-center space-x-1"
                          >
                            <span>Enrich Executive Profile</span>
                            <ChevronRight className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <button
                onClick={() => onNavigateToTab('executives')}
                className="w-full mt-3 py-2 bg-white/5 hover:bg-white/10 text-amber-300 font-mono text-[11px] rounded-lg text-center flex items-center justify-center space-x-1 border border-white/5"
              >
                <span>Review Unverified Records</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          )}

          {/* SECTION 6: RECENTLY ONBOARDED EXECUTIVES */}
          {(priorityCategory === 'all' || priorityCategory === 'recent') && (
            <div className="p-4 rounded-xl bg-navy-950/80 border border-white/10 space-y-3 hover:border-cyan-500/30 transition-all flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <div className="flex items-center space-x-2 text-cyan-400 font-bold text-xs font-mono">
                    <UserPlus className="w-4 h-4" />
                    <span>Recently Added C-Suite Contacts</span>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-cyan-500/20 text-cyan-300 font-bold">
                    New Additions
                  </span>
                </div>

                <div className="mt-3 space-y-2.5">
                  {recentlyAddedExecutives.slice(0, 3).map(exec => (
                    <div 
                      key={exec.id}
                      className="p-2.5 rounded-lg bg-white/5 border border-white/5 hover:border-cyan-400/40 transition-all space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <button 
                          onClick={() => onSelectExecutive && onSelectExecutive(exec)}
                          className="font-bold text-xs text-white hover:text-cyan-300 truncate text-left max-w-[180px]"
                        >
                          {exec.fullName}
                        </button>
                        <span className="text-[9px] font-mono text-slate-400">{exec.country}</span>
                      </div>
                      <p className="text-[11px] text-slate-400 truncate">{exec.position} • {exec.company}</p>
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={() => onNavigateToTab('executives')}
                className="w-full mt-3 py-2 bg-white/5 hover:bg-white/10 text-cyan-300 font-mono text-[11px] rounded-lg text-center flex items-center justify-center space-x-1 border border-white/5"
              >
                <span>Full Executive Directory</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* INTERACTIVE KPI COMMAND CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {/* Total Executives */}
        <div 
          onClick={() => onNavigateToTab('executives')}
          className="glass-panel p-5 rounded-xl border-white/10 hover:border-cyan-400/40 transition-all cursor-pointer group"
        >
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400">Verified Contacts</span>
            <Users className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="mt-3">
            <div className="text-2xl font-display font-extrabold text-white group-hover:text-cyan-400 transition-colors">{totalExecutives}</div>
            <div className="text-[9px] text-emerald-400 font-mono mt-0.5">{verifiedPercentage}% Verified</div>
          </div>
        </div>

        {/* Commercial Pipeline Value */}
        <div 
          onClick={() => onNavigateToTab('opportunities')}
          className="glass-panel p-5 rounded-xl border-white/10 hover:border-emerald-400/40 transition-all cursor-pointer group"
        >
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400">Total Deals</span>
            <DollarSign className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="mt-3">
            <div className="text-2xl font-display font-extrabold text-emerald-400">${(totalPipelineValue / 1000).toFixed(0)}k</div>
            <div className="text-[9px] text-slate-400 font-mono mt-0.5">{allOpps.length} Opportunities</div>
          </div>
        </div>

        {/* Corporate Accounts */}
        <div 
          onClick={() => onNavigateToTab('companies')}
          className="glass-panel p-5 rounded-xl border-white/10 hover:border-sky-400/40 transition-all cursor-pointer group"
        >
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400">Companies</span>
            <Building2 className="w-4 h-4 text-sky-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="mt-3">
            <div className="text-2xl font-display font-extrabold text-white group-hover:text-sky-300 transition-colors">{uniqueCompanies}</div>
            <div className="text-[9px] text-slate-400 font-mono mt-0.5">Corporate Accounts</div>
          </div>
        </div>

        {/* Profile Quality */}
        <div 
          onClick={() => onNavigateToTab('executives')}
          className="glass-panel p-5 rounded-xl border-white/10 hover:border-amber-400/40 transition-all cursor-pointer group"
        >
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400">Data Quality</span>
            <CheckCircle2 className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="mt-3">
            <div className="text-2xl font-display font-extrabold text-amber-300">{avgCompleteness}%</div>
            <div className="text-[9px] text-slate-400 font-mono mt-0.5">Completeness Score</div>
          </div>
        </div>

        {/* Active Programs */}
        <div 
          onClick={() => onNavigateToTab('events')}
          className="glass-panel p-5 rounded-xl border-white/10 hover:border-indigo-400/40 transition-all cursor-pointer group"
        >
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400">VIP Programs</span>
            <Calendar className="w-4 h-4 text-indigo-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="mt-3">
            <div className="text-2xl font-display font-extrabold text-white group-hover:text-indigo-300 transition-colors">{upcomingEventsCount}</div>
            <div className="text-[9px] text-slate-400 font-mono mt-0.5">Active Events</div>
          </div>
        </div>

        {/* VIP Invitations */}
        <div 
          onClick={() => onNavigateToTab('invitations')}
          className="glass-panel p-5 rounded-xl border-white/10 hover:border-cyan-400/40 transition-all cursor-pointer group"
        >
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400">Invitations</span>
            <Send className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="mt-3">
            <div className="text-2xl font-display font-extrabold text-cyan-400">{invSent}</div>
            <div className="text-[9px] text-slate-400 font-mono mt-0.5">{invAccepted} Accepted</div>
          </div>
        </div>
      </div>

      {/* RELATIONSHIP FUNNEL */}
      <div className="glass-panel p-6 rounded-2xl border-white/10 space-y-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center space-x-2">
            <TrendingUp className="w-5 h-5 text-cyan-400" />
            <h3 className="font-display font-bold text-base text-white">Relationship Lifecycle Pipeline</h3>
          </div>
          <button onClick={() => onNavigateToTab('executives')} className="text-xs font-mono text-cyan-400 hover:underline flex items-center space-x-1">
            <span>Manage Lifecycle Stages</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {RELATIONSHIP_STAGES.slice(0, 12).map((stage, idx) => {
            const count = stageCounts[stage] || 0;
            const percentage = totalExecutives > 0 ? Math.round((count / totalExecutives) * 100) : 0;
            return (
              <div 
                key={stage}
                onClick={() => onNavigateToTab('executives')}
                className="p-3.5 rounded-xl bg-navy-900/60 border border-white/5 hover:border-cyan-500/30 cursor-pointer transition-all space-y-2 group"
              >
                <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider truncate" title={stage}>
                  {idx + 1}. {stage}
                </div>
                <div className="text-xl font-bold text-white group-hover:text-cyan-400 transition-colors">
                  {count}
                </div>
                <div className="space-y-1">
                  <div className="w-full bg-navy-950 h-1.5 rounded-full overflow-hidden border border-white/10">
                    <div className="h-full bg-cyan-400 rounded-full" style={{ width: `${Math.max(percentage, 5)}%` }} />
                  </div>
                  <div className="text-[9px] font-mono text-slate-500">{percentage}%</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
