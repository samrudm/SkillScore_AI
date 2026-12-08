import React, { useMemo, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useCourse } from '../../context/CourseContext';
import { isSemesterMatch, formatSemesterLabel } from '../../lib/semesterUtils';
import { AttendanceSession, FacultyAllocation, UserProfile } from '../../types';
import {
  Users,
  BookOpen,
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Download,
  ExternalLink,
  FileText,
  Award,
  MapPin,
  Globe,
  Sparkles,
  Radio,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

export const StudentFacultyAttendancePage: React.FC = () => {
  const { user } = useAuth();
  const {
    facultyAllocations,
    allProfiles,
    attendanceSessions,
    courses,
    reloadAllData,
  } = useCourse();

  const [expandedTeacherKey, setExpandedTeacherKey] = useState<string | null>(null);
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState<string>('all');

  const studentSection = (user?.section || 'A').toUpperCase();
  const studentSem = user?.semester || '7';

  // Department faculty fallback (all teachers in student's dept even if HOD hasn't mapped sections yet)
  const departmentTeachers = useMemo(() => {
    if (!user) return [];
    return allProfiles.filter(
      (p) =>
        (p.role === 'teacher' || p.role === 'hod') &&
        p.department.toLowerCase() === (user.department || '').toLowerCase()
    );
  }, [allProfiles, user]);

  // Match teacher live profile for each allocation
  const enrichedAllocations = useMemo(() => {
    return facultyAllocations.map((alloc) => {
      const teacherProfile: UserProfile | undefined = allProfiles.find(
        (p) =>
          p.id === alloc.teacher_id ||
          p.email.toLowerCase() === alloc.teacher_email.toLowerCase()
      );
      return { alloc, teacherProfile };
    });
  }, [facultyAllocations, allProfiles]);

  // Find attendance entries belonging to the logged-in student
  const studentSessionRecords = useMemo(() => {
    if (!user) return [];

    const results: Array<{
      session: AttendanceSession;
      status: 'present' | 'absent' | 'late';
    }> = [];

    attendanceSessions.forEach((sess) => {
      if (
        sess.department.toLowerCase() !== (user.department || '').toLowerCase() ||
        !isSemesterMatch(sess.semester, studentSem) ||
        sess.section.toUpperCase() !== studentSection
      ) {
        return;
      }

      const matchedEntry = sess.records.find(
        (r) =>
          r.student_id === user.id ||
          (r.student_email && r.student_email.toLowerCase() === user.email.toLowerCase()) ||
          (user.usn && r.usn && r.usn.toUpperCase() === user.usn.toUpperCase())
      );

      if (matchedEntry) {
        results.push({ session: sess, status: matchedEntry.status });
      }
    });

    return results.sort(
      (a, b) => new Date(b.session.session_date).getTime() - new Date(a.session.session_date).getTime()
    );
  }, [attendanceSessions, user, studentSem, studentSection]);

  // Per-subject attendance statistics
  const subjectStats = useMemo(() => {
    const map = new Map<
      string,
      {
        courseCode: string;
        courseName: string;
        teacherName: string;
        present: number;
        late: number;
        absent: number;
        total: number;
        pct: number;
      }
    >();

    // Initialize from assigned allocations so student sees 0/0 subjects too
    facultyAllocations.forEach((alloc) => {
      map.set(alloc.course_code, {
        courseCode: alloc.course_code,
        courseName: alloc.course_name,
        teacherName: alloc.teacher_name,
        present: 0,
        late: 0,
        absent: 0,
        total: 0,
        pct: 100,
      });
    });

    studentSessionRecords.forEach(({ session, status }) => {
      const existing = map.get(session.course_code) || {
        courseCode: session.course_code,
        courseName: session.course_name,
        teacherName: session.teacher_name,
        present: 0,
        late: 0,
        absent: 0,
        total: 0,
        pct: 100,
      };
      if (status === 'present') existing.present++;
      else if (status === 'late') existing.late++;
      else existing.absent++;
      existing.total++;
      existing.pct =
        existing.total > 0
          ? Math.round(((existing.present + existing.late) / existing.total) * 100)
          : 100;
      map.set(session.course_code, existing);
    });

    return Array.from(map.values());
  }, [facultyAllocations, studentSessionRecords]);

  const overallSummary = useMemo(() => {
    const total = studentSessionRecords.length;
    const attended = studentSessionRecords.filter(
      (r) => r.status === 'present' || r.status === 'late'
    ).length;
    const pct = total > 0 ? Math.round((attended / total) * 100) : 100;
    return { total, attended, pct };
  }, [studentSessionRecords]);

  const filteredLogs = studentSessionRecords.filter(
    ({ session }) => selectedSubjectFilter === 'all' || session.course_code === selectedSubjectFilter
  );

  const getSafeHref = (url?: string): string | undefined => {
    if (!url) return undefined;
    const t = url.trim();
    if (t.startsWith('http://') || t.startsWith('https://') || t.startsWith('data:')) return t;
    return `https://${t}`;
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-16 font-mono">
      {/* Header Banner */}
      <div className="relative rounded-3xl p-6 sm:p-8 overflow-hidden bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 border border-cyan-500/30 shadow-[0_0_40px_rgba(6,182,212,0.15)]">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent"></div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-widest text-cyan-400 mb-1.5">
              <Radio className="w-4 h-4 text-emerald-400 animate-pulse" />
              <span className="text-emerald-300">REAL-TIME SYNC ACTIVE</span>
              <span>•</span>
              <span>
                {formatSemesterLabel(studentSem)} • SECTION {studentSection}
              </span>
              {user?.usn && (
                <>
                  <span>•</span>
                  <span>USN: {user.usn}</span>
                </>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Assigned Faculty &amp; Live Class Attendance
            </h1>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl">
              View the teachers assigned to {user?.department} ({formatSemesterLabel(studentSem)} — Section{' '}
              {studentSection}), explore their introductions, resumes, and research papers, and track your real-time subject attendance.
            </p>
          </div>

          <button
            type="button"
            onClick={reloadAllData}
            className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-cyan-500/40 text-xs font-bold self-start md:self-center"
          >
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span>REFRESH LIVE STATUS</span>
          </button>
        </div>
      </div>

      {/* Section 1: Real-Time Attendance Overview */}
      <div className="cyber-glass rounded-3xl border border-emerald-500/30 p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <h2 className="text-lg font-black text-white flex items-center space-x-2">
              <Calendar className="w-5 h-5 text-emerald-400" />
              <span>Real-Time Attendance Summary (Section {studentSection})</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Updates automatically whenever your assigned faculty marks class attendance.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-4 py-2 rounded-2xl bg-slate-950 border border-emerald-500/40 text-center">
              <div className="text-[10px] text-slate-400 uppercase">Overall</div>
              <div
                className={`text-xl font-black ${
                  overallSummary.pct >= 75 ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {overallSummary.total > 0 ? `${overallSummary.pct}%` : '—'}
              </div>
            </div>
            <div className="px-4 py-2 rounded-2xl bg-slate-950 border border-slate-800 text-center">
              <div className="text-[10px] text-slate-400 uppercase">Attended / Held</div>
              <div className="text-xl font-black text-cyan-300">
                {overallSummary.attended} / {overallSummary.total}
              </div>
            </div>
          </div>
        </div>

        {/* Subject-wise Breakdown Cards */}
        {subjectStats.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {subjectStats.map((st) => (
              <div
                key={st.courseCode}
                className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-2.5"
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/40 font-bold">
                    {st.courseCode}
                  </span>
                  <span
                    className={`font-black ${
                      st.total === 0
                        ? 'text-slate-400'
                        : st.pct >= 75
                        ? 'text-emerald-400'
                        : 'text-rose-400'
                    }`}
                  >
                    {st.total > 0 ? `${st.pct}%` : 'No classes yet'}
                  </span>
                </div>
                <h3 className="text-xs font-bold text-white line-clamp-1">{st.courseName}</h3>
                <p className="text-[11px] text-slate-400">Faculty: {st.teacherName}</p>
                <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                  <div
                    className={`h-2 rounded-full transition-all ${
                      st.pct >= 75
                        ? 'bg-gradient-to-r from-emerald-500 to-cyan-400'
                        : 'bg-gradient-to-r from-rose-500 to-amber-500'
                    }`}
                    style={{ width: `${st.total > 0 ? st.pct : 0}%` }}
                  ></div>
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-400">
                  <span>Present: {st.present + st.late}</span>
                  <span>Absent: {st.absent}</span>
                  <span>Total: {st.total}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Session-by-Session Attendance Log */}
        <div className="space-y-3 pt-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Class-by-Class Attendance Log
            </span>
            <select
              value={selectedSubjectFilter}
              onChange={(e) => setSelectedSubjectFilter(e.target.value)}
              className="px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-cyan-200"
            >
              <option value="all">All Subjects</option>
              {subjectStats.map((st) => (
                <option key={st.courseCode} value={st.courseCode}>
                  {st.courseCode}: {st.courseName}
                </option>
              ))}
            </select>
          </div>

          {filteredLogs.length === 0 ? (
            <div className="p-6 rounded-2xl bg-slate-950/60 border border-slate-800 text-center text-xs text-slate-400">
              No attendance classes have been marked yet for {formatSemesterLabel(studentSem)} Section{' '}
              {studentSection}. Whenever your teacher submits roll call, it will appear here immediately!
            </div>
          ) : (
            <div className="max-h-72 overflow-y-auto rounded-2xl border border-slate-800">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950 text-[10px] uppercase font-bold text-slate-400 sticky top-0">
                  <tr>
                    <th className="px-4 py-2.5">Date &amp; Day</th>
                    <th className="px-4 py-2.5">Subject</th>
                    <th className="px-4 py-2.5">Time Slot</th>
                    <th className="px-4 py-2.5">Topic Covered</th>
                    <th className="px-4 py-2.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {filteredLogs.map(({ session, status }) => (
                    <tr key={session.id} className="hover:bg-slate-900/50">
                      <td className="px-4 py-2.5">
                        <span className="font-bold text-white">{session.session_date}</span>
                        <div className="text-[10px] text-slate-400">{session.day_of_week}</div>
                      </td>
                      <td className="px-4 py-2.5">
                        <span className="font-bold text-cyan-300">{session.course_code}</span>
                        <div className="text-[10px] text-slate-400">By {session.teacher_name}</div>
                      </td>
                      <td className="px-4 py-2.5 text-slate-300">{session.time_slot}</td>
                      <td className="px-4 py-2.5 text-slate-400 max-w-xs truncate">
                        {session.topic_covered || 'Regular Lecture'}
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        {status === 'present' ? (
                          <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-500/40 font-bold text-[10px]">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>PRESENT</span>
                          </span>
                        ) : status === 'late' ? (
                          <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-amber-950 text-amber-300 border border-amber-500/40 font-bold text-[10px]">
                            <Clock className="w-3 h-3" />
                            <span>LATE</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-rose-950 text-rose-300 border border-rose-500/40 font-bold text-[10px]">
                            <XCircle className="w-3 h-3" />
                            <span>ABSENT</span>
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
      </div>

      {/* Section 2: Assigned Teachers for This Semester & Section (with Bio, Resume & Research Papers) */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-black text-white flex items-center space-x-2">
              <Users className="w-5 h-5 text-cyan-400" />
              <span>
                Your Assigned Faculty — {formatSemesterLabel(studentSem)} Section {studentSection}
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              Subjects handled, class timetable, faculty introduction, CV/resume, and published research papers.
            </p>
          </div>
        </div>

        {enrichedAllocations.length === 0 ? (
          <div className="cyber-glass rounded-3xl border border-slate-800 p-6 space-y-4">
            <div className="flex items-start space-x-3 text-xs text-slate-300">
              <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-white">
                  Your HOD has not yet assigned section-specific teachers for {formatSemesterLabel(studentSem)}{' '}
                  Section {studentSection}.
                </p>
                <p className="text-slate-400 mt-0.5">
                  Showing registered faculty members from your department ({user?.department}) below:
                </p>
              </div>
            </div>

            {departmentTeachers.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                {departmentTeachers.map((teacher) => (
                  <FacultyDetailCard
                    key={teacher.id}
                    cardKey={teacher.id}
                    teacherProfile={teacher}
                    teacherName={teacher.full_name}
                    teacherEmail={teacher.email}
                    subjectLabel={`Department Faculty • ${teacher.department}`}
                    isExpanded={expandedTeacherKey === teacher.id}
                    onToggleExpand={() =>
                      setExpandedTeacherKey((prev) => (prev === teacher.id ? null : teacher.id))
                    }
                    getSafeHref={getSafeHref}
                  />
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {enrichedAllocations.map(({ alloc, teacherProfile }) => (
              <FacultyDetailCard
                key={alloc.id}
                cardKey={alloc.id}
                allocation={alloc}
                teacherProfile={teacherProfile}
                teacherName={teacherProfile?.full_name || alloc.teacher_name}
                teacherEmail={alloc.teacher_email}
                subjectLabel={`${alloc.course_code} — ${alloc.course_name}`}
                isExpanded={expandedTeacherKey === alloc.id}
                onToggleExpand={() =>
                  setExpandedTeacherKey((prev) => (prev === alloc.id ? null : alloc.id))
                }
                getSafeHref={getSafeHref}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

interface FacultyDetailCardProps {
  cardKey: string;
  allocation?: FacultyAllocation;
  teacherProfile?: UserProfile;
  teacherName: string;
  teacherEmail: string;
  subjectLabel: string;
  isExpanded: boolean;
  onToggleExpand: () => void;
  getSafeHref: (url?: string) => string | undefined;
}

const FacultyDetailCard: React.FC<FacultyDetailCardProps> = ({
  allocation,
  teacherProfile,
  teacherName,
  teacherEmail,
  subjectLabel,
  isExpanded,
  onToggleExpand,
  getSafeHref,
}) => {
  const papers = teacherProfile?.research_papers || [];
  const specs = teacherProfile?.specialization || [];
  const links = teacherProfile?.academic_links || {};

  return (
    <div className="cyber-glass rounded-3xl border border-indigo-500/30 p-6 space-y-4 shadow-[0_0_25px_rgba(99,102,241,0.12)]">
      {/* Top Subject & Teacher Header */}
      <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="flex items-start space-x-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-600 to-cyan-500 flex items-center justify-center text-white font-black text-base flex-shrink-0 shadow-[0_0_15px_rgba(99,102,241,0.4)]">
            {teacherName
              .split(' ')
              .map((n) => n[0])
              .join('')
              .slice(0, 2)
              .toUpperCase()}
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-500/40 inline-block mb-1">
              {subjectLabel}
            </span>
            <h3 className="text-base font-black text-white">{teacherName}</h3>
            <p className="text-xs text-indigo-300 font-semibold">
              {teacherProfile?.designation || 'Course Faculty'}
              {teacherProfile?.qualification ? ` • ${teacherProfile.qualification}` : ''}
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">{teacherEmail}</p>
          </div>
        </div>

        {allocation && (
          <span className="px-2.5 py-1 rounded-xl bg-purple-950/80 border border-purple-500/40 text-purple-300 text-[10px] font-bold flex-shrink-0">
            Sec {allocation.section}
          </span>
        )}
      </div>

      {/* Timetable & Office Info */}
      <div className="space-y-2 text-xs">
        {allocation && allocation.timetable.length > 0 && (
          <div className="space-y-1.5">
            <span className="text-[10px] font-bold uppercase text-cyan-400 flex items-center space-x-1">
              <Clock className="w-3.5 h-3.5" />
              <span>Weekly Class Schedule ({allocation.timetable.length} Days/Week):</span>
            </span>
            <div className="flex flex-wrap gap-1.5">
              {allocation.timetable.map((slot, i) => (
                <span
                  key={i}
                  className="px-2 py-1 rounded-lg bg-slate-950 border border-slate-800 text-[11px] text-slate-200"
                >
                  <strong className="text-cyan-300">{slot.day.slice(0, 3)}</strong> {slot.start_time}–
                  {slot.end_time}
                  {slot.room ? ` • ${slot.room}` : ''}
                </span>
              ))}
            </div>
          </div>
        )}

        {(teacherProfile?.office_location || teacherProfile?.experience_years !== undefined) && (
          <div className="flex flex-wrap gap-3 text-[11px] text-slate-400 pt-1">
            {teacherProfile?.experience_years !== undefined && (
              <span className="text-emerald-300 font-semibold">
                {teacherProfile.experience_years}+ Years Experience
              </span>
            )}
            {teacherProfile?.office_location && (
              <span className="inline-flex items-center space-x-1">
                <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                <span>{teacherProfile.office_location}</span>
              </span>
            )}
          </div>
        )}
      </div>

      {/* Introduction / Bio */}
      <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-1.5 text-xs">
        <span className="text-[10px] font-bold uppercase text-indigo-400">FACULTY INTRODUCTION</span>
        <p className="text-slate-300 leading-relaxed whitespace-pre-line">
          {teacherProfile?.bio?.trim() ||
            `Assigned instructor handling ${subjectLabel}. Faculty can enrich this bio, attach their resume, and list research papers in their Profile tab.`}
        </p>
      </div>

      {/* Specializations */}
      {specs.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {specs.map((sp) => (
            <span
              key={sp}
              className="px-2.5 py-0.5 rounded-full bg-indigo-950/70 border border-indigo-500/30 text-indigo-200 text-[11px]"
            >
              {sp}
            </span>
          ))}
        </div>
      )}

      {/* Actions: Download Resume + Expand Papers/Highlights */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800">
        <div className="flex flex-wrap items-center gap-2">
          {teacherProfile?.resume_url && (
            <a
              href={getSafeHref(teacherProfile.resume_url)}
              download={
                teacherProfile.resume_url.startsWith('data:')
                  ? teacherProfile.resume_filename || `${teacherName}_Resume.pdf`
                  : undefined
              }
              target={teacherProfile.resume_url.startsWith('data:') ? undefined : '_blank'}
              rel="noopener noreferrer"
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-emerald-950/70 hover:bg-emerald-900/70 text-emerald-300 border border-emerald-500/40 text-xs font-bold"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Resume / CV</span>
            </a>
          )}

          {links.google_scholar && (
            <a
              href={getSafeHref(links.google_scholar)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-[11px] text-cyan-300"
            >
              <Globe className="w-3 h-3" />
              <span>Scholar</span>
            </a>
          )}
        </div>

        <button
          type="button"
          onClick={onToggleExpand}
          className="inline-flex items-center space-x-1 text-xs font-bold text-purple-300 hover:text-purple-200"
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Research Papers ({papers.length}) &amp; Details</span>
          {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Expanded Research Papers + Resume Highlights */}
      {isExpanded && (
        <div className="space-y-3 pt-2 border-t border-slate-800 text-xs">
          {teacherProfile?.resume_summary && (
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
              <span className="text-[10px] font-bold uppercase text-emerald-400 flex items-center space-x-1">
                <FileText className="w-3.5 h-3.5" />
                <span>Curriculum Vitae Highlights</span>
              </span>
              <p className="text-slate-300 leading-relaxed">{teacherProfile.resume_summary}</p>
            </div>
          )}

          {papers.length === 0 ? (
            <p className="text-slate-500 italic text-xs">No research papers added by this faculty yet.</p>
          ) : (
            <div className="space-y-2">
              {papers.map((p, idx) => (
                <div
                  key={p.id}
                  className="p-3 rounded-xl bg-slate-950 border border-purple-500/25 space-y-1"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-bold text-white">
                      [{idx + 1}] {p.title}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-purple-950 text-purple-300">
                      {p.year}
                    </span>
                  </div>
                  <p className="text-[11px] text-cyan-300">{p.journal_or_conference}</p>
                  {p.abstract_summary && (
                    <p className="text-[11px] text-slate-400">{p.abstract_summary}</p>
                  )}
                  <div className="flex flex-wrap gap-3 text-[11px]">
                    {p.doi_or_url && (
                      <a
                        href={getSafeHref(p.doi_or_url)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center space-x-1 text-cyan-400 underline"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>View Publication</span>
                      </a>
                    )}
                    {p.file_url && (
                      <a
                        href={p.file_url}
                        download={p.file_name || 'Research_Paper.pdf'}
                        className="inline-flex items-center space-x-1 text-emerald-400 underline"
                      >
                        <Download className="w-3 h-3" />
                        <span>Download PDF</span>
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
