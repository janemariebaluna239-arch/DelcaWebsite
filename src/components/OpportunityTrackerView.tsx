import React, { useState } from 'react';
import { 
  DollarSign, 
  TrendingUp, 
  Plus, 
  Calendar, 
  User, 
  Building2, 
  Search, 
  Filter, 
  CheckCircle2, 
  Clock, 
  X, 
  Briefcase, 
  Sparkles,
  PieChart,
  FileText,
  GripVertical,
  ArrowRight,
  UserCheck,
  Check,
  RotateCcw,
  AlertTriangle,
  ChevronRight,
  Award
} from 'lucide-react';
import { Executive, BusinessOpportunity, BusinessOpportunityStage, OPPORTUNITY_STAGES } from '../types';
import { getUpdatedOpportunityForStage, STAGE_DEFAULTS } from '../lib/opportunityUtils';

interface OpportunityTrackerViewProps {
  executives: Executive[];
  onSaveOpportunity: (opp: BusinessOpportunity) => void;
  onUpdateOpportunity?: (execId: string, oppId: string, data: any) => void;
  onOpen360Profile: (exec: Executive) => void;
}

export default function OpportunityTrackerView({
  executives,
  onSaveOpportunity,
  onUpdateOpportunity,
  onOpen360Profile
}: OpportunityTrackerViewProps) {
  const [viewMode, setViewMode] = useState<'kanban' | 'table'>('kanban');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingOpp, setEditingOpp] = useState<Partial<BusinessOpportunity> | null>(null);
  
  // Drag and Drop state
  const [draggedOppId, setDraggedOppId] = useState<string | null>(null);
  const [dragOverStage, setDragOverStage] = useState<BusinessOpportunityStage | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Helper to show transient notification toast
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Normalize stage string helper
  const normalizeStage = (st: string): BusinessOpportunityStage => {
    if (st === 'New Opportunity') return 'New Lead';
    if (st === 'In Discussion') return 'Qualified';
    if (OPPORTUNITY_STAGES.includes(st as any)) return st as BusinessOpportunityStage;
    return 'New Lead';
  };

  // Collect all opportunities from executives
  const allOpportunities: (BusinessOpportunity & { exec: Executive; normalizedStage: BusinessOpportunityStage })[] = executives.flatMap(exec => 
    (exec.opportunities || []).map(opp => ({ 
      ...opp, 
      exec,
      normalizedStage: normalizeStage(opp.stage)
    }))
  );

  // Metrics
  const totalPipeline = allOpportunities.reduce((sum, o) => sum + (o.value || 0), 0);
  const weightedPipeline = allOpportunities.reduce((sum, o) => sum + ((o.value || 0) * (o.probability || 0) / 100), 0);
  const wonDeals = allOpportunities.filter(o => o.normalizedStage === 'Won');
  const wonValue = wonDeals.reduce((sum, o) => sum + (o.value || 0), 0);
  const avgDealSize = allOpportunities.length ? Math.round(totalPipeline / allOpportunities.length) : 0;
  const winRate = allOpportunities.length ? Math.round((wonDeals.length / allOpportunities.length) * 100) : 0;

  // Filtered Opportunities
  const filteredOpps = allOpportunities.filter(item => {
    const matchesSearch = !searchTerm || (
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.exec.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.exec.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.assignedTeamMember && item.assignedTeamMember.toLowerCase().includes(searchTerm.toLowerCase()))
    );
    const matchesType = selectedTypeFilter === 'all' || item.opportunityType === selectedTypeFilter;
    return matchesSearch && matchesType;
  });

  // Handle stage transition
  const handleStageTransition = (oppWithExec: typeof allOpportunities[0], newStage: BusinessOpportunityStage) => {
    if (oppWithExec.normalizedStage === newStage) return;

    const { updatedOpp, logNote } = getUpdatedOpportunityForStage(
      oppWithExec,
      newStage,
      undefined
    );

    if (onUpdateOpportunity) {
      onUpdateOpportunity(oppWithExec.executiveId, oppWithExec.id, {
        ...updatedOpp,
        logNote
      });
    } else {
      onSaveOpportunity(updatedOpp);
    }

    showToast(`Moved "${oppWithExec.title}" to ${newStage}. Assigned to ${updatedOpp.assignedTeamMember}.`);
  };

  // Drag and Drop handlers
  const handleDragStart = (e: React.DragEvent, oppId: string) => {
    e.dataTransfer.setData('text/plain', oppId);
    setDraggedOppId(oppId);
  };

  const handleDragOver = (e: React.DragEvent, stage: BusinessOpportunityStage) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverStage !== stage) {
      setDragOverStage(stage);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOverStage(null);
  };

  const handleDrop = (e: React.DragEvent, targetStage: BusinessOpportunityStage) => {
    e.preventDefault();
    setDragOverStage(null);
    const oppId = e.dataTransfer.getData('text/plain') || draggedOppId;
    if (!oppId) return;

    const oppWithExec = allOpportunities.find(o => o.id === oppId);
    if (!oppWithExec) return;

    handleStageTransition(oppWithExec, targetStage);
    setDraggedOppId(null);
  };

  // Create / Edit modal handler
  const handleOpenAddModal = () => {
    setEditingOpp({
      id: `OPP-${Date.now().toString().slice(-5)}`,
      executiveId: executives[0]?.id || '',
      title: '',
      value: 150000,
      stage: 'New Lead',
      opportunityType: 'Consulting',
      expectedCloseDate: new Date(Date.now() + 60 * 24 * 3600 * 1000).toISOString().split('T')[0],
      probability: 20,
      assignedTeamMember: 'Jane Marie Baluna',
      notes: ''
    });
    setIsModalOpen(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOpp?.title || !editingOpp?.executiveId) return;

    const fullOpp: BusinessOpportunity = {
      id: editingOpp.id || `OPP-${Date.now().toString().slice(-5)}`,
      executiveId: editingOpp.executiveId,
      title: editingOpp.title,
      value: Number(editingOpp.value) || 0,
      stage: (editingOpp.stage as BusinessOpportunityStage) || 'New Lead',
      opportunityType: editingOpp.opportunityType || 'Consulting',
      expectedCloseDate: editingOpp.expectedCloseDate || new Date().toISOString().split('T')[0],
      probability: Number(editingOpp.probability) ?? 20,
      assignedTeamMember: editingOpp.assignedTeamMember || 'Jane Marie Baluna',
      notes: editingOpp.notes || '',
      createdAt: editingOpp.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    onSaveOpportunity(fullOpp);
    showToast(`Saved opportunity "${fullOpp.title}".`);
    setIsModalOpen(false);
  };

  // Stage theme colors
  const stageStyles: Record<BusinessOpportunityStage, { bg: string; border: string; text: string; ring: string }> = {
    'New Lead': { bg: 'bg-blue-950/40', border: 'border-blue-500/30', text: 'text-blue-400', ring: 'ring-blue-500/50' },
    'Qualified': { bg: 'bg-cyan-950/40', border: 'border-cyan-500/30', text: 'text-cyan-300', ring: 'ring-cyan-500/50' },
    'Proposal Sent': { bg: 'bg-amber-950/40', border: 'border-amber-500/30', text: 'text-amber-300', ring: 'ring-amber-500/50' },
    'Negotiation': { bg: 'bg-purple-950/40', border: 'border-purple-500/30', text: 'text-purple-300', ring: 'ring-purple-500/50' },
    'Won': { bg: 'bg-emerald-950/40', border: 'border-emerald-500/30', text: 'text-emerald-300', ring: 'ring-emerald-500/50' },
    'Lost': { bg: 'bg-rose-950/40', border: 'border-rose-500/30', text: 'text-rose-400', ring: 'ring-rose-500/50' },
    'Closed': { bg: 'bg-slate-900/60', border: 'border-slate-600/30', text: 'text-slate-400', ring: 'ring-slate-500/50' }
  };

  return (
    <div className="space-y-6">
      {/* TRANSIENT TOAST NOTIFICATION */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-500 text-navy-950 font-bold px-4 py-3 rounded-xl shadow-2xl flex items-center space-x-2 animate-[slideUp_0.2s_ease-out_1]">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span className="text-xs">{toastMessage}</span>
        </div>
      )}

      {/* HERO HEADER & PIPELINE DASHBOARD METRICS */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-navy-950 via-slate-900 to-navy-900 p-6 md:p-8 border border-white/10 shadow-2xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center space-x-2 text-emerald-400 font-mono text-xs uppercase tracking-wider mb-2">
              <DollarSign className="w-4 h-4 text-emerald-400" />
              <span>Commercial Pipeline Kanban Center</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-display font-bold text-white tracking-tight">
              Business Opportunity Kanban Workspace
            </h1>
            <p className="text-slate-400 text-sm max-w-2xl mt-1 leading-relaxed">
              Drag and drop deal cards across stage milestones. Stage transitions automatically calculate expected revenues, reassign responsible staff, recalculate target close dates, and log activity history.
            </p>
          </div>

          <button
            onClick={handleOpenAddModal}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-emerald-300 hover:to-teal-400 text-navy-950 font-bold text-xs flex items-center space-x-2 shadow-lg shadow-emerald-500/20 shrink-0 transition-all hover:scale-105"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Opportunity</span>
          </button>
        </div>

        {/* METRICS SUMMARY */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mt-6 pt-6 border-t border-white/10">
          <div className="bg-white/5 rounded-xl p-3.5 border border-white/5">
            <div className="text-[10px] font-mono text-emerald-400 uppercase">Total Pipeline</div>
            <div className="text-xl md:text-2xl font-bold font-display text-white mt-0.5">
              ${totalPipeline.toLocaleString()}
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">{allOpportunities.length} Total Opportunities</div>
          </div>

          <div className="bg-white/5 rounded-xl p-3.5 border border-white/5">
            <div className="text-[10px] font-mono text-cyan-400 uppercase">Weighted Expected Revenue</div>
            <div className="text-xl md:text-2xl font-bold font-display text-cyan-300 mt-0.5">
              ${Math.round(weightedPipeline).toLocaleString()}
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">Stage probability weighted</div>
          </div>

          <div className="bg-white/5 rounded-xl p-3.5 border border-white/5">
            <div className="text-[10px] font-mono text-emerald-400 uppercase">Closed / Won Contracts</div>
            <div className="text-xl md:text-2xl font-bold font-display text-emerald-300 mt-0.5">
              ${wonValue.toLocaleString()}
            </div>
            <div className="text-[10px] text-emerald-400 mt-0.5">{wonDeals.length} Won Deals</div>
          </div>

          <div className="bg-white/5 rounded-xl p-3.5 border border-white/5">
            <div className="text-[10px] font-mono text-purple-400 uppercase">Avg Contract Size</div>
            <div className="text-xl md:text-2xl font-bold font-display text-purple-300 mt-0.5">
              ${avgDealSize.toLocaleString()}
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">Per enterprise account</div>
          </div>

          <div className="bg-white/5 rounded-xl p-3.5 border border-white/5">
            <div className="text-[10px] font-mono text-amber-400 uppercase">Pipeline Win Rate</div>
            <div className="text-xl md:text-2xl font-bold font-display text-amber-300 mt-0.5">
              {winRate}%
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">Closed won ratio</div>
          </div>
        </div>
      </div>

      {/* TOOLBAR: SEARCH, FILTERS, & VIEW MODE */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-navy-900/80 p-4 rounded-2xl border border-white/10 shadow-lg">
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <div className="w-full sm:w-72 relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search opportunity title, executive, staff..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full bg-slate-950 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div className="flex items-center space-x-2">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={selectedTypeFilter}
              onChange={e => setSelectedTypeFilter(e.target.value)}
              className="bg-slate-950 text-xs text-slate-300 border border-white/10 rounded-xl px-3 py-2 focus:outline-none focus:border-cyan-400"
            >
              <option value="all">All Opportunity Types</option>
              <option value="Consulting">Consulting</option>
              <option value="Software Licensing">Software Licensing</option>
              <option value="Partnership">Partnership</option>
              <option value="Proposal">Proposal</option>
              <option value="Advisory">Advisory</option>
            </select>
          </div>
        </div>

        <div className="flex items-center space-x-2 shrink-0">
          <button
            onClick={() => setViewMode('kanban')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold font-mono transition-all flex items-center space-x-1.5 ${
              viewMode === 'kanban' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm' : 'bg-white/5 text-slate-400 hover:text-white'
            }`}
          >
            <PieChart className="w-3.5 h-3.5" />
            <span>Interactive Kanban</span>
          </button>

          <button
            onClick={() => setViewMode('table')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold font-mono transition-all flex items-center space-x-1.5 ${
              viewMode === 'table' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm' : 'bg-white/5 text-slate-400 hover:text-white'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Data Grid</span>
          </button>
        </div>
      </div>

      {/* INTERACTIVE KANBAN BOARD */}
      {viewMode === 'kanban' && (
        <div className="overflow-x-auto pb-6">
          <div className="flex gap-4 min-w-[1600px] items-stretch">
            {OPPORTUNITY_STAGES.map(stage => {
              const stageOpps = filteredOpps.filter(o => o.normalizedStage === stage);
              const stageValue = stageOpps.reduce((sum, o) => sum + (o.value || 0), 0);
              const stageWeighted = stageOpps.reduce((sum, o) => sum + ((o.value || 0) * (o.probability || 0) / 100), 0);
              const style = stageStyles[stage];
              const isOver = dragOverStage === stage;
              const defaultRules = STAGE_DEFAULTS[stage];

              return (
                <div
                  key={stage}
                  onDragOver={e => handleDragOver(e, stage)}
                  onDragLeave={handleDragLeave}
                  onDrop={e => handleDrop(e, stage)}
                  className={`w-72 shrink-0 rounded-2xl p-4 border flex flex-col justify-between transition-all duration-200 ${style.bg} ${style.border} ${
                    isOver ? `ring-2 ${style.ring} bg-white/[0.03] scale-[1.01]` : ''
                  }`}
                >
                  <div>
                    {/* COLUMN HEADER */}
                    <div className="pb-3 mb-3 border-b border-white/10 flex items-center justify-between">
                      <div>
                        <div className="flex items-center space-x-2">
                          <h4 className={`text-xs font-bold font-display uppercase tracking-wider ${style.text}`}>
                            {stage}
                          </h4>
                          <span className="text-[10px] font-mono text-slate-500">
                            ({defaultRules.probability}%)
                          </span>
                        </div>
                        <div className="text-xs font-bold font-mono text-emerald-400 mt-1">
                          ${stageValue.toLocaleString()}
                        </div>
                        <div className="text-[9px] font-mono text-slate-400">
                          Expected: ${Math.round(stageWeighted).toLocaleString()}
                        </div>
                      </div>

                      <span className="px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-white/10 text-white border border-white/10">
                        {stageOpps.length}
                      </span>
                    </div>

                    {/* DROP TARGET INDICATOR */}
                    {isOver && (
                      <div className="mb-3 p-3 rounded-xl border-2 border-dashed border-cyan-400/60 bg-cyan-500/10 text-center text-cyan-300 font-mono text-xs animate-pulse">
                        Drop opportunity here to update to {stage}
                      </div>
                    )}

                    {/* OPPORTUNITY CARDS LIST */}
                    <div className="space-y-3 max-h-[650px] overflow-y-auto pr-1">
                      {stageOpps.map(opp => (
                        <div
                          key={opp.id}
                          draggable={true}
                          onDragStart={e => handleDragStart(e, opp.id)}
                          className={`group bg-slate-950/90 rounded-xl p-3.5 border border-white/10 hover:border-emerald-400/60 transition-all duration-200 cursor-grab active:cursor-grabbing shadow-lg relative ${
                            draggedOppId === opp.id ? 'opacity-40 border-dashed border-cyan-400' : ''
                          }`}
                        >
                          {/* DRAG HANDLE & TITLE */}
                          <div className="flex items-start justify-between gap-2 mb-1.5">
                            <div className="flex items-start space-x-1.5">
                              <GripVertical className="w-4 h-4 text-slate-600 group-hover:text-slate-400 shrink-0 mt-0.5" />
                              <div className="text-xs font-bold text-white group-hover:text-cyan-300 transition-colors leading-snug">
                                {opp.title}
                              </div>
                            </div>
                            <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-white/5 text-slate-400 shrink-0 border border-white/5">
                              {opp.opportunityType}
                            </span>
                          </div>

                          {/* LINKED EXECUTIVE & COMPANY */}
                          <div className="text-[11px] text-slate-400 flex items-center space-x-1.5 mb-2.5 pl-5">
                            <Building2 className="w-3 h-3 text-cyan-400 shrink-0" />
                            <span 
                              onClick={() => onOpen360Profile(opp.exec)}
                              className="text-cyan-300 hover:underline cursor-pointer font-medium truncate"
                            >
                              {opp.exec.fullName} ({opp.exec.company})
                            </span>
                          </div>

                          {/* FINANCIAL & PROBABILITY BENCHMARK */}
                          <div className="bg-white/5 p-2.5 rounded-xl space-y-1.5 my-2.5 text-[10px] font-mono border border-white/5">
                            <div className="flex items-center justify-between font-bold">
                              <span className="text-slate-400">Total Contract:</span>
                              <span className="text-emerald-400 font-bold">${opp.value.toLocaleString()}</span>
                            </div>

                            <div className="flex items-center justify-between text-slate-300">
                              <span className="text-slate-400">Expected Rev ({opp.probability}%):</span>
                              <span className="text-cyan-300 font-bold">
                                ${Math.round((opp.value * opp.probability) / 100).toLocaleString()}
                              </span>
                            </div>

                            {/* PROBABILITY BAR */}
                            <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden mt-1">
                              <div 
                                className={`h-full rounded-full transition-all duration-300 ${
                                  opp.probability >= 80 ? 'bg-emerald-400' : opp.probability >= 50 ? 'bg-cyan-400' : 'bg-amber-400'
                                }`}
                                style={{ width: `${opp.probability}%` }}
                              />
                            </div>
                          </div>

                          {/* ASSIGNED STAFF & CLOSE DATE METADATA */}
                          <div className="space-y-1 text-[10px] font-mono text-slate-400 pt-1 pb-2">
                            <div className="flex items-center justify-between">
                              <span className="flex items-center space-x-1 text-slate-400">
                                <UserCheck className="w-3 h-3 text-purple-400" />
                                <span>Assigned Staff:</span>
                              </span>
                              <span className="text-purple-300 font-bold">{opp.assignedTeamMember || 'Jane Marie Baluna'}</span>
                            </div>

                            <div className="flex items-center justify-between">
                              <span className="flex items-center space-x-1 text-slate-400">
                                <Clock className="w-3 h-3 text-slate-400" />
                                <span>Target Close:</span>
                              </span>
                              <span className="text-slate-200">{opp.expectedCloseDate}</span>
                            </div>
                          </div>

                          {/* QUICK STAGE SELECTOR DROPDOWN */}
                          <div className="pt-2 border-t border-white/10 flex items-center justify-between">
                            <span className="text-[9px] font-mono text-slate-500 uppercase">Move Stage:</span>
                            <select
                              value={opp.normalizedStage}
                              onChange={e => handleStageTransition(opp, e.target.value as BusinessOpportunityStage)}
                              className="bg-slate-900 text-[10px] text-cyan-300 font-bold border border-white/10 rounded px-2 py-1 focus:outline-none cursor-pointer"
                            >
                              {OPPORTUNITY_STAGES.map(s => (
                                <option key={s} value={s}>{s}</option>
                              ))}
                            </select>
                          </div>
                        </div>
                      ))}

                      {stageOpps.length === 0 && (
                        <div className="py-12 text-center text-slate-500 text-xs italic font-mono border border-dashed border-white/5 rounded-xl">
                          No opportunities in {stage}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* DATA TABLE VIEW */}
      {viewMode === 'table' && (
        <div className="bg-slate-900/90 rounded-2xl border border-white/10 overflow-x-auto shadow-2xl">
          <table className="w-full text-left text-xs">
            <thead className="bg-white/5 text-slate-400 font-mono text-[10px] uppercase border-b border-white/10">
              <tr>
                <th className="p-3.5">Opportunity Title</th>
                <th className="p-3.5">Executive Account</th>
                <th className="p-3.5">Type</th>
                <th className="p-3.5">Total Value</th>
                <th className="p-3.5">Win Prob %</th>
                <th className="p-3.5">Expected Revenue</th>
                <th className="p-3.5">Pipeline Stage</th>
                <th className="p-3.5">Assigned Staff</th>
                <th className="p-3.5">Target Close</th>
                <th className="p-3.5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-slate-300">
              {filteredOpps.map(opp => (
                <tr key={opp.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="p-3.5 font-bold text-white">{opp.title}</td>
                  <td className="p-3.5">
                    <span 
                      onClick={() => onOpen360Profile(opp.exec)}
                      className="text-cyan-300 hover:underline cursor-pointer font-medium"
                    >
                      {opp.exec.fullName}
                    </span>
                    <div className="text-[10px] text-slate-400">{opp.exec.company}</div>
                  </td>
                  <td className="p-3.5 font-mono text-slate-400">{opp.opportunityType}</td>
                  <td className="p-3.5 font-bold font-mono text-emerald-400">${opp.value.toLocaleString()}</td>
                  <td className="p-3.5 font-mono text-white">{opp.probability}%</td>
                  <td className="p-3.5 font-bold font-mono text-cyan-300">
                    ${Math.round((opp.value * opp.probability) / 100).toLocaleString()}
                  </td>
                  <td className="p-3.5">
                    <select
                      value={opp.normalizedStage}
                      onChange={e => handleStageTransition(opp, e.target.value as BusinessOpportunityStage)}
                      className="bg-slate-950 text-xs text-cyan-300 border border-white/10 rounded-lg px-2.5 py-1 focus:outline-none font-bold"
                    >
                      {OPPORTUNITY_STAGES.map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                  <td className="p-3.5 text-purple-300 font-mono text-[11px]">
                    {opp.assignedTeamMember || 'Jane Marie Baluna'}
                  </td>
                  <td className="p-3.5 font-mono text-slate-400">{opp.expectedCloseDate}</td>
                  <td className="p-3.5">
                    <button
                      onClick={() => onOpen360Profile(opp.exec)}
                      className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-cyan-300 text-[10px] font-mono border border-white/10"
                    >
                      Profile 360°
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* CREATE / EDIT MODAL */}
      {isModalOpen && editingOpp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-md">
          <div className="bg-slate-900 border border-white/10 rounded-2xl w-full max-w-lg p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-bold text-white font-display flex items-center space-x-2">
                <Briefcase className="w-4 h-4 text-emerald-400" />
                <span>Create Commercial Opportunity</span>
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-mono text-slate-400 uppercase text-[10px] mb-1">Opportunity Title</label>
                <input
                  type="text"
                  required
                  value={editingOpp.title || ''}
                  onChange={e => setEditingOpp({ ...editingOpp, title: e.target.value })}
                  placeholder="e.g. Cloud ERP Enterprise Migration"
                  className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block font-mono text-slate-400 uppercase text-[10px] mb-1">Target Executive Account</label>
                <select
                  value={editingOpp.executiveId || ''}
                  onChange={e => setEditingOpp({ ...editingOpp, executiveId: e.target.value })}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
                >
                  {executives.map(e => (
                    <option key={e.id} value={e.id}>{e.fullName} ({e.company})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-slate-400 uppercase text-[10px] mb-1">Estimated Value ($ USD)</label>
                  <input
                    type="number"
                    value={editingOpp.value || 0}
                    onChange={e => setEditingOpp({ ...editingOpp, value: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400 font-mono"
                  />
                </div>

                <div>
                  <label className="block font-mono text-slate-400 uppercase text-[10px] mb-1">Deal Type</label>
                  <select
                    value={editingOpp.opportunityType || 'Consulting'}
                    onChange={e => setEditingOpp({ ...editingOpp, opportunityType: e.target.value as any })}
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
                  >
                    <option value="Consulting">Consulting</option>
                    <option value="Proposal">Proposal</option>
                    <option value="Software Licensing">Software Licensing</option>
                    <option value="Partnership">Partnership</option>
                    <option value="Advisory">Advisory</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-slate-400 uppercase text-[10px] mb-1">Pipeline Stage</label>
                  <select
                    value={editingOpp.stage || 'New Lead'}
                    onChange={e => {
                      const newSt = e.target.value as BusinessOpportunityStage;
                      const defaults = STAGE_DEFAULTS[newSt] || STAGE_DEFAULTS['New Lead'];
                      setEditingOpp({
                        ...editingOpp,
                        stage: newSt,
                        probability: defaults.probability,
                        assignedTeamMember: defaults.assignedStaff
                      });
                    }}
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
                  >
                    {OPPORTUNITY_STAGES.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-mono text-slate-400 uppercase text-[10px] mb-1">Closing Probability (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={editingOpp.probability ?? 20}
                    onChange={e => setEditingOpp({ ...editingOpp, probability: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-slate-400 uppercase text-[10px] mb-1">Assigned Staff</label>
                  <input
                    type="text"
                    value={editingOpp.assignedTeamMember || 'Jane Marie Baluna'}
                    onChange={e => setEditingOpp({ ...editingOpp, assignedTeamMember: e.target.value })}
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400 font-mono"
                  />
                </div>

                <div>
                  <label className="block font-mono text-slate-400 uppercase text-[10px] mb-1">Target Close Date</label>
                  <input
                    type="date"
                    value={editingOpp.expectedCloseDate || ''}
                    onChange={e => setEditingOpp({ ...editingOpp, expectedCloseDate: e.target.value })}
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400 font-mono"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-white/10 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/5 text-slate-300 hover:bg-white/10 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-500 text-navy-950 font-bold"
                >
                  Save Opportunity
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
