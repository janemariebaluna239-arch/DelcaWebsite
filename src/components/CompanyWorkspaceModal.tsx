import React, { useState } from 'react';
import { 
  Building2, 
  X, 
  Users, 
  Mail, 
  Phone, 
  Calendar, 
  DollarSign, 
  FileText, 
  Sparkles, 
  Plus, 
  MapPin, 
  Globe, 
  ExternalLink, 
  Briefcase, 
  ShieldCheck, 
  Award, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Download, 
  Search, 
  Filter, 
  ChevronRight, 
  BarChart3, 
  PieChart, 
  TrendingUp, 
  Paperclip, 
  UserCheck, 
  Printer, 
  Zap, 
  Activity, 
  Edit3, 
  Save, 
  ArrowUpRight, 
  Send, 
  PhoneCall, 
  CalendarPlus, 
  FolderPlus, 
  Share2, 
  Check 
} from 'lucide-react';
import { Executive, Company, DELCAEvent, BusinessOpportunity, ExecutiveDocument, InteractionNote, BusinessOpportunityStage, OPPORTUNITY_STAGES } from '../types';
import { getUpdatedOpportunityForStage, STAGE_DEFAULTS } from '../lib/opportunityUtils';

interface CompanyWorkspaceModalProps {
  companyName: string;
  industry: string;
  companyInfo?: Company;
  executives: Executive[];
  events?: DELCAEvent[];
  onClose: () => void;
  onSelectExecutive: (exec: Executive) => void;
  onComposeEmail: (exec: Executive) => void;
  onScheduleMeeting?: (exec: Executive) => void;
  onAddOpportunity?: (execId: string, oppData: any) => void;
  onUpdateOpportunity?: (execId: string, oppId: string, data: any) => void;
  onAddInteractionNote?: (execId: string, noteType: any, content: string) => void;
  onOpenAddExecForCompany?: (companyName: string, industry: string) => void;
  onUpdateExecutive?: (execId: string, data: Partial<Executive>) => void;
  onNavigateToTab?: (tab: string) => void;
}

export default function CompanyWorkspaceModal({
  companyName,
  industry,
  companyInfo,
  executives,
  events = [],
  onClose,
  onSelectExecutive,
  onComposeEmail,
  onScheduleMeeting,
  onAddOpportunity,
  onUpdateOpportunity,
  onAddInteractionNote,
  onOpenAddExecForCompany,
  onUpdateExecutive,
  onNavigateToTab
}: CompanyWorkspaceModalProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'roster' | 'pipeline' | 'communications' | 'timeline' | 'events' | 'documents'>('overview');
  const [showReportModal, setShowReportModal] = useState(false);

  // Quick Action Forms
  const [showAddOppForm, setShowAddOppForm] = useState(false);
  const [selectedExecForOpp, setSelectedExecForOpp] = useState<string>(executives[0]?.id || '');
  const [oppTitle, setOppTitle] = useState('');
  const [oppValue, setOppValue] = useState<number>(75000);
  const [oppStage, setOppStage] = useState<any>('New Lead');
  const [oppCloseDate, setOppCloseDate] = useState('2026-12-31');
  const [oppProbability, setOppProbability] = useState<number>(20);

  // Drag and Drop state for Pipeline
  const [draggedOppId, setDraggedOppId] = useState<string | null>(null);
  const [dragOverStage, setDragOverStage] = useState<BusinessOpportunityStage | null>(null);

  // Interaction Note State
  const [selectedExecForNote, setSelectedExecForNote] = useState<string>(executives[0]?.id || '');
  const [noteText, setNoteText] = useState('');
  const [noteType, setNoteType] = useState<'Note' | 'Email' | 'Meeting' | 'Call' | 'Event Attendance'>('Meeting');

  // Account Manager Editing
  const [isEditingAM, setIsEditingAM] = useState(false);
  const [amName, setAmName] = useState(
    companyInfo?.accountManager?.name || 
    (industry.includes('Bank') ? 'Sophia Reyes' : industry.includes('Tech') ? 'David Tan' : 'Johnathan Vance')
  );
  const [amTitle, setAmTitle] = useState(
    companyInfo?.accountManager?.title || 'Senior Enterprise Account Director'
  );
  const [amEmail, setAmEmail] = useState(
    companyInfo?.accountManager?.email || 'accounts@delca.com'
  );

  // Document Upload State
  const [showDocForm, setShowDocForm] = useState(false);
  const [docTitle, setDocTitle] = useState('');
  const [docCategory, setDocCategory] = useState<ExecutiveDocument['category']>('Contract');

  // Local document state
  const [localDocs, setLocalDocs] = useState<ExecutiveDocument[]>(() => {
    // Collect docs across company execs or companyInfo
    const execDocs = executives.flatMap(e => e.documents || []);
    if (companyInfo?.documents) {
      return [...companyInfo.documents, ...execDocs];
    }
    if (execDocs.length > 0) return execDocs;
    return [
      {
        id: 'DOC-C1',
        title: `${companyName} Master Services Agreement (MSA)`,
        category: 'Contract',
        uploadedAt: '2026-02-14',
        size: '2.4 MB'
      },
      {
        id: 'DOC-C2',
        title: `Enterprise Executive Transformation Proposal - ${companyName}`,
        category: 'Proposal',
        uploadedAt: '2026-03-01',
        size: '4.8 MB'
      }
    ];
  });

  // Calculate Aggregated Metrics across all Executives at Company
  const verifiedCount = executives.filter(e => e.contactStatus === 'Verified').length;
  const cLevelCount = executives.filter(e => {
    const pos = (e.position || e.jobTitle || '').toLowerCase();
    return pos.includes('chief') || pos.includes('ceo') || pos.includes('cfo') || pos.includes('cto') || pos.includes('cio') || pos.includes('president') || pos.includes('head');
  }).length;

  const normalizeStage = (st: string): BusinessOpportunityStage => {
    if (st === 'New Opportunity') return 'New Lead';
    if (st === 'In Discussion') return 'Qualified';
    if (OPPORTUNITY_STAGES.includes(st as any)) return st as BusinessOpportunityStage;
    return 'New Lead';
  };

  const handleStageTransition = (opp: BusinessOpportunity & { execName: string }, targetStage: BusinessOpportunityStage) => {
    if (normalizeStage(opp.stage) === targetStage) return;

    const { updatedOpp, logNote } = getUpdatedOpportunityForStage(
      opp,
      targetStage,
      companyInfo?.accountManager?.name
    );

    if (onUpdateOpportunity) {
      onUpdateOpportunity(opp.executiveId, opp.id, { ...updatedOpp, logNote });
    } else if (onAddOpportunity) {
      onAddOpportunity(opp.executiveId, updatedOpp);
    }
  };

  // Aggregate Opportunities
  const allOpportunities: (BusinessOpportunity & { execName: string })[] = executives.flatMap(e => 
    (e.opportunities || []).map(o => ({ ...o, execName: e.fullName }))
  );
  const totalPipelineValue = allOpportunities.reduce((sum, o) => sum + (o.value || 0), 0);
  const weightedPipelineValue = allOpportunities.reduce((sum, o) => sum + ((o.value || 0) * (o.probability || 50) / 100), 0);
  const wonValue = allOpportunities.filter(o => o.stage === 'Won').reduce((sum, o) => sum + (o.value || 0), 0);
  const avgDealSize = allOpportunities.length > 0 ? Math.round(totalPipelineValue / allOpportunities.length) : 0;

  // Aggregate Interactions & Timeline
  const allInteractions = executives.flatMap(e => 
    (e.interactionHistory || []).map(i => ({ ...i, execName: e.fullName, execId: e.id }))
  ).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  const totalEmailsCount = allInteractions.filter(i => i.type === 'Email').length;
  const totalCallsCount = allInteractions.filter(i => i.type === 'Call').length;
  const totalMeetingsCount = allInteractions.filter(i => i.type === 'Meeting').length;
  const totalNotesCount = allInteractions.filter(i => i.type === 'Note').length;

  // Aggregate Event Attendance
  const allAttendedEvents = Array.from(new Set(
    executives.flatMap(e => e.previousEventAttendance || [])
  ));

  // Compute Company Influence Score (0-100)
  const calculateCompanyInfluenceScore = () => {
    let score = 20; // baseline
    if (executives.length >= 5) score += 20;
    else if (executives.length >= 3) score += 12;
    else score += 5;

    if (cLevelCount >= 2) score += 20;
    else if (cLevelCount >= 1) score += 10;

    if (verifiedCount / (executives.length || 1) >= 0.75) score += 15;
    
    if (totalPipelineValue > 500000) score += 25;
    else if (totalPipelineValue > 200000) score += 18;
    else if (totalPipelineValue > 50000) score += 10;

    if (allAttendedEvents.length >= 3) score += 10;
    else if (allAttendedEvents.length >= 1) score += 5;

    return Math.min(100, Math.max(10, score));
  };

  const influenceScore = calculateCompanyInfluenceScore();
  const influenceTier = influenceScore >= 85 ? 'Industry Titan (Tier 1)' : influenceScore >= 70 ? 'Key Strategic Account (Tier 2)' : influenceScore >= 50 ? 'High Growth Account (Tier 3)' : 'Developing Enterprise';

  // Handlers
  const handleCreateOpportunitySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!oppTitle.trim() || !selectedExecForOpp) return;

    const newOpp: BusinessOpportunity = {
      id: `OPP-${Date.now().toString().slice(-4)}`,
      executiveId: selectedExecForOpp,
      title: oppTitle.trim(),
      value: Number(oppValue),
      stage: oppStage,
      opportunityType: 'Consulting',
      expectedCloseDate: oppCloseDate,
      probability: Number(oppProbability),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    if (onAddOpportunity) {
      onAddOpportunity(selectedExecForOpp, newOpp);
    }
    setOppTitle('');
    setShowAddOppForm(false);
  };

  const handleAddNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteText.trim() || !selectedExecForNote) return;

    if (onAddInteractionNote) {
      onAddInteractionNote(selectedExecForNote, noteType, noteText.trim());
    }
    setNoteText('');
  };

  const handleDocUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docTitle.trim()) return;

    const newDoc: ExecutiveDocument = {
      id: `DOC-${Date.now().toString().slice(-4)}`,
      title: docTitle.trim(),
      category: docCategory,
      uploadedAt: new Date().toISOString().split('T')[0],
      size: `${(Math.random() * 2 + 1).toFixed(1)} MB`
    };

    setLocalDocs([newDoc, ...localDocs]);
    setDocTitle('');
    setShowDocForm(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-navy-950/90 backdrop-blur-md overflow-y-auto animate-[fadeIn_0.2s_ease-out_1]">
      <div className="bg-slate-900 border border-cyan-500/40 rounded-2xl w-full max-w-6xl shadow-2xl overflow-hidden flex flex-col max-h-[94vh] my-auto">
        
        {/* WORKSPACE BANNER HEADER */}
        <div className="p-5 sm:p-6 bg-gradient-to-r from-navy-950 via-slate-900 to-navy-950 border-b border-white/10 relative">
          <div className="flex flex-wrap items-start justify-between gap-4">
            
            {/* Title & Badge */}
            <div className="flex items-center space-x-4 min-w-0">
              {companyInfo?.logoUrl ? (
                <img 
                  src={companyInfo.logoUrl} 
                  alt={companyName} 
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover ring-2 ring-cyan-500/50 shadow-xl bg-navy-950 shrink-0" 
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-blue-600/30 border border-cyan-400/40 flex items-center justify-center text-cyan-300 font-display font-black text-2xl shadow-xl shrink-0">
                  {companyName.substring(0, 2).toUpperCase()}
                </div>
              )}

              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl sm:text-2xl font-black font-display text-white truncate">{companyName}</h2>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                    {industry}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                    Influence Score: {influenceScore}/100
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 font-mono">
                  <span className="flex items-center space-x-1 text-slate-300">
                    <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                    <span>{companyInfo?.city ? `${companyInfo.city}, ` : ''}{companyInfo?.country || 'Philippines'}</span>
                  </span>
                  {companyInfo?.website && (
                    <>
                      <span>•</span>
                      <a 
                        href={companyInfo.website.startsWith('http') ? companyInfo.website : `https://${companyInfo.website}`}
                        target="_blank" 
                        rel="noreferrer" 
                        className="text-cyan-400 hover:underline flex items-center space-x-1"
                      >
                        <Globe className="w-3.5 h-3.5" />
                        <span>Website</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </>
                  )}
                  {companyInfo?.employeeCount && (
                    <>
                      <span>•</span>
                      <span>Employees: {companyInfo.employeeCount}</span>
                    </>
                  )}
                  {companyInfo?.annualRevenue && (
                    <>
                      <span>•</span>
                      <span className="text-emerald-400 font-bold">Revenue: {companyInfo.annualRevenue}</span>
                    </>
                  )}
                </div>

                <p className="text-xs text-slate-300 line-clamp-1 max-w-3xl pt-0.5">
                  {companyInfo?.description || `${companyName} is a leading enterprise organization in the ${industry} sector.`}
                </p>
              </div>
            </div>

            {/* Top Right Actions */}
            <div className="flex items-center space-x-2 shrink-0">
              <button
                onClick={() => setShowReportModal(true)}
                className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-navy-950 font-black text-xs flex items-center space-x-1.5 shadow-lg shadow-cyan-500/20 transition-all"
              >
                <FileText className="w-4 h-4" />
                <span>View Company Report</span>
              </button>

              <button 
                onClick={onClose} 
                className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-white/10 transition-all"
                title="Close Company Workspace"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>

          {/* KPI BAR */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3 mt-5 pt-4 border-t border-white/10 text-xs font-mono">
            <div className="bg-navy-950/80 p-3 rounded-xl border border-white/5 space-y-0.5">
              <span className="text-[10px] text-slate-400 uppercase">Executive Roster</span>
              <div className="text-sm font-bold text-white flex items-center justify-between">
                <span>{executives.length} Execs</span>
                <span className="text-[10px] text-emerald-400">{verifiedCount} Verified</span>
              </div>
            </div>

            <div className="bg-navy-950/80 p-3 rounded-xl border border-white/5 space-y-0.5">
              <span className="text-[10px] text-slate-400 uppercase">Commercial Pipeline</span>
              <div className="text-sm font-bold text-emerald-400">${totalPipelineValue.toLocaleString()}</div>
            </div>

            <div className="bg-navy-950/80 p-3 rounded-xl border border-white/5 space-y-0.5">
              <span className="text-[10px] text-slate-400 uppercase">Influence Rating</span>
              <div className="text-sm font-bold text-purple-300">{influenceTier.split(' ')[0]} {influenceTier.split(' ')[1]}</div>
            </div>

            <div className="bg-navy-950/80 p-3 rounded-xl border border-white/5 space-y-0.5">
              <span className="text-[10px] text-slate-400 uppercase">Assigned Account Manager</span>
              <div className="text-sm font-bold text-cyan-300 truncate">{amName}</div>
            </div>

            <div className="col-span-2 sm:col-span-4 lg:col-span-1 bg-navy-950/80 p-3 rounded-xl border border-white/5 space-y-0.5">
              <span className="text-[10px] text-slate-400 uppercase">Events Attended</span>
              <div className="text-sm font-bold text-amber-300">{allAttendedEvents.length} VIP Summits</div>
            </div>
          </div>
        </div>

        {/* QUICK ACTIONS ACTION BAR */}
        <div className="bg-navy-950 px-5 sm:px-6 py-2.5 border-b border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center space-x-2 text-[10px] font-mono uppercase tracking-wider text-slate-400">
            <Zap className="w-3.5 h-3.5 text-cyan-400" />
            <span>Company Quick Actions:</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* 1. Contact Executive */}
            {executives.length > 0 && (
              <button
                onClick={() => onComposeEmail(executives[0])}
                className="px-3 py-1.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 font-bold flex items-center space-x-1.5 transition-all"
              >
                <Mail className="w-3.5 h-3.5 text-cyan-400" />
                <span>Contact Executive ({executives[0].fullName.split(' ')[0]})</span>
              </button>
            )}

            {/* 2. Schedule Meeting */}
            {executives.length > 0 && onScheduleMeeting && (
              <button
                onClick={() => onScheduleMeeting(executives[0])}
                className="px-3 py-1.5 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-purple-300 font-bold flex items-center space-x-1.5 transition-all"
              >
                <CalendarPlus className="w-3.5 h-3.5 text-purple-400" />
                <span>Schedule Meeting</span>
              </button>
            )}

            {/* 3. Create Opportunity */}
            <button
              onClick={() => {
                setActiveTab('pipeline');
                setShowAddOppForm(true);
              }}
              className="px-3 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 font-bold flex items-center space-x-1.5 transition-all"
            >
              <Plus className="w-3.5 h-3.5 text-emerald-400" />
              <span>Create Opportunity</span>
            </button>

            {/* 4. Add Executive */}
            {onOpenAddExecForCompany && (
              <button
                onClick={() => onOpenAddExecForCompany(companyName, industry)}
                className="px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 font-bold flex items-center space-x-1.5 transition-all"
              >
                <Users className="w-3.5 h-3.5 text-amber-400" />
                <span>Add Executive</span>
              </button>
            )}

            {/* 5. View Company Report */}
            <button
              onClick={() => setShowReportModal(true)}
              className="px-3 py-1.5 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 text-blue-300 font-bold flex items-center space-x-1.5 transition-all"
            >
              <FileText className="w-3.5 h-3.5 text-blue-400" />
              <span>Company Report</span>
            </button>
          </div>
        </div>

        {/* WORKSPACE NAVIGATION TABS */}
        <div className="flex items-center space-x-1 bg-navy-950 px-5 sm:px-6 py-2 border-b border-white/10 overflow-x-auto text-xs font-mono">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-3.5 py-2 rounded-xl font-bold transition-all whitespace-nowrap flex items-center space-x-1.5 ${
              activeTab === 'overview' ? 'bg-cyan-500 text-navy-950 shadow-md' : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Workspace Overview</span>
          </button>

          <button
            onClick={() => setActiveTab('roster')}
            className={`px-3.5 py-2 rounded-xl font-bold transition-all whitespace-nowrap flex items-center space-x-1.5 ${
              activeTab === 'roster' ? 'bg-cyan-500 text-navy-950 shadow-md' : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Executive Roster ({executives.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('pipeline')}
            className={`px-3.5 py-2 rounded-xl font-bold transition-all whitespace-nowrap flex items-center space-x-1.5 ${
              activeTab === 'pipeline' ? 'bg-cyan-500 text-navy-950 shadow-md' : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <DollarSign className="w-3.5 h-3.5" />
            <span>Pipeline ({allOpportunities.length} Deals)</span>
          </button>

          <button
            onClick={() => setActiveTab('communications')}
            className={`px-3.5 py-2 rounded-xl font-bold transition-all whitespace-nowrap flex items-center space-x-1.5 ${
              activeTab === 'communications' ? 'bg-cyan-500 text-navy-950 shadow-md' : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Communication Summary</span>
          </button>

          <button
            onClick={() => setActiveTab('timeline')}
            className={`px-3.5 py-2 rounded-xl font-bold transition-all whitespace-nowrap flex items-center space-x-1.5 ${
              activeTab === 'timeline' ? 'bg-cyan-500 text-navy-950 shadow-md' : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Timeline ({allInteractions.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('events')}
            className={`px-3.5 py-2 rounded-xl font-bold transition-all whitespace-nowrap flex items-center space-x-1.5 ${
              activeTab === 'events' ? 'bg-cyan-500 text-navy-950 shadow-md' : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            <span>VIP Events ({allAttendedEvents.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('documents')}
            className={`px-3.5 py-2 rounded-xl font-bold transition-all whitespace-nowrap flex items-center space-x-1.5 ${
              activeTab === 'documents' ? 'bg-cyan-500 text-navy-950 shadow-md' : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Paperclip className="w-3.5 h-3.5" />
            <span>Documents ({localDocs.length})</span>
          </button>
        </div>

        {/* WORKSPACE CONTENT BODY */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-6 text-xs text-slate-300 custom-scrollbar bg-slate-900/60">
          
          {/* TAB 1: WORKSPACE OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              
              {/* TOP METRICS & ACCOUNT MANAGER PANEL */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Account Manager Card */}
                <div className="lg:col-span-1 p-5 rounded-xl bg-navy-950 border border-white/10 space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-mono uppercase text-cyan-400 font-bold flex items-center space-x-1.5">
                      <UserCheck className="w-4 h-4" />
                      <span>Assigned Account Lead</span>
                    </h4>

                    <button 
                      onClick={() => setIsEditingAM(!isEditingAM)}
                      className="text-[10px] font-mono text-slate-400 hover:text-cyan-300 flex items-center space-x-1"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>{isEditingAM ? 'Done' : 'Edit Lead'}</span>
                    </button>
                  </div>

                  {isEditingAM ? (
                    <div className="space-y-3 pt-1">
                      <div>
                        <label className="text-[10px] font-mono text-slate-400">Account Manager Name</label>
                        <input
                          type="text"
                          value={amName}
                          onChange={e => setAmName(e.target.value)}
                          className="w-full bg-slate-900 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-mono text-slate-400">Title / Designation</label>
                        <input
                          type="text"
                          value={amTitle}
                          onChange={e => setAmTitle(e.target.value)}
                          className="w-full bg-slate-900 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-mono text-slate-400">Email Address</label>
                        <input
                          type="email"
                          value={amEmail}
                          onChange={e => setAmEmail(e.target.value)}
                          className="w-full bg-slate-900 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono"
                        />
                      </div>
                      <button
                        onClick={() => setIsEditingAM(false)}
                        className="w-full py-1.5 bg-cyan-500 text-navy-950 font-bold rounded-lg text-xs"
                      >
                        Save Assigned Account Lead
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-3.5 p-3 rounded-xl bg-white/5 border border-white/5">
                      <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-purple-500/30 to-indigo-600/30 border border-purple-500/40 flex items-center justify-center text-purple-300 font-bold text-sm shrink-0 font-display">
                        {amName.split(' ').map(n => n[0]).join('')}
                      </div>

                      <div className="space-y-0.5">
                        <div className="font-bold text-white text-sm">{amName}</div>
                        <div className="text-[11px] text-slate-400">{amTitle}</div>
                        <a href={`mailto:${amEmail}`} className="text-[10px] font-mono text-cyan-400 hover:underline flex items-center space-x-1">
                          <Mail className="w-3 h-3" />
                          <span>{amEmail}</span>
                        </a>
                      </div>
                    </div>
                  )}

                  <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-xs text-slate-300 space-y-1">
                    <span className="font-bold text-cyan-300 font-mono text-[10px] uppercase block">Relationship Strategy</span>
                    <p className="text-[11px] text-slate-300">
                      Primary focus is cultivating C-Suite sponsorship for upcoming enterprise digital transformation and summit initiatives.
                    </p>
                  </div>
                </div>

                {/* Company Influence Score Breakdown */}
                <div className="lg:col-span-2 p-5 rounded-xl bg-navy-950 border border-white/10 space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-mono uppercase text-purple-400 font-bold flex items-center space-x-1.5">
                      <Sparkles className="w-4 h-4 text-purple-400" />
                      <span>Company Influence Rating & Score Analytics</span>
                    </h4>
                    <span className="text-xs font-bold font-mono px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                      {influenceTier}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="p-3 rounded-xl bg-white/5 space-y-1">
                      <span className="text-[10px] font-mono text-slate-400 uppercase">C-Suite Roster Depth</span>
                      <div className="text-lg font-bold text-white">{cLevelCount} Key Decision Makers</div>
                      <p className="text-[10px] text-slate-400">Chiefs, Presidents & VPs</p>
                    </div>

                    <div className="p-3 rounded-xl bg-white/5 space-y-1">
                      <span className="text-[10px] font-mono text-slate-400 uppercase">Verified Contact Ratio</span>
                      <div className="text-lg font-bold text-emerald-400">
                        {Math.round((verifiedCount / (executives.length || 1)) * 100)}% Verified
                      </div>
                      <p className="text-[10px] text-slate-400">{verifiedCount} of {executives.length} contacts</p>
                    </div>

                    <div className="p-3 rounded-xl bg-white/5 space-y-1">
                      <span className="text-[10px] font-mono text-slate-400 uppercase">VIP Summit Engagement</span>
                      <div className="text-lg font-bold text-amber-300">{allAttendedEvents.length} Summits</div>
                      <p className="text-[10px] text-slate-400">Corporate participation</p>
                    </div>
                  </div>

                  <div className="space-y-1.5 pt-1">
                    <div className="flex justify-between text-[10px] font-mono text-slate-400">
                      <span>Influence Score Benchmark</span>
                      <span className="text-purple-300 font-bold">{influenceScore} / 100</span>
                    </div>
                    <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div 
                        className="bg-gradient-to-r from-cyan-400 via-indigo-500 to-purple-500 h-full rounded-full transition-all duration-500" 
                        style={{ width: `${influenceScore}%` }} 
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* EXECUTIVE ROSTER PREVIEW & PIPELINE METRICS */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Executive Roster Summary */}
                <div className="p-5 rounded-xl bg-navy-950 border border-white/10 space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-mono uppercase text-cyan-400 font-bold flex items-center space-x-1.5">
                      <Users className="w-4 h-4" />
                      <span>Executive Leadership Roster</span>
                    </h4>

                    {onOpenAddExecForCompany && (
                      <button
                        onClick={() => onOpenAddExecForCompany(companyName, industry)}
                        className="text-xs text-cyan-300 hover:underline font-mono flex items-center space-x-1"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Add Exec</span>
                      </button>
                    )}
                  </div>

                  <div className="space-y-2.5">
                    {executives.length === 0 ? (
                      <p className="text-slate-500 text-xs italic py-4 text-center font-mono">No executives logged under this company yet.</p>
                    ) : (
                      executives.map(exec => (
                        <div key={exec.id} className="p-3 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between gap-3 hover:border-cyan-500/30 transition-all">
                          <div className="flex items-center space-x-3 min-w-0">
                            <img
                              src={exec.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200'}
                              alt={exec.fullName}
                              className="w-9 h-9 rounded-full object-cover border border-cyan-400/30 shrink-0"
                            />
                            <div className="min-w-0">
                              <button
                                onClick={() => onSelectExecutive(exec)}
                                className="font-bold text-white hover:text-cyan-300 text-xs truncate text-left block"
                              >
                                {exec.fullName}
                              </button>
                              <div className="text-[11px] text-slate-400 truncate">{exec.position}</div>
                            </div>
                          </div>

                          <div className="flex items-center space-x-1.5 shrink-0">
                            <button
                              onClick={() => onComposeEmail(exec)}
                              className="p-1.5 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 transition-colors"
                              title="Email Executive"
                            >
                              <Mail className="w-3.5 h-3.5" />
                            </button>

                            {onScheduleMeeting && (
                              <button
                                onClick={() => onScheduleMeeting(exec)}
                                className="p-1.5 rounded-lg bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 transition-colors"
                                title="Schedule Meeting"
                              >
                                <CalendarPlus className="w-3.5 h-3.5" />
                              </button>
                            )}

                            <button
                              onClick={() => onSelectExecutive(exec)}
                              className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 text-[10px] font-mono font-bold"
                            >
                              Profile
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Pipeline Summary Panel */}
                <div className="p-5 rounded-xl bg-navy-950 border border-white/10 space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-mono uppercase text-emerald-400 font-bold flex items-center space-x-1.5">
                      <DollarSign className="w-4 h-4" />
                      <span>Commercial Pipeline Metrics</span>
                    </h4>

                    <button
                      onClick={() => {
                        setActiveTab('pipeline');
                        setShowAddOppForm(true);
                      }}
                      className="text-xs text-emerald-400 hover:underline font-mono flex items-center space-x-1"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Create Deal</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                      <span className="text-[10px] font-mono text-slate-400 uppercase block">Total Pipeline</span>
                      <span className="text-lg font-bold text-emerald-400 font-display">${totalPipelineValue.toLocaleString()}</span>
                    </div>

                    <div className="p-3.5 rounded-xl bg-blue-500/10 border border-blue-500/20">
                      <span className="text-[10px] font-mono text-slate-400 uppercase block">Weighted Pipeline</span>
                      <span className="text-lg font-bold text-blue-300 font-display">${Math.round(weightedPipelineValue).toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="text-[10px] font-mono text-slate-400 uppercase">Active Opportunities ({allOpportunities.length})</span>
                    {allOpportunities.length === 0 ? (
                      <p className="text-slate-500 text-xs italic py-2 font-mono">No active deals registered for {companyName}.</p>
                    ) : (
                      allOpportunities.slice(0, 3).map(opp => (
                        <div key={opp.id} className="p-2.5 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between text-xs">
                          <div>
                            <div className="font-bold text-white">{opp.title}</div>
                            <div className="text-[10px] text-slate-400 font-mono">Exec: {opp.execName}</div>
                          </div>
                          <div className="text-right font-mono">
                            <div className="font-bold text-emerald-400">${opp.value.toLocaleString()}</div>
                            <div className="text-[9px] text-slate-400">{opp.stage}</div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* TAB 2: EXECUTIVE ROSTER */}
          {activeTab === 'roster' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between bg-navy-950 p-4 rounded-xl border border-white/10">
                <div>
                  <h4 className="font-bold text-white text-sm">Company Executive Roster ({executives.length})</h4>
                  <p className="text-xs text-slate-400 font-mono">Direct leadership decision-makers at {companyName}</p>
                </div>

                {onOpenAddExecForCompany && (
                  <button
                    onClick={() => onOpenAddExecForCompany(companyName, industry)}
                    className="px-3.5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-navy-950 font-bold text-xs flex items-center space-x-1.5 shadow-lg shadow-cyan-500/20 transition-all"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Executive</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {executives.map(exec => (
                  <div key={exec.id} className="p-5 rounded-2xl bg-navy-950 border border-white/10 hover:border-cyan-500/40 transition-all space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center space-x-3.5">
                        <img
                          src={exec.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200'}
                          alt={exec.fullName}
                          className="w-12 h-12 rounded-xl object-cover ring-2 ring-cyan-500/30"
                        />
                        <div>
                          <h5 className="font-bold text-white text-sm hover:text-cyan-300 cursor-pointer" onClick={() => onSelectExecutive(exec)}>
                            {exec.fullName}
                          </h5>
                          <p className="text-xs text-slate-300">{exec.position}</p>
                          <div className="flex items-center space-x-2 mt-1">
                            <span className={`px-2 py-0.2 rounded text-[9px] font-mono font-bold uppercase ${
                              exec.contactStatus === 'Verified' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                            }`}>
                              {exec.contactStatus}
                            </span>
                            <span className="text-[10px] font-mono text-cyan-400">{exec.relationshipStage}</span>
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => onSelectExecutive(exec)}
                        className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold font-mono"
                      >
                        Profile 360°
                      </button>
                    </div>

                    <div className="space-y-1.5 pt-2 border-t border-white/5 text-xs">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Email:</span>
                        <a href={`mailto:${exec.email}`} className="text-cyan-300 font-mono font-bold hover:underline">{exec.email}</a>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Phone:</span>
                        <span className="text-white font-mono">{exec.contactNumber || exec.phoneNumber || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Last Contact:</span>
                        <span className="text-slate-300 font-mono">{exec.lastContactDate || 'None logged'}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-end space-x-2 pt-2 border-t border-white/5">
                      <button
                        onClick={() => onComposeEmail(exec)}
                        className="px-3 py-1.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 font-bold text-xs flex items-center space-x-1"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        <span>Email</span>
                      </button>

                      {onScheduleMeeting && (
                        <button
                          onClick={() => onScheduleMeeting(exec)}
                          className="px-3 py-1.5 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-purple-300 font-bold text-xs flex items-center space-x-1"
                        >
                          <CalendarPlus className="w-3.5 h-3.5" />
                          <span>Meeting</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: PIPELINE & OPPORTUNITIES */}
          {activeTab === 'pipeline' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between bg-navy-950 p-4 rounded-xl border border-white/10">
                <div>
                  <h4 className="font-bold text-white text-sm">Commercial Opportunities ({allOpportunities.length})</h4>
                  <p className="text-xs text-slate-400 font-mono">Active pipeline value across executives: ${totalPipelineValue.toLocaleString()}</p>
                </div>

                <button
                  onClick={() => setShowAddOppForm(!showAddOppForm)}
                  className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-navy-950 font-bold text-xs flex items-center space-x-1.5 shadow-lg shadow-emerald-500/20 transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>{showAddOppForm ? 'Cancel' : 'Create New Deal'}</span>
                </button>
              </div>

              {/* Add Opportunity Form */}
              {showAddOppForm && (
                <form onSubmit={handleCreateOpportunitySubmit} className="p-5 rounded-2xl bg-navy-950 border border-emerald-500/40 space-y-4 animate-[fadeIn_0.2s_ease-out_1]">
                  <h5 className="font-bold text-emerald-400 text-xs font-mono uppercase">Add Business Opportunity for {companyName}</h5>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-mono text-slate-400 uppercase">Target Executive</label>
                      <select
                        value={selectedExecForOpp}
                        onChange={e => setSelectedExecForOpp(e.target.value)}
                        className="w-full mt-1 bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                      >
                        {executives.map(e => (
                          <option key={e.id} value={e.id}>{e.fullName} ({e.position})</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] font-mono text-slate-400 uppercase">Opportunity Title</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g., Digital Transformation Consulting"
                        value={oppTitle}
                        onChange={e => setOppTitle(e.target.value)}
                        className="w-full mt-1 bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-mono text-slate-400 uppercase">Estimated Value (USD)</label>
                      <input
                        type="number"
                        required
                        min="1000"
                        step="1000"
                        value={oppValue}
                        onChange={e => setOppValue(Number(e.target.value))}
                        className="w-full mt-1 bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-emerald-300 font-mono font-bold focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-mono text-slate-400 uppercase">Pipeline Stage</label>
                      <select
                        value={oppStage}
                        onChange={e => setOppStage(e.target.value)}
                        className="w-full mt-1 bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                      >
                        {OPPORTUNITY_STAGES.map(s => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      className="px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-navy-950 font-bold text-xs rounded-xl shadow-lg transition-all"
                    >
                      Save Deal
                    </button>
                  </div>
                </form>
              )}

              {/* INTERACTIVE KANBAN BOARD FOR COMPANY OPPORTUNITIES */}
              <div className="overflow-x-auto pb-4">
                <div className="flex gap-4 min-w-[1500px] items-stretch">
                  {OPPORTUNITY_STAGES.map(stage => {
                    const stageOpps = allOpportunities.filter(o => {
                      const norm = normalizeStage(o.stage);
                      return norm === stage;
                    });
                    const stageVal = stageOpps.reduce((sum, o) => sum + (o.value || 0), 0);
                    const isOver = dragOverStage === stage;

                    return (
                      <div
                        key={stage}
                        onDragOver={e => {
                          e.preventDefault();
                          e.dataTransfer.dropEffect = 'move';
                          if (dragOverStage !== stage) setDragOverStage(stage);
                        }}
                        onDragLeave={e => {
                          e.preventDefault();
                          setDragOverStage(null);
                        }}
                        onDrop={e => {
                          e.preventDefault();
                          setDragOverStage(null);
                          const oppId = e.dataTransfer.getData('text/plain') || draggedOppId;
                          if (!oppId) return;
                          const targetOpp = allOpportunities.find(o => o.id === oppId);
                          if (!targetOpp) return;

                          handleStageTransition(targetOpp, stage);
                          setDraggedOppId(null);
                        }}
                        className={`w-64 shrink-0 rounded-2xl p-3.5 border flex flex-col justify-between transition-all bg-navy-950/80 border-white/10 ${
                          isOver ? 'ring-2 ring-cyan-400/60 bg-white/[0.03]' : ''
                        }`}
                      >
                        <div>
                          <div className="pb-2.5 mb-2.5 border-b border-white/10 flex items-center justify-between">
                            <div>
                              <h5 className="text-xs font-bold text-white font-display uppercase tracking-wider">{stage}</h5>
                              <div className="text-xs font-mono font-bold text-emerald-400 mt-0.5">${stageVal.toLocaleString()}</div>
                            </div>
                            <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-bold bg-white/10 text-cyan-300">
                              {stageOpps.length}
                            </span>
                          </div>

                          {isOver && (
                            <div className="mb-2 p-2 rounded-lg border border-dashed border-cyan-400 bg-cyan-500/10 text-center text-cyan-300 text-[10px] font-mono animate-pulse">
                              Drop to move to {stage}
                            </div>
                          )}

                          <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1">
                            {stageOpps.map(opp => (
                              <div
                                key={opp.id}
                                draggable={true}
                                onDragStart={e => {
                                  e.dataTransfer.setData('text/plain', opp.id);
                                  setDraggedOppId(opp.id);
                                }}
                                className="group p-3 rounded-xl bg-slate-900 border border-white/10 hover:border-emerald-500/40 transition-all cursor-grab active:cursor-grabbing shadow-md"
                              >
                                <div className="text-xs font-bold text-white mb-1 group-hover:text-cyan-300 transition-colors flex items-center space-x-1">
                                  <span className="truncate">{opp.title}</span>
                                </div>

                                <div className="text-[10px] font-mono text-slate-400 mb-2">
                                  Linked: <span className="text-cyan-300 font-bold">{opp.execName}</span>
                                </div>

                                <div className="bg-white/5 p-2 rounded-lg space-y-1 text-[10px] font-mono">
                                  <div className="flex items-center justify-between font-bold text-emerald-400">
                                    <span>Value:</span>
                                    <span>${opp.value.toLocaleString()}</span>
                                  </div>
                                  <div className="flex items-center justify-between text-slate-300">
                                    <span>Prob / Exp:</span>
                                    <span>{opp.probability}% (${Math.round((opp.value * opp.probability) / 100).toLocaleString()})</span>
                                  </div>
                                  <div className="flex items-center justify-between text-purple-300">
                                    <span>Staff:</span>
                                    <span>{opp.assignedTeamMember || companyInfo?.accountManager?.name || 'Jane Marie Baluna'}</span>
                                  </div>
                                </div>

                                <div className="pt-2 border-t border-white/10 flex items-center justify-between">
                                  <span className="text-[9px] font-mono text-slate-500">Close: {opp.expectedCloseDate}</span>
                                  <select
                                    value={normalizeStage(opp.stage)}
                                    onChange={e => handleStageTransition(opp, e.target.value as BusinessOpportunityStage)}
                                    className="bg-slate-950 text-[10px] text-cyan-300 border border-white/10 rounded px-1.5 py-0.5 focus:outline-none cursor-pointer"
                                  >
                                    {OPPORTUNITY_STAGES.map(s => (
                                      <option key={s} value={s}>{s}</option>
                                    ))}
                                  </select>
                                </div>
                              </div>
                            ))}

                            {stageOpps.length === 0 && (
                              <div className="py-6 text-center text-slate-500 text-[10px] italic font-mono">
                                No {stage} deals
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: COMMUNICATION SUMMARY */}
          {activeTab === 'communications' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="p-4 rounded-xl bg-navy-950 border border-white/10 space-y-1">
                  <span className="text-[10px] font-mono text-slate-400 uppercase">Emails Exchanged</span>
                  <div className="text-xl font-bold text-cyan-300">{totalEmailsCount} Messages</div>
                </div>

                <div className="p-4 rounded-xl bg-navy-950 border border-white/10 space-y-1">
                  <span className="text-[10px] font-mono text-slate-400 uppercase">Phone Calls Logged</span>
                  <div className="text-xl font-bold text-emerald-300">{totalCallsCount} Calls</div>
                </div>

                <div className="p-4 rounded-xl bg-navy-950 border border-white/10 space-y-1">
                  <span className="text-[10px] font-mono text-slate-400 uppercase">Executive Meetings</span>
                  <div className="text-xl font-bold text-purple-300">{totalMeetingsCount} Meetings</div>
                </div>

                <div className="p-4 rounded-xl bg-navy-950 border border-white/10 space-y-1">
                  <span className="text-[10px] font-mono text-slate-400 uppercase">Notes & Touchpoints</span>
                  <div className="text-xl font-bold text-amber-300">{totalNotesCount} Notes</div>
                </div>
              </div>

              {/* LOG INTERACTION FORM */}
              <form onSubmit={handleAddNoteSubmit} className="p-4 rounded-xl bg-navy-950 border border-cyan-500/30 space-y-3">
                <h4 className="text-xs font-mono uppercase text-cyan-400 font-bold">Log Company Activity or Executive Interaction</h4>
                
                <div className="flex flex-col sm:flex-row gap-2">
                  <select
                    value={selectedExecForNote}
                    onChange={e => setSelectedExecForNote(e.target.value)}
                    className="bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                  >
                    {executives.map(e => (
                      <option key={e.id} value={e.id}>{e.fullName}</option>
                    ))}
                  </select>

                  <select
                    value={noteType}
                    onChange={e => setNoteType(e.target.value as any)}
                    className="bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-cyan-300 font-mono font-bold focus:outline-none"
                  >
                    <option value="Note">Note</option>
                    <option value="Email">Email</option>
                    <option value="Meeting">Meeting</option>
                    <option value="Call">Call</option>
                  </select>

                  <input
                    type="text"
                    required
                    placeholder="Record key conversation notes or outcomes..."
                    value={noteText}
                    onChange={e => setNoteText(e.target.value)}
                    className="flex-1 bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                  />

                  <button
                    type="submit"
                    className="px-5 py-2 bg-cyan-500 hover:bg-cyan-400 text-navy-950 font-bold text-xs rounded-xl shadow-md shrink-0"
                  >
                    Log Interaction
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 5: TIMELINE */}
          {activeTab === 'timeline' && (
            <div className="space-y-4">
              <h4 className="text-xs font-mono uppercase text-cyan-400 font-bold">Chronological Company Relationship Timeline</h4>

              <div className="space-y-3 relative before:absolute before:inset-0 before:left-4 before:w-0.5 before:bg-white/10">
                {allInteractions.length === 0 ? (
                  <p className="text-slate-500 text-xs italic py-8 text-center font-mono">No interaction logs found for this company.</p>
                ) : (
                  allInteractions.map(item => (
                    <div key={item.id} className="relative pl-9 space-y-1">
                      <div className="absolute left-2.5 top-3 -translate-x-1/2 w-3 h-3 rounded-full bg-cyan-400 border-2 border-slate-900" />
                      <div className="p-4 rounded-xl bg-navy-950 border border-white/10 space-y-1.5">
                        <div className="flex items-center justify-between text-[10px] font-mono">
                          <div className="flex items-center space-x-2">
                            <span className="px-2 py-0.5 rounded font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                              {item.type}
                            </span>
                            <span className="text-white font-bold">{item.execName}</span>
                          </div>
                          <span className="text-slate-400">{new Date(item.timestamp).toLocaleString()}</span>
                        </div>
                        <p className="text-xs text-slate-200 leading-relaxed">{item.content}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 6: EVENTS */}
          {activeTab === 'events' && (
            <div className="space-y-6">
              <div className="p-5 rounded-xl bg-navy-950 border border-white/10 space-y-4">
                <h4 className="text-xs font-mono uppercase text-purple-400 font-bold">VIP Events & Summits Attended</h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {allAttendedEvents.length === 0 ? (
                    <p className="text-slate-500 text-xs italic py-4 col-span-2 font-mono text-center">No recorded VIP event attendance logged for {companyName}.</p>
                  ) : (
                    allAttendedEvents.map((evt, i) => (
                      <div key={i} className="p-3.5 rounded-xl bg-white/5 border border-white/5 flex items-center space-x-3">
                        <div className="p-2 rounded-lg bg-purple-500/20 text-purple-300">
                          <Award className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="font-bold text-white text-xs">{evt}</div>
                          <div className="text-[10px] font-mono text-slate-400">VIP Corporate Representation</div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="p-5 rounded-xl bg-navy-950 border border-white/10 space-y-4">
                <h4 className="text-xs font-mono uppercase text-cyan-400 font-bold">Upcoming Target VIP Summits</h4>
                <div className="space-y-2.5">
                  {events.filter(e => e.status === 'Upcoming').map(evt => (
                    <div key={evt.id} className="p-3.5 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between">
                      <div>
                        <div className="font-bold text-white text-xs">{evt.name}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{evt.date} • {evt.venue}</div>
                      </div>
                      <button
                        onClick={() => executives[0] && onComposeEmail(executives[0])}
                        className="px-3 py-1.5 rounded-xl bg-cyan-500/20 text-cyan-300 font-mono text-xs font-bold hover:bg-cyan-500/30 transition-all border border-cyan-500/30"
                      >
                        Invite Exec →
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 7: DOCUMENTS */}
          {activeTab === 'documents' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between bg-navy-950 p-4 rounded-xl border border-white/10">
                <div>
                  <h4 className="font-bold text-white text-sm">Company Document Repository ({localDocs.length})</h4>
                  <p className="text-xs text-slate-400 font-mono">Contracts, Proposals, NDAs, and Meeting Briefs</p>
                </div>

                <button
                  onClick={() => setShowDocForm(!showDocForm)}
                  className="px-3.5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-navy-950 font-bold text-xs flex items-center space-x-1.5 shadow-lg shadow-cyan-500/20 transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>{showDocForm ? 'Cancel' : 'Upload Document'}</span>
                </button>
              </div>

              {/* Upload Document Form */}
              {showDocForm && (
                <form onSubmit={handleDocUploadSubmit} className="p-4 rounded-xl bg-navy-950 border border-cyan-500/40 space-y-3">
                  <h5 className="font-bold text-cyan-400 text-xs font-mono uppercase">Upload Document to {companyName} Repository</h5>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-mono text-slate-400">Document Title</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g., Exec Transformation NDA 2026"
                        value={docTitle}
                        onChange={e => setDocTitle(e.target.value)}
                        className="w-full mt-1 bg-slate-900 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-mono text-slate-400">Category</label>
                      <select
                        value={docCategory}
                        onChange={e => setDocCategory(e.target.value as any)}
                        className="w-full mt-1 bg-slate-900 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white"
                      >
                        <option value="Contract">Contract</option>
                        <option value="Proposal">Proposal</option>
                        <option value="NDR">NDR / NDA</option>
                        <option value="Meeting Brief">Meeting Brief</option>
                        <option value="Presentation">Presentation</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      className="px-4 py-1.5 bg-cyan-500 text-navy-950 font-bold text-xs rounded-xl"
                    >
                      Save Document
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-2.5">
                {localDocs.map(doc => (
                  <div key={doc.id} className="p-3.5 rounded-xl bg-navy-950 border border-white/10 flex items-center justify-between text-xs hover:border-cyan-500/30 transition-all">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400">
                        <Paperclip className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-bold text-white">{doc.title}</div>
                        <div className="text-[10px] text-slate-400 font-mono">Uploaded: {doc.uploadedAt} • Size: {doc.size || '1.8 MB'}</div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-white/10 text-slate-300">
                        {doc.category}
                      </span>
                      <button 
                        onClick={() => alert(`Downloading ${doc.title}...`)}
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-cyan-500/20 text-slate-300 hover:text-cyan-300" 
                        title="Download Document"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>

      {/* DEDICATED COMPANY REPORT MODAL */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-navy-950/95 backdrop-blur-md overflow-y-auto">
          <div className="bg-slate-900 border border-cyan-500/40 rounded-2xl w-full max-w-4xl shadow-2xl p-6 space-y-6 my-auto text-slate-200">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center space-x-3">
                <Building2 className="w-6 h-6 text-cyan-400" />
                <div>
                  <h3 className="font-display font-extrabold text-xl text-white">Company Intelligence Report</h3>
                  <p className="text-xs text-slate-400 font-mono">{companyName} Executive Workspace Summary</p>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => window.print()}
                  className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white font-mono text-xs flex items-center space-x-1"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Report</span>
                </button>
                <button
                  onClick={() => setShowReportModal(false)}
                  className="p-1.5 text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="space-y-4 text-xs font-mono leading-relaxed bg-navy-950 p-5 rounded-xl border border-white/10 max-h-[60vh] overflow-y-auto">
              <div className="border-b border-white/10 pb-3">
                <span className="text-cyan-400 font-bold uppercase block text-sm">1. Executive Overview</span>
                <p className="text-slate-300 mt-1">
                  Company: {companyName} | Sector: {industry} | Region: {companyInfo?.country || 'Philippines'}<br />
                  Assigned Account Director: {amName} ({amTitle})<br />
                  Influence Rating: {influenceScore}/100 ({influenceTier})
                </p>
              </div>

              <div className="border-b border-white/10 pb-3">
                <span className="text-cyan-400 font-bold uppercase block text-sm">2. Executive Roster & Decision Makers ({executives.length})</span>
                <div className="mt-2 space-y-1">
                  {executives.map((e, idx) => (
                    <div key={e.id} className="text-slate-300">
                      {idx + 1}. {e.fullName} — {e.position} [{e.contactStatus}] ({e.email})
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-b border-white/10 pb-3">
                <span className="text-cyan-400 font-bold uppercase block text-sm">3. Commercial Pipeline & Financial Impact</span>
                <p className="text-slate-300 mt-1">
                  Total Active Deals: {allOpportunities.length}<br />
                  Gross Pipeline Value: ${totalPipelineValue.toLocaleString()}<br />
                  Weighted Risk-Adjusted Value: ${Math.round(weightedPipelineValue).toLocaleString()}<br />
                  Average Deal Size: ${avgDealSize.toLocaleString()}
                </p>
              </div>

              <div>
                <span className="text-cyan-400 font-bold uppercase block text-sm">4. Account Strategy & Action Plan</span>
                <ul className="list-disc list-inside mt-1 text-slate-300 space-y-1">
                  <li>Maintain weekly communication rhythm with C-Level decision makers ({cLevelCount} contacts).</li>
                  <li>Advance pending commercial proposals towards stage closure.</li>
                  <li>Extend VIP summit invitations to unengaged executives.</li>
                </ul>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setShowReportModal(false)}
                className="px-5 py-2 bg-cyan-500 text-navy-950 font-bold text-xs rounded-xl"
              >
                Close Report
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
