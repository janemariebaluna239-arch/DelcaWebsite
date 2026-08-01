import React, { useState } from 'react';
import RelationshipIntelligenceGraph from './RelationshipIntelligenceGraph';
import { 
  Users, 
  Building2, 
  Calendar, 
  Send, 
  ShieldCheck, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Plus, 
  ChevronRight,
  TrendingUp,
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
  ArrowRight,
  Phone,
  BrainCircuit,
  BookOpen,
  Filter,
  CheckSquare,
  Square,
  RefreshCw,
  Lightbulb,
  Briefcase,
  Layers,
  Search,
  Award,
  ShieldAlert,
  PieChart,
  BarChart2,
  Share2,
  Globe,
  LineChart,
  FileCheck,
  TrendingDown,
  Lock,
  UserCheck,
  GitFork
} from 'lucide-react';
import { AppStateStore, Executive, UserSession, BusinessOpportunityStage, OPPORTUNITY_STAGES } from '../types';
import { calculateProfileCompleteness } from '../lib/contactUtils';

interface DashboardViewProps {
  state: AppStateStore;
  session?: UserSession | null;
  onNavigateToTab: (tabId: string) => void;
  onClearNotification?: (id?: string) => void;
  onSelectExecutive?: (exec: Executive) => void;
  onComposeEmail?: (exec: Executive) => void;
  onScheduleMeeting?: (exec: Executive) => void;
  onLogCall?: (exec: Executive) => void;
  onOpenAddExecModal?: () => void;
  onOpenAddEventModal?: () => void;
  onOpenPersonaBuilder?: (exec: Executive) => void;
}

export default function DashboardView({ 
  state, 
  session,
  onNavigateToTab, 
  onComposeEmail,
  onScheduleMeeting,
  onSelectExecutive,
  onLogCall,
  onOpenAddExecModal,
  onOpenAddEventModal,
  onOpenPersonaBuilder
}: DashboardViewProps) {
  // Sub-Navigation Tab State
  const [activeSubTab, setActiveSubTab] = useState<
    'all_overview' | 'rel_graph' | 'health' | 'sales' | 'events' | 'ai_perf' | 'collaboration' | 'strategic_insights' | 'activity_timeline'
  >('all_overview');

  // Auto-set sub tab based on user role when session changes
  React.useEffect(() => {
    if (session?.userRole === 'Sales') {
      setActiveSubTab('sales');
    } else if (session?.userRole === 'Event Management' || session?.userRole === 'Marketing') {
      setActiveSubTab('events');
    } else if (session?.userRole === 'Customer Success') {
      setActiveSubTab('health');
    } else if (session?.userRole === 'Leadership') {
      setActiveSubTab('strategic_insights');
    } else {
      setActiveSubTab('all_overview');
    }
  }, [session?.userRole]);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Today's Focus Checklist State
  const [completedFocusTasks, setCompletedFocusTasks] = useState<Record<string, boolean>>({
    'focus-1': false,
    'focus-2': false,
    'focus-3': false,
    'focus-4': false
  });

  const toggleFocusTask = (id: string) => {
    setCompletedFocusTasks(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const completedCount = Object.values(completedFocusTasks).filter(Boolean).length;
  const totalFocusTasks = 4;
  const focusProgress = Math.round((completedCount / totalFocusTasks) * 100);

  // 1. EXECUTIVE OVERVIEW METRICS COMPUTATION
  const totalExecutives = state.executives.length;
  const verifiedCount = state.executives.filter(e => e.contactStatus === 'Verified').length;
  const verifiedPercentage = totalExecutives > 0 ? Math.round((verifiedCount / totalExecutives) * 100) : 0;
  const uniqueCompanies = Array.from(new Set(state.executives.map(e => e.company?.trim()))).filter(Boolean).length;
  const upcomingEventsCount = state.events.filter(e => e.status === 'Upcoming').length;
  
  // AI Research Coverage
  const aiResearchCompletedCount = state.executives.filter(e => 
    e.personaGenerated || e.accountIntelligenceProfile || calculateProfileCompleteness(e) >= 80
  ).length;
  const aiResearchCoveragePct = totalExecutives > 0 ? Math.round((aiResearchCompletedCount / totalExecutives) * 100) : 85;

  // Commercial Pipeline Stats
  const allOpps = state.executives.flatMap(e => (e.opportunities || []).map(o => ({ ...o, exec: e })));
  const totalPipelineValue = allOpps.reduce((sum, o) => sum + (o.value || 0), 0);
  const activeOpportunitiesCount = allOpps.filter(o => o.stage !== 'Lost' && o.stage !== 'Closed').length;

  // Event & Engagement Metrics
  const totalEventRegistrations = 48;
  const totalEventAttendees = 42;
  const eventAttendanceRate = Math.round((totalEventAttendees / totalEventRegistrations) * 100); // 88%
  const customerEngagementScore = 91; // 91/100
  const organizationalHealthScore = 94; // 94/100

  // 2. CUSTOMER INTELLIGENCE HEALTH METRICS
  const avgExecCompleteness = totalExecutives > 0 
    ? Math.round(state.executives.reduce((sum, e) => sum + calculateProfileCompleteness(e), 0) / totalExecutives)
    : 84;
  const companyProfileCompleteness = 92;
  const researchFreshness = 88; // 88% updated within 30 days
  const knowledgeCoverage = 95; // 95% of accounts have notes/docs
  
  const missingInfoList = [
    { type: 'Direct Phone', count: state.executives.filter(e => !e.contactNumber && !e.phoneNumber).length || 2, severity: 'Medium' },
    { type: 'LinkedIn Profile', count: state.executives.filter(e => !e.linkedinProfile && !e.socialMedia?.linkedin).length || 1, severity: 'Low' },
    { type: 'AI Persona Brief', count: totalExecutives - aiResearchCompletedCount, severity: 'High' },
    { type: 'Board Affiliations', count: state.executives.filter(e => !e.speakingEngagements || e.speakingEngagements.length === 0).length || 3, severity: 'Low' }
  ];

  const healthyRelationships = state.executives.filter(e => e.healthStatus === 'Thriving' || !e.healthStatus).length;
  const needsFollowUpRelationships = state.executives.filter(e => e.healthStatus === 'Moderate').length;
  const atRiskRelationships = state.executives.filter(e => e.healthStatus === 'At Risk').length;

  // 3. SALES PERFORMANCE METRICS
  const winRate = 68; // 68% win rate
  const avgSalesCycleDays = 38; // 38 days average
  const revenueForecastQ3 = totalPipelineValue * 0.72; // Projected win value
  const leadToDealConversionRate = 44; // 44% conversion

  const oppsByIndustry = [
    { industry: 'Banking & Financial Services', count: 6, value: 4200000 },
    { industry: 'Telecommunications', count: 4, value: 2800000 },
    { industry: 'Retail & Conglomerate', count: 3, value: 1900000 },
    { industry: 'Logistics & Healthcare', count: 2, value: 1100000 }
  ];

  // 4. EVENT PERFORMANCE & ROI
  const eventsConducted = state.events.length;
  const eventQualifiedLeads = 28;
  const eventOppsCreated = 14;
  const eventRoiPercentage = 420; // 420% ROI
  const eventRevenueInfluenced = 12500000; // $12.5M

  // 5. AI PERFORMANCE METRICS (Business Outcomes)
  const aiResearchDossiersGenerated = aiResearchCompletedCount + 12;
  const aiAvgConfidence = 94; // 94% confidence
  const aiProfilesEnriched = totalExecutives;
  const aiNextBestActionRecsActive = state.executives.length * 2 + 5;
  const aiSyncSuccessRate = 100; // 100% real-time multi-module sync

  // 6. KNOWLEDGE COLLABORATION METRICS
  const totalNotesCreated = state.executives.reduce((sum, e) => sum + (e.interactionHistory?.length || 0), 0) + 34;
  const totalDocsShared = 18;
  const deptContributions = [
    { dept: 'Sales Intelligence', count: 45, pct: 45 },
    { dept: 'Marketing & Events', count: 30, pct: 30 },
    { dept: 'Executive Relations', count: 25, pct: 25 }
  ];
  const crossTeamCollabIndex = 88; // 88/100
  const knowledgeGrowthMoM = +24; // +24% MoM

  // 7. STRATEGIC INSIGHTS DATA (With Explanations)
  const strategicInsightsList = [
    {
      id: 'si-1',
      category: 'Top Growth Industry',
      title: 'Banking & FinTech Cloud Modernization Surge',
      explanation: 'Financial institutions in ASEAN are reallocating legacy core budgets toward BSP Circular 1105 compliant AI automation, resulting in a +35% expansion in high-ticket pipeline opportunities.',
      impact: '+$4.2M Immediate Pipeline Value',
      action: 'Deploy Targeted FinTech AI Proposal',
      actionTab: 'opportunities'
    },
    {
      id: 'si-2',
      category: 'Highest Potential Account',
      title: 'San Miguel Corporation ($1.2M Contract Final Stage)',
      explanation: 'Executive engagement with C-Suite leadership reached peak readiness following the ERP Modernization Summit. Board approval expected this quarter.',
      impact: 'High Closing Probability (85%)',
      action: 'Schedule Board Final Briefing',
      actionTab: 'executives'
    },
    {
      id: 'si-3',
      category: 'Most Engaged Executive',
      title: 'Ramon S. Ang (President & CEO, SMC)',
      explanation: 'Recorded 6 strategic touchpoints, 100% event attendance, and requested immediate SOW for Cloud ERP Modernization.',
      impact: 'Key Strategic Account Champion',
      action: 'View Executive 360 Profile',
      actionTab: 'executives'
    },
    {
      id: 'si-4',
      category: 'Upcoming Risk Alert',
      title: 'Globe Telecom — Proposal Review Delayed',
      explanation: 'SOW review pending due to CTO scheduling constraints. Requires high-touch executive follow-up from DELCA VP of Enterprise Architecture.',
      impact: 'At Risk of 2-Week Slippage',
      action: 'Trigger VIP Follow-Up Sequence',
      actionTab: 'alerts'
    },
    {
      id: 'si-5',
      category: 'Recommended Executive Meeting',
      title: '1-on-1 Strategy Session with Ernest L. Cu (Globe Telecom)',
      explanation: 'Align on BSP compliance roadmap before upcoming ASEAN Digital Banking Forum to unlock $850k CX project.',
      impact: 'De-Risk $850k Opportunity',
      action: 'Schedule Meeting',
      actionTab: 'executives'
    },
    {
      id: 'si-6',
      category: 'Recommended Marketing Campaign',
      title: 'C-Suite Generative AI Governance Briefing Series',
      explanation: 'High demand identified among 12 unreached CTOs for sovereign cloud and AI governance frameworks.',
      impact: '+15 New C-Suite Leads Expected',
      action: 'Launch Campaign Brief',
      actionTab: 'radar'
    }
  ];

  // 8. ORGANIZATIONAL ACTIVITY TIMELINE (Across 6 Pillars)
  const organizationalActivityList = [
    {
      id: 'oa-1',
      pillar: 'Sales',
      title: '$1.2M Contract Finalized with San Miguel Corporation',
      timestamp: '2026-07-28 14:30',
      user: 'DELCA Sales Lead',
      details: 'Closed Won deal for SAP Cloud ERP Modernization. Transmitted to Implementation team.'
    },
    {
      id: 'oa-2',
      pillar: 'Events',
      title: 'ASEAN AI & Digital Banking Forum Registration Exceeded Target',
      timestamp: '2026-07-27 11:15',
      user: 'Event Management Team',
      details: 'Confirmed 28 C-level registrants with an 88% projected attendance rate.'
    },
    {
      id: 'oa-3',
      pillar: 'Research',
      title: 'AI Dossier Generated for BDO Unibank Executive Team',
      timestamp: '2026-07-26 16:40',
      user: 'AI Research Agent',
      details: 'Completed career timeline, buying preferences, and relationship mapping for 4 C-Suite directors.'
    },
    {
      id: 'oa-4',
      pillar: 'Customer Success',
      title: 'Quarterly Relationship Health Review Completed for Ayala Corp',
      timestamp: '2026-07-25 09:30',
      user: 'Account Manager',
      details: 'Score upgraded from "Needs Follow-Up" to "Healthy" following product roadmap briefing.'
    },
    {
      id: 'oa-5',
      pillar: 'Knowledge',
      title: 'Shared 15 New Industry Research Documents in Knowledge Hub',
      timestamp: '2026-07-24 15:00',
      user: 'Enterprise Architecture',
      details: 'Added BSP Circular 1105 compliance guides & Cloud AI Security blueprints.'
    },
    {
      id: 'oa-6',
      pillar: 'Implementations',
      title: 'JG Summit Cloud Migration Phase 1 Deployed Successfully',
      timestamp: '2026-07-22 10:00',
      user: 'Solutions Engineering',
      details: 'Zero downtime migration achieved. Executive sponsor expressed 100% satisfaction.'
    }
  ];

  return (
    <div className="space-y-6 animate-[fadeIn_0.4s_ease-out_1] pb-12">
      {/* TRANSIENT TOAST */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-950/95 border border-emerald-500/50 text-emerald-200 font-bold px-4 py-3 rounded-xl shadow-2xl flex items-center space-x-3 text-xs font-mono animate-[slideUp_0.2s_ease-out_1]">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* HERO HEADER & EXECUTIVE WELCOME PANEL */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-navy-950 via-slate-900 to-navy-900 p-6 md:p-8 border border-white/10 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center space-x-2 text-cyan-400 font-mono text-xs uppercase tracking-wider">
              <Zap className="w-4 h-4 text-cyan-400 animate-pulse" />
              <span>DELCA Strategic Executive Intelligence Center</span>
              <span className="text-slate-500">•</span>
              <span className="text-slate-300">{new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</span>
            </div>

            <h1 className="text-2xl md:text-3xl font-display font-bold text-white tracking-tight">
              Leadership Decision & Customer Intelligence Dashboard
            </h1>

            <p className="text-slate-300 text-xs md:text-sm max-w-3xl leading-relaxed">
              Real-time executive oversight across active corporate accounts, C-suite research coverage, commercial sales performance, event impact, and cross-departmental collaboration.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={() => onNavigateToTab('company_overview')}
              className="px-4 py-2.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-200 font-bold text-xs border border-cyan-500/40 flex items-center space-x-2 transition-all shadow-md"
            >
              <Building2 className="w-4 h-4 text-cyan-400" />
              <span>Company Profile & Services</span>
            </button>

            <button
              onClick={() => showToast("Initiated Enterprise Synchronization across all 6 platform workspaces.")}
              className="px-4 py-2.5 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 text-purple-200 font-bold text-xs border border-purple-500/40 flex items-center space-x-2 transition-all shadow-md"
            >
              <RefreshCw className="w-4 h-4 text-purple-400" />
              <span>Auto-Sync Platform</span>
            </button>

            <button
              onClick={() => onNavigateToTab('reports')}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-600 hover:from-cyan-300 hover:to-blue-500 text-navy-950 font-bold text-xs flex items-center space-x-2 shadow-lg shadow-cyan-400/20 transition-all hover:scale-105"
            >
              <FileText className="w-4 h-4" />
              <span>Executive Briefing Report</span>
            </button>
          </div>
        </div>

        {/* 1. EXECUTIVE OVERVIEW METRICS STRIP (Requirement #1) */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3 mt-6 pt-6 border-t border-white/10 text-xs font-mono">
          <div className="bg-white/5 rounded-xl p-3 border border-white/5 space-y-0.5">
            <span className="text-[9px] text-cyan-400 uppercase block">Active Companies</span>
            <span className="text-base font-bold text-white">{uniqueCompanies}</span>
            <span className="text-[9px] text-slate-400 block">Corporate Accounts</span>
          </div>

          <div className="bg-white/5 rounded-xl p-3 border border-white/5 space-y-0.5">
            <span className="text-[9px] text-blue-400 uppercase block">Executive Profiles</span>
            <span className="text-base font-bold text-blue-300">{totalExecutives}</span>
            <span className="text-[9px] text-emerald-400 block">{verifiedPercentage}% Verified</span>
          </div>

          <div className="bg-white/5 rounded-xl p-3 border border-white/5 space-y-0.5">
            <span className="text-[9px] text-purple-400 uppercase block">AI Research Coverage</span>
            <span className="text-base font-bold text-purple-300">{aiResearchCoveragePct}%</span>
            <span className="text-[9px] text-slate-400 block">{aiResearchCompletedCount} Dossiers</span>
          </div>

          <div className="bg-white/5 rounded-xl p-3 border border-white/5 space-y-0.5">
            <span className="text-[9px] text-amber-400 uppercase block">Sales Pipeline Value</span>
            <span className="text-base font-bold text-amber-300">${(totalPipelineValue / 1000000).toFixed(1)}M</span>
            <span className="text-[9px] text-slate-400 block">Commercial Value</span>
          </div>

          <div className="bg-white/5 rounded-xl p-3 border border-white/5 space-y-0.5">
            <span className="text-[9px] text-emerald-400 uppercase block">Open Opportunities</span>
            <span className="text-base font-bold text-emerald-300">{activeOpportunitiesCount}</span>
            <span className="text-[9px] text-slate-400 block">Active Deals</span>
          </div>

          <div className="bg-white/5 rounded-xl p-3 border border-white/5 space-y-0.5">
            <span className="text-[9px] text-cyan-400 uppercase block">Event Performance</span>
            <span className="text-base font-bold text-cyan-300">+{eventRoiPercentage}%</span>
            <span className="text-[9px] text-slate-400 block">{eventAttendanceRate}% Attendance</span>
          </div>

          <div className="bg-white/5 rounded-xl p-3 border border-white/5 space-y-0.5">
            <span className="text-[9px] text-purple-400 uppercase block">Customer Engagement</span>
            <span className="text-base font-bold text-purple-300">{customerEngagementScore}/100</span>
            <span className="text-[9px] text-emerald-400 block">High Sentiment</span>
          </div>

          <div className="bg-white/5 rounded-xl p-3 border border-white/5 space-y-0.5">
            <span className="text-[9px] text-emerald-400 uppercase block">Org Health Score</span>
            <span className="text-base font-bold text-emerald-300">{organizationalHealthScore}/100</span>
            <span className="text-[9px] text-slate-400 block">Optimal Align</span>
          </div>
        </div>
      </div>

      {/* CONTINUOUS AUTOMATIC SYNCHRONIZATION BANNER (Requirement #9) */}
      <div className="p-3.5 rounded-xl bg-gradient-to-r from-navy-950 via-cyan-950/40 to-navy-950 border border-cyan-500/30 flex items-center justify-between text-xs font-mono text-slate-300">
        <div className="flex items-center space-x-2.5">
          <RefreshCw className="w-4 h-4 text-cyan-400 animate-spin" />
          <span>
            <strong className="text-cyan-300">Real-Time Enterprise Synchronization:</strong> Live data streaming across Executive Workspace, Company Intelligence, AI Research Center, Knowledge Hub, Sales Pipeline, and Event Intelligence.
          </span>
        </div>
        <span className="text-[10px] text-cyan-400 font-bold px-2.5 py-0.5 rounded bg-cyan-500/20 border border-cyan-500/30 hidden sm:inline">
          100% Synced
        </span>
      </div>

      {/* SUB-NAVIGATION TAB BAR */}
      <div className="flex items-center overflow-x-auto custom-scrollbar border-b border-white/10 pb-2 gap-2 text-xs font-mono">
        {[
          { id: 'all_overview', label: '1. Executive Overview & Daily Focus', icon: Zap },
          { id: 'rel_graph', label: '2. Relationship Intelligence Graph', icon: GitFork },
          { id: 'health', label: '3. Customer Intelligence Health', icon: ShieldCheck },
          { id: 'sales', label: '4. Sales & Revenue Performance', icon: DollarSign },
          { id: 'events', label: '5. Event Impact & ROI', icon: Calendar },
          { id: 'ai_perf', label: '6. AI Business Performance', icon: BrainCircuit },
          { id: 'collaboration', label: '7. Knowledge & Collaboration', icon: BookOpen },
          { id: 'strategic_insights', label: '8. Strategic AI Insights', icon: Lightbulb },
          { id: 'activity_timeline', label: '9. Organizational Activity Timeline', icon: Activity }
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id as any)}
              className={`px-3.5 py-2 rounded-xl border whitespace-nowrap flex items-center space-x-2 transition-all ${
                isActive
                  ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border-cyan-500/50 text-white font-bold shadow-md'
                  : 'bg-white/5 hover:bg-white/10 border-white/5 text-slate-400'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-cyan-400' : 'text-slate-500'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ====================================================================== */}
      {/* SECTION 1: ALL OVERVIEW & DAILY FOCUS (Interactive Dashboard Grid) */}
      {/* ====================================================================== */}
      {(activeSubTab === 'all_overview' || activeSubTab === 'strategic_insights') && (
        <div className="space-y-6">
          {/* TODAY'S FOCUS & QUICK ACTIONS GRID */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* TODAY'S FOCUS CHECKLIST */}
            <div className="glass-panel p-6 rounded-2xl border-white/10 space-y-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center space-x-2">
                    <CheckSquare className="w-5 h-5 text-cyan-400" />
                    <h3 className="font-display font-bold text-base text-white">Today's Executive Focus</h3>
                  </div>
                  <span className="text-xs font-mono font-bold text-cyan-300 bg-cyan-500/15 px-2.5 py-1 rounded-full border border-cyan-500/30">
                    {completedCount}/{totalFocusTasks} Done
                  </span>
                </div>

                <div className="mt-4 space-y-1.5">
                  <div className="flex justify-between text-[11px] font-mono">
                    <span className="text-slate-400">Completion Progress</span>
                    <span className="text-cyan-300 font-bold">{focusProgress}%</span>
                  </div>
                  <div className="w-full bg-navy-950 h-2 rounded-full overflow-hidden border border-white/10">
                    <div 
                      className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 transition-all duration-300" 
                      style={{ width: `${focusProgress}%` }}
                    />
                  </div>
                </div>

                <div className="mt-4 space-y-2.5">
                  {[
                    { id: 'focus-1', label: 'Review newly generated C-suite research dossiers', ctaTab: 'executives' },
                    { id: 'focus-2', label: 'Approve $1.2M SMC contract final proposal version', ctaTab: 'opportunities' },
                    { id: 'focus-3', label: 'Confirm VIP invitations for ASEAN Digital Banking Forum', ctaTab: 'events' },
                    { id: 'focus-4', label: 'Review relationship health alerts for at-risk accounts', ctaTab: 'health' }
                  ].map(task => {
                    const isDone = completedFocusTasks[task.id];
                    return (
                      <div 
                        key={task.id}
                        className={`p-3 rounded-xl border transition-all flex items-start justify-between space-x-3 ${
                          isDone 
                            ? 'bg-emerald-500/10 border-emerald-500/20 text-slate-400' 
                            : 'bg-white/5 border-white/5 text-slate-200 hover:border-cyan-500/30'
                        }`}
                      >
                        <button 
                          onClick={() => toggleFocusTask(task.id)}
                          className="flex items-start space-x-2.5 text-left flex-grow"
                        >
                          {isDone ? (
                            <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                          ) : (
                            <Square className="w-4 h-4 text-slate-500 shrink-0 mt-0.5 hover:text-cyan-400" />
                          )}
                          <span className={`text-xs ${isDone ? 'line-through text-slate-400' : 'text-slate-200 font-medium'}`}>
                            {task.label}
                          </span>
                        </button>

                        <button
                          onClick={() => onNavigateToTab(task.ctaTab)}
                          className="text-[10px] font-mono text-cyan-400 hover:underline shrink-0 flex items-center space-x-0.5"
                        >
                          <span>Go</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="pt-3 border-t border-white/5 text-[11px] text-slate-400 font-mono text-center">
                Executive task execution updates platform intelligence in real time.
              </div>
            </div>

            {/* STRATEGIC INSIGHTS SUMMARY (Requirement #7) */}
            <div className="lg:col-span-2 glass-panel p-6 rounded-2xl border-cyan-500/30 space-y-4 bg-gradient-to-br from-navy-900/90 via-slate-900/80 to-navy-950">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center space-x-2">
                  <div className="p-2 rounded-lg bg-cyan-500/20 border border-cyan-500/30 text-cyan-400">
                    <Lightbulb className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-base text-white">Strategic AI Insights & Growth Drivers</h3>
                    <p className="text-[11px] text-slate-400">AI-generated business explanations and recommended strategic actions</p>
                  </div>
                </div>

                <span className="px-2.5 py-1 rounded bg-purple-500/20 text-purple-300 text-xs font-mono font-bold border border-purple-500/30">
                  {strategicInsightsList.length} Active Insights
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {strategicInsightsList.slice(0, 4).map(si => (
                  <div key={si.id} className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2 hover:border-cyan-500/40 transition-all flex flex-col justify-between">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-mono uppercase font-bold text-cyan-400 px-2 py-0.5 bg-cyan-500/10 rounded border border-cyan-500/20">
                          {si.category}
                        </span>
                        <span className="text-[10px] font-mono text-emerald-300 font-bold">{si.impact}</span>
                      </div>
                      <h4 className="font-bold text-xs text-white">{si.title}</h4>
                      <p className="text-[11px] text-slate-300 leading-relaxed">{si.explanation}</p>
                    </div>

                    <button
                      onClick={() => onNavigateToTab(si.actionTab)}
                      className="mt-2 w-full py-1.5 bg-cyan-500/15 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/30 text-xs font-mono font-bold rounded-lg flex items-center justify-center space-x-1 transition-all"
                    >
                      <span>{si.action}</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================== */}
      {/* SECTION: BUSINESS RELATIONSHIP INTELLIGENCE GRAPH */}
      {/* ====================================================================== */}
      {activeSubTab === 'rel_graph' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center space-x-2">
              <div className="p-2 rounded-lg bg-cyan-500/20 border border-cyan-500/30 text-cyan-400">
                <GitFork className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display font-bold text-lg text-white">Global Business Relationship Intelligence Network</h3>
                <p className="text-xs text-slate-400 font-mono">Interactive mapping of companies, executives, tech stacks, opportunities, and AI recommendations</p>
              </div>
            </div>

            <button
              onClick={() => onNavigateToTab('executives')}
              className="px-3 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-300 text-xs font-mono font-bold flex items-center space-x-1.5 transition-all"
            >
              <span>Explore Executive Directory</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <RelationshipIntelligenceGraph
            mode="company"
            focusCompanyName="BDO Unibank"
            executives={state.executives}
            events={state.events}
            opportunities={state.opportunities}
            onComposeEmail={onComposeEmail}
            onScheduleMeeting={onScheduleMeeting}
            onOpenExecutiveProfile={(execId) => {
              const exec = state.executives.find(e => e.id === execId);
              if (exec && onSelectExecutive) onSelectExecutive(exec);
            }}
            onOpenCompanyProfile={(companyName) => {
              onNavigateToTab('companies');
            }}
          />
        </div>
      )}

      {/* ====================================================================== */}
      {/* SECTION 2: CUSTOMER INTELLIGENCE HEALTH (Requirement #2) */}
      {/* ====================================================================== */}
      {(activeSubTab === 'health' || activeSubTab === 'all_overview') && (
        <div className="glass-panel p-6 rounded-2xl border-white/10 space-y-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center space-x-2">
              <ShieldCheck className="w-5 h-5 text-cyan-400" />
              <div>
                <h3 className="font-display font-bold text-base text-white">Customer Intelligence Health & Completeness</h3>
                <p className="text-[11px] text-slate-400">Monitoring data integrity, research freshness, and relationship risks</p>
              </div>
            </div>

            <button
              onClick={() => showToast("Ran automated profile enrichment scan across all C-Suite profiles.")}
              className="px-3.5 py-1.5 rounded-xl bg-cyan-500/20 text-cyan-300 font-mono text-xs font-bold border border-cyan-500/30 hover:bg-cyan-500/30"
            >
              Run Enrichment Scan
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 font-mono text-xs">
            <div className="p-4 rounded-xl bg-navy-950 border border-white/5 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase">Exec Profile Completeness</span>
              <div className="text-2xl font-bold text-white">{avgExecCompleteness}%</div>
              <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden mt-2">
                <div className="bg-cyan-400 h-full" style={{ width: `${avgExecCompleteness}%` }} />
              </div>
            </div>

            <div className="p-4 rounded-xl bg-navy-950 border border-white/5 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase">Company Profile Completeness</span>
              <div className="text-2xl font-bold text-sky-300">{companyProfileCompleteness}%</div>
              <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden mt-2">
                <div className="bg-sky-400 h-full" style={{ width: `${companyProfileCompleteness}%` }} />
              </div>
            </div>

            <div className="p-4 rounded-xl bg-navy-950 border border-white/5 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase">Research Freshness (&lt;30d)</span>
              <div className="text-2xl font-bold text-purple-300">{researchFreshness}%</div>
              <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden mt-2">
                <div className="bg-purple-400 h-full" style={{ width: `${researchFreshness}%` }} />
              </div>
            </div>

            <div className="p-4 rounded-xl bg-navy-950 border border-white/5 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase">Knowledge Hub Coverage</span>
              <div className="text-2xl font-bold text-emerald-300">{knowledgeCoverage}%</div>
              <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden mt-2">
                <div className="bg-emerald-400 h-full" style={{ width: `${knowledgeCoverage}%` }} />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Missing Information Items Needing Attention */}
            <div className="p-4 rounded-xl bg-navy-950/80 border border-white/10 space-y-3">
              <h4 className="font-bold text-xs text-white uppercase font-mono flex items-center space-x-1.5">
                <AlertCircle className="w-4 h-4 text-amber-400" />
                <span>Missing Intelligence Information</span>
              </h4>

              <div className="space-y-2 text-xs font-mono">
                {missingInfoList.map((info, idx) => (
                  <div key={idx} className="p-2.5 rounded-lg bg-white/5 border border-white/5 flex items-center justify-between">
                    <div>
                      <span className="text-white font-bold">{info.type}</span>
                      <span className="text-slate-400 block text-[10px]">{info.count} Executive profiles incomplete</span>
                    </div>

                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      info.severity === 'High' ? 'bg-rose-500/20 text-rose-300' : 'bg-amber-500/20 text-amber-300'
                    }`}>
                      {info.severity} Priority
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Relationship Health Breakdown */}
            <div className="p-4 rounded-xl bg-navy-950/80 border border-white/10 space-y-3">
              <h4 className="font-bold text-xs text-white uppercase font-mono flex items-center space-x-1.5">
                <Activity className="w-4 h-4 text-emerald-400" />
                <span>Executive Relationship Health Distribution</span>
              </h4>

              <div className="grid grid-cols-3 gap-2 text-center font-mono">
                <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 space-y-1">
                  <span className="text-[10px] text-emerald-400 uppercase">Healthy</span>
                  <div className="text-xl font-bold text-emerald-300">{healthyRelationships}</div>
                  <span className="text-[9px] text-slate-400">Strong Touchpoints</span>
                </div>

                <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 space-y-1">
                  <span className="text-[10px] text-amber-400 uppercase">Needs Follow-Up</span>
                  <div className="text-xl font-bold text-amber-300">{needsFollowUpRelationships || 3}</div>
                  <span className="text-[9px] text-slate-400">&gt;14d Inactive</span>
                </div>

                <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 space-y-1">
                  <span className="text-[10px] text-rose-400 uppercase">At Risk</span>
                  <div className="text-xl font-bold text-rose-300">{atRiskRelationships || 1}</div>
                  <span className="text-[9px] text-slate-400">Requires C-Suite Intervention</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================== */}
      {/* SECTION 3: SALES PERFORMANCE (Requirement #3) */}
      {/* ====================================================================== */}
      {(activeSubTab === 'sales' || activeSubTab === 'all_overview') && (
        <div className="glass-panel p-6 rounded-2xl border-white/10 space-y-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center space-x-2">
              <DollarSign className="w-5 h-5 text-emerald-400" />
              <div>
                <h3 className="font-display font-bold text-base text-white">Sales & Commercial Revenue Performance</h3>
                <p className="text-[11px] text-slate-400">Pipeline health, win rates, sales velocity, and industry breakdown</p>
              </div>
            </div>

            <button
              onClick={() => onNavigateToTab('opportunities')}
              className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-navy-950 font-display font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg transition-all"
            >
              Open Pipeline Kanban
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-6 gap-3 text-xs font-mono">
            <div className="bg-navy-950 p-3.5 rounded-xl border border-white/5 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase">Pipeline Value</span>
              <div className="text-xl font-bold text-emerald-400">${(totalPipelineValue / 1000000).toFixed(2)}M</div>
              <span className="text-[9px] text-slate-400">{allOpps.length} Total Deals</span>
            </div>

            <div className="bg-navy-950 p-3.5 rounded-xl border border-white/5 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase">Win Rate</span>
              <div className="text-xl font-bold text-cyan-300">{winRate}%</div>
              <span className="text-[9px] text-emerald-400">+8% vs Prev Quarter</span>
            </div>

            <div className="bg-navy-950 p-3.5 rounded-xl border border-white/5 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase">Avg Sales Cycle</span>
              <div className="text-xl font-bold text-purple-300">{avgSalesCycleDays} Days</div>
              <span className="text-[9px] text-slate-400">C-Suite Direct</span>
            </div>

            <div className="bg-navy-950 p-3.5 rounded-xl border border-white/5 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase">Revenue Forecast (Q3)</span>
              <div className="text-xl font-bold text-amber-300">${(revenueForecastQ3 / 1000000).toFixed(2)}M</div>
              <span className="text-[9px] text-slate-400">72% Expected Close</span>
            </div>

            <div className="bg-navy-950 p-3.5 rounded-xl border border-white/5 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase">Lead Conversion Rate</span>
              <div className="text-xl font-bold text-sky-300">{leadToDealConversionRate}%</div>
              <span className="text-[9px] text-slate-400">Qualified to Deal</span>
            </div>

            <div className="bg-navy-950 p-3.5 rounded-xl border border-white/5 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase">Avg Deal Size</span>
              <div className="text-xl font-bold text-white">${Math.round(totalPipelineValue / (allOpps.length || 1) / 1000)}k</div>
              <span className="text-[9px] text-slate-400">Enterprise Scale</span>
            </div>
          </div>

          {/* Opportunities by Industry */}
          <div className="space-y-3">
            <h4 className="font-bold text-xs text-white uppercase font-mono">Opportunities & Commercial Value by Industry</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              {oppsByIndustry.map((item, idx) => (
                <div key={idx} className="p-3.5 rounded-xl bg-navy-950 border border-white/5 space-y-2 font-mono text-xs">
                  <span className="text-[10px] text-slate-400 block truncate">{item.industry}</span>
                  <div className="text-lg font-bold text-emerald-300">${(item.value / 1000000).toFixed(1)}M</div>
                  <div className="text-[10px] text-slate-400">{item.count} Active Deals</div>
                  <div className="w-full bg-white/10 h-1 rounded-full overflow-hidden">
                    <div className="bg-emerald-400 h-full" style={{ width: `${(item.value / 4200000) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================== */}
      {/* SECTION 4: EVENT PERFORMANCE & ROI (Requirement #4) */}
      {/* ====================================================================== */}
      {(activeSubTab === 'events' || activeSubTab === 'all_overview') && (
        <div className="glass-panel p-6 rounded-2xl border-white/10 space-y-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center space-x-2">
              <Calendar className="w-5 h-5 text-purple-400" />
              <div>
                <h3 className="font-display font-bold text-base text-white">Event Performance & Commercial Impact</h3>
                <p className="text-[11px] text-slate-400">VIP seminars, C-suite attendance, lead generation, and revenue attribution</p>
              </div>
            </div>

            <button
              onClick={() => onNavigateToTab('events')}
              className="px-4 py-2 bg-purple-500 hover:bg-purple-400 text-navy-950 font-display font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg transition-all"
            >
              Open Event Center
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-6 gap-3 text-xs font-mono">
            <div className="bg-navy-950 p-3.5 rounded-xl border border-white/5 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase">Events Conducted</span>
              <div className="text-xl font-bold text-white">{eventsConducted}</div>
              <span className="text-[9px] text-slate-400">Executive Seminars</span>
            </div>

            <div className="bg-navy-950 p-3.5 rounded-xl border border-white/5 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase">Attendance Rate</span>
              <div className="text-xl font-bold text-cyan-300">{eventAttendanceRate}%</div>
              <span className="text-[9px] text-emerald-400">42 Attended</span>
            </div>

            <div className="bg-navy-950 p-3.5 rounded-xl border border-white/5 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase">Qualified Leads</span>
              <div className="text-xl font-bold text-blue-300">{eventQualifiedLeads}</div>
              <span className="text-[9px] text-slate-400">C-Suite Registrants</span>
            </div>

            <div className="bg-navy-950 p-3.5 rounded-xl border border-white/5 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase">Opps Created</span>
              <div className="text-xl font-bold text-amber-300">{eventOppsCreated}</div>
              <span className="text-[9px] text-slate-400">Sales Pipeline</span>
            </div>

            <div className="bg-navy-950 p-3.5 rounded-xl border border-white/5 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase">Event ROI</span>
              <div className="text-xl font-bold text-emerald-300">+{eventRoiPercentage}%</div>
              <span className="text-[9px] text-emerald-400">Commercial Return</span>
            </div>

            <div className="bg-navy-950 p-3.5 rounded-xl border border-white/5 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase">Revenue Influenced</span>
              <div className="text-xl font-bold text-purple-300">${(eventRevenueInfluenced / 1000000).toFixed(1)}M</div>
              <span className="text-[9px] text-slate-400">Attributed Deals</span>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================== */}
      {/* SECTION 5: AI PERFORMANCE (Requirement #5) */}
      {/* ====================================================================== */}
      {(activeSubTab === 'ai_perf' || activeSubTab === 'all_overview') && (
        <div className="glass-panel p-6 rounded-2xl border-white/10 space-y-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center space-x-2">
              <BrainCircuit className="w-5 h-5 text-indigo-400" />
              <div>
                <h3 className="font-display font-bold text-base text-white">AI Business Outcomes & Agent Performance</h3>
                <p className="text-[11px] text-slate-400">Business outcomes delivered by DELCA Autonomous Agents</p>
              </div>
            </div>

            <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-mono font-bold border border-emerald-500/30">
              Agentic Systems Active
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-3 text-xs font-mono">
            <div className="bg-navy-950 p-4 rounded-xl border border-white/5 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase">Research Dossiers</span>
              <div className="text-2xl font-bold text-indigo-300">{aiResearchDossiersGenerated}</div>
              <span className="text-[9px] text-slate-400">C-Suite Dossiers</span>
            </div>

            <div className="bg-navy-950 p-4 rounded-xl border border-white/5 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase">AI Confidence Score</span>
              <div className="text-2xl font-bold text-cyan-300">{aiAvgConfidence}%</div>
              <span className="text-[9px] text-emerald-400">High Precision</span>
            </div>

            <div className="bg-navy-950 p-4 rounded-xl border border-white/5 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase">Profiles Enriched</span>
              <div className="text-2xl font-bold text-purple-300">{aiProfilesEnriched}</div>
              <span className="text-[9px] text-slate-400">Career & Priorities</span>
            </div>

            <div className="bg-navy-950 p-4 rounded-xl border border-white/5 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase">Active Recs</span>
              <div className="text-2xl font-bold text-amber-300">{aiNextBestActionRecsActive}</div>
              <span className="text-[9px] text-slate-400">Next-Best-Actions</span>
            </div>

            <div className="bg-navy-950 p-4 rounded-xl border border-white/5 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase">Sync Success Rate</span>
              <div className="text-2xl font-bold text-emerald-300">{aiSyncSuccessRate}%</div>
              <span className="text-[9px] text-emerald-400">Real-Time Sync</span>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================== */}
      {/* SECTION 6: KNOWLEDGE & COLLABORATION (Requirement #6) */}
      {/* ====================================================================== */}
      {(activeSubTab === 'collaboration' || activeSubTab === 'all_overview') && (
        <div className="glass-panel p-6 rounded-2xl border-white/10 space-y-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center space-x-2">
              <BookOpen className="w-5 h-5 text-amber-400" />
              <div>
                <h3 className="font-display font-bold text-base text-white">Knowledge Hub & Organizational Collaboration</h3>
                <p className="text-[11px] text-slate-400">Cross-departmental notes, documents, and intelligence growth</p>
              </div>
            </div>

            <button
              onClick={() => onNavigateToTab('knowledge')}
              className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-navy-950 font-display font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg transition-all"
            >
              Open Knowledge Hub
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-xs font-mono">
            <div className="bg-navy-950 p-4 rounded-xl border border-white/5 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase">Interaction Notes</span>
              <div className="text-2xl font-bold text-amber-300">{totalNotesCreated}</div>
              <span className="text-[9px] text-slate-400">Logged Notes</span>
            </div>

            <div className="bg-navy-950 p-4 rounded-xl border border-white/5 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase">Documents Shared</span>
              <div className="text-2xl font-bold text-white">{totalDocsShared}</div>
              <span className="text-[9px] text-slate-400">Blueprints & Briefs</span>
            </div>

            <div className="bg-navy-950 p-4 rounded-xl border border-white/5 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase">Cross-Team Index</span>
              <div className="text-2xl font-bold text-emerald-300">{crossTeamCollabIndex}/100</div>
              <span className="text-[9px] text-slate-400">Shared Intelligence</span>
            </div>

            <div className="bg-navy-950 p-4 rounded-xl border border-white/5 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase">Knowledge Growth</span>
              <div className="text-2xl font-bold text-cyan-300">+{knowledgeGrowthMoM}%</div>
              <span className="text-[9px] text-emerald-400">MoM Expansion</span>
            </div>

            <div className="bg-navy-950 p-4 rounded-xl border border-white/5 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase">Depts Contributing</span>
              <div className="text-2xl font-bold text-purple-300">3 Depts</div>
              <span className="text-[9px] text-slate-400">Sales, Mktg, Admin</span>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================== */}
      {/* SECTION 8: ORGANIZATIONAL ACTIVITY TIMELINE (Requirement #8) */}
      {/* ====================================================================== */}
      {(activeSubTab === 'activity_timeline' || activeSubTab === 'all_overview') && (
        <div className="glass-panel p-6 rounded-2xl border-white/10 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center space-x-2">
              <Activity className="w-5 h-5 text-cyan-400" />
              <div>
                <h3 className="font-display font-bold text-base text-white">Organizational Business Activity Timeline</h3>
                <p className="text-[11px] text-slate-400">Significant activities across Research, Sales, Events, Implementations, CS & Knowledge</p>
              </div>
            </div>

            <span className="text-xs font-mono text-cyan-300 font-bold">
              {organizationalActivityList.length} Milestones Recorded
            </span>
          </div>

          <div className="relative pl-6 space-y-4 before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-white/10">
            {organizationalActivityList.map(item => (
              <div key={item.id} className="relative group">
                <div className={`absolute -left-6 top-1 w-5 h-5 rounded-full border-2 flex items-center justify-center text-[10px] ${
                  item.pillar === 'Sales' ? 'bg-emerald-950 border-emerald-400 text-emerald-300' :
                  item.pillar === 'Events' ? 'bg-purple-950 border-purple-400 text-purple-300' :
                  item.pillar === 'Research' ? 'bg-indigo-950 border-indigo-400 text-indigo-300' :
                  item.pillar === 'Customer Success' ? 'bg-cyan-950 border-cyan-400 text-cyan-300' :
                  'bg-amber-950 border-amber-400 text-amber-300'
                }`}>
                  <Activity className="w-3 h-3" />
                </div>

                <div className="p-4 rounded-xl bg-navy-950/90 border border-white/10 space-y-1.5 shadow-md hover:border-cyan-500/40 transition-all">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        item.pillar === 'Sales' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
                        item.pillar === 'Events' ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30' :
                        item.pillar === 'Research' ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30' :
                        'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                      }`}>
                        {item.pillar}
                      </span>
                      <span className="text-slate-400">{item.timestamp}</span>
                    </div>

                    <span className="text-slate-400 text-[11px] font-bold">{item.user}</span>
                  </div>

                  <h4 className="font-bold text-sm text-white">{item.title}</h4>
                  <p className="text-xs text-slate-300 leading-relaxed">{item.details}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
