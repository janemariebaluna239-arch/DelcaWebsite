/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Mail, 
  Send, 
  X, 
  FileText, 
  CheckCircle2, 
  ExternalLink, 
  Sparkles, 
  ShieldCheck, 
  Building2,
  TestTube
} from 'lucide-react';
import { Executive, UserSession } from '../types';

interface ComposeEmailModalProps {
  executive: Executive;
  session: UserSession;
  initialSubject?: string;
  initialBody?: string;
  onClose: () => void;
  onSendEmail: (execId: string, subject: string, body: string, status?: string) => Promise<void>;
}

export default function ComposeEmailModal({
  executive,
  session,
  initialSubject,
  initialBody,
  onClose,
  onSendEmail
}: ComposeEmailModalProps) {
  const [template, setTemplate] = useState(initialSubject ? 'persona' : 'meeting');
  const [useTestEmail, setUseTestEmail] = useState(false);
  const [testEmailAddress, setTestEmailAddress] = useState('janemariebaluna239@gmail.com');
  
  const targetEmail = useTestEmail ? testEmailAddress : executive.email;

  const getTemplateContent = (type: string) => {
    const execName = executive.fullName;
    const company = executive.company;
    const pos = executive.position || executive.jobTitle || 'Executive';
    const industry = executive.industry || 'Technology';
    const sender = session.userName || 'Jane Marie Baluna';
    const role = session.userRole || 'Sales Team';

    switch (type) {
      case 'persona':
        return {
          subject: initialSubject || `Executive Briefing for ${execName}: DELCA AI-Driven Transformation for ${company}`,
          body: initialBody || `Dear ${execName},\n\nFollowing our AI Customer Intelligence analysis of ${company}'s strategic digital roadmap in ${industry}, we noted your key C-suite initiatives.\n\nAs ${pos}, driving operational efficiency while modernizing legacy architectures is paramount. DELCA VisionTech offers a high-performance cloud platform designed specifically for Philippine enterprise leaders.\n\nWe would be honored to arrange a brief 15-minute executive briefing with your team.\n\nBest regards,\n\n${sender}\n${role}\nDELCA Enterprise Solutions`
        };

      case 'event':
        return {
          subject: `VIP Invitation for ${execName}: DELCA Executive Leadership Summit 2026`,
          body: `Dear ${execName},\n\nIt is our distinct privilege to extend an exclusive VIP invitation to you for the upcoming DELCA Executive Leadership Summit.\n\nAs ${pos} at ${company}, your pioneer perspectives on ${industry} innovation would bring exceptional depth to our roundtable discussions on Cloud Modernization and AI-Driven Governance.\n\nEvent Details:\n- Date: August 18, 2026 | 9:00 AM PST\n- Venue: Grand Hyatt Ballroom / DELCA VisionTech Cloud Platform\n\nWe look forward to confirming your participation.\n\nWarm regards,\n\n${sender}\n${role}\nDELCA Enterprise Directorate`
        };

      case 'followup':
        return {
          subject: `Follow-Up & Key Takeaways: ${company} & DELCA Cloud Architecture`,
          body: `Dear ${execName},\n\nThank you for taking the time to discuss ${company}'s strategic goals in ${industry}.\n\nFollowing up on our recent conversation, we have attached our executive briefing document detailing how DELCA Cloud Solutions streamlines multi-department workflows and guarantees 99.99% operational uptime.\n\nPlease let us know if you would like us to schedule a brief follow-up call with our Lead Solutions Architect next week.\n\nSincerely,\n\n${sender}\n${role}\nDELCA Enterprise Solutions`
        };

      case 'thankyou':
        return {
          subject: `Thank You for Joining Us - Strategic Exchange with ${company}`,
          body: `Dear ${execName},\n\nOn behalf of DELCA VisionTech, I wanted to express our sincere appreciation for your time and engaging insights during our executive briefing.\n\nYour vision regarding ${company}'s growth trajectories in ${industry} was inspiring. We look forward to exploring a high-impact partnership that supports your strategic roadmap.\n\nBest regards,\n\n${sender}\n${role}\nDELCA Enterprise Solutions`
        };

      case 'demo':
        return {
          subject: `Personalized Product Demonstration: DELCA AI ERP Suite for ${company}`,
          body: `Dear ${execName},\n\nGiven your leadership role as ${pos} overseeing strategic initiatives at ${company}, we would be delighted to host a tailored 20-minute product demonstration of the DELCA AI-Powered ERP Suite.\n\nIn this session, we will showcase:\n1. Real-time predictive analytics tailored for ${industry}\n2. Automated compliance & ledger reporting\n3. Seamless legacy system integration\n\nPlease reply with your preferred availability for a demo session this week.\n\nWarm regards,\n\n${sender}\n${role}\nDELCA Enterprise Solutions`
        };

      case 'consultation':
        return {
          subject: `Complimentary Executive Advisory Consultation: ${company}`,
          body: `Dear ${execName},\n\nWe are pleased to offer ${company} a complimentary executive consultation session with our Senior Digital Transformation Advisors.\n\nWe will review ${company}'s current technology stack, identify potential ROI optimization vectors, and share industry benchmark insights for ${industry} leaders.\n\nWe look forward to assisting ${company} in reaching its digital maturity milestones.\n\nSincerely,\n\n${sender}\n${role}\nDELCA Enterprise Solutions`
        };

      case 'partnership':
        return {
          subject: `Strategic Technology Partnership Proposal: DELCA & ${company}`,
          body: `Dear ${execName},\n\nI am writing to propose a formal strategic partnership between ${company} and DELCA Enterprise Solutions.\n\nBy combining ${company}'s market leadership in ${industry} with DELCA's enterprise cloud infrastructure, we see significant mutual opportunities for joint co-selling and solution co-innovation.\n\nWe would welcome the opportunity to review a draft partnership memorandum with you at your earliest convenience.\n\nRespectfully,\n\n${sender}\n${role}\nDELCA Enterprise Solutions`
        };

      case 'meeting':
      default:
        return {
          subject: `Executive Briefing Request: ${company} & DELCA Enterprise Solutions`,
          body: `Dear ${execName},\n\nI hope this message finds you well.\n\nI am writing on behalf of DELCA Enterprise Solutions regarding ${company}'s strategic milestones in ${industry}.\n\nGiven your role as ${pos}, we would welcome the opportunity to arrange a brief 15-minute executive briefing with our leadership team.\n\nPlease let us know if you have availability later this week or early next week.\n\nWarm regards,\n\n${sender}\n${role}\nDELCA Enterprise Solutions`
        };
    }
  };

  const initialT = getTemplateContent(initialSubject ? 'persona' : 'meeting');
  const [subject, setSubject] = useState(initialSubject || initialT.subject);
  const [body, setBody] = useState(initialBody || initialT.body);
  const [isSending, setIsSending] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(false);

  const handleTemplateChange = (t: string) => {
    setTemplate(t);
    const content = getTemplateContent(t);
    setSubject(content.subject);
    setBody(content.body);
  };

  const handleLaunchMailto = () => {
    const mailtoUrl = `mailto:${encodeURIComponent(targetEmail)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailtoUrl;
  };

  const handleLaunchGmailWeb = () => {
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(targetEmail)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(gmailUrl, '_blank');
  };

  const handleSend = async () => {
    setIsSending(true);
    try {
      // 1. Launch Gmail Web Compose in background tab for direct user dispatch
      handleLaunchGmailWeb();

      // 2. Also trigger mailto link fallback
      setTimeout(() => {
        handleLaunchMailto();
      }, 400);

      // 3. Log into application timeline with 'Delivered' status
      const logContent = `[DISPATCHED TO: ${targetEmail}] ${useTestEmail ? '(Dev Test Mode)' : ''}\nSubject: ${subject}\n\n${body}`;
      await onSendEmail(
        executive.id, 
        subject, 
        logContent,
        'Delivered'
      );

      setSentSuccess(true);
      setTimeout(() => {
        onClose();
      }, 1800);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-[fadeIn_0.2s_ease-out_1]">
      <div className="bg-navy-900 border border-cyan-500/30 rounded-2xl max-w-3xl w-full p-5 sm:p-6 space-y-4 shadow-2xl relative overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4 shrink-0">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-bold text-white text-base sm:text-lg">Executive Communication & Email Dispatch</h3>
              <p className="text-xs text-slate-400">
                Target Recipient: <span className="text-cyan-300 font-semibold">{executive.fullName}</span> ({executive.email})
              </p>
            </div>
          </div>

          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors p-1.5 rounded-lg hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        {sentSuccess ? (
          <div className="p-12 text-center space-y-4 my-auto">
            <CheckCircle2 className="w-14 h-14 text-emerald-400 mx-auto animate-bounce" />
            <h4 className="text-xl font-display font-bold text-white">Email Dispatched & Logged!</h4>
            <p className="text-xs text-slate-300 max-w-md mx-auto">
              Mail client launched targeting <strong className="text-cyan-300">{targetEmail}</strong>. Communication logged to interaction timeline with status <span className="text-emerald-400 font-mono font-bold">DELIVERED</span>.
            </p>
          </div>
        ) : (
          <div className="space-y-4 overflow-y-auto pr-1 custom-scrollbar">
            {/* Dev Test Mode Banner */}
            <div className="p-3 bg-cyan-950/80 border border-cyan-500/30 rounded-xl flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center space-x-2">
                <TestTube className="w-4 h-4 text-cyan-400 shrink-0" />
                <div>
                  <span className="font-bold text-white">Dev Mode Email Testing</span>
                  <p className="text-[11px] text-slate-400">Send test email to development team Gmail account for real delivery verification.</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <label className="flex items-center space-x-2 cursor-pointer text-xs font-semibold text-cyan-300">
                  <input
                    type="checkbox"
                    checked={useTestEmail}
                    onChange={e => setUseTestEmail(e.target.checked)}
                    className="rounded bg-navy-950 border-cyan-500 text-cyan-500 focus:ring-cyan-500"
                  />
                  <span>Use Dev Test Account</span>
                </label>

                {useTestEmail && (
                  <input
                    type="email"
                    value={testEmailAddress}
                    onChange={e => setTestEmailAddress(e.target.value)}
                    className="bg-navy-950 border border-cyan-500/40 rounded-lg px-2.5 py-1 text-xs text-cyan-200 focus:outline-none w-56 font-mono"
                    placeholder="Enter test email address"
                  />
                )}
              </div>
            </div>

            {/* Template Selector Bar */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono uppercase text-slate-400">Select Communication Template</label>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'persona', label: '✨ Persona AI Copy' },
                  { id: 'meeting', label: 'Meeting Request' },
                  { id: 'event', label: 'Event Invitation' },
                  { id: 'followup', label: 'Follow-up Message' },
                  { id: 'thankyou', label: 'Thank You Message' },
                  { id: 'demo', label: 'Product Demo' },
                  { id: 'consultation', label: 'Consultation Invite' },
                  { id: 'partnership', label: 'Partnership Proposal' }
                ].map(t => (
                  <button
                    key={t.id}
                    onClick={() => handleTemplateChange(t.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                      template === t.id
                        ? 'bg-cyan-500 text-navy-950 border-cyan-400 font-bold shadow-md'
                        : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Subject Input */}
            <div className="space-y-1">
              <label className="text-[10px] font-mono uppercase text-slate-400">Subject Line</label>
              <input
                type="text"
                value={subject}
                onChange={e => setSubject(e.target.value)}
                className="w-full bg-navy-950 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-400 font-medium"
              />
            </div>

            {/* Body Textarea */}
            <div className="space-y-1">
              <label className="text-[10px] font-mono uppercase text-slate-400">Message Body</label>
              <textarea
                rows={9}
                value={body}
                onChange={e => setBody(e.target.value)}
                className="w-full bg-navy-950 border border-white/10 rounded-xl p-3.5 font-sans text-xs text-slate-200 focus:outline-none focus:border-cyan-400 leading-relaxed custom-scrollbar"
              />
            </div>

            {/* Recipient & Quick Action Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10 shrink-0">
              <div className="text-[11px] font-mono text-slate-300 flex items-center space-x-2">
                <span>Sending To:</span>
                <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/30">
                  {targetEmail}
                </span>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={handleLaunchMailto}
                  className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 text-xs font-semibold flex items-center space-x-1.5 transition-all"
                  title="Open in local Mail client (Apple Mail, Outlook, Thunderbird)"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                  <span>Open Mailto:</span>
                </button>

                <button
                  type="button"
                  onClick={handleLaunchGmailWeb}
                  className="px-3 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-300 text-xs font-semibold flex items-center space-x-1.5 transition-all"
                  title="Open Gmail Web Compose window in new browser tab"
                >
                  <Mail className="w-3.5 h-3.5 text-red-400" />
                  <span>Gmail Web</span>
                </button>

                <button
                  disabled={isSending || !subject.trim() || !body.trim()}
                  onClick={handleSend}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-navy-950 font-bold text-xs flex items-center space-x-2 shadow-lg shadow-cyan-500/25 disabled:opacity-50 transition-all"
                >
                  <Send className="w-4 h-4" />
                  <span>{isSending ? 'Dispatching...' : 'Send & Log to Timeline'}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
