import React, { useState, useMemo, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useCourse } from '../../context/CourseContext';
import { isSemesterMatch, formatSemesterLabel } from '../../lib/semesterUtils';
import {
  AttendanceEntry,
  AttendanceSession,
  AttendanceStatus,
  ClassRosterStudent,
  DayOfWeek,
  FacultyAllocation,
} from '../../types';
import {
  CheckCircle2,
  XCircle,
  Clock,
  Users,
  Calendar,
  BookOpen,
  Search,
  Sparkles,
  CheckCheck,
  Ban,
  AlertTriangle,
  History,
  BarChart3,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';

function getTodayDateStr(): string {
  return new Date().toISOString().split('T')[0];
}

function getDayOfWeekName(dateStr: string): DayOfWeek {
  const days: DayOfWeek[] = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
  ];
  const d = new Date(`${dateStr}T12:00:00`);
  const jsDay = d.getDay(); // 0 = Sun, 1 = Mon ... 6 = Sat
  if (jsDay === 0) return 'Monday';
  return days[jsDay - 1] || 'Monday';
}

interface RosterCandidate {
  student_id: string;
  usn: string;
  student_name: string;
  student_email?: string;
  isRegistered: boolean;
}

export const AttendanceManagerPage: React.FC = () => {
  const { user } = useAuth();
  const {
    facultyAllocations,
    allProfiles,
    classRoster,
    attendanceSessions,
    saveAttendanceSession,
    deleteAttendanceSession,
    saveClassRosterBatch,
  } = useCourse();

  // Only allocations assigned to this teacher (by ID or email)
  const myAllocations = useMemo(() => {
    if (!user) return [];
    const strict = facultyAllocations.filter(
      (a) =>
        a.teacher_id === user.id ||
        a.teacher_email.toLowerCase() === user.email.toLowerCase()
    );
    return strict;
  }, [facultyAllocations, user]);

  const [selectedAllocId, setSelectedAllocId] = useState<string>(myAllocations[0]?.id || '');
  const activeAlloc: FacultyAllocation | undefined =
    myAllocations.find((a) => a.id === selectedAllocId) || myAllocations[0];

  const [sessionDate, setSessionDate] = useState<string>(getTodayDateStr);
  const detectedDay = useMemo(() => getDayOfWeekName(sessionDate), [sessionDate]);

  const matchingSlot = useMemo(() => {
    if (!activeAlloc) return undefined;
    return (
      activeAlloc.timetable.find((s) => s.day === detectedDay) ||
      activeAlloc.timetable[0]
    );
  }, [activeAlloc, detectedDay]);

  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>(
    matchingSlot ? `${matchingSlot.start_time} - ${matchingSlot.end_time}` : '09:00 - 09:55'
  );
  const [topicCovered, setTopicCovered] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusMap, setStatusMap] = useState<Record<string, AttendanceStatus>>({});
  const [activeTab, setActiveTab] = useState<'mark' | 'history' | 'summary'>('mark');
  const [notification, setNotification] = useState<string | null>(null);

  // Quick 70-student batch generator modal for teachers if section has 0 roster students
  const [showQuickEnrollModal, setShowQuickEnrollModal] = useState<boolean>(false);
  const [quickBatchCount, setQuickBatchCount] = useState<number>(70);
  const [quickPrefix, setQuickPrefix] = useState<string>('4PS22CS');

  useEffect(() => {
    if (!selectedAllocId && myAllocations[0]) {
      setSelectedAllocId(myAllocations[0].id);
    }
  }, [myAllocations, selectedAllocId]);

  useEffect(() => {
    if (matchingSlot) {
      setSelectedTimeSlot(`${matchingSlot.start_time} - ${matchingSlot.end_time}`);
    }
  }, [matchingSlot?.start_time, matchingSlot?.end_time, activeAlloc?.id]);

  // Enrolled students for the selected allocation (Department + Semester + Section)
  const sectionStudents: RosterCandidate[] = useMemo(() => {
    if (!activeAlloc) return [];
    const map = new Map<string, RosterCandidate>();

    // 1. Batch roster students enrolled by HOD/Teacher in this Dept + Sem + Section
    classRoster
      .filter(
        (s) =>
          s.department.toLowerCase() === activeAlloc.department.toLowerCase() &&
          isSemesterMatch(s.semester, activeAlloc.semester) &&
          s.section.toUpperCase() === activeAlloc.section.toUpperCase()
      )
      .forEach((s) => {
        map.set(s.usn.toUpperCase(), {
          student_id: s.id,
          usn: s.usn,
          student_name: s.full_name,
          student_email: s.email,
          isRegistered: false,
        });
      });

    // 2. Registered user accounts matching Dept + Sem + Section
    allProfiles
      .filter(
        (p) =>
          p.role === 'student' &&
          p.department.toLowerCase() === activeAlloc.department.toLowerCase() &&
          isSemesterMatch(p.semester, activeAlloc.semester) &&
          (p.section || 'A').toUpperCase() === activeAlloc.section.toUpperCase()
      )
      .forEach((p) => {
        const key = (p.usn || p.email).toUpperCase();
        map.set(key, {
          student_id: p.id,
          usn: p.usn || 'REGISTERED',
          student_name: p.full_name,
          student_email: p.email,
          isRegistered: true,
        });
      });

    return Array.from(map.values()).sort((a, b) => a.usn.localeCompare(b.usn));
  }, [activeAlloc, classRoster, allProfiles]);

  // Existing session for the selected Allocation + Date + TimeSlot
  const existingSession = useMemo(() => {
    if (!activeAlloc) return undefined;
    return attendanceSessions.find(
      (s) =>
        s.allocation_id === activeAlloc.id &&
        s.session_date === sessionDate &&
        s.time_slot === selectedTimeSlot
    );
  }, [attendanceSessions, activeAlloc, sessionDate, selectedTimeSlot]);

  // Load existing statusMap whenever activeAlloc / date / timeSlot / student roster changes
  useEffect(() => {
    const next: Record<string, AttendanceStatus> = {};
    sectionStudents.forEach((st) => {
      const prev = existingSession?.records.find(
        (r) =>
          r.student_id === st.student_id ||
          (st.student_email && r.student_email?.toLowerCase() === st.student_email.toLowerCase()) ||
          (st.usn && st.usn !== 'REGISTERED' && r.usn === st.usn)
      );
      next[st.student_id] = prev ? prev.status : 'present';
    });
    setStatusMap(next);
    if (existingSession?.topic_covered) {
      setTopicCovered(existingSession.topic_covered);
    } else {
      setTopicCovered('');
    }
  }, [activeAlloc?.id, sessionDate, selectedTimeSlot, existingSession?.id, sectionStudents.length]);

  const allocSessions = useMemo(() => {
    if (!activeAlloc) return [];
    return attendanceSessions
      .filter((s) => s.allocation_id === activeAlloc.id)
      .sort((a, b) => new Date(b.session_date).getTime() - new Date(a.session_date).getTime());
  }, [attendanceSessions, activeAlloc]);

  const filteredStudents = sectionStudents.filter((st) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      st.student_name.toLowerCase().includes(q) ||
      st.usn.toLowerCase().includes(q) ||
      (st.student_email || '').toLowerCase().includes(q)
    );
  });

  const liveCounts = useMemo(() => {
    let present = 0;
    let absent = 0;
    let late = 0;
    sectionStudents.forEach((st) => {
      const status = statusMap[st.student_id] || 'present';
      if (status === 'present') present++;
      else if (status === 'absent') absent++;
      else late++;
    });
    const total = sectionStudents.length;
    const pct = total > 0 ? Math.round(((present + late) / total) * 100) : 0;
    return { present, absent, late, total, pct };
  }, [sectionStudents, statusMap]);

  const handleMarkAll = (status: AttendanceStatus) => {
    const next: Record<string, AttendanceStatus> = {};
    sectionStudents.forEach((st) => {
      next[st.student_id] = status;
    });
    setStatusMap(next);
  };

  const handleSaveAttendance = () => {
    if (!activeAlloc || !user) return;
    if (sectionStudents.length === 0) return;

    const records: AttendanceEntry[] = sectionStudents.map((st) => ({
      student_id: st.student_id,
      usn: st.usn,
      student_name: st.student_name,
      student_email: st.student_email,
      status: statusMap[st.student_id] || 'present',
    }));

    const session: AttendanceSession = {
      id:
        existingSession?.id ||
        `att-sess-${activeAlloc.id}-${sessionDate}-${selectedTimeSlot.replace(/[^0-9]/g, '')}`,
      allocation_id: activeAlloc.id,
      course_id: activeAlloc.course_id,
      course_code: activeAlloc.course_code,
      course_name: activeAlloc.course_name,
      department: activeAlloc.department,
      semester: activeAlloc.semester,
      section: activeAlloc.section,
      teacher_id: user.id,
      teacher_name: user.full_name,
      session_date: sessionDate,
      day_of_week: detectedDay,
      time_slot: selectedTimeSlot,
      topic_covered: topicCovered.trim() || undefined,
      records,
      created_at: existingSession?.created_at || new Date().toISOString(),
    };

    saveAttendanceSession(session);
    setNotification(
      `Attendance published in real time for ${activeAlloc.course_code} • Section ${activeAlloc.section} (${sessionDate}, ${selectedTimeSlot}): ${liveCounts.present} Present, ${liveCounts.absent} Absent.`
    );
    setTimeout(() => setNotification(null), 6000);
  };

  const handleQuickProvision = () => {
    if (!activeAlloc) return;
    const count = Math.max(1, Math.floor(Number(quickBatchCount) || 0));
    if (!count) return;
    const prefix = quickPrefix.trim().toUpperCase() || '4PS22CS';
    const batch: ClassRosterStudent[] = [];
    for (let i = 1; i <= count; i++) {
      const padded = String(i).padStart(3, '0');
      const usn = `${prefix}${padded}`;
      batch.push({
        id: `roster-${activeAlloc.department_id || 'dept'}-sem${activeAlloc.semester}-sec${activeAlloc.section}-${usn}`,
        department: activeAlloc.department,
        department_id: activeAlloc.department_id,
        semester: activeAlloc.semester,
        section: activeAlloc.section,
        usn,
        full_name: `Student ${padded} (${activeAlloc.section})`,
        created_at: new Date().toISOString(),
      });
    }
    saveClassRosterBatch(batch);
    setShowQuickEnrollModal(false);
    setNotification(
      `Enrolled ${count} students into Semester ${activeAlloc.semester} Section ${activeAlloc.section}! Ready for roll call.`
    );
    setTimeout(() => setNotification(null), 5000);
  };

  // Cumulative Attendance Summary per student across all saved sessions for this allocation
  const studentSummaryRows = useMemo(() => {
    return sectionStudents.map((st) => {
      let attended = 0;
      let absent = 0;
      let late = 0;
      allocSessions.forEach((sess) => {
        const rec = sess.records.find(
          (r) =>
            r.student_id === st.student_id ||
            (st.student_email && r.student_email?.toLowerCase() === st.student_email.toLowerCase()) ||
            (st.usn && st.usn !== 'REGISTERED' && r.usn === st.usn)
        );
        if (rec) {
          if (rec.status === 'present') attended++;
          else if (rec.status === 'late') late++;
          else absent++;
        }
      });
      const held = attended + late + absent;
      const pct = held > 0 ? Math.round(((attended + late) / held) * 100) : 100;
      return { ...st, attended, late, absent, held, pct };
    });
  }, [sectionStudents, allocSessions]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16 font-mono">
      {/* Header Banner */}
      <div className="relative rounded-3xl p-6 sm:p-8 overflow-hidden bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 border border-indigo-500/30 shadow-[0_0_40px_rgba(99,102,241,0.15)]">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent"></div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-widest text-cyan-400 mb-1.5">
              <CheckCircle2 className="w-4 h-4 animate-pulse" />
              <span>REAL-TIME CLASSROOM ATTENDANCE &amp; TIMETABLE LEDGER</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Subject &amp; Section Attendance Console
            </h1>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl">
              Mark class attendance for sections allocated by your HOD. Saved attendance reflects immediately in real time on every enrolled student&apos;s dashboard.
            </p>
          </div>
        </div>
      </div>

      {notification && (
        <div className="p-4 rounded-2xl bg-emerald-950/80 border border-emerald-500/40 text-xs text-emerald-200 flex items-center space-x-2 shadow-[0_0_20px_rgba(16,185,129,0.2)]">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      {myAllocations.length === 0 ? (
        <div className="cyber-glass rounded-3xl border border-slate-800 p-10 text-center space-y-3">
          <Clock className="w-10 h-10 text-indigo-400 mx-auto" />
          <h2 className="text-lg font-bold text-white">No Section Allocations Assigned Yet</h2>
          <p className="text-xs text-slate-400 max-w-lg mx-auto leading-relaxed">
            Your Department Head (HOD) hasn&apos;t assigned a subject &amp; section (e.g., 7th Sem Section A) to your email (<span className="text-cyan-300">{user?.email}</span>) yet. Once assigned in <strong className="text-purple-300">Faculty &amp; Sections</strong>, your timetable and attendance register will appear here automatically.
          </p>
        </div>
      ) : (
        <>
          {/* Assigned Class Selector Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {myAllocations.map((alloc) => {
              const isSelected = activeAlloc?.id === alloc.id;
              return (
                <button
                  key={alloc.id}
                  type="button"
                  onClick={() => setSelectedAllocId(alloc.id)}
                  className={`p-5 rounded-2xl border text-left transition-all space-y-2.5 ${
                    isSelected
                      ? 'bg-indigo-950/60 border-cyan-400 shadow-[0_0_22px_rgba(6,182,212,0.25)]'
                      : 'bg-slate-900/80 border-slate-800 hover:border-indigo-500/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[10px] font-bold">
                    <span className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/40">
                      {alloc.course_code}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-500/40">
                      {formatSemesterLabel(alloc.semester)} • Sec {alloc.section}
                    </span>
                  </div>
                  <h3 className="text-sm font-black text-white line-clamp-1">{alloc.course_name}</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {alloc.timetable.map((slot, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-[10px] text-slate-300"
                      >
                        {slot.day.slice(0, 3)} {slot.start_time}
                      </span>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>

          {activeAlloc && (
            <div className="cyber-glass rounded-3xl border border-slate-800 p-6 space-y-5">
              {/* Sub-navigation Tabs */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
                <div>
                  <h2 className="text-lg font-black text-white flex items-center space-x-2">
                    <BookOpen className="w-5 h-5 text-cyan-400" />
                    <span>
                      {activeAlloc.course_code}: {activeAlloc.course_name} — Section {activeAlloc.section}
                    </span>
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {formatSemesterLabel(activeAlloc.semester)} • {sectionStudents.length} Enrolled Students •{' '}
                    {allocSessions.length} Classes Recorded
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setActiveTab('mark')}
                    className={`px-3.5 py-2 rounded-xl font-bold transition-all ${
                      activeTab === 'mark'
                        ? 'bg-cyan-500 text-slate-950'
                        : 'bg-slate-900 text-slate-300 border border-slate-800'
                    }`}
                  >
                    Mark Attendance
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('history')}
                    className={`px-3.5 py-2 rounded-xl font-bold inline-flex items-center space-x-1.5 transition-all ${
                      activeTab === 'history'
                        ? 'bg-indigo-500 text-white'
                        : 'bg-slate-900 text-slate-300 border border-slate-800'
                    }`}
                  >
                    <History className="w-3.5 h-3.5" />
                    <span>Sessions ({allocSessions.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('summary')}
                    className={`px-3.5 py-2 rounded-xl font-bold inline-flex items-center space-x-1.5 transition-all ${
                      activeTab === 'summary'
                        ? 'bg-emerald-500 text-slate-950'
                        : 'bg-slate-900 text-slate-300 border border-slate-800'
                    }`}
                  >
                    <BarChart3 className="w-3.5 h-3.5" />
                    <span>Student % Summary</span>
                  </button>
                </div>
              </div>

              {activeTab === 'mark' && (
                <div className="space-y-5">
                  {/* Date, Timetable Slot, Topic Covered */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-950/70 p-4 rounded-2xl border border-slate-800 text-xs">
                    <div>
                      <label className="block font-bold text-slate-400 uppercase mb-1">
                        Class Date ({detectedDay})
                      </label>
                      <div className="relative">
                        <Calendar className="w-4 h-4 text-cyan-400 absolute left-3 top-2.5" />
                        <input
                          type="date"
                          value={sessionDate}
                          onChange={(e) => setSessionDate(e.target.value)}
                          className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white font-semibold"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-400 uppercase mb-1">
                        Timetable Slot
                      </label>
                      <select
                        value={selectedTimeSlot}
                        onChange={(e) => setSelectedTimeSlot(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-cyan-200 font-semibold"
                      >
                        {activeAlloc.timetable.map((slot, i) => {
                          const label = `${slot.start_time} - ${slot.end_time}`;
                          return (
                            <option key={i} value={label}>
                              {slot.day} • {label} {slot.room ? `(${slot.room})` : ''}
                            </option>
                          );
                        })}
                        <option value="Extra Class">Extra / Remedial Class</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-400 uppercase mb-1">
                        Topic Covered (Optional)
                      </label>
                      <input
                        type="text"
                        value={topicCovered}
                        onChange={(e) => setTopicCovered(e.target.value)}
                        placeholder="e.g. Unit 3 — Virtualization Hypervisors"
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white"
                      />
                    </div>
                  </div>

                  {sectionStudents.length === 0 ? (
                    <div className="p-8 rounded-2xl bg-slate-950/70 border border-dashed border-cyan-500/40 text-center space-y-3 text-xs">
                      <Users className="w-8 h-8 text-cyan-400 mx-auto" />
                      <h3 className="text-sm font-bold text-white">
                        No Students Enrolled Yet in Semester {activeAlloc.semester} Section {activeAlloc.section}
                      </h3>
                      <p className="text-slate-400 max-w-md mx-auto">
                        Registered students in Section {activeAlloc.section} appear here automatically, or you can batch-provision the class roster (e.g., 70 students) right now.
                      </p>
                      <button
                        type="button"
                        onClick={() => setShowQuickEnrollModal(true)}
                        className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-black"
                      >
                        <Plus className="w-4 h-4" />
                        <span>PROVISION SECTION {activeAlloc.section} STUDENT ROSTER</span>
                      </button>
                    </div>
                  ) : (
                    <>
                      {/* Toolbar: Stats, Bulk Mark, Search */}
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-slate-900/80 p-3.5 rounded-2xl border border-slate-800 text-xs">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-3 py-1 rounded-lg bg-emerald-950 text-emerald-300 border border-emerald-500/40 font-bold">
                            Present: {liveCounts.present}
                          </span>
                          <span className="px-3 py-1 rounded-lg bg-rose-950 text-rose-300 border border-rose-500/40 font-bold">
                            Absent: {liveCounts.absent}
                          </span>
                          <span className="px-3 py-1 rounded-lg bg-amber-950 text-amber-300 border border-amber-500/40 font-bold">
                            Late: {liveCounts.late}
                          </span>
                          <span className="px-3 py-1 rounded-lg bg-cyan-950 text-cyan-300 border border-cyan-500/40 font-bold">
                            Attendance: {liveCounts.pct}% ({liveCounts.total} Students)
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <div className="relative">
                            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                            <input
                              type="text"
                              value={searchQuery}
                              onChange={(e) => setSearchQuery(e.target.value)}
                              placeholder="Search USN or Name..."
                              className="pl-8 pr-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-white text-xs w-48"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => handleMarkAll('present')}
                            className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-emerald-950/70 hover:bg-emerald-900 text-emerald-300 border border-emerald-500/40 font-bold"
                          >
                            <CheckCheck className="w-3.5 h-3.5" />
                            <span>All Present</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMarkAll('absent')}
                            className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-rose-950/70 hover:bg-rose-900 text-rose-300 border border-rose-500/40 font-bold"
                          >
                            <Ban className="w-3.5 h-3.5" />
                            <span>All Absent</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setShowQuickEnrollModal(true)}
                            className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-cyan-300 border border-cyan-500/30 font-bold"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Roster</span>
                          </button>
                        </div>
                      </div>

                      {/* Roll Call Grid / Table */}
                      <div className="max-h-[480px] overflow-y-auto rounded-2xl border border-slate-800">
                        <table className="w-full text-left text-xs text-slate-300">
                          <thead className="bg-slate-950 text-[10px] uppercase font-bold text-slate-400 sticky top-0 z-10">
                            <tr>
                              <th className="px-4 py-3">#</th>
                              <th className="px-4 py-3">USN</th>
                              <th className="px-4 py-3">Student Name</th>
                              <th className="px-4 py-3 text-right">Attendance Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/80">
                            {filteredStudents.map((st, idx) => {
                              const currentStatus = statusMap[st.student_id] || 'present';
                              return (
                                <tr key={st.student_id} className="hover:bg-slate-900/50 transition-colors">
                                  <td className="px-4 py-2.5 text-slate-500">{idx + 1}</td>
                                  <td className="px-4 py-2.5 font-bold text-cyan-300">{st.usn}</td>
                                  <td className="px-4 py-2.5">
                                    <div className="flex items-center space-x-2">
                                      <span className="font-semibold text-white">{st.student_name}</span>
                                      {st.isRegistered && (
                                        <span className="px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/40 text-[9px] font-bold">
                                          LIVE STUDENT
                                        </span>
                                      )}
                                    </div>
                                    {st.student_email && (
                                      <div className="text-[10px] text-slate-500">{st.student_email}</div>
                                    )}
                                  </td>
                                  <td className="px-4 py-2.5 text-right">
                                    <div className="inline-flex items-center space-x-1.5">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setStatusMap((prev) => ({ ...prev, [st.student_id]: 'present' }))
                                        }
                                        className={`px-3 py-1.5 rounded-lg font-bold transition-all border ${
                                          currentStatus === 'present'
                                            ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.4)]'
                                            : 'bg-slate-950 text-slate-400 border-slate-800 hover:border-emerald-500/40'
                                        }`}
                                      >
                                        P • Present
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setStatusMap((prev) => ({ ...prev, [st.student_id]: 'absent' }))
                                        }
                                        className={`px-3 py-1.5 rounded-lg font-bold transition-all border ${
                                          currentStatus === 'absent'
                                            ? 'bg-rose-500 text-white border-rose-400 shadow-[0_0_10px_rgba(244,63,94,0.4)]'
                                            : 'bg-slate-950 text-slate-400 border-slate-800 hover:border-rose-500/40'
                                        }`}
                                      >
                                        A • Absent
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setStatusMap((prev) => ({ ...prev, [st.student_id]: 'late' }))
                                        }
                                        className={`px-3 py-1.5 rounded-lg font-bold transition-all border ${
                                          currentStatus === 'late'
                                            ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-[0_0_10px_rgba(245,158,11,0.4)]'
                                            : 'bg-slate-950 text-slate-400 border-slate-800 hover:border-amber-500/40'
                                        }`}
                                      >
                                        L • Late
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        <span className="text-[11px] text-slate-400">
                          {existingSession
                            ? `Updating existing attendance record for ${sessionDate} (${selectedTimeSlot})`
                            : `Creating new attendance record for ${sessionDate} (${selectedTimeSlot})`}
                        </span>
                        <button
                          type="button"
                          onClick={handleSaveAttendance}
                          className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 via-teal-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 font-black text-xs shadow-[0_0_24px_rgba(6,182,212,0.35)]"
                        >
                          <Save className="w-4 h-4" />
                          <span>SAVE &amp; PUBLISH ATTENDANCE TO STUDENTS</span>
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}

              {activeTab === 'history' && (
                <div className="space-y-3">
                  {allocSessions.length === 0 ? (
                    <div className="p-8 rounded-2xl bg-slate-950/60 border border-slate-800 text-center text-xs text-slate-400">
                      No classes marked yet for this section. Switch to Mark Attendance to record today&apos;s session.
                    </div>
                  ) : (
                    allocSessions.map((sess) => {
                      const pCount = sess.records.filter((r) => r.status === 'present').length;
                      const lCount = sess.records.filter((r) => r.status === 'late').length;
                      const aCount = sess.records.filter((r) => r.status === 'absent').length;
                      return (
                        <div
                          key={sess.id}
                          className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                        >
                          <div>
                            <div className="flex items-center gap-2 font-bold">
                              <span className="text-cyan-300">{sess.session_date}</span>
                              <span className="text-slate-400">• {sess.day_of_week}</span>
                              <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-200 text-[10px]">
                                {sess.time_slot}
                              </span>
                            </div>
                            {sess.topic_covered && (
                              <p className="text-slate-300 mt-1">Topic: {sess.topic_covered}</p>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-1 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/30 font-bold">
                              P: {pCount}
                            </span>
                            <span className="px-2.5 py-1 rounded bg-amber-950 text-amber-300 border border-amber-500/30 font-bold">
                              L: {lCount}
                            </span>
                            <span className="px-2.5 py-1 rounded bg-rose-950 text-rose-300 border border-rose-500/30 font-bold">
                              A: {aCount}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setSessionDate(sess.session_date);
                                setSelectedTimeSlot(sess.time_slot);
                                setActiveTab('mark');
                              }}
                              className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-cyan-950 text-cyan-300 border border-cyan-500/30 font-bold"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteAttendanceSession(sess.id)}
                              className="p-1.5 text-slate-500 hover:text-rose-400"
                              title="Delete session"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}

              {activeTab === 'summary' && (
                <div className="max-h-[480px] overflow-y-auto rounded-2xl border border-slate-800">
                  <table className="w-full text-left text-xs text-slate-300">
                    <thead className="bg-slate-950 text-[10px] uppercase font-bold text-slate-400 sticky top-0">
                      <tr>
                        <th className="px-4 py-3">USN</th>
                        <th className="px-4 py-3">Student Name</th>
                        <th className="px-4 py-3">Held</th>
                        <th className="px-4 py-3">Present</th>
                        <th className="px-4 py-3">Absent</th>
                        <th className="px-4 py-3">Attendance %</th>
                        <th className="px-4 py-3">Eligibility</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80">
                      {studentSummaryRows.map((row) => (
                        <tr key={row.student_id} className="hover:bg-slate-900/50">
                          <td className="px-4 py-2.5 font-bold text-cyan-300">{row.usn}</td>
                          <td className="px-4 py-2.5 text-white font-semibold">{row.student_name}</td>
                          <td className="px-4 py-2.5">{row.held}</td>
                          <td className="px-4 py-2.5 text-emerald-300 font-bold">{row.attended + row.late}</td>
                          <td className="px-4 py-2.5 text-rose-300 font-bold">{row.absent}</td>
                          <td className="px-4 py-2.5 font-black text-cyan-300">{row.pct}%</td>
                          <td className="px-4 py-2.5">
                            {row.pct >= 75 ? (
                              <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-500/40 text-[10px] font-bold">
                                <CheckCircle2 className="w-3 h-3" />
                                <span>Eligible</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-rose-950 text-rose-300 border border-rose-500/40 text-[10px] font-bold">
                                <AlertTriangle className="w-3 h-3" />
                                <span>Shortage (&lt;75%)</span>
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Quick Batch Roster Provision Modal */}
      {showQuickEnrollModal && activeAlloc && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-cyan-500/40 rounded-3xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-black text-white flex items-center space-x-2">
              <Sparkles className="w-5 h-5 text-cyan-400" />
              <span>Provision Section {activeAlloc.section} Students</span>
            </h3>
            <p className="text-xs text-slate-300">
              Generate any number of student roster entries for {formatSemesterLabel(activeAlloc.semester)} Section{' '}
              {activeAlloc.section} ({activeAlloc.department}) — no fixed student limit per section.
            </p>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-bold text-slate-400 mb-1">Student Count</label>
                <input
                  type="number"
                  min={1}
                  value={quickBatchCount}
                  onChange={(e) => setQuickBatchCount(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white font-bold"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-400 mb-1">USN Prefix</label>
                <input
                  type="text"
                  value={quickPrefix}
                  onChange={(e) => setQuickPrefix(e.target.value.toUpperCase())}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-cyan-300 font-bold"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2 text-xs">
              <button
                type="button"
                onClick={() => setShowQuickEnrollModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleQuickProvision}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-black"
              >
                Provision {quickBatchCount} Students
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
