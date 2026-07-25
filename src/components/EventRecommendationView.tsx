/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Compass, 
  Send, 
  Calendar, 
  CheckCircle2, 
  Zap, 
  RefreshCcw,
  ShieldCheck,
  Building2,
  MapPin,
  Sparkles
} from 'lucide-react';
import { Executive, DELCAEvent, EventRecommendation } from '../types';

interface EventRecommendationViewProps {
  executives: Executive[];
  personas?: Record<string, any>;
  events: DELCAEvent[];
  recommendations: EventRecommendation[];
  onTriggerRecommendations: (execId: string) => Promise<void>;
  onNavigateToInvitation: (execId: string, eventId: string) => void;
}

export default function EventRecommendationView({
  executives,
  events,
  recommendations,
  onTriggerRecommendations,
  onNavigateToInvitation
}: EventRecommendationViewProps) {
  const [selectedExecId, setSelectedExecId] = useState<string>(executives[0]?.id || '');
  const [isMatching, setIsMatching] = useState(false);

  const selectedExec = executives.find(e => e.id === selectedExecId);

  // Filter recommendations for selected executive
  const execRecommendations = recommendations
    .filter(r => r.executiveId === selectedExecId)
    .sort((a, b) => b.matchScore - a.matchScore);

  const triggerMatch = async () => {
    if (!selectedExecId) return;
    setIsMatching(true);
    try {
      await onTriggerRecommendations(selectedExecId);
    } catch (e) {
      console.error(e);
    } finally {
      setIsMatching(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-[fadeIn_0.4s_ease-out_1]">
      {/* Left Executive Selector Sidebar */}
      <div className="lg:col-span-4 glass-panel p-5 rounded-2xl border-white/10 space-y-4 h-[calc(100vh-210px)] flex flex-col justify-between">
        <div className="space-y-3 flex-grow flex flex-col min-h-0">
          <div className="border-b border-white/10 pb-3">
            <h3 className="font-display font-bold text-sm text-white">Select Executive Contact</h3>
            <p className="text-slate-400 text-xs mt-0.5">Rule-Based Event Alignment Engine</p>
          </div>

          <div className="space-y-2 overflow-y-auto pr-1 flex-grow min-h-0">
            {executives.map((exec) => {
              const matchCount = recommendations.filter(r => r.executiveId === exec.id).length;
              const isSelected = selectedExecId === exec.id;

              return (
                <button
                  key={exec.id}
                  onClick={() => setSelectedExecId(exec.id)}
                  className={`w-full p-3.5 rounded-xl border text-left transition-all flex items-center justify-between ${
                    isSelected
                      ? 'bg-gradient-to-r from-cyan-400/20 to-blue-600/20 border-cyan-400 text-white shadow-md shadow-cyan-400/10'
                      : 'border-white/5 bg-navy-950/40 hover:bg-navy-950/80 hover:border-white/15 text-slate-300'
                  }`}
                >
                  <div className="space-y-0.5 truncate pr-2">
                    <div className="font-display font-bold text-xs text-white truncate">{exec.fullName}</div>
                    <div className="text-[10px] text-cyan-300 font-mono truncate">{exec.position} • {exec.company}</div>
                    <div className="text-[9px] text-slate-400 mt-0.5 flex items-center space-x-1 font-mono">
                      <span>{exec.industry}</span>
                      <span>•</span>
                      <span className="text-emerald-400">{exec.contactStatus}</span>
                    </div>
                  </div>

                  <span className={`px-2 py-1 rounded text-[9px] font-mono shrink-0 font-bold ${
                    matchCount > 0 ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' : 'bg-slate-800 text-slate-500'
                  }`}>
                    {matchCount > 0 ? `${matchCount} Matches` : 'Unmatched'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <button
          onClick={triggerMatch}
          disabled={!selectedExecId || isMatching}
          className="w-full py-3 bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-800 text-navy-950 disabled:text-slate-500 font-display font-bold text-xs uppercase tracking-wider rounded-xl transition-all flex items-center justify-center space-x-2 shadow-lg shadow-cyan-500/20"
        >
          {isMatching ? (
            <>
              <div className="w-4 h-4 border-2 border-navy-950 border-t-transparent rounded-full animate-spin" />
              <span>Matching Profile...</span>
            </>
          ) : (
            <>
              <Compass className="w-4 h-4" />
              <span>Calculate Smart Recommendations</span>
            </>
          )}
        </button>
      </div>

      {/* Right Column: Recommendations Display */}
      <div className="lg:col-span-8 space-y-6">
        {selectedExec ? (
          <>
            {/* Active Executive Summary Card */}
            <div className="glass-panel p-6 rounded-2xl border-white/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <span className="text-[10px] font-mono uppercase text-slate-400">Target Executive Profile</span>
                  <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    {selectedExec.contactStatus}
                  </span>
                </div>
                <h3 className="font-display text-xl font-extrabold text-white">{selectedExec.fullName}</h3>
                <p className="text-xs text-slate-300">
                  {selectedExec.position} at <strong className="text-white">{selectedExec.company}</strong> ({selectedExec.country || 'Global'})
                </p>
                <p className="text-[11px] font-mono text-cyan-300 pt-0.5">
                  Industry: {selectedExec.industry} | Dept: {selectedExec.department}
                </p>
              </div>

              <button
                onClick={triggerMatch}
                className="px-4 py-2 bg-white/5 hover:bg-cyan-500/20 border border-white/10 hover:border-cyan-400/40 text-cyan-300 text-xs font-semibold rounded-xl transition-all flex items-center space-x-1.5 shrink-0"
              >
                <RefreshCcw className="w-3.5 h-3.5" />
                <span>Re-run Alignment</span>
              </button>
            </div>

            {/* Recommendations List */}
            {execRecommendations.length === 0 ? (
              <div className="glass-panel p-12 rounded-2xl border-white/10 flex flex-col items-center justify-center text-center space-y-4">
                <div className="p-3 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
                  <Compass className="w-8 h-8" />
                </div>
                <div className="space-y-1 max-w-sm">
                  <h4 className="font-display font-bold text-white text-base">No Event Recommendations Calculated Yet</h4>
                  <p className="text-xs text-slate-400">
                    Click "Calculate Smart Recommendations" to match this executive's industry, position, and preferred categories against our upcoming corporate event catalog.
                  </p>
                </div>
                <button
                  onClick={triggerMatch}
                  className="px-5 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-navy-950 font-bold text-xs rounded-xl shadow-lg shadow-cyan-500/20 transition-all"
                >
                  Run Matcher Now
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs font-mono text-slate-400 px-1">
                  <span>Matched Events ({execRecommendations.length} calculated)</span>
                  <span>Rule-Based Profile Match Score</span>
                </div>

                {execRecommendations.map((rec) => {
                  const targetEvent = events.find(e => e.id === rec.eventId);
                  if (!targetEvent) return null;

                  return (
                    <div 
                      key={rec.eventId} 
                      className="glass-panel p-6 rounded-2xl border-white/10 hover:border-cyan-400/30 transition-all space-y-4"
                    >
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/5 pb-4">
                        <div className="space-y-1">
                          <div className="flex items-center space-x-2">
                            <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                              {targetEvent.category}
                            </span>
                            <span className="text-xs font-mono text-slate-400">{targetEvent.date}</span>
                          </div>
                          <h4 className="font-display font-bold text-lg text-white">{targetEvent.name}</h4>
                          <p className="text-xs text-slate-300 flex items-center space-x-1">
                            <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                            <span>{targetEvent.venue}</span>
                          </p>
                        </div>

                        <div className="flex items-center space-x-4">
                          <div className="text-right">
                            <div className="text-2xl font-display font-black text-cyan-400">{rec.matchScore}%</div>
                            <div className="text-[9px] font-mono text-slate-400 uppercase">Match Confidence</div>
                          </div>

                          <button
                            onClick={() => onNavigateToInvitation(selectedExec.id, targetEvent.id)}
                            className="px-4 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-navy-950 font-bold text-xs rounded-xl shadow-lg shadow-cyan-500/20 transition-all flex items-center space-x-1.5 shrink-0"
                          >
                            <Send className="w-4 h-4" />
                            <span>Create VIP Invitation</span>
                          </button>
                        </div>
                      </div>

                      {/* Matching Breakdown Factors */}
                      <div className="space-y-2">
                        <span className="text-[10px] font-mono text-slate-400 uppercase">Profile Alignment Reasoning:</span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                          {(rec.alignmentReasoning || []).map((reason, idx) => (
                            <div key={idx} className="p-2.5 rounded-lg bg-navy-950/60 border border-white/5 text-slate-200 flex items-center space-x-2">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                              <span className="text-[11px]">{reason}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        ) : (
          <div className="glass-panel p-12 rounded-2xl border-white/10 text-center text-slate-400 text-xs font-mono">
            Select an executive contact from the directory sidebar on the left.
          </div>
        )}
      </div>
    </div>
  );
}
