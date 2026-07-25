/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Video, 
  Users, 
  FileText, 
  X, 
  Send, 
  CheckCircle2, 
  Sparkles, 
  Bell, 
  ExternalLink,
  ShieldCheck,
  Building2,
  Mail
} from 'lucide-react';
import { Executive, UserSession } from '../types';

interface ScheduleMeetingModalProps {
  isOpen: boolean;
  executive: Executive | null;
  session: UserSession;
  onClose: () => void;
  onScheduleMeeting: (execId: string, meetingData: {
    title: string;
    dateTime: string;
    duration: string;
    meetingType: string;
    platformVenue: string;
    agenda: string;
    participants: string;
    followUpReminderDays: number;
    googleCalendarUrl?: string;
  }) => Promise<void>;
}

export const ScheduleMeetingModal: React.FC<ScheduleMeetingModalProps> = ({
  isOpen,
  executive,
  session,
  onClose,
  onScheduleMeeting
}) => {
  const [meetingTitle, setMeetingTitle] = useState('');
  const [meetingType, setMeetingType] = useState('Executive Briefing');
  const [platformVenue, setPlatformVenue] = useState('Google Meet (Video)');
  const [meetingDate, setMeetingDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    return d.toISOString().slice(0, 10);
  });
  const [meetingTime, setMeetingTime] = useState('14:00');
  const [duration, setDuration] = useState('30 mins');
  const [agenda, setAgenda] = useState('');
  const [participants, setParticipants] = useState(session.userName || 'Jane Marie Baluna (Sales Team)');
  const [followUpReminderDays, setFollowUpReminderDays] = useState(3);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState(false);

  React.useEffect(() => {
    if (executive) {
      setMeetingTitle(`Executive Alignment: ${executive.company} & DELCA Enterprise Solutions`);
      setAgenda(
        `1. Strategic Overview of ${executive.company}'s digital initiatives in ${executive.industry}.\n2. High-level demonstration of DELCA Cloud ERP & AI Predictive Analytics.\n3. Discussion on pilot deployment framework and next steps.`
      );
    }
  }, [executive]);

  if (!isOpen || !executive) return null;

  const dateTimeStr = `${meetingDate}T${meetingTime}`;
  const formattedDateTime = new Date(dateTimeStr).toLocaleString([], {
    dateStyle: 'full',
    timeStyle: 'short'
  });

  const generateGoogleCalendarUrl = () => {
    const calTitle = `${meetingType}: DELCA & ${executive.company}`;
    const calDetails = `Executive Meeting with ${executive.fullName} (${executive.position} at ${executive.company})\n\nVenue/Platform: ${platformVenue}\nHost: ${session.userName} (${session.userRole})\n\nAGENDA:\n${agenda}`;
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(calTitle)}&details=${encodeURIComponent(calDetails)}&location=${encodeURIComponent(platformVenue)}&add=${encodeURIComponent(executive.email)}`;
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const calUrl = generateGoogleCalendarUrl();
      await onScheduleMeeting(executive.id, {
        title: meetingTitle,
        dateTime: dateTimeStr,
        duration,
        meetingType,
        platformVenue,
        agenda,
        participants,
        followUpReminderDays,
        googleCalendarUrl: calUrl
      });

      // Optionally launch calendar
      window.open(calUrl, '_blank');

      setSuccessMsg(true);
      setTimeout(() => {
        setSuccessMsg(false);
        onClose();
      }, 1800);
    } catch (err) {
      console.error('Failed to schedule meeting:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-[fadeIn_0.2s_ease-out_1]">
      <div className="bg-navy-900 border border-purple-500/30 rounded-2xl max-w-2xl w-full p-5 sm:p-6 space-y-5 shadow-2xl relative overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4 shrink-0">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/30 text-purple-400">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-bold text-white text-base sm:text-lg">Schedule Executive Business Meeting</h3>
              <p className="text-xs text-slate-400">
                Target Executive: <span className="text-purple-300 font-semibold">{executive.fullName}</span> ({executive.position} @ {executive.company})
              </p>
            </div>
          </div>

          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors p-1.5 rounded-lg hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        {successMsg ? (
          <div className="p-10 text-center space-y-4 my-auto">
            <CheckCircle2 className="w-14 h-14 text-emerald-400 mx-auto animate-bounce" />
            <h4 className="text-xl font-display font-bold text-white">Meeting Scheduled & Logged!</h4>
            <p className="text-xs text-slate-300 max-w-md mx-auto">
              Meeting logged to <span className="text-cyan-300 font-semibold">{executive.fullName}'s</span> Communication Timeline. Google Calendar invitation launched, and follow-up reminder set for {followUpReminderDays} days post-meeting.
            </p>
          </div>
        ) : (
          <form onSubmit={handleFormSubmit} className="space-y-4 overflow-y-auto pr-1 custom-scrollbar">
            {/* Executive Quick Info Card */}
            <div className="p-3 bg-navy-950/80 rounded-xl border border-white/10 flex items-center justify-between text-xs">
              <div className="flex items-center space-x-3">
                <img
                  src={executive.avatarUrl || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=250'}
                  alt={executive.fullName}
                  className="w-10 h-10 rounded-xl object-cover ring-1 ring-purple-500/40"
                />
                <div>
                  <div className="font-bold text-white">{executive.fullName}</div>
                  <div className="text-[11px] text-cyan-300 flex items-center space-x-1">
                    <Building2 className="w-3 h-3" />
                    <span>{executive.company} • {executive.email}</span>
                  </div>
                </div>
              </div>

              <div className="text-right font-mono text-[11px]">
                <span className="px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                  {executive.relationshipStage}
                </span>
              </div>
            </div>

            {/* Meeting Title */}
            <div className="space-y-1">
              <label className="text-[10px] font-mono uppercase text-slate-400">Meeting Title / Subject</label>
              <input
                type="text"
                required
                value={meetingTitle}
                onChange={e => setMeetingTitle(e.target.value)}
                className="w-full bg-navy-950 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-purple-400"
                placeholder="e.g. Executive ERP Strategy Alignment"
              />
            </div>

            {/* Type & Platform Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-400">Meeting Category / Type</label>
                <select
                  value={meetingType}
                  onChange={e => setMeetingType(e.target.value)}
                  className="w-full bg-navy-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-400"
                >
                  <option value="Executive Briefing">Executive Briefing</option>
                  <option value="Product Demonstration">Product Demonstration</option>
                  <option value="Partnership Discussion">Partnership Discussion</option>
                  <option value="Quarterly Strategy Review">Quarterly Strategy Review</option>
                  <option value="Consultation & Advisory">Consultation & Advisory</option>
                  <option value="VIP Roundtable & Dinner">VIP Roundtable & Dinner</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-400">Venue / Online Link</label>
                <select
                  value={platformVenue}
                  onChange={e => setPlatformVenue(e.target.value)}
                  className="w-full bg-navy-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-400"
                >
                  <option value="Google Meet (Video Link)">Google Meet (Video Link)</option>
                  <option value="Microsoft Teams (Online)">Microsoft Teams (Online)</option>
                  <option value="Zoom Video Conference">Zoom Video Conference</option>
                  <option value="Executive Boardroom (HQ)">Executive Boardroom (HQ)</option>
                  <option value="Executive Business Lunch">Executive Business Lunch</option>
                </select>
              </div>
            </div>

            {/* Date, Time & Duration Grid */}
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-400">Date</label>
                <input
                  type="date"
                  required
                  value={meetingDate}
                  onChange={e => setMeetingDate(e.target.value)}
                  className="w-full bg-navy-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-400"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-400">Time</label>
                <input
                  type="time"
                  required
                  value={meetingTime}
                  onChange={e => setMeetingTime(e.target.value)}
                  className="w-full bg-navy-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-400"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-400">Duration</label>
                <select
                  value={duration}
                  onChange={e => setDuration(e.target.value)}
                  className="w-full bg-navy-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-400"
                >
                  <option value="15 mins">15 mins</option>
                  <option value="30 mins">30 mins</option>
                  <option value="45 mins">45 mins</option>
                  <option value="60 mins">60 mins</option>
                  <option value="90 mins">90 mins</option>
                </select>
              </div>
            </div>

            {/* Participants & Reminders */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-400">Internal Participants</label>
                <input
                  type="text"
                  value={participants}
                  onChange={e => setParticipants(e.target.value)}
                  className="w-full bg-navy-950 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-purple-400"
                  placeholder="e.g. Jane Marie Baluna, CTO"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-400">Automatic Follow-up Reminder</label>
                <select
                  value={followUpReminderDays}
                  onChange={e => setFollowUpReminderDays(Number(e.target.value))}
                  className="w-full bg-navy-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-400"
                >
                  <option value={1}>1 Day Post-Meeting</option>
                  <option value={3}>3 Days Post-Meeting</option>
                  <option value={7}>7 Days Post-Meeting</option>
                  <option value={14}>14 Days Post-Meeting</option>
                </select>
              </div>
            </div>

            {/* Agenda */}
            <div className="space-y-1">
              <label className="text-[10px] font-mono uppercase text-slate-400">Meeting Agenda & Objectives</label>
              <textarea
                rows={4}
                value={agenda}
                onChange={e => setAgenda(e.target.value)}
                className="w-full bg-navy-950 border border-white/10 rounded-xl p-3 text-xs text-slate-200 focus:outline-none focus:border-purple-400 leading-relaxed font-sans"
              />
            </div>

            {/* Preview Banner */}
            <div className="p-3 bg-purple-500/10 border border-purple-500/20 rounded-xl text-[11px] text-purple-200 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Clock className="w-4 h-4 text-purple-400 shrink-0" />
                <span>Scheduled for: <strong className="text-white">{formattedDateTime}</strong></span>
              </div>
              <span className="text-[10px] font-mono bg-purple-500/20 text-purple-300 px-2 py-0.5 rounded">
                Auto-Logs to 360° Timeline
              </span>
            </div>

            {/* Submit Bar */}
            <div className="flex items-center justify-end space-x-3 pt-3 border-t border-white/10 shrink-0">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl border border-white/10 text-xs font-semibold text-slate-300 hover:bg-white/5 transition-all"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-400 hover:to-indigo-500 text-white font-bold text-xs flex items-center space-x-2 shadow-lg shadow-purple-500/20 transition-all disabled:opacity-50"
              >
                <Calendar className="w-4 h-4" />
                <span>{isSubmitting ? 'Scheduling...' : 'Confirm & Schedule Meeting'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default ScheduleMeetingModal;
