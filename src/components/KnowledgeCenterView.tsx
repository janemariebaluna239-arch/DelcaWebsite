import React, { useState } from 'react';
import { 
  BookOpen, 
  Search, 
  FileText, 
  Download, 
  Plus, 
  ExternalLink, 
  Copy, 
  Check, 
  Sparkles, 
  Tag, 
  ShieldCheck, 
  X, 
  Eye, 
  Folder, 
  Share2,
  Lock,
  Layers,
  Award
} from 'lucide-react';

export interface KnowledgeDocument {
  id: string;
  title: string;
  category: 'Proposals' | 'Brochures' | 'Presentations' | 'Contracts' | 'Templates' | 'Playbooks';
  fileType: 'PDF' | 'DOCX' | 'PPTX' | 'TXT';
  size: string;
  lastUpdated: string;
  author: string;
  summary: string;
  contentSnippet: string;
  downloadUrl?: string;
  tags: string[];
  isConfidential?: boolean;
}

const INITIAL_DOCUMENTS: KnowledgeDocument[] = [
  {
    id: 'KNOW-001',
    title: 'DELCA VisionTech 2026 Executive Transformation Proposal',
    category: 'Proposals',
    fileType: 'PDF',
    size: '4.2 MB',
    lastUpdated: '2026-07-20',
    author: 'Enterprise Solutions Architecture Team',
    summary: 'Comprehensive C-level proposal detailing AI modernizations, cloud security architecture, and legacy infrastructure migrations.',
    contentSnippet: `EXECUTIVE SUMMARY & PROPOSAL OVERVIEW
-----------------------------------------------------------------
Client Objective: Accelerated Digital Transformation & Cloud Modernization
Proposed Investment: $500,000 - $1,200,000
Implementation Timeline: 6 Months (Phased Delivery)

KEY DELIVERABLES:
1. Executive Data Architecture Audit & Security Governance Strategy.
2. Custom AI-Driven Relationship Management & Predictive Analytics.
3. 24/7 Enterprise SLA Support with dedicated Executive Engagement Director.`,
    tags: ['C-Suite', 'AI Transformation', 'Proposal'],
    isConfidential: true
  },
  {
    id: 'KNOW-002',
    title: 'VIP Executive Roundtable 2026 Brochure & Agenda',
    category: 'Brochures',
    fileType: 'PDF',
    size: '2.8 MB',
    lastUpdated: '2026-07-15',
    author: 'Global Marketing & VIP Relations',
    summary: 'Official high-gloss invitation brochure and speaker lineup for the upcoming DELCA VisionTech VIP Leadership Summit.',
    contentSnippet: `DELCA VISIONTECH VIP EXECUTIVE SUMMIT 2026
-----------------------------------------------------------------
Theme: "Navigating AI Governance & Enterprise Scalability"
Venue: The Grand Financial Tower Convention Center, Manila & Online
Keynote Speakers: C-Suite Visionaries from Finance, Tech, & Energy

HIGHLIGHTS:
- Private Boardroom Dinner & Strategic Networking.
- Exclusive Unveiling of DELCA VisionTech AI Predictive Engines.
- Interactive C-Suite Roundtable Discussion on Cyber Resilience.`,
    tags: ['VIP Event', 'Brochure', 'Summit'],
    isConfidential: false
  },
  {
    id: 'KNOW-003',
    title: 'C-Suite Boardroom Keynote Presentation Deck',
    category: 'Presentations',
    fileType: 'PPTX',
    size: '18.5 MB',
    lastUpdated: '2026-07-18',
    author: 'Strategic Communications Office',
    summary: 'Slide deck designed for high-stakes C-level executive pitches, ROI demonstrations, and partnership kick-offs.',
    contentSnippet: `SLIDE OUTLINE:
Slide 1: Executive Welcome & Vision Statement
Slide 2: Enterprise Market Dynamics & Industry Disruption
Slide 3: DELCA VisionTech Core Capabilities & Client Case Studies
Slide 4: ROI Projections & Financial Impact Analysis
Slide 5: Strategic Next Steps & Partnership Roadmap`,
    tags: ['Presentation', 'Pitch Deck', 'Boardroom'],
    isConfidential: true
  },
  {
    id: 'KNOW-004',
    title: 'Enterprise Master Services Agreement (MSA) Template',
    category: 'Contracts',
    fileType: 'DOCX',
    size: '1.1 MB',
    lastUpdated: '2026-06-30',
    author: 'Legal & Risk Governance Department',
    summary: 'Standardized legal contract template for enterprise consulting engagements, IP assignment, and confidentiality terms.',
    contentSnippet: `MASTER SERVICES AGREEMENT (MSA)
-----------------------------------------------------------------
Parties: DELCA VisionTech Corp. ("Service Provider") and Client ("Executive Entity")

Key Terms:
- Section 1. Scope of Work (SOW) & Service Delivery Protocol.
- Section 2. Confidentiality & Non-Disclosure Obligations.
- Section 3. Intellectual Property Rights & Data Ownership.
- Section 4. Payment Terms & Milestone Invoicing (Net 30).`,
    tags: ['Legal', 'MSA', 'Contract'],
    isConfidential: true
  },
  {
    id: 'KNOW-005',
    title: 'Prestigious C-Level Outreach Email Templates Pack',
    category: 'Templates',
    fileType: 'TXT',
    size: '150 KB',
    lastUpdated: '2026-07-22',
    author: 'Executive Outreach Team',
    summary: 'Set of high-converting, prestigious email copy templates tailored for Chief Executive Officers, CIOs, and Board Directors.',
    contentSnippet: `TEMPLATE 1: High-Level C-Suite Introductory Email
Subject: Strategic Executive Alignment & VIP Roundtable Invitation

Dear [Executive Title] [Last Name],

In light of [Company Name]'s recent strategic expansion in [Industry], I would like to extend an exclusive invitation to join our upcoming DELCA VisionTech Executive Summit...`,
    tags: ['Email Copy', 'Templates', 'VIP Outreach'],
    isConfidential: false
  },
  {
    id: 'KNOW-006',
    title: 'Executive Relationship Management & VIP Protocol Playbook',
    category: 'Playbooks',
    fileType: 'PDF',
    size: '5.6 MB',
    lastUpdated: '2026-07-10',
    author: 'Client Success & VIP Engagement',
    summary: 'Operational guide on managing VIP relationships, seating arrangements, meeting briefs, and pre-meeting preparation.',
    contentSnippet: `VIP ENGAGEMENT PROTOCOL MANUAL
-----------------------------------------------------------------
Guideline 1: Always generate an AI Briefing Portfolio 24 hours prior to meetings.
Guideline 2: Ensure post-event follow-up within 48 hours of VIP attendance.
Guideline 3: Track relationship health scores monthly and flag at-risk C-suite contacts immediately.`,
    tags: ['Playbook', 'VIP Protocol', 'Best Practices'],
    isConfidential: false
  }
];

export default function KnowledgeCenterView() {
  const [documents, setDocuments] = useState<KnowledgeDocument[]>(INITIAL_DOCUMENTS);
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDoc, setSelectedDoc] = useState<KnowledgeDocument | null>(null);
  const [isCopied, setIsCopied] = useState(false);

  // New Doc Form
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<KnowledgeDocument['category']>('Proposals');
  const [newFileType, setNewFileType] = useState<KnowledgeDocument['fileType']>('PDF');
  const [newSummary, setNewSummary] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newTags, setNewTags] = useState('Enterprise, Strategy');

  const categories = ['All', 'Proposals', 'Brochures', 'Presentations', 'Contracts', 'Templates', 'Playbooks'];

  const filteredDocs = documents.filter(doc => {
    const matchesCategory = activeCategory === 'All' || doc.category === activeCategory;
    const matchesSearch = !searchTerm || 
      doc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.summary.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.tags.some(t => t.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const handleCopySnippet = (text: string) => {
    navigator.clipboard.writeText(text);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleAddDocumentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newDoc: KnowledgeDocument = {
      id: `KNOW-${Date.now().toString().slice(-4)}`,
      title: newTitle,
      category: newCategory,
      fileType: newFileType,
      size: '1.5 MB',
      lastUpdated: new Date().toISOString().split('T')[0],
      author: 'Jane Marie Baluna',
      summary: newSummary || 'No summary provided.',
      contentSnippet: newContent || 'Document content uploaded.',
      tags: newTags.split(',').map(s => s.trim()).filter(Boolean),
      isConfidential: true
    };

    setDocuments([newDoc, ...documents]);
    setIsAddModalOpen(false);
    setNewTitle('');
    setNewSummary('');
    setNewContent('');
  };

  return (
    <div className="space-y-6 animate-[fadeIn_0.4s_ease-out_1]">
      {/* HEADER BANNER */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-navy-950 via-slate-900 to-navy-900 p-6 md:p-8 border border-white/10 shadow-2xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center space-x-2 text-cyan-400 font-mono text-xs uppercase tracking-wider mb-2">
              <BookOpen className="w-4 h-4 text-cyan-400" />
              <span>Enterprise Knowledge Repository</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-display font-bold text-white tracking-tight">
              Knowledge & Resource Center
            </h1>
            <p className="text-slate-400 text-xs md:text-sm max-w-2xl mt-1 leading-relaxed">
              Centralized vault for proposals, VIP brochures, boardroom presentations, MSA contracts, email templates, and executive engagement playbooks.
            </p>
          </div>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-600 hover:from-cyan-300 hover:to-blue-500 text-navy-950 font-bold text-xs flex items-center space-x-2 shadow-lg shadow-cyan-500/20 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Upload New Material</span>
          </button>
        </div>

        {/* STATS STRIP */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-white/10">
          <div className="bg-white/5 rounded-xl p-3.5 border border-white/5">
            <div className="text-[10px] font-mono text-cyan-400 uppercase">Total Documents</div>
            <div className="text-xl font-bold font-display text-white mt-0.5">{documents.length} Assets</div>
          </div>
          <div className="bg-white/5 rounded-xl p-3.5 border border-white/5">
            <div className="text-[10px] font-mono text-emerald-400 uppercase">Proposals & Bids</div>
            <div className="text-xl font-bold font-display text-emerald-300 mt-0.5">
              {documents.filter(d => d.category === 'Proposals').length} Active
            </div>
          </div>
          <div className="bg-white/5 rounded-xl p-3.5 border border-white/5">
            <div className="text-[10px] font-mono text-purple-400 uppercase">Outreach Templates</div>
            <div className="text-xl font-bold font-display text-purple-300 mt-0.5">
              {documents.filter(d => d.category === 'Templates').length} Ready
            </div>
          </div>
          <div className="bg-white/5 rounded-xl p-3.5 border border-white/5">
            <div className="text-[10px] font-mono text-amber-400 uppercase">Security Level</div>
            <div className="text-xl font-bold font-display text-amber-300 mt-0.5">Enterprise Encrypted</div>
          </div>
        </div>
      </div>

      {/* SEARCH AND CATEGORY TABS */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-navy-900/80 p-4 rounded-xl border border-white/10">
        <div className="w-full md:w-80 relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search proposals, contracts, templates..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 overflow-x-auto w-full md:w-auto">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                activeCategory === cat
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                  : 'bg-white/5 text-slate-400 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* DOCUMENTS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredDocs.map(doc => (
          <div
            key={doc.id}
            className="glass-panel p-5 rounded-2xl border-white/10 hover:border-cyan-400/40 transition-all flex flex-col justify-between space-y-4 group"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                  {doc.category}
                </span>
                <div className="flex items-center space-x-1 text-[10px] font-mono text-slate-400">
                  <span className="px-1.5 py-0.5 rounded bg-white/10 text-slate-200 font-bold">{doc.fileType}</span>
                  <span>{doc.size}</span>
                </div>
              </div>

              <div>
                <h3 className="font-display font-bold text-base text-white group-hover:text-cyan-300 transition-colors leading-snug">
                  {doc.title}
                </h3>
                <p className="text-xs text-slate-400 mt-1.5 line-clamp-2 leading-relaxed">
                  {doc.summary}
                </p>
              </div>

              <div className="flex flex-wrap gap-1">
                {doc.tags.map((tag, idx) => (
                  <span key={idx} className="text-[9px] font-mono px-2 py-0.5 rounded bg-white/5 text-slate-400">
                    #{tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-white/5 flex items-center justify-between text-xs font-mono">
              <span className="text-[10px] text-slate-500">Updated: {doc.lastUpdated}</span>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setSelectedDoc(doc)}
                  className="px-3 py-1.5 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 text-xs font-semibold flex items-center space-x-1 transition-all"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Preview</span>
                </button>
                <button
                  onClick={() => handleCopySnippet(doc.contentSnippet)}
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-all"
                  title="Copy Document Text"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}

        {filteredDocs.length === 0 && (
          <div className="col-span-full glass-panel p-12 text-center text-slate-500 font-mono text-xs">
            No knowledge materials found matching your category or search criteria.
          </div>
        )}
      </div>

      {/* PREVIEW MODAL */}
      {selectedDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-md">
          <div className="bg-slate-900 border border-white/10 rounded-2xl w-full max-w-3xl p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-cyan-500/20 text-cyan-300 font-bold">
                    {selectedDoc.category}
                  </span>
                  <span className="text-xs font-mono text-slate-400">{selectedDoc.fileType} • {selectedDoc.size}</span>
                </div>
                <h2 className="text-lg font-bold font-display text-white">{selectedDoc.title}</h2>
              </div>
              <button onClick={() => setSelectedDoc(null)} className="text-slate-400 hover:text-white p-2">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-xs text-slate-300 space-y-2">
              <div className="font-mono text-slate-400">Author: {selectedDoc.author} | Updated: {selectedDoc.lastUpdated}</div>
              <p className="bg-slate-950 p-3 rounded-xl border border-white/5 italic">{selectedDoc.summary}</p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono text-cyan-400 font-bold">
                <span>DOCUMENT CONTENT PREVIEW</span>
                <button
                  onClick={() => handleCopySnippet(selectedDoc.contentSnippet)}
                  className="flex items-center space-x-1 text-slate-300 hover:text-white"
                >
                  {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{isCopied ? 'Copied' : 'Copy Snippet'}</span>
                </button>
              </div>
              <pre className="p-4 bg-navy-950 rounded-xl border border-white/10 text-xs text-slate-200 font-mono whitespace-pre-wrap leading-relaxed max-h-96 overflow-y-auto">
                {selectedDoc.contentSnippet}
              </pre>
            </div>

            <div className="pt-4 border-t border-white/10 flex justify-end space-x-3">
              <button
                onClick={() => setSelectedDoc(null)}
                className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white text-xs font-semibold"
              >
                Close Preview
              </button>
              <button
                onClick={() => {
                  const element = document.createElement('a');
                  const file = new Blob([selectedDoc.contentSnippet], { type: 'text/plain' });
                  element.href = URL.createObjectURL(file);
                  element.download = `${selectedDoc.title.replace(/\s+/g, '_')}.txt`;
                  document.body.appendChild(element);
                  element.click();
                  document.body.removeChild(element);
                }}
                className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-navy-950 font-bold text-xs flex items-center space-x-2"
              >
                <Download className="w-4 h-4" />
                <span>Export Text File</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* UPLOAD NEW DOCUMENT MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-md">
          <form onSubmit={handleAddDocumentSubmit} className="bg-slate-900 border border-white/10 rounded-2xl w-full max-w-xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-display font-bold text-base text-white">Upload New Knowledge Asset</h3>
              <button type="button" onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 font-mono mb-1">Document Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. AI Strategy Proposal 2026"
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-mono mb-1">Category</label>
                  <select
                    value={newCategory}
                    onChange={e => setNewCategory(e.target.value as any)}
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
                  >
                    <option value="Proposals">Proposals</option>
                    <option value="Brochures">Brochures</option>
                    <option value="Presentations">Presentations</option>
                    <option value="Contracts">Contracts</option>
                    <option value="Templates">Templates</option>
                    <option value="Playbooks">Playbooks</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 font-mono mb-1">Format</label>
                  <select
                    value={newFileType}
                    onChange={e => setNewFileType(e.target.value as any)}
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
                  >
                    <option value="PDF">PDF</option>
                    <option value="DOCX">DOCX</option>
                    <option value="PPTX">PPTX</option>
                    <option value="TXT">TXT</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-400 font-mono mb-1">Executive Summary</label>
                <input
                  type="text"
                  placeholder="Brief description of asset..."
                  value={newSummary}
                  onChange={e => setNewSummary(e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-mono mb-1">Document Content / Text Snippet</label>
                <textarea
                  rows={4}
                  placeholder="Paste main outline, proposal text, or template copy..."
                  value={newContent}
                  onChange={e => setNewContent(e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-cyan-400 font-mono text-xs"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-mono mb-1">Tags (comma separated)</label>
                <input
                  type="text"
                  value={newTags}
                  onChange={e => setNewTags(e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-white/10 flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-navy-950 font-bold text-xs"
              >
                Save Knowledge Asset
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
