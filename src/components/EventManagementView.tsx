/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Plus, 
  Calendar, 
  MapPin, 
  Users, 
  User, 
  Trash2, 
  Edit3, 
  X, 
  Clock, 
  Tag, 
  CheckCircle2, 
  AlertCircle,
  Archive,
  QrCode,
  Check,
  UserCheck,
  Search,
  Send,
  Download
} from 'lucide-react';
import { DELCAEvent, Executive, Invitation } from '../types';

interface EventManagementViewProps {
  events: DELCAEvent[];
  executives?: Executive[];
  invitations?: Invitation[];
  onAddEvent: (data: Partial<DELCAEvent>) => void;
  onEditEvent: (id: string, data: Partial<DELCAEvent>) => void;
  onDeleteEvent: (id: string) => void;
  userRole: 'Administrator' | 'Marketing Team' | 'Sales Team';
}

export default function EventManagementView({
  events,
  executives = [],
  invitations = [],
  onAddEvent,
  onEditEvent,
  onDeleteEvent,
  userRole
}: EventManagementViewProps) {
  // Filter & Search state
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Upcoming' | 'Completed' | 'Archived'>('All');

  // Modals state
  const [isOpenModal, setIsOpenModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<DELCAEvent | null>(null);

  // QR Check-in Modal state
  const [qrModalEvent, setQrModalEvent] = useState<DELCAEvent | null>(null);
  const [attendeeSearch, setAttendeeSearch] = useState('');
  const [checkedInIds, setCheckedInIds] = useState<Record<string, boolean>>({});

  // Form state
  const [formData, setFormData] = useState<Partial<DELCAEvent>>({
    name: '',
    date: '',
    time: '',
    venue: '',
    speaker: '',
    description: '',
    maxParticipants: 20,
    targetAudience: [],
    status: 'Upcoming'
  });

  const [targetAudienceInput, setTargetAudienceInput] = useState('');

  // Open Add Event modal
  const handleOpenAdd = () => {
    setSelectedEvent(null);
    setFormData({
      name: '',
      date: '',
      time: '',
      venue: '',
      speaker: '',
      description: '',
      maxParticipants: 20,
      targetAudience: [],
      status: 'Upcoming'
    });
    setTargetAudienceInput('');
    setIsOpenModal(true);
  };

  // Open Edit Event modal
  const handleOpenEdit = (ev: DELCAEvent) => {
    setSelectedEvent(ev);
    setFormData({ ...ev });
    setTargetAudienceInput(ev.targetAudience.join(', '));
    setIsOpenModal(true);
  };

  // Submit Event Form
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const targets = targetAudienceInput
      .split(',')
      .map(t => t.trim())
      .filter(t => t !== '');

    const completeData = {
      ...formData,
      targetAudience: targets
    };

    if (selectedEvent) {
      onEditEvent(selectedEvent.id, completeData);
    } else {
      onAddEvent(completeData);
    }
    setIsOpenModal(false);
  };

  // Toggle quick archive
  const handleQuickArchive = (ev: DELCAEvent) => {
    onEditEvent(ev.id, { status: ev.status === 'Archived' ? 'Upcoming' : 'Archived' });
  };

  // Filter lists
  const filteredEvents = events.filter(ev => {
    const matchesSearch = 
      ev.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ev.speaker.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ev.venue.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ev.id.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'All' || ev.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 animate-[fadeIn_0.4s_ease-out_1]">
      {/* Top Header Row */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="font-display font-extrabold text-2xl text-white">Event Coordination</h2>
          <p className="text-slate-400 text-sm mt-1">Schedule, track, and align target audiences with company ERP events.</p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2 bg-gradient-to-r from-cyan-400 to-blue-600 hover:opacity-90 text-navy-950 font-display font-bold text-xs uppercase tracking-wider rounded-lg shadow-lg shadow-cyan-400/5 transition-all flex items-center space-x-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Create Event</span>
        </button>
      </div>

      {/* Searching and Status Filtering Bar */}
      <div className="glass-panel p-4 rounded-xl border-white/5 flex flex-col md:flex-row gap-4 items-center">
        {/* Search */}
        <div className="relative flex-grow w-full">
          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search seminars, venues, speakers, event IDs..."
            className="w-full bg-navy-950/80 border border-white/10 rounded-lg py-2.5 pl-10 pr-4 text-xs text-white placeholder-slate-500 focus:border-cyan-400/40 outline-none transition-colors"
          />
        </div>

        {/* Status Tab buttons */}
        <div className="flex rounded-lg bg-navy-950 border border-white/5 p-1 shrink-0 w-full md:w-auto">
          {(['All', 'Upcoming', 'Completed', 'Archived'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setStatusFilter(tab)}
              className={`flex-grow md:flex-grow-0 px-4 py-1.5 text-xs font-mono font-semibold rounded-md transition-colors ${
                statusFilter === tab 
                  ? 'bg-cyan-400 text-navy-950 font-bold' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Events Grid layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredEvents.length === 0 ? (
          <div className="col-span-full py-16 text-center text-slate-500 font-mono text-xs glass-panel rounded-2xl border-white/5">
            No events registered inside matching criteria
          </div>
        ) : (
          filteredEvents.map((ev) => (
            <div 
              key={ev.id} 
              className="glass-panel rounded-2xl border-white/10 p-6 flex flex-col justify-between space-y-4 hover:border-cyan-400/20 transition-all duration-300 relative overflow-hidden group"
            >
              {/* Top status banner and action items */}
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono text-cyan-400 font-bold">{ev.id}</span>
                
                <div className="flex items-center space-x-2">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-mono font-bold ${
                    ev.status === 'Upcoming' 
                      ? 'bg-cyan-400/10 text-cyan-400 border border-cyan-400/20' 
                      : ev.status === 'Completed'
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      : 'bg-slate-800 text-slate-400 border border-white/5'
                  }`}>
                    {ev.status}
                  </span>

                  <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center space-x-1">
                    <button
                      onClick={() => handleOpenEdit(ev)}
                      className="p-1 rounded hover:bg-white/5 text-slate-400 hover:text-white"
                      title="Modify Details"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleQuickArchive(ev)}
                      className="p-1 rounded hover:bg-white/5 text-slate-400 hover:text-amber-400"
                      title="Toggle Archive Status"
                    >
                      <Archive className="w-3.5 h-3.5" />
                    </button>
                    {(userRole === 'Administrator' || userRole === 'Marketing Team') && (
                      <button
                        onClick={() => onDeleteEvent(ev.id)}
                        className="p-1 rounded hover:bg-rose-500/10 text-slate-500 hover:text-rose-400"
                        title="Delete Event"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Title & Description */}
              <div className="space-y-1">
                <h3 className="font-display font-bold text-base text-white group-hover:text-cyan-400 transition-colors">
                  {ev.name}
                </h3>
                <p className="text-slate-400 text-xs leading-relaxed line-clamp-2 h-8">
                  {ev.description}
                </p>
              </div>

              {/* Grid specifics table */}
              <div className="pt-3 border-t border-white/5 divide-y divide-white/5 font-mono text-[10px] text-slate-400 space-y-2">
                <div className="flex items-center space-x-2.5 py-1">
                  <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  <span className="truncate text-slate-300">{ev.venue}</span>
                </div>

                <div className="flex items-center justify-between py-1 pt-2">
                  <div className="flex items-center space-x-2.5">
                    <User className="w-3.5 h-3.5 text-royal-500 shrink-0" />
                    <span className="truncate text-slate-300">Keynote: {ev.speaker}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between py-1 pt-2">
                  <div className="flex items-center space-x-2.5">
                    <Users className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                    <span className="text-slate-300">Max Limit: {ev.maxParticipants} Seats</span>
                  </div>
                  <div className="flex items-center space-x-2.5">
                    <Clock className="w-3.5 h-3.5 text-royal-500 shrink-0" />
                    <span className="text-slate-300">{ev.time}</span>
                  </div>
                </div>
              </div>

              {/* Target tags */}
              <div className="pt-2">
                <div className="text-[8px] font-mono text-slate-500 uppercase tracking-widest mb-1.5">Alignment Targets</div>
                <div className="flex flex-wrap gap-1">
                  {ev.targetAudience.map((target, idx) => (
                    <span key={idx} className="px-2 py-0.5 rounded bg-navy-950 text-[9px] font-mono border border-white/5 text-slate-300">
                      {target}
                    </span>
                  ))}
                </div>
              </div>

              {/* Action Bar: QR Check-In */}
              <div className="pt-3 border-t border-white/5 flex items-center justify-between">
                <button
                  onClick={() => setQrModalEvent(ev)}
                  className="w-full py-2 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 rounded-xl text-xs font-mono font-bold flex items-center justify-center space-x-2 transition-all"
                >
                  <QrCode className="w-4 h-4 text-cyan-400" />
                  <span>QR Check-In & Attendees</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Event Details Add/Edit Modal */}
      {isOpenModal && (
        <div className="fixed inset-0 bg-navy-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="glass-panel w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden border-white/10 relative animate-[zoomIn_0.3s_cubic-bezier(0.34,1.56,0.64,1)_1]">
            {/* Top Accent line */}
            <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent" />
            
            <div className="flex items-center justify-between p-6 border-b border-white/5 bg-navy-950/40">
              <div className="flex items-center space-x-2">
                <Calendar className="w-5 h-5 text-cyan-400" />
                <h3 className="font-display font-bold text-lg text-white">
                  {selectedEvent ? 'Modify Event Schedule' : 'Coordinate New Event'}
                </h3>
              </div>
              <button 
                onClick={() => setIsOpenModal(false)}
                className="p-1.5 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono uppercase tracking-widest text-slate-400">Event Title Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Summit on Enterprise ERP Automation"
                  className="w-full bg-navy-950/60 border border-white/10 rounded-xl py-2 px-3 text-xs text-white focus:border-cyan-400/40 outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono uppercase tracking-widest text-slate-400">Scheduled Date</label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full bg-navy-950/60 border border-white/10 rounded-xl py-2 px-3 text-xs text-slate-300 focus:border-cyan-400/40 outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono uppercase tracking-widest text-slate-400">Session Time</label>
                  <input
                    type="text"
                    required
                    value={formData.time}
                    onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                    placeholder="e.g., 14:00 - 16:30 EST"
                    className="w-full bg-navy-950/60 border border-white/10 rounded-xl py-2 px-3 text-xs text-white focus:border-cyan-400/40 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono uppercase tracking-widest text-slate-400">Lead Keynote Speaker</label>
                  <input
                    type="text"
                    required
                    value={formData.speaker}
                    onChange={(e) => setFormData({ ...formData, speaker: e.target.value })}
                    placeholder="e.g., Dr. Aris Vance"
                    className="w-full bg-navy-950/60 border border-white/10 rounded-xl py-2 px-3 text-xs text-white focus:border-cyan-400/40 outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono uppercase tracking-widest text-slate-400">Max VIP Attendance Capacity</label>
                  <input
                    type="number"
                    required
                    value={formData.maxParticipants}
                    onChange={(e) => setFormData({ ...formData, maxParticipants: parseInt(e.target.value) || 20 })}
                    className="w-full bg-navy-950/60 border border-white/10 rounded-xl py-2 px-3 text-xs text-white focus:border-cyan-400/40 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono uppercase tracking-widest text-slate-400">Venue Location / URL</label>
                  <input
                    type="text"
                    required
                    value={formData.venue}
                    onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                    placeholder="e.g., Grand Ballroom, Waldorf Astoria NY"
                    className="w-full bg-navy-950/60 border border-white/10 rounded-xl py-2 px-3 text-xs text-white focus:border-cyan-400/40 outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono uppercase tracking-widest text-slate-400">Operational Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full bg-navy-950/60 border border-white/10 rounded-xl py-2.5 px-3 text-xs text-slate-300 focus:border-cyan-400/40 outline-none"
                  >
                    <option value="Upcoming">Upcoming</option>
                    <option value="Completed">Completed</option>
                    <option value="Archived">Archived</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-mono uppercase tracking-widest text-slate-400">Target Audience Roster (Comma Separated)</label>
                <input
                  type="text"
                  value={targetAudienceInput}
                  onChange={(e) => setTargetAudienceInput(e.target.value)}
                  placeholder="e.g., Logistics, Manufacturing, Operations"
                  className="w-full bg-navy-950/60 border border-white/10 rounded-xl py-2.5 px-3 text-xs text-white focus:border-cyan-400/40 outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-mono uppercase tracking-widest text-slate-400">Seminar Summary Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Summarize key topics covered..."
                  rows={3}
                  className="w-full bg-navy-950/60 border border-white/10 rounded-xl py-2 px-3 text-xs text-white focus:border-cyan-400/40 outline-none resize-none"
                />
              </div>

              {/* Modal Actions */}
              <div className="flex justify-end space-x-3 pt-4 border-t border-white/5">
                <button
                  type="button"
                  onClick={() => setIsOpenModal(false)}
                  className="px-4 py-2 text-xs font-mono border border-white/10 text-slate-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-gradient-to-r from-cyan-400 to-blue-600 text-navy-950 font-display font-bold text-xs uppercase tracking-wider rounded-lg hover:opacity-90 transition-all"
                >
                  {selectedEvent ? 'Update Schedule' : 'Schedule Seminar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QR Check-In & Attendee Tracking Modal */}
      {qrModalEvent && (
        <div className="fixed inset-0 bg-navy-950/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="glass-panel w-full max-w-2xl rounded-2xl shadow-2xl border-white/10 overflow-hidden relative animate-[fadeIn_0.3s_ease-out_1]">
            <div className="p-6 border-b border-white/10 flex items-center justify-between bg-navy-900/50">
              <div className="flex items-center space-x-3">
                <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
                  <QrCode className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-lg text-white">Event QR Check-In & Attendance</h3>
                  <p className="text-xs text-slate-400 font-mono">{qrModalEvent.name} • {qrModalEvent.date}</p>
                </div>
              </div>

              <button 
                onClick={() => setQrModalEvent(null)}
                className="p-1.5 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
              {/* QR Code Graphic Badge */}
              <div className="p-5 rounded-2xl bg-navy-950 border border-cyan-500/20 flex flex-col sm:flex-row items-center justify-between gap-6">
                <div className="space-y-2 text-center sm:text-left">
                  <span className="px-2.5 py-1 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 text-[10px] font-mono uppercase tracking-widest">
                    Live Check-In Portal
                  </span>
                  <h4 className="text-sm font-bold text-white">Scan Executive Event Badge QR</h4>
                  <p className="text-xs text-slate-400 max-w-sm">
                    Scan or manually confirm executive arrival. Real-time check-in updates database status for instant follow-up routing.
                  </p>
                </div>

                {/* SVG Mock QR Code */}
                <div className="p-3 bg-white rounded-xl shadow-lg shrink-0 flex flex-col items-center space-y-1">
                  <svg className="w-24 h-24 text-navy-950" viewBox="0 0 100 100" fill="currentColor">
                    <rect x="0" y="0" width="30" height="30" fill="currentColor"/>
                    <rect x="5" y="5" width="20" height="20" fill="white"/>
                    <rect x="10" y="10" width="10" height="10" fill="currentColor"/>
                    <rect x="70" y="0" width="30" height="30" fill="currentColor"/>
                    <rect x="75" y="5" width="20" height="20" fill="white"/>
                    <rect x="80" y="10" width="10" height="10" fill="currentColor"/>
                    <rect x="0" y="70" width="30" height="30" fill="currentColor"/>
                    <rect x="5" y="75" width="20" height="20" fill="white"/>
                    <rect x="10" y="80" width="10" height="10" fill="currentColor"/>
                    <rect x="40" y="10" width="10" height="30" fill="currentColor"/>
                    <rect x="10" y="40" width="30" height="10" fill="currentColor"/>
                    <rect x="50" y="50" width="20" height="20" fill="currentColor"/>
                    <rect x="80" y="40" width="10" height="40" fill="currentColor"/>
                    <rect x="40" y="80" width="30" height="10" fill="currentColor"/>
                  </svg>
                  <span className="text-[9px] font-mono text-slate-800 font-bold uppercase">{qrModalEvent.id}</span>
                </div>
              </div>

              {/* Attendee Roster Search */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400 font-bold">
                    Executive Guest Roster ({executives.length} Contacts)
                  </h4>
                  <span className="text-xs font-mono text-emerald-400">
                    {Object.values(checkedInIds || {}).filter(Boolean).length} Checked-In
                  </span>
                </div>

                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={attendeeSearch}
                    onChange={(e) => setAttendeeSearch(e.target.value)}
                    placeholder="Search executive name, position, or company..."
                    className="w-full bg-navy-950 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                  {executives
                    .filter(e => 
                      e.fullName.toLowerCase().includes(attendeeSearch.toLowerCase()) ||
                      e.company.toLowerCase().includes(attendeeSearch.toLowerCase()) ||
                      e.position.toLowerCase().includes(attendeeSearch.toLowerCase())
                    )
                    .map(exec => {
                      const isCheckedIn = Boolean(checkedInIds[exec.id]);
                      return (
                        <div 
                          key={exec.id} 
                          className="p-3 rounded-xl bg-navy-900/60 border border-white/5 flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center space-x-3 min-w-0">
                            {exec.avatarUrl ? (
                              <img src={exec.avatarUrl} alt={exec.fullName} className="w-8 h-8 rounded-full object-cover shrink-0" referrerPolicy="no-referrer" />
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-cyan-500/10 border border-cyan-400/30 flex items-center justify-center text-cyan-300 font-bold text-xs shrink-0">
                                {exec.fullName.substring(0, 2).toUpperCase()}
                              </div>
                            )}
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-white truncate">{exec.fullName}</div>
                              <div className="text-[10px] text-slate-400 truncate">{exec.position} • {exec.company}</div>
                            </div>
                          </div>

                          <button
                            onClick={() => setCheckedInIds(prev => ({ ...prev, [exec.id]: !prev[exec.id] }))}
                            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold flex items-center space-x-1.5 transition-all ${
                              isCheckedIn
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                                : 'bg-white/5 hover:bg-cyan-500/20 text-slate-300 border border-white/10'
                            }`}
                          >
                            {isCheckedIn ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                                <span>Checked In</span>
                              </>
                            ) : (
                              <>
                                <UserCheck className="w-3.5 h-3.5 text-slate-400" />
                                <span>Mark Present</span>
                              </>
                            )}
                          </button>
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-white/10 bg-navy-900/50 flex justify-end">
              <button
                onClick={() => setQrModalEvent(null)}
                className="px-5 py-2 bg-cyan-500 text-navy-950 font-display font-bold text-xs uppercase tracking-wider rounded-xl hover:bg-cyan-400 transition-all"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
