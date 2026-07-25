/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Users,
  User,
  Plus, 
  Search, 
  SlidersHorizontal, 
  Trash2, 
  Edit3, 
  FileSpreadsheet, 
  Download, 
  Upload, 
  X, 
  Linkedin, 
  Globe, 
  Check, 
  ExternalLink,
  ChevronDown,
  ShieldCheck,
  Building2,
  MapPin,
  Mail,
  Phone,
  Calendar,
  UserCheck,
  CheckCircle2,
  Clock,
  AlertCircle,
  Copy,
  Layers,
  MessageSquare,
  Tag as TagIcon,
  DollarSign,
  TrendingUp,
  GitMerge,
  Share2,
  Link2,
  Network,
  Briefcase,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { Executive, ContactStatus, RelationshipStage, ContactSource, BusinessOpportunity, BusinessOpportunityStage, OPPORTUNITY_STAGES } from '../types';
import { 
  calculateProfileCompleteness, 
  getContactHealth, 
  findDuplicateContacts, 
  getReferralChain,
  getNetworkConnections,
  DuplicateGroup, 
  RELATIONSHIP_STAGES, 
  CONTACT_SOURCES 
} from '../lib/contactUtils';

interface ExecutiveManagementViewProps {
  executives: Executive[];
  onAddExecutive: (data: Partial<Executive>) => void;
  onEditExecutive: (id: string, data: Partial<Executive>) => void;
  onDeleteExecutive: (id: string) => void;
  onImportBulk: (list: Partial<Executive>[]) => void;
  onComposeEmail?: (exec: Executive) => void;
  onScheduleMeeting?: (exec: Executive) => void;
  onOpenInteraction?: (exec: Executive) => void;
  onSendInvitation?: (exec: Executive) => void;
  onAddInteractionNote?: (execId: string, note: { authorName: string; authorRole: string; type: 'Note' | 'Email' | 'Meeting' | 'Call' | 'Event Attendance'; content: string }) => Promise<void>;
  onMergeDuplicates?: (primaryId: string, duplicateIds: string[]) => Promise<void>;
  onAddOpportunity?: (execId: string, opp: any) => Promise<void>;
  onUpdateOpportunity?: (execId: string, oppId: string, data: any) => Promise<void>;
  onDeleteOpportunity?: (execId: string, oppId: string) => Promise<void>;
  userRole: 'Administrator' | 'Marketing Team' | 'Sales Team';
}

export default function ExecutiveManagementView({
  executives,
  onAddExecutive,
  onEditExecutive,
  onDeleteExecutive,
  onImportBulk,
  onComposeEmail,
  onScheduleMeeting,
  onOpenInteraction,
  onSendInvitation,
  onAddInteractionNote,
  onMergeDuplicates,
  onAddOpportunity,
  onUpdateOpportunity,
  onDeleteOpportunity,
  userRole
}: ExecutiveManagementViewProps) {
  // Advanced Search & Multi-Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [industryFilter, setIndustryFilter] = useState('All');
  const [countryFilter, setCountryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [stageFilter, setStageFilter] = useState('All');
  const [healthFilter, setHealthFilter] = useState('All');
  const [sortBy, setSortBy] = useState<'fullName' | 'company' | 'country' | 'completeness'>('fullName');

  // Modals / Drawer
  const [selectedExecDetail, setSelectedExecDetail] = useState<Executive | null>(null);
  const [active360Tab, setActive360Tab] = useState<'overview' | 'opportunities' | 'referrals' | 'network'>('overview');
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isDuplicateModalOpen, setIsDuplicateModalOpen] = useState(false);
  const [importText, setImportText] = useState('');

  // Interaction Note in detail modal
  const [newNoteContent, setNewNoteContent] = useState('');
  const [newNoteType, setNewNoteType] = useState<'Note' | 'Email' | 'Meeting' | 'Call'>('Note');
  const [isAddingNote, setIsAddingNote] = useState(false);

  // Opportunity Creation State
  const [isCreatingOpp, setIsCreatingOpp] = useState(false);
  const [oppTitle, setOppTitle] = useState('');
  const [oppValue, setOppValue] = useState<number>(100000);
  const [oppStage, setOppStage] = useState<BusinessOpportunityStage>('Proposal Sent');
  const [oppType, setOppType] = useState('Partnership');
  const [oppCloseDate, setOppCloseDate] = useState('2026-09-30');
  const [oppProbability, setOppProbability] = useState<number>(75);
  const [oppNotes, setOppNotes] = useState('');

  // Merging State
  const [isMerging, setIsMerging] = useState(false);

  // Duplicate Check
  const duplicateGroups = findDuplicateContacts(executives);

  // Contact verification handler
  const handleVerifyToggle = async (exec: Executive) => {
    const nextStatus: ContactStatus = exec.contactStatus === 'Verified' ? 'Unverified' : 'Verified';
    try {
      await fetch(`/api/executives/${exec.id}/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus })
      });
      onEditExecutive(exec.id, {
        contactStatus: nextStatus,
        verificationDate: nextStatus === 'Verified' ? new Date().toISOString() : null
      });
      if (selectedExecDetail?.id === exec.id) {
        setSelectedExecDetail({
          ...exec,
          contactStatus: nextStatus,
          verificationDate: nextStatus === 'Verified' ? new Date().toISOString() : null
        });
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Stage change handler
  const handleStageChange = (exec: Executive, newStage: RelationshipStage) => {
    onEditExecutive(exec.id, { relationshipStage: newStage });
    if (selectedExecDetail?.id === exec.id) {
      setSelectedExecDetail({ ...selectedExecDetail, relationshipStage: newStage });
    }
  };

  // Add interaction note handler
  const handleAddNoteInDrawer = async () => {
    if (!selectedExecDetail || !newNoteContent.trim() || !onAddInteractionNote) return;
    try {
      setIsAddingNote(true);
      await onAddInteractionNote(selectedExecDetail.id, {
        authorName: 'Jane Marie Baluna',
        authorRole: userRole,
        type: newNoteType,
        content: newNoteContent
      });

      const updatedHistory = [
        ...(selectedExecDetail.interactionHistory || []),
        {
          id: `NOTE-${Date.now()}`,
          authorName: 'Jane Marie Baluna',
          authorRole: userRole,
          type: newNoteType,
          content: newNoteContent,
          timestamp: new Date().toISOString()
        }
      ];

      setSelectedExecDetail({
        ...selectedExecDetail,
        interactionHistory: updatedHistory,
        lastContactDate: new Date().toISOString()
      });

      setNewNoteContent('');
    } catch (e) {
      console.error(e);
    } finally {
      setIsAddingNote(false);
    }
  };

  // CSV Export
  const handleExportCSV = () => {
    const headers = 'Executive ID,Full Name,Position,Company,Industry,Department,City,Country,Email,Phone,Contact Status,Relationship Stage,Contact Source,Verification Date,LinkedIn,Website,Notes\n';
    const rows = filteredExecutives.map(e => 
      `"${e.id}","${e.fullName}","${e.position || e.jobTitle}","${e.company}","${e.industry}","${e.department}","${e.city || ''}","${e.country}","${e.email}","${e.contactNumber || e.phoneNumber || ''}","${e.contactStatus}","${e.relationshipStage || 'New Contact'}","${e.contactSource || 'Direct Outreach'}","${e.verificationDate || ''}","${e.linkedinProfile}","${e.companyWebsite}","${(e.notes || '').replace(/"/g, '""')}"`
    ).join('\n');
    
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `DELCA_Executive_Contacts_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // JSON Export
  const handleExportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(filteredExecutives, null, 2));
    const link = document.createElement("a");
    link.setAttribute("href", dataStr);
    link.setAttribute("download", `DELCA_Executive_Contacts_${Date.now()}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // CSV / JSON Bulk Import Parser
  const handleImportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let parsedList: Partial<Executive>[] = [];

    const trimmed = importText.trim();
    if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
      try {
        const json = JSON.parse(trimmed);
        const arr = Array.isArray(json) ? json : [json];
        parsedList = arr.map((item: any) => ({
          fullName: item.fullName || item.name || 'New Contact',
          email: item.email || '',
          company: item.company || 'Enterprise Client',
          position: item.position || item.jobTitle || 'Executive Director',
          jobTitle: item.position || item.jobTitle || 'Executive Director',
          industry: item.industry || 'Technology',
          country: item.country || 'Global',
          city: item.city || '',
          contactStatus: item.contactStatus || 'Verified',
          relationshipStage: item.relationshipStage || 'New Contact',
          contactSource: item.contactSource || 'Direct Outreach',
          notes: item.notes || 'Imported batch contact record.'
        }));
      } catch (err) {
        alert('Invalid JSON structure. Please check input syntax.');
        return;
      }
    } else {
      const lines = importText.split('\n');
      lines.forEach(line => {
        const parts = line.split(',');
        if (parts.length >= 2 && parts[0].trim() !== '') {
          parsedList.push({
            fullName: parts[0]?.trim() || 'New Contact',
            email: parts[1]?.trim() || '',
            company: parts[2]?.trim() || 'Enterprise Client',
            position: parts[3]?.trim() || 'Executive Director',
            jobTitle: parts[3]?.trim() || 'Executive Director',
            industry: parts[4]?.trim() || 'Technology',
            country: parts[5]?.trim() || 'Global',
            contactStatus: 'Verified',
            relationshipStage: 'New Contact',
            contactSource: 'Direct Outreach',
            department: 'Executive Office',
            notes: 'Imported via CSV batch roster.'
          });
        }
      });
    }

    if (parsedList.length > 0) {
      onImportBulk(parsedList);
      setIsImportModalOpen(false);
      setImportText('');
    } else {
      alert("Please provide valid CSV rows or JSON array.");
    }
  };

  // Unique Filter Arrays
  const industries = Array.from(new Set(executives.map(e => e.industry.trim()))).filter(Boolean);
  const countries = Array.from(new Set(executives.map(e => (e.country || 'Global').trim()))).filter(Boolean);

  // Filtered List
  const filteredExecutives = executives.filter(exec => {
    const pos = (exec.position || exec.jobTitle || '').toLowerCase();
    const tagsStr = (exec.tags || []).join(' ').toLowerCase();
    const searchLower = searchTerm.toLowerCase();

    const matchesSearch = 
      exec.fullName.toLowerCase().includes(searchLower) ||
      exec.company.toLowerCase().includes(searchLower) ||
      pos.includes(searchLower) ||
      (exec.country || '').toLowerCase().includes(searchLower) ||
      (exec.city || '').toLowerCase().includes(searchLower) ||
      (exec.industry || '').toLowerCase().includes(searchLower) ||
      exec.email.toLowerCase().includes(searchLower) ||
      tagsStr.includes(searchLower) ||
      exec.id.toLowerCase().includes(searchLower);
    
    const matchesIndustry = industryFilter === 'All' || exec.industry === industryFilter;
    const matchesCountry = countryFilter === 'All' || exec.country === countryFilter;
    const matchesStatus = statusFilter === 'All' || exec.contactStatus === statusFilter;
    const matchesStage = stageFilter === 'All' || exec.relationshipStage === stageFilter;
    
    const health = getContactHealth(exec);
    const matchesHealth = healthFilter === 'All' || health === healthFilter;

    return matchesSearch && matchesIndustry && matchesCountry && matchesStatus && matchesStage && matchesHealth;
  }).sort((a, b) => {
    if (sortBy === 'fullName') return a.fullName.localeCompare(b.fullName);
    if (sortBy === 'company') return a.company.localeCompare(b.company);
    if (sortBy === 'country') return (a.country || '').localeCompare(b.country || '');
    if (sortBy === 'completeness') return (calculateProfileCompleteness(b) - calculateProfileCompleteness(a));
    return a.id.localeCompare(b.id);
  });

  return (
    <div className="space-y-6 animate-[fadeIn_0.4s_ease-out_1]">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/10 pb-5">
        <div>
          <div className="flex items-center space-x-2">
            <Users className="w-6 h-6 text-cyan-400" />
            <h2 className="font-display font-extrabold text-2xl text-white">Centralized Executive Database</h2>
          </div>
          <p className="text-slate-400 text-xs mt-1">
            Search, filter, verify, and manage verified executive profiles across global corporate accounts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {duplicateGroups.length > 0 && (
            <button
              onClick={() => setIsDuplicateModalOpen(true)}
              className="px-3 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-semibold flex items-center space-x-1.5 transition-all animate-pulse"
            >
              <Copy className="w-4 h-4 text-amber-400" />
              <span>{duplicateGroups.length} Duplicates Detected</span>
            </button>
          )}

          <button
            onClick={() => setIsImportModalOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 text-xs font-semibold flex items-center space-x-1.5 transition-all"
          >
            <Upload className="w-4 h-4 text-cyan-400" />
            <span>Import CSV/JSON</span>
          </button>

          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 text-xs font-semibold flex items-center space-x-1.5 transition-all"
          >
            <Download className="w-4 h-4 text-emerald-400" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={handleExportJSON}
            className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 text-xs font-semibold flex items-center space-x-1.5 transition-all"
          >
            <FileSpreadsheet className="w-4 h-4 text-amber-400" />
            <span>Export JSON</span>
          </button>
        </div>
      </div>

      {/* Advanced Search & Multi-Filter Control Bar */}
      <div className="glass-panel p-4 rounded-2xl border-white/10 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-3">
          {/* Main Search Bar */}
          <div className="md:col-span-3 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search Name, Position, Company, Email, Tags..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full bg-navy-950 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>

          {/* Industry Filter */}
          <div className="md:col-span-2">
            <select
              value={industryFilter}
              onChange={e => setIndustryFilter(e.target.value)}
              className="w-full bg-navy-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
            >
              <option value="All">All Industries ({executives.length})</option>
              {industries.map(ind => (
                <option key={ind} value={ind}>{ind}</option>
              ))}
            </select>
          </div>

          {/* Relationship Stage Filter */}
          <div className="md:col-span-2">
            <select
              value={stageFilter}
              onChange={e => setStageFilter(e.target.value)}
              className="w-full bg-navy-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
            >
              <option value="All">All Relationship Stages</option>
              {RELATIONSHIP_STAGES.map(st => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
          </div>

          {/* Contact Health Filter */}
          <div className="md:col-span-2">
            <select
              value={healthFilter}
              onChange={e => setHealthFilter(e.target.value)}
              className="w-full bg-navy-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
            >
              <option value="All">All Contact Health</option>
              <option value="Healthy">Healthy Records</option>
              <option value="Needs Follow-Up">Needs Follow-Up</option>
              <option value="At Risk">At Risk / Outdated</option>
            </select>
          </div>

          {/* Contact Verification Filter */}
          <div className="md:col-span-1">
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="w-full bg-navy-950 border border-white/10 rounded-xl px-2 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
            >
              <option value="All">All Status</option>
              <option value="Verified">Verified</option>
              <option value="Unverified">Unverified</option>
            </select>
          </div>

          {/* Sort By */}
          <div className="md:col-span-2">
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as any)}
              className="w-full bg-navy-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
            >
              <option value="fullName">Sort: Executive Name</option>
              <option value="company">Sort: Company</option>
              <option value="country">Sort: Country</option>
              <option value="completeness">Sort: Profile Score</option>
            </select>
          </div>
        </div>

        {/* Filter Summary */}
        <div className="flex items-center justify-between text-xs font-mono text-slate-400 pt-1">
          <span>Showing <strong className="text-cyan-400">{filteredExecutives.length}</strong> of {executives.length} executive contacts</span>
          {(searchTerm || industryFilter !== 'All' || countryFilter !== 'All' || statusFilter !== 'All' || stageFilter !== 'All' || healthFilter !== 'All') && (
            <button
              onClick={() => {
                setSearchTerm('');
                setIndustryFilter('All');
                setCountryFilter('All');
                setStatusFilter('All');
                setStageFilter('All');
                setHealthFilter('All');
              }}
              className="text-cyan-400 hover:underline"
            >
              Clear All Filters
            </button>
          )}
        </div>
      </div>

      {/* Executive Contact Directory Table */}
      <div className="glass-panel rounded-2xl border-white/10 overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 bg-navy-900/60 text-[10px] font-mono uppercase text-slate-400 tracking-wider">
                <th className="p-4">Executive & Company</th>
                <th className="p-4">Position & Stage</th>
                <th className="p-4">Industry & Source</th>
                <th className="p-4">Contact & Score</th>
                <th className="p-4 text-center">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-xs text-slate-200">
              {filteredExecutives.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500 font-mono">
                    No executive contacts found matching your search parameters.
                  </td>
                </tr>
              ) : (
                filteredExecutives.map(exec => {
                  const healthStatus = getContactHealth(exec);
                  const completeness = calculateProfileCompleteness(exec);

                  return (
                    <tr key={exec.id} className="hover:bg-white/[0.02] transition-colors">
                      {/* Executive Name & Avatar */}
                      <td className="p-4">
                        <div className="flex items-center space-x-3">
                          {exec.avatarUrl ? (
                            <img 
                              src={exec.avatarUrl} 
                              alt={exec.fullName} 
                              className="w-10 h-10 rounded-full object-cover border border-cyan-500/30 shrink-0"
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-300 font-bold text-xs shrink-0 font-display">
                              {exec.fullName.split(' ').map(n => n[0]).join('')}
                            </div>
                          )}

                          <div className="space-y-0.5 min-w-0">
                            <button
                              onClick={() => setSelectedExecDetail(exec)}
                              className="font-bold text-white hover:text-cyan-400 transition-colors text-sm text-left flex items-center space-x-1.5 truncate"
                            >
                              <span className="truncate">{exec.fullName}</span>
                              <span className="text-[10px] text-slate-500 font-mono shrink-0">({exec.id})</span>
                            </button>
                            <div className="flex items-center space-x-1.5 text-slate-400 text-xs">
                              <Building2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                              <span className="font-medium text-slate-300 truncate">{exec.company}</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Position & Stage */}
                      <td className="p-4 space-y-1">
                        <div className="font-semibold text-slate-200">{exec.position || exec.jobTitle}</div>
                        <div className="flex items-center space-x-2">
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-cyan-500/10 border border-cyan-500/20 text-cyan-300">
                            {exec.relationshipStage || 'New Contact'}
                          </span>
                        </div>
                      </td>

                      {/* Industry & Source */}
                      <td className="p-4 space-y-1">
                        <div className="text-slate-300 font-medium">{exec.industry}</div>
                        <div className="flex items-center space-x-1 text-[10px] text-slate-400 font-mono">
                          <span>Src: {exec.contactSource || 'LinkedIn'}</span>
                          <span>• {exec.country || 'Global'}</span>
                        </div>
                      </td>

                      {/* Contact & Profile Score */}
                      <td className="p-4 space-y-1.5">
                        <div className="flex items-center space-x-1.5 text-slate-300">
                          <Mail className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                          <span className="truncate max-w-[160px] font-mono text-[11px]">{exec.email}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-0.2 rounded text-[9px] font-mono font-bold ${
                            healthStatus === 'Healthy' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : healthStatus === 'Needs Follow-Up' ? 'bg-amber-500/10 text-amber-300 border border-amber-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                          }`}>
                            {healthStatus}
                          </span>

                          <div className="flex items-center space-x-1 text-[9px] text-slate-400 font-mono" title={`Profile completeness: ${completeness}%`}>
                            <div className="w-12 h-1.5 bg-navy-950 rounded-full overflow-hidden border border-white/10">
                              <div className="h-full bg-cyan-400 rounded-full" style={{ width: `${completeness}%` }} />
                            </div>
                            <span>{completeness}%</span>
                          </div>
                        </div>
                      </td>

                      {/* Verification Status */}
                      <td className="p-4 text-center">
                        <button
                          onClick={() => handleVerifyToggle(exec)}
                          className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-[10px] font-mono uppercase tracking-wider font-bold border transition-all ${
                            exec.contactStatus === 'Verified'
                              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20'
                              : exec.contactStatus === 'Pending Verification'
                              ? 'bg-amber-500/10 border-amber-500/30 text-amber-300 hover:bg-amber-500/20'
                              : 'bg-rose-500/10 border-rose-500/30 text-rose-300 hover:bg-rose-500/20'
                          }`}
                          title="Click to toggle verification status"
                        >
                          {exec.contactStatus === 'Verified' ? (
                            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <AlertCircle className="w-3.5 h-3.5" />
                          )}
                          <span>{exec.contactStatus}</span>
                        </button>
                      </td>

                      {/* Quick Action Buttons */}
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end space-x-1.5">
                          <button
                            onClick={() => setSelectedExecDetail(exec)}
                            className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-cyan-500/20 text-slate-300 hover:text-cyan-300 transition-colors text-xs font-semibold"
                            title="View Full 360 Profile"
                          >
                            View 360°
                          </button>

                          {onComposeEmail && (
                            <button
                              onClick={() => onComposeEmail(exec)}
                              className="p-1.5 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 transition-colors border border-cyan-500/20"
                              title="Send Direct Email"
                            >
                              <Mail className="w-3.5 h-3.5" />
                            </button>
                          )}

                          <a
                            href={`tel:${exec.contactNumber || exec.phoneNumber || ''}`}
                            className="p-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 transition-colors border border-emerald-500/20"
                            title="Dial Phone Call"
                          >
                            <Phone className="w-3.5 h-3.5" />
                          </a>

                          {onScheduleMeeting && (
                            <button
                              onClick={() => onScheduleMeeting(exec)}
                              className="p-1.5 rounded-lg bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 transition-colors border border-purple-500/20"
                              title="Schedule Meeting"
                            >
                              <Calendar className="w-3.5 h-3.5" />
                            </button>
                          )}

                          {onOpenInteraction && (
                            <button
                              onClick={() => onOpenInteraction(exec)}
                              className="p-1.5 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 text-blue-300 transition-colors border border-blue-500/20"
                              title="View Interaction Timeline History"
                            >
                              <MessageSquare className="w-3.5 h-3.5" />
                            </button>
                          )}

                          {onSendInvitation && (
                            <button
                              onClick={() => onSendInvitation(exec)}
                              className="p-1.5 rounded-lg bg-white/5 hover:bg-cyan-500/20 text-slate-300 hover:text-cyan-300 transition-colors border border-white/5"
                              title="Send Event Invitation"
                            >
                              <UserCheck className="w-3.5 h-3.5" />
                            </button>
                          )}

                          {userRole === 'Administrator' && (
                            <button
                              onClick={() => onDeleteExecutive(exec.id)}
                              className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition-colors border border-rose-500/20"
                              title="Delete Contact"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Full Profile Detail Drawer / Modal */}
      {selectedExecDetail && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-navy-900 border border-cyan-500/30 rounded-2xl max-w-4xl w-full p-6 space-y-6 shadow-2xl my-8 text-slate-100 max-h-[88vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-white/10 pb-4">
              <div className="flex items-center space-x-4">
                {selectedExecDetail.avatarUrl ? (
                  <img src={selectedExecDetail.avatarUrl} alt="" className="w-14 h-14 rounded-full object-cover border-2 border-cyan-400 shrink-0" referrerPolicy="no-referrer" />
                ) : (
                  <div className="w-14 h-14 rounded-full bg-cyan-500/20 border-2 border-cyan-400 flex items-center justify-center text-cyan-300 font-bold text-lg shrink-0">
                    {selectedExecDetail.fullName.split(' ').map(n => n[0]).join('')}
                  </div>
                )}
                <div className="space-y-1">
                  <div className="flex items-center space-x-3">
                    <h3 className="font-display font-extrabold text-xl text-white">{selectedExecDetail.fullName}</h3>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase border ${
                      selectedExecDetail.contactStatus === 'Verified' 
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' 
                        : 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                    }`}>
                      {selectedExecDetail.contactStatus}
                    </span>
                  </div>
                  <p className="text-cyan-400 text-xs font-semibold">{selectedExecDetail.position} • {selectedExecDetail.company}</p>
                  <p className="text-slate-400 text-[11px] font-mono">{selectedExecDetail.city ? `${selectedExecDetail.city}, ` : ''}{selectedExecDetail.country || 'Global'}</p>
                </div>
              </div>

              <button onClick={() => setSelectedExecDetail(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Profile Navigation Tabs */}
            <div className="flex border-b border-white/10 space-x-4 overflow-x-auto">
              <button
                onClick={() => setActive360Tab('overview')}
                className={`pb-2.5 text-xs font-bold transition-colors border-b-2 flex items-center space-x-1.5 shrink-0 ${
                  active360Tab === 'overview' ? 'border-cyan-400 text-cyan-300' : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <User className="w-3.5 h-3.5" />
                <span>Executive 360° Profile</span>
              </button>
              <button
                onClick={() => setActive360Tab('opportunities')}
                className={`pb-2.5 text-xs font-bold transition-colors border-b-2 flex items-center space-x-1.5 shrink-0 ${
                  active360Tab === 'opportunities' ? 'border-cyan-400 text-cyan-300' : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Briefcase className="w-3.5 h-3.5" />
                <span>Opportunities ({selectedExecDetail.opportunities?.length || 0})</span>
              </button>
              <button
                onClick={() => setActive360Tab('referrals')}
                className={`pb-2.5 text-xs font-bold transition-colors border-b-2 flex items-center space-x-1.5 shrink-0 ${
                  active360Tab === 'referrals' ? 'border-cyan-400 text-cyan-300' : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Referral Chain</span>
              </button>
              <button
                onClick={() => setActive360Tab('network')}
                className={`pb-2.5 text-xs font-bold transition-colors border-b-2 flex items-center space-x-1.5 shrink-0 ${
                  active360Tab === 'network' ? 'border-cyan-400 text-cyan-300' : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Network className="w-3.5 h-3.5" />
                <span>Network Connections ({getNetworkConnections(selectedExecDetail, executives).length})</span>
              </button>
            </div>

            {/* TAB 1: OVERVIEW */}
            {active360Tab === 'overview' && (
              <div className="space-y-6">
                {/* Stage & Source Selector Controls */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-navy-950 p-4 rounded-xl border border-white/10">
                  <div>
                    <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Relationship Stage</label>
                    <select
                      value={selectedExecDetail.relationshipStage || 'New Contact'}
                      onChange={e => handleStageChange(selectedExecDetail, e.target.value as RelationshipStage)}
                      className="w-full bg-navy-900 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-cyan-300 font-semibold focus:outline-none focus:border-cyan-400"
                    >
                      {RELATIONSHIP_STAGES.map(st => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Contact Source</label>
                    <div className="text-xs font-semibold text-white pt-1">
                      {selectedExecDetail.contactSource || 'Direct Outreach'}
                    </div>
                  </div>
                </div>

                {/* Profile Field Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-3.5 rounded-xl bg-navy-950 border border-white/5 space-y-1">
                    <span className="text-[10px] font-mono text-slate-400 uppercase">Industry & Department</span>
                    <p className="font-bold text-white">{selectedExecDetail.industry}</p>
                    <p className="text-slate-400 text-[11px]">{selectedExecDetail.department || 'Executive Office'}</p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-navy-950 border border-white/5 space-y-1">
                    <span className="text-[10px] font-mono text-slate-400 uppercase">Direct Email & Phone</span>
                    <p className="font-mono text-cyan-300">{selectedExecDetail.email}</p>
                    <p className="font-mono text-slate-300">{selectedExecDetail.contactNumber || selectedExecDetail.phoneNumber || 'N/A'}</p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-navy-950 border border-white/5 space-y-1">
                    <span className="text-[10px] font-mono text-slate-400 uppercase">LinkedIn & Website</span>
                    <div className="flex items-center space-x-3 pt-0.5">
                      {selectedExecDetail.linkedinProfile && (
                        <a href={selectedExecDetail.linkedinProfile} target="_blank" rel="noreferrer" className="text-cyan-400 hover:underline inline-flex items-center space-x-1">
                          <Linkedin className="w-3.5 h-3.5" />
                          <span>LinkedIn Profile</span>
                        </a>
                      )}
                      {selectedExecDetail.companyWebsite && (
                        <a href={selectedExecDetail.companyWebsite} target="_blank" rel="noreferrer" className="text-slate-300 hover:underline inline-flex items-center space-x-1">
                          <Globe className="w-3.5 h-3.5 text-cyan-400" />
                          <span>Website</span>
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-navy-950 border border-white/5 space-y-1">
                    <span className="text-[10px] font-mono text-slate-400 uppercase">Follow-Up Reminder</span>
                    <p className="font-mono text-amber-300">{selectedExecDetail.followUpDate || 'No reminder scheduled'}</p>
                  </div>
                </div>

                {/* Tags & Communication Preferences */}
                <div className="space-y-3">
                  <div>
                    <h4 className="text-[10px] font-mono uppercase text-slate-400 mb-1.5 flex items-center space-x-1">
                      <TagIcon className="w-3 h-3 text-cyan-400" />
                      <span>Profile Tags</span>
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {(selectedExecDetail.tags && selectedExecDetail.tags.length > 0 ? selectedExecDetail.tags : ['Executive', 'VIP']).map(t => (
                        <span key={t} className="px-2.5 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 text-[11px] font-medium">
                          #{t}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-[10px] font-mono uppercase text-slate-400 mb-1.5">Communication Preferences</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {(selectedExecDetail.communicationPreferences || ['Email', 'Phone']).map(pref => (
                        <span key={pref} className="px-2.5 py-1 rounded-lg bg-slate-800 border border-white/10 text-slate-200 text-xs">
                          ✓ {pref}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Notes */}
                {selectedExecDetail.notes && (
                  <div className="p-4 rounded-xl bg-navy-950 border border-white/10 space-y-1">
                    <h4 className="text-[10px] font-mono uppercase text-slate-400">Executive Notes & Background</h4>
                    <p className="text-slate-300 text-xs leading-relaxed">{selectedExecDetail.notes}</p>
                  </div>
                )}

                {/* Communication Timeline & Interaction History */}
                <div className="space-y-3 pt-2 border-t border-white/10">
                  <h4 className="text-xs font-mono uppercase tracking-wider text-cyan-400 flex items-center space-x-2">
                    <MessageSquare className="w-4 h-4" />
                    <span>Communication Timeline & Activity Log</span>
                  </h4>

                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {selectedExecDetail.interactionHistory && selectedExecDetail.interactionHistory.length > 0 ? (
                      selectedExecDetail.interactionHistory.map(note => (
                        <div key={note.id} className="p-3 rounded-xl bg-navy-950 border border-white/5 space-y-1">
                          <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                            <span className="text-cyan-300 font-bold">{note.type} • {note.authorName}</span>
                            <span>{new Date(note.timestamp).toLocaleDateString()}</span>
                          </div>
                          <p className="text-slate-200 text-xs">{note.content}</p>
                        </div>
                      ))
                    ) : (
                      <p className="text-slate-500 text-xs italic">No prior communication history logged for this contact.</p>
                    )}
                  </div>

                  {/* Add New Note Box */}
                  {onAddInteractionNote && (
                    <div className="p-3 rounded-xl bg-navy-950 border border-white/10 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono text-slate-400 uppercase">Log New Communication</span>
                        <select
                          value={newNoteType}
                          onChange={e => setNewNoteType(e.target.value as any)}
                          className="bg-navy-900 border border-white/10 rounded px-2 py-0.5 text-[10px] text-white"
                        >
                          <option value="Note">Note</option>
                          <option value="Email">Email</option>
                          <option value="Meeting">Meeting</option>
                          <option value="Call">Call</option>
                        </select>
                      </div>
                      <textarea
                        rows={2}
                        placeholder="Enter interaction details, meeting notes, or follow-up status..."
                        value={newNoteContent}
                        onChange={e => setNewNoteContent(e.target.value)}
                        className="w-full bg-navy-900 border border-white/10 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                      />
                      <div className="flex justify-end">
                        <button
                          onClick={handleAddNoteInDrawer}
                          disabled={isAddingNote || !newNoteContent.trim()}
                          className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-navy-950 font-bold text-xs shadow disabled:opacity-50"
                        >
                          Log Activity
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 2: BUSINESS OPPORTUNITIES */}
            {active360Tab === 'opportunities' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-navy-950 p-4 rounded-xl border border-white/10">
                  <div>
                    <div className="text-[10px] font-mono text-slate-400 uppercase">Total Pipeline Opportunity Value</div>
                    <div className="text-2xl font-display font-extrabold text-emerald-400">
                      ${(selectedExecDetail.opportunities || []).reduce((acc, o) => acc + (o.value || 0), 0).toLocaleString()} USD
                    </div>
                  </div>
                  {onAddOpportunity && (
                    <button
                      onClick={() => setIsCreatingOpp(!isCreatingOpp)}
                      className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-navy-950 font-bold text-xs shadow-lg flex items-center space-x-1.5 self-start sm:self-center"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{isCreatingOpp ? 'Cancel' : 'New Opportunity'}</span>
                    </button>
                  )}
                </div>

                {/* Inline Creation Form */}
                {isCreatingOpp && onAddOpportunity && (
                  <div className="p-4 rounded-xl bg-navy-950 border border-emerald-500/30 space-y-3">
                    <h4 className="text-xs font-mono font-bold text-emerald-300 uppercase">Record New Business Opportunity</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] text-slate-400 uppercase mb-1">Opportunity Title</label>
                        <input
                          type="text"
                          placeholder="e.g. Enterprise ERP Migration Project"
                          value={oppTitle}
                          onChange={e => setOppTitle(e.target.value)}
                          className="w-full bg-navy-900 border border-white/10 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-400 uppercase mb-1">Estimated Value (USD)</label>
                        <input
                          type="number"
                          value={oppValue}
                          onChange={e => setOppValue(Number(e.target.value))}
                          className="w-full bg-navy-900 border border-white/10 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-cyan-400 font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-400 uppercase mb-1">Pipeline Stage</label>
                        <select
                          value={oppStage}
                          onChange={e => setOppStage(e.target.value as BusinessOpportunityStage)}
                          className="w-full bg-navy-900 border border-white/10 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                        >
                          {OPPORTUNITY_STAGES.map(st => (
                            <option key={st} value={st}>{st}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-400 uppercase mb-1">Opportunity Type</label>
                        <select
                          value={oppType}
                          onChange={e => setOppType(e.target.value)}
                          className="w-full bg-navy-900 border border-white/10 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                        >
                          <option value="Partnership">Partnership</option>
                          <option value="Consulting">Consulting</option>
                          <option value="Proposal">Proposal</option>
                          <option value="Software Licensing">Software Licensing</option>
                          <option value="Advisory">Advisory</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-400 uppercase mb-1">Expected Close Date</label>
                        <input
                          type="date"
                          value={oppCloseDate}
                          onChange={e => setOppCloseDate(e.target.value)}
                          className="w-full bg-navy-900 border border-white/10 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-400 uppercase mb-1">Probability ({oppProbability}%)</label>
                        <input
                          type="range"
                          min="10"
                          max="100"
                          step="5"
                          value={oppProbability}
                          onChange={e => setOppProbability(Number(e.target.value))}
                          className="w-full accent-emerald-400"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 uppercase mb-1">Notes & Next Actions</label>
                      <input
                        type="text"
                        placeholder="Key requirements, executive decision makers involved..."
                        value={oppNotes}
                        onChange={e => setOppNotes(e.target.value)}
                        className="w-full bg-navy-900 border border-white/10 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                    <div className="flex justify-end">
                      <button
                        onClick={async () => {
                          if (!oppTitle.trim()) return;
                          await onAddOpportunity(selectedExecDetail.id, {
                            title: oppTitle,
                            value: oppValue,
                            stage: oppStage,
                            opportunityType: oppType,
                            expectedCloseDate: oppCloseDate,
                            probability: oppProbability,
                            notes: oppNotes
                          });
                          setIsCreatingOpp(false);
                          setOppTitle('');
                        }}
                        className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-navy-950 font-bold text-xs"
                      >
                        Save Opportunity
                      </button>
                    </div>
                  </div>
                )}

                {/* Opportunity List */}
                <div className="space-y-3">
                  {selectedExecDetail.opportunities && selectedExecDetail.opportunities.length > 0 ? (
                    selectedExecDetail.opportunities.map(opp => (
                      <div key={opp.id} className="p-4 rounded-xl bg-navy-950 border border-white/10 space-y-3">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div>
                            <div className="flex items-center space-x-2">
                              <h5 className="font-bold text-white text-sm">{opp.title}</h5>
                              <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 text-[10px] font-mono">
                                {opp.opportunityType}
                              </span>
                            </div>
                            <p className="text-slate-400 text-[11px] font-mono">Target Close: {opp.expectedCloseDate}</p>
                          </div>
                          <div className="text-right">
                            <span className="font-display font-extrabold text-emerald-400 text-base">
                              ${opp.value.toLocaleString()} USD
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/5 text-xs">
                          <div className="flex items-center space-x-2">
                            <span className="text-[10px] text-slate-400 uppercase font-mono">Stage:</span>
                            <select
                              value={opp.stage}
                              onChange={async e => {
                                if (onUpdateOpportunity) {
                                  await onUpdateOpportunity(selectedExecDetail.id, opp.id, { stage: e.target.value });
                                }
                              }}
                              className="bg-navy-900 border border-white/10 rounded px-2 py-1 text-xs text-amber-300 font-bold"
                            >
                              {OPPORTUNITY_STAGES.map(st => (
                                <option key={st} value={st}>{st}</option>
                              ))}
                            </select>
                          </div>

                          <div className="flex items-center space-x-3">
                            <div className="flex items-center space-x-1">
                              <span className="text-[10px] text-slate-400 font-mono">Win Chance:</span>
                              <span className="font-bold text-cyan-300">{opp.probability}%</span>
                            </div>
                            {onDeleteOpportunity && (
                              <button
                                onClick={async () => {
                                  if (confirm('Delete this opportunity record?')) {
                                    await onDeleteOpportunity(selectedExecDetail.id, opp.id);
                                  }
                                }}
                                className="text-slate-400 hover:text-rose-400 p-1"
                                title="Delete Opportunity"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        {opp.notes && (
                          <p className="text-slate-300 text-xs italic bg-navy-900/60 p-2.5 rounded-lg border border-white/5">
                            "{opp.notes}"
                          </p>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-slate-500 text-xs italic bg-navy-950 rounded-xl border border-white/5">
                      No active business opportunities logged for this executive contact yet.
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 3: REFERRAL CHAIN */}
            {active360Tab === 'referrals' && (
              <div className="space-y-6">
                <div className="p-4 rounded-xl bg-navy-950 border border-white/10 space-y-2">
                  <h4 className="text-xs font-mono font-bold text-cyan-400 uppercase flex items-center space-x-2">
                    <Share2 className="w-4 h-4" />
                    <span>Executive Introduction & Referral Heritage</span>
                  </h4>
                  <p className="text-slate-300 text-xs">
                    Understanding who introduced each executive helps strengthen multi-tiered executive relationships and reward key connectors.
                  </p>
                </div>

                {/* Referral Flow visualization */}
                <div className="space-y-4">
                  {/* Step 1: Introduced By */}
                  <div className="p-4 rounded-xl bg-navy-950 border border-cyan-500/20 space-y-2">
                    <span className="text-[10px] font-mono text-cyan-400 uppercase font-bold">1. Primary Recommender / Source</span>
                    {selectedExecDetail.referredByName || selectedExecDetail.referredById ? (
                      <div className="flex items-center space-x-3 p-3 rounded-lg bg-navy-900 border border-white/10">
                        <Link2 className="w-5 h-5 text-cyan-400 shrink-0" />
                        <div>
                          <div className="font-bold text-white text-sm">
                            {selectedExecDetail.referredByName || 'Existing Executive Contact'}
                          </div>
                          {selectedExecDetail.referralNotes && (
                            <p className="text-slate-300 text-xs italic mt-0.5">"{selectedExecDetail.referralNotes}"</p>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="text-xs text-slate-400 italic p-3 rounded-lg bg-navy-900 border border-white/5">
                        Direct outreach / Standard contact acquisition (No external recommender logged).
                      </div>
                    )}
                  </div>

                  <div className="flex justify-center">
                    <ArrowRight className="w-5 h-5 text-cyan-400 rotate-90 sm:rotate-90" />
                  </div>

                  {/* Step 2: Target Executive */}
                  <div className="p-4 rounded-xl bg-cyan-950/40 border-2 border-cyan-400 space-y-1">
                    <span className="text-[10px] font-mono text-cyan-300 uppercase font-bold">2. Subject Profile</span>
                    <div className="font-bold text-white text-base">{selectedExecDetail.fullName}</div>
                    <p className="text-cyan-300 text-xs">{selectedExecDetail.position} @ {selectedExecDetail.company}</p>
                  </div>

                  <div className="flex justify-center">
                    <ArrowRight className="w-5 h-5 text-cyan-400 rotate-90" />
                  </div>

                  {/* Step 3: Referred Contacts */}
                  <div className="p-4 rounded-xl bg-navy-950 border border-white/10 space-y-3">
                    <span className="text-[10px] font-mono text-emerald-400 uppercase font-bold">3. Executives Referred into System by {selectedExecDetail.fullName}</span>
                    {executives.filter(e => e.referredById === selectedExecDetail.id).length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {executives.filter(e => e.referredById === selectedExecDetail.id).map(refExec => (
                          <div
                            key={refExec.id}
                            onClick={() => setSelectedExecDetail(refExec)}
                            className="p-3 rounded-lg bg-navy-900 border border-white/10 hover:border-cyan-400 cursor-pointer transition-all space-y-1"
                          >
                            <div className="font-bold text-white text-xs">{refExec.fullName}</div>
                            <div className="text-slate-400 text-[11px]">{refExec.position} • {refExec.company}</div>
                            <div className="text-cyan-400 text-[10px] font-mono">View Profile →</div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-slate-500 text-xs italic">
                        Has not referred any additional executive contacts yet.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: NETWORK CONNECTIONS */}
            {active360Tab === 'network' && (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-navy-950 border border-white/10 space-y-1">
                  <h4 className="text-xs font-mono font-bold text-cyan-400 uppercase flex items-center space-x-2">
                    <Network className="w-4 h-4" />
                    <span>Cross-Executive Network Graph Connections</span>
                  </h4>
                  <p className="text-slate-300 text-xs">
                    Automatically mapped connections based on corporate affiliations, shared event history, industry overlap, or referrals:
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {getNetworkConnections(selectedExecDetail, executives).length > 0 ? (
                    getNetworkConnections(selectedExecDetail, executives).map(conn => (
                      <div key={conn.executive.id} className="p-3.5 rounded-xl bg-navy-950 border border-white/10 space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="font-bold text-white text-xs">{conn.executive.fullName}</div>
                          <button
                            onClick={() => setSelectedExecDetail(conn.executive)}
                            className="text-cyan-400 hover:underline text-[10px] font-mono font-bold"
                          >
                            Open Profile
                          </button>
                        </div>
                        <p className="text-slate-400 text-[11px]">{conn.executive.position} @ {conn.executive.company}</p>
                        
                        <div className="flex flex-wrap gap-1 pt-1">
                          {conn.connectionReasons.map((reason, idx) => (
                            <span key={idx} className="px-2 py-0.5 rounded bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 text-[10px]">
                              {reason}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="col-span-2 text-center py-8 text-slate-500 text-xs italic bg-navy-950 rounded-xl border border-white/5">
                      No matching executive connections found across companies, events, or referrals.
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-2 border-t border-white/10">
              <button
                onClick={() => handleVerifyToggle(selectedExecDetail)}
                className="px-4 py-2 rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 font-bold text-xs hover:bg-emerald-500/30 transition-all flex items-center space-x-1.5"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Toggle Verification</span>
              </button>

              <button
                onClick={() => setSelectedExecDetail(null)}
                className="px-5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs"
              >
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Smart Duplicate Contact Review & Merge Modal */}
      {isDuplicateModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-navy-900 border border-amber-500/30 rounded-2xl max-w-3xl w-full p-6 space-y-4 shadow-2xl text-slate-100 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center space-x-2 text-amber-400 font-display font-bold text-base">
                <GitMerge className="w-5 h-5 text-amber-400" />
                <span>Smart Duplicate Detection & Record Consolidation</span>
              </div>
              <button onClick={() => setIsDuplicateModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-slate-300 text-xs">
              The system automatically scans for duplicate executive records based on matching email addresses, phone numbers, LinkedIn profiles, or full name and company combinations. Merging preserves all communication notes, business opportunities, and event records into the primary entry.
            </p>

            <div className="space-y-4">
              {duplicateGroups.map((group, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-navy-950 border border-amber-500/20 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="text-xs font-mono text-amber-300 font-bold">{group.reason}</div>
                    {onMergeDuplicates && (
                      <button
                        disabled={isMerging}
                        onClick={async () => {
                          setIsMerging(true);
                          await onMergeDuplicates(group.primary.id, group.duplicates.map(d => d.id));
                          setIsMerging(false);
                          setIsDuplicateModalOpen(false);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-navy-950 font-bold text-xs shadow flex items-center space-x-1.5"
                      >
                        <GitMerge className="w-3.5 h-3.5" />
                        <span>Safely Merge into Primary</span>
                      </button>
                    )}
                  </div>

                  <div className="space-y-2">
                    <div className="p-3 rounded-lg bg-navy-900 border border-emerald-500/30 flex items-center justify-between text-xs">
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-white text-sm">{group.primary.fullName}</span>
                          <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-mono">
                            Primary Destination
                          </span>
                        </div>
                        <span className="text-slate-400 text-[11px]">{group.primary.position} @ {group.primary.company}</span>
                        <p className="font-mono text-cyan-300 text-[11px]">{group.primary.email}</p>
                      </div>
                    </div>

                    {group.duplicates.map(dupe => (
                      <div key={dupe.id} className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 flex items-center justify-between text-xs">
                        <div>
                          <span className="font-bold text-rose-200 text-sm">{dupe.fullName}</span>
                          <span className="text-slate-400 text-[11px]"> ({dupe.company})</span>
                          <p className="font-mono text-rose-300 text-[11px]">{dupe.email}</p>
                        </div>
                        {userRole === 'Administrator' && (
                          <button
                            onClick={() => {
                              onDeleteExecutive(dupe.id);
                              setIsDuplicateModalOpen(false);
                            }}
                            className="px-2.5 py-1 rounded bg-rose-500 text-white font-bold text-[10px]"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setIsDuplicateModalOpen(false)}
                className="px-5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold"
              >
                Close Duplicate Scanner
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CSV / JSON Import Modal */}
      {isImportModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-navy-900 border border-cyan-500/30 rounded-2xl max-w-xl w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center space-x-2 text-cyan-400 font-display font-bold text-base">
                <Upload className="w-5 h-5" />
                <span>Import Executive Contacts</span>
              </div>
              <button onClick={() => setIsImportModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-slate-300 text-xs leading-relaxed">
              Paste comma-separated CSV rows or a JSON array of contacts below:<br />
              <code className="text-cyan-300 font-mono text-[11px]">FullName, Email, Company, Position, Industry, Country</code>
            </p>

            <form onSubmit={handleImportSubmit} className="space-y-4">
              <textarea
                rows={6}
                required
                placeholder="Victoria Sterling, v.sterling@apexlogistics.com, Apex Logistics Global, Chief Operations Officer, Logistics & Supply Chain, United Kingdom"
                value={importText}
                onChange={e => setImportText(e.target.value)}
                className="w-full bg-navy-950 border border-white/10 rounded-xl p-3.5 text-xs text-white font-mono focus:outline-none focus:border-cyan-400"
              />

              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsImportModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/5 text-slate-300 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-navy-950 font-bold text-xs shadow-lg shadow-cyan-500/20"
                >
                  Process Import
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

