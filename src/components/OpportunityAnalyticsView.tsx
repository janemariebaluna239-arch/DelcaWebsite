import React from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart as RePieChart, 
  Pie, 
  Cell, 
  LineChart, 
  Line, 
  CartesianGrid 
} from 'recharts';
import { 
  PieChart, 
  TrendingUp, 
  DollarSign, 
  Award, 
  Activity, 
  Building2, 
  CheckCircle2, 
  Sparkles 
} from 'lucide-react';
import { Executive, DELCAEvent } from '../types';
import { calculateRelationshipHealthScore } from '../lib/contactUtils';

interface OpportunityAnalyticsViewProps {
  executives: Executive[];
  events: DELCAEvent[];
}

const COLORS = ['#06b6d4', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#3b82f6'];

export default function OpportunityAnalyticsView({ executives, events }: OpportunityAnalyticsViewProps) {
  // 1. Pipeline by Stage Data
  const stageMap: Record<string, number> = {};
  executives.forEach(exec => {
    (exec.opportunities || []).forEach(opp => {
      stageMap[opp.stage] = (stageMap[opp.stage] || 0) + (opp.value || 0);
    });
  });

  const pipelineStageData = Object.keys(stageMap).map(stage => ({
    stage,
    value: stageMap[stage]
  }));

  // 2. Industry Distribution
  const industryMap: Record<string, number> = {};
  executives.forEach(exec => {
    const ind = exec.industry || 'Other';
    const totalVal = (exec.opportunities || []).reduce((s, o) => s + (o.value || 0), 0);
    industryMap[ind] = (industryMap[ind] || 0) + totalVal;
  });

  const industryData = Object.keys(industryMap).map(ind => ({
    name: ind,
    value: industryMap[ind]
  }));

  // 3. Health Distribution
  const healthDistribution = [
    { name: 'Thriving (>75%)', count: 0 },
    { name: 'Moderate (45-74%)', count: 0 },
    { name: 'At Risk (<45%)', count: 0 }
  ];

  executives.forEach(exec => {
    const h = calculateRelationshipHealthScore(exec);
    if (h.status === 'Thriving') healthDistribution[0].count++;
    else if (h.status === 'Moderate') healthDistribution[1].count++;
    else healthDistribution[2].count++;
  });

  // Overall Conversion & Total Pipeline Metrics
  const totalPipeline = executives.reduce(
    (sum, e) => sum + (e.opportunities || []).reduce((s, o) => s + (o.value || 0), 0),
    0
  );

  const totalClosedWon = executives.reduce(
    (sum, e) => sum + (e.opportunities || []).filter(o => o.stage === 'Won').reduce((s, o) => s + (o.value || 0), 0),
    0
  );

  const winRate = totalPipeline > 0 ? Math.round((totalClosedWon / totalPipeline) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* HERO HEADER */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-navy-950 via-slate-900 to-navy-900 p-6 md:p-8 border border-white/10 shadow-2xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center space-x-2 text-cyan-400 font-mono text-xs uppercase tracking-wider mb-2">
              <PieChart className="w-4 h-4 text-cyan-400" />
              <span>Commercial & Portfolio Analytics</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-display font-bold text-white tracking-tight">
              Opportunity Analytics Dashboard
            </h1>
            <p className="text-slate-400 text-sm max-w-2xl mt-1 leading-relaxed">
              High-level intelligence metrics tracking conversion speed, industry portfolio distribution, pipeline stage velocity, and overall account relationship health.
            </p>
          </div>

          <div className="flex items-center space-x-4 bg-white/5 p-4 rounded-2xl border border-white/10">
            <div className="text-center">
              <div className="text-3xl font-display font-bold text-emerald-400">{winRate}%</div>
              <div className="text-[10px] font-mono text-slate-400 uppercase">Win Rate Conversion</div>
            </div>
          </div>
        </div>

        {/* METRICS ROW */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-white/10">
          <div className="bg-white/5 rounded-xl p-4 border border-white/5">
            <div className="text-[10px] font-mono text-cyan-400 uppercase">Total Pipeline</div>
            <div className="text-2xl font-bold font-display text-white mt-0.5">${totalPipeline.toLocaleString()}</div>
          </div>

          <div className="bg-white/5 rounded-xl p-4 border border-white/5">
            <div className="text-[10px] font-mono text-emerald-400 uppercase">Closed / Won Value</div>
            <div className="text-2xl font-bold font-display text-emerald-300 mt-0.5">${totalClosedWon.toLocaleString()}</div>
          </div>

          <div className="bg-white/5 rounded-xl p-4 border border-white/5">
            <div className="text-[10px] font-mono text-purple-400 uppercase">Tracked Accounts</div>
            <div className="text-2xl font-bold font-display text-purple-300 mt-0.5">{executives.length} Execs</div>
          </div>

          <div className="bg-white/5 rounded-xl p-4 border border-white/5">
            <div className="text-[10px] font-mono text-amber-400 uppercase">VIP Events Hosted</div>
            <div className="text-2xl font-bold font-display text-amber-300 mt-0.5">{events.length} Events</div>
          </div>
        </div>
      </div>

      {/* CHARTS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* CHART 1: PIPELINE BY STAGE */}
        <div className="bg-slate-900/90 rounded-2xl p-6 border border-white/10 space-y-4">
          <h3 className="text-sm font-bold text-white font-display flex items-center space-x-2">
            <TrendingUp className="w-4 h-4 text-cyan-400" />
            <span>Commercial Pipeline Value by Stage ($)</span>
          </h3>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={pipelineStageData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                <XAxis dataKey="stage" stroke="#94a3b8" fontSize={10} />
                <YAxis stroke="#94a3b8" fontSize={10} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#ffffff20', borderRadius: '12px' }}
                  formatter={(value: any) => [`$${Number(value).toLocaleString()}`, 'Pipeline Value']}
                />
                <Bar dataKey="value" fill="#06b6d4" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* CHART 2: INDUSTRY DISTRIBUTION */}
        <div className="bg-slate-900/90 rounded-2xl p-6 border border-white/10 space-y-4">
          <h3 className="text-sm font-bold text-white font-display flex items-center space-x-2">
            <Building2 className="w-4 h-4 text-emerald-400" />
            <span>Revenue Pipeline Distribution by Industry</span>
          </h3>

          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <RePieChart>
                <Pie
                  data={industryData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                >
                  {industryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#ffffff20', borderRadius: '12px' }}
                  formatter={(val: any) => [`$${Number(val).toLocaleString()}`, 'Pipeline']}
                />
              </RePieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* CHART 3: RELATIONSHIP HEALTH SCORE HISTOGRAM */}
        <div className="bg-slate-900/90 rounded-2xl p-6 border border-white/10 space-y-4 lg:col-span-2">
          <h3 className="text-sm font-bold text-white font-display flex items-center space-x-2">
            <Activity className="w-4 h-4 text-purple-400" />
            <span>Relationship Health Score Portfolio Breakdown</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            {healthDistribution.map((h, idx) => (
              <div key={h.name} className="p-4 rounded-xl bg-slate-950 border border-white/5 text-center">
                <div className="text-2xl font-bold font-display text-white">{h.count}</div>
                <div className="text-xs font-mono text-cyan-400 mt-1">{h.name}</div>
                <div className="text-[10px] text-slate-500 mt-0.5">
                  {Math.round((h.count / (executives.length || 1)) * 100)}% of executive roster
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
