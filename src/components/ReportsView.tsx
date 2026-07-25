/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  FileText, 
  Download, 
  Search, 
  Users, 
  Compass, 
  Send, 
  CheckCircle2, 
  Clock,
  ShieldCheck,
  Building2,
  MapPin
} from 'lucide-react';
import { AppStateStore } from '../types';

interface ReportsViewProps {
  state: AppStateStore;
}

export default function ReportsView({ state }: ReportsViewProps) {
  const [activeReportType, setActiveReportType] = useState<'contacts' | 'alignments' | 'invitations'>('contacts');
  const [searchTerm, setSearchTerm] = useState('');

  // Stats computed on active report dataset
  const totalProfiles = state.executives.length;
  const verifiedProfiles = state.executives.filter(e => e.contactStatus === 'Verified').length;
  const computedMatches = state.recommendations.length;
  const dispatchCount = state.invitations.filter(i => i.status === 'Sent').length;

  // Custom simulation download
  const handleSimulateDownload = () => {
    let headers = '';
    let rows = '';

    if (activeReportType === 'contacts') {
      headers = 'Executive ID,Full Name,Position,Company,Industry,Country,Email,Phone,Contact Status\n';
      rows = state.executives.map(e => {
        return `"${e.id}","${e.fullName}","${e.position}","${e.company}","${e.industry}","${e.country}","${e.email}","${e.phoneNumber || ''}","${e.contactStatus || 'Unverified'}"`;
      }).join('\n');
    } else if (activeReportType === 'alignments') {
      headers = 'Match ID,Executive Name,Company,Event Target,Match Score,Priority\n';
      rows = state.recommendations.map(r => {
        const exec = state.executives.find(e => e.id === r.executiveId);
        const ev = state.events.find(e => e.id === r.eventId);
        return `"${r.id}","${exec?.fullName || 'N/A'}","${exec?.company || 'N/A'}","${ev?.name || 'N/A'}","${r.matchScore}%","${r.priorityLevel}"`;
      }).join('\n');
    } else {
      headers = 'Invite ID,Recipient,Company,Event,Subject,Status\n';
      rows = state.invitations.map(i => {
        const exec = state.executives.find(e => e.id === i.executiveId);
        const ev = state.events.find(e => e.id === i.eventId);
        return `"${i.id}","${exec?.fullName || 'N/A'}","${exec?.company || 'N/A'}","${ev?.name || 'N/A'}","${i.subjectLine}","${i.status}"`;
      }).join('\n');
    }

    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `DELCA_VisionTech_${activeReportType}_Report.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8 animate-[fadeIn_0.3s_ease-out_1]">
      {/* Header Title Section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-mono text-cyan-400 uppercase tracking-widest mb-1">
            <FileText className="w-4 h-4" />
            <span>Executive Contact Management System</span>
          </div>
          <h1 className="font-display text-2xl md:text-3xl font-extrabold text-white">
            System Intelligence Reports
          </h1>
          <p className="text-slate-400 text-xs mt-1">
            Generate and export verified executive contact logs, rule-based event alignments, and invitation records.
          </p>
        </div>

        <button
          onClick={handleSimulateDownload}
          className="px-5 py-3 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-600 hover:from-cyan-300 hover:to-blue-500 text-navy-950 font-display font-bold text-xs uppercase tracking-wider shadow-lg shadow-cyan-400/20 transition-all flex items-center justify-center space-x-2"
        >
          <Download className="w-4 h-4" />
          <span>Export Dataset (CSV)</span>
        </button>
      </div>

      {/* KPI Overview Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel p-5 rounded-2xl border-white/10 relative overflow-hidden">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-mono text-slate-400 uppercase">Executive Directory</span>
            <Users className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="font-display font-black text-2xl text-white">{totalProfiles}</div>
          <div className="text-[10px] font-mono text-slate-400 mt-1">Verified: {verifiedProfiles}</div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border-white/10 relative overflow-hidden">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-mono text-slate-400 uppercase">Verification Rate</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="font-display font-black text-2xl text-white">
            {totalProfiles > 0 ? `${Math.round((verifiedProfiles / totalProfiles) * 100)}%` : '0%'}
          </div>
          <div className="text-[10px] font-mono text-emerald-400 mt-1">Real & verified profiles</div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border-white/10 relative overflow-hidden">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-mono text-slate-400 uppercase">Event Match Matrices</span>
            <Compass className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="font-display font-black text-2xl text-white">{computedMatches}</div>
          <div className="text-[10px] font-mono text-slate-400 mt-1">Rule-based recommendations</div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border-white/10 relative overflow-hidden">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-mono text-slate-400 uppercase">Dispatched Outreach</span>
            <Send className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="font-display font-black text-2xl text-white">{dispatchCount}</div>
          <div className="text-[10px] font-mono text-slate-400 mt-1">Sent invitations</div>
        </div>
      </div>

      {/* Navigation Tabs and Filters */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white/5 border border-white/10 rounded-2xl p-2">
          <div className="grid grid-cols-3 gap-2 w-full sm:w-auto">
            <button
              onClick={() => setActiveReportType('contacts')}
              className={`px-4 py-2 rounded-xl text-xs font-display font-bold transition-all flex items-center justify-center space-x-2 ${
                activeReportType === 'contacts'
                  ? 'bg-cyan-500 text-navy-950 shadow-md shadow-cyan-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Contact Directory</span>
            </button>

            <button
              onClick={() => setActiveReportType('alignments')}
              className={`px-4 py-2 rounded-xl text-xs font-display font-bold transition-all flex items-center justify-center space-x-2 ${
                activeReportType === 'alignments'
                  ? 'bg-cyan-500 text-navy-950 shadow-md shadow-cyan-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Event Alignments</span>
            </button>

            <button
              onClick={() => setActiveReportType('invitations')}
              className={`px-4 py-2 rounded-xl text-xs font-display font-bold transition-all flex items-center justify-center space-x-2 ${
                activeReportType === 'invitations'
                  ? 'bg-cyan-500 text-navy-950 shadow-md shadow-cyan-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Send className="w-3.5 h-3.5" />
              <span>Outreach Logs</span>
            </button>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search dataset..."
              className="w-full bg-navy-950/80 border border-white/10 rounded-xl py-2 pl-9 pr-4 text-xs text-white placeholder-slate-500 focus:border-cyan-400 outline-none"
            />
          </div>
        </div>

        {/* Table display */}
        <div className="glass-panel rounded-2xl border-white/10 overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            {activeReportType === 'contacts' && (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-navy-950/80 border-b border-white/10 text-slate-400 text-[10px] font-mono uppercase">
                    <th className="py-3.5 px-5">Executive Contact</th>
                    <th className="py-3.5 px-5">Company & Position</th>
                    <th className="py-3.5 px-5">Industry</th>
                    <th className="py-3.5 px-5">Country</th>
                    <th className="py-3.5 px-5 text-right">Verification</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-slate-300 text-xs">
                  {state.executives
                    .filter(e => e.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || e.company.toLowerCase().includes(searchTerm.toLowerCase()))
                    .map(exec => {
                      return (
                        <tr key={exec.id} className="hover:bg-white/[0.01]">
                          <td className="py-3.5 px-5">
                            <div className="font-bold text-white">{exec.fullName}</div>
                            <div className="text-[10px] text-cyan-400 font-mono">{exec.email}</div>
                          </td>
                          <td className="py-3.5 px-5">
                            <div className="font-semibold text-slate-200">{exec.company}</div>
                            <div className="text-[10px] text-slate-400">{exec.position}</div>
                          </td>
                          <td className="py-3.5 px-5 font-mono text-[11px] text-cyan-300">{exec.industry}</td>
                          <td className="py-3.5 px-5 text-slate-400 font-mono text-[11px]">{exec.country}</td>
                          <td className="py-3.5 px-5 text-right">
                            <span className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold ${
                              exec.contactStatus === 'Verified' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                            }`}>
                              <ShieldCheck className="w-3 h-3" />
                              <span>{exec.contactStatus || 'Unverified'}</span>
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            )}

            {activeReportType === 'alignments' && (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-navy-950/80 border-b border-white/10 text-slate-400 text-[10px] font-mono uppercase">
                    <th className="py-3.5 px-5">Executive Target</th>
                    <th className="py-3.5 px-5">Event Target</th>
                    <th className="py-3.5 px-5">Priority Metrics</th>
                    <th className="py-3.5 px-5 text-right">Match Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-slate-300 text-xs">
                  {state.recommendations
                    .filter(r => {
                      const exec = state.executives.find(e => e.id === r.executiveId);
                      return exec?.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || exec?.company.toLowerCase().includes(searchTerm.toLowerCase());
                    })
                    .map(rec => {
                      const exec = state.executives.find(e => e.id === rec.executiveId);
                      const ev = state.events.find(e => e.id === rec.eventId);

                      return (
                        <tr key={rec.id} className="hover:bg-white/[0.01]">
                          <td className="py-3.5 px-5">
                            <div className="font-bold text-white">{exec?.fullName || 'N/A'}</div>
                            <div className="text-[10px] font-mono text-slate-400">{exec?.company}</div>
                          </td>
                          <td className="py-3.5 px-5">
                            <div className="font-semibold text-cyan-300">{ev?.name || 'N/A'}</div>
                            <div className="text-[10px] text-slate-400">{ev?.category} • {ev?.date}</div>
                          </td>
                          <td className="py-3.5 px-5">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                              rec.priorityLevel === 'High' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-cyan-500/10 text-cyan-400'
                            }`}>
                              {rec.priorityLevel} Priority
                            </span>
                          </td>
                          <td className="py-3.5 px-5 text-right font-mono font-bold text-cyan-400 text-sm">
                            {rec.matchScore}%
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            )}

            {activeReportType === 'invitations' && (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-navy-950/80 border-b border-white/10 text-slate-400 text-[10px] font-mono uppercase">
                    <th className="py-3.5 px-5">Executive Recipient</th>
                    <th className="py-3.5 px-5">Event Subject</th>
                    <th className="py-3.5 px-5">Status</th>
                    <th className="py-3.5 px-5 text-right">Dispatched At</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-slate-300 text-xs">
                  {state.invitations
                    .filter(i => {
                      const exec = state.executives.find(e => e.id === i.executiveId);
                      return exec?.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || i.subjectLine.toLowerCase().includes(searchTerm.toLowerCase());
                    })
                    .map(inv => {
                      const exec = state.executives.find(e => e.id === inv.executiveId);
                      const ev = state.events.find(e => e.id === inv.eventId);

                      return (
                        <tr key={inv.id} className="hover:bg-white/[0.01]">
                          <td className="py-3.5 px-5">
                            <div className="font-bold text-white">{exec?.fullName || 'N/A'}</div>
                            <div className="text-[10px] text-cyan-400 font-mono">{exec?.email}</div>
                          </td>
                          <td className="py-3.5 px-5">
                            <div className="font-medium text-slate-200 truncate max-w-xs">{inv.subjectLine}</div>
                            <div className="text-[10px] text-slate-500">{ev?.name}</div>
                          </td>
                          <td className="py-3.5 px-5">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                              inv.status === 'Sent' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'
                            }`}>
                              {inv.status}
                            </span>
                          </td>
                          <td className="py-3.5 px-5 text-right font-mono text-[10px] text-slate-400">
                            {inv.createdAt ? new Date(inv.createdAt).toLocaleDateString() : 'N/A'}
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
