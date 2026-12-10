import React, { useState, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useCourse } from '../../context/CourseContext';
import {
  dbService,
  hydrateFromSupabase,
  invokeAdminProvisionEdgeFunction,
} from '../../lib/supabase';
import { isSemesterMatch, formatSemesterLabel } from '../../lib/semesterUtils';
import {
  ParsedStudentRow,
  buildGeneratedStudentAccounts,
  exportCredentialsCsv,
  exportStaffCredentialsCsv,
  parseRawStudentText,
  parseUploadedStudentRosterFile,
} from '../../lib/studentRosterParser';
import {
  ClassRosterStudent,
  DayOfWeek,
  FacultyAllocation,
  OneTimeCredentialRecord,
  TimetableSlot,
  UserProfile,
} from '../../types';
import {
  Users,
  CalendarClock,
  Plus,
  Trash2,
  BookOpen,
  GraduationCap,
  CheckCircle2,
  Sparkles,
  UserPlus,
  Clock,
  MapPin,
  Layers,
  AlertCircle,
  X,
  UploadCloud,
  FileSpreadsheet,
  KeyRound,
  Download,
  Copy,
  Eye,
  EyeOff,
  Loader2,
} from 'lucide-react';

const ALL_DAYS: DayOfWeek[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const SECTIONS = ['A', 'B', 'C', 'D'];

export const HodAllocationsPage: React.FC = () => {
  const { user } = useAuth();
  const {
    courses,
    departments,
    allProfiles,
    facultyAllocations,
    classRoster,
    saveFacultyAllocation,
    deleteFacultyAllocation,
    saveClassRosterBatch,
    deleteClassRosterStudent,
    reloadAllData,
  } = useCourse();

  const hodDept =
    departments.find(
      (d) =>
        (user?.department_id && d.id === user.department_id) ||
        (user?.department &&
          (d.name.toLowerCase() === user.department.toLowerCase() ||
            d.name.toLowerCase().includes(user.department.toLowerCase()) ||
            user.department.toLowerCase().includes(d.code.toLowerCase())))
    ) || departments[0];

  const hodDeptName = hodDept?.name || user?.department || 'Computer Science and Engineering';
  const hodDeptId = hodDept?.id || user?.department_id || 'dept-cse';
  const deptCode = hodDept?.code || 'CS';

  const matchesOwnDept = (deptName?: string, deptId?: string) => {
    if (hodDept && deptId && deptId === hodDept.id) return true;
    if (deptName && hodDeptName && deptName.toLowerCase() === hodDeptName.toLowerCase()) return true;
    if (hodDept?.code && deptName && deptName.toLowerCase().includes(hodDept.code.toLowerCase())) return true;
    return false;
  };

  const deptCourses = courses.filter((c) => matchesOwnDept(c.department, c.department_id));
  const deptTeachers = allProfiles.filter(
    (p) => (p.role === 'teacher' || p.role === 'hod') && matchesOwnDept(p.department, p.department_id)
  );
  const deptAllocations = facultyAllocations.filter((a) => matchesOwnDept(a.department, a.department_id));

  const [activeView, setActiveView] = useState<'allocations' | 'roster'>('allocations');
  const [notification, setNotification] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Allocation Form State
  const [selectedCourseId, setSelectedCourseId] = useState<string>(deptCourses[0]?.id || '');
  const [selectedSection, setSelectedSection] = useState<string>('A');
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>(deptTeachers[0]?.id || 'manual');
  const [manualTeacherName, setManualTeacherName] = useState<string>('');
  const [manualTeacherEmail, setManualTeacherEmail] = useState<string>('');
  const [defaultStartTime, setDefaultStartTime] = useState<string>('09:00');
  const [defaultEndTime, setDefaultEndTime] = useState<string>('09:55');
  const [defaultRoom, setDefaultRoom] = useState<string>(`${deptCode}-301`);
  const [selectedDays, setSelectedDays] = useState<DayOfWeek[]>([
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
  ]);
  const [customSlots, setCustomSlots] = useState<Record<DayOfWeek, { start: string; end: string; room: string }>>({
    Monday: { start: '09:00', end: '09:55', room: `${deptCode}-301` },
    Tuesday: { start: '09:00', end: '09:55', room: `${deptCode}-301` },
    Wednesday: { start: '09:00', end: '09:55', room: `${deptCode}-301` },
    Thursday: { start: '09:00', end: '09:55', room: `${deptCode}-301` },
    Friday: { start: '09:00', end: '09:55', room: `${deptCode}-301` },
    Saturday: { start: '09:00', end: '09:55', room: `${deptCode}-301` },
  });

  // Roster & Bulk Student Upload State
  const [rosterSemester, setRosterSemester] = useState<string>('7');
  const [rosterSection, setRosterSection] = useState<string>('A');
  const [batchCount, setBatchCount] = useState<number>(70);
  const [usnPrefix, setUsnPrefix] = useState<string>(`4PS22${deptCode}`);
  const [startRollNo, setStartRollNo] = useState<number>(1);
  const [singleUsn, setSingleUsn] = useState<string>('');
  const [singleName, setSingleName] = useState<string>('');
  const [singleEmail, setSingleEmail] = useState<string>('');
  const [singlePhone, setSinglePhone] = useState<string>('');

  // File / Raw Paste Upload & Credential Generation State
  const [uploadedFileName, setUploadedFileName] = useState<string>('');
  const [isParsingUpload, setIsParsingUpload] = useState<boolean>(false);
  const [parseNotice, setParseNotice] = useState<string | null>(null);
  const [rawPasteText, setRawPasteText] = useState<string>('');
  const [preferUploadedEmail, setPreferUploadedEmail] = useState<boolean>(false);
  const [stagedRows, setStagedRows] = useState<ParsedStudentRow[]>([]);
  const [oneTimeStudentCredentials, setOneTimeStudentCredentials] = useState<OneTimeCredentialRecord[]>([]);
  const [isProvisioning, setIsProvisioning] = useState<boolean>(false);
  const [showPasswords, setShowPasswords] = useState<boolean>(true);
  const [showStaffDirectory, setShowStaffDirectory] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const showNotice = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 5000);
  };

  const applyTimingToAllDays = () => {
    const updated = { ...customSlots };
    ALL_DAYS.forEach((d) => {
      updated[d] = { start: defaultStartTime, end: defaultEndTime, room: defaultRoom };
    });
    setCustomSlots(updated);
    showNotice(`Applied ${defaultStartTime}–${defaultEndTime} (${defaultRoom}) to all selected days.`);
  };

  const toggleDay = (day: DayOfWeek) => {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const handleAssignFaculty = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const courseObj = deptCourses.find((c) => c.id === selectedCourseId) || deptCourses[0];
    if (!courseObj) {
      setErrorMsg('Please add a course in your department first.');
      return;
    }

    let teacherId = '';
    let teacherName = '';
    let teacherEmail = '';

    if (selectedTeacherId !== 'manual') {
      const matched = deptTeachers.find((t) => t.id === selectedTeacherId);
      if (matched) {
        teacherId = matched.id;
        teacherName = matched.full_name;
        teacherEmail = matched.email;
      }
    }

    if (!teacherName && manualTeacherName.trim() && manualTeacherEmail.trim()) {
      teacherName = manualTeacherName.trim();
      teacherEmail = manualTeacherEmail.trim().toLowerCase();
      const matchedByEmail = allProfiles.find((p) => p.email.toLowerCase() === teacherEmail);
      teacherId = matchedByEmail?.id || `faculty-pending-${teacherEmail}`;
    }

    if (!teacherName || !teacherEmail) {
      setErrorMsg('Please select a registered faculty member or enter their full name and email.');
      return;
    }

    if (selectedDays.length === 0) {
      setErrorMsg('Select at least 1 timetable day for this class.');
      return;
    }

    const timetable: TimetableSlot[] = ALL_DAYS.filter((d) => selectedDays.includes(d)).map((day) => ({
      day,
      start_time: customSlots[day]?.start || defaultStartTime,
      end_time: customSlots[day]?.end || defaultEndTime,
      room: customSlots[day]?.room || defaultRoom,
    }));

    // Replace existing allocation for exact same Course + Semester + Section if re-assigned
    const existing = deptAllocations.find(
      (a) =>
        a.course_id === courseObj.id &&
        isSemesterMatch(a.semester, courseObj.semester) &&
        a.section.toUpperCase() === selectedSection.toUpperCase()
    );

    const allocation: FacultyAllocation = {
      id: existing?.id || `alloc-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      course_id: courseObj.id,
      course_code: courseObj.course_code,
      course_name: courseObj.course_name,
      department: hodDeptName,
      department_id: hodDeptId,
      semester: courseObj.semester,
      section: selectedSection.toUpperCase(),
      teacher_id: teacherId,
      teacher_name: teacherName,
      teacher_email: teacherEmail,
      timetable,
      assigned_by: user?.full_name || 'Department HOD',
      created_at: existing?.created_at || new Date().toISOString(),
    };

    saveFacultyAllocation(allocation);
    showNotice(
      `Assigned ${teacherName} to ${courseObj.course_code} (${formatSemesterLabel(courseObj.semester)} • Section ${selectedSection}) — ${timetable.length} days/week.`
    );
  };

  // Roster computations for selected Semester & Section
  const registeredSectionStudents = useMemo(() => {
    return allProfiles.filter(
      (p) =>
        p.role === 'student' &&
        matchesOwnDept(p.department, p.department_id) &&
        isSemesterMatch(p.semester, rosterSemester) &&
        (p.section || 'A').toUpperCase() === rosterSection.toUpperCase()
    );
  }, [allProfiles, rosterSemester, rosterSection, hodDeptName, hodDeptId]);

  const batchRosterStudents = useMemo(() => {
    return classRoster.filter(
      (s) =>
        matchesOwnDept(s.department, s.department_id) &&
        isSemesterMatch(s.semester, rosterSemester) &&
        s.section.toUpperCase() === rosterSection.toUpperCase()
    );
  }, [classRoster, rosterSemester, rosterSection, hodDeptName, hodDeptId]);

  const combinedRosterPreview = useMemo(() => {
    const map = new Map<
      string,
      {
        id: string;
        profileId?: string;
        usn: string;
        name: string;
        email?: string;
        personalEmail?: string;
        phone?: string;
        password?: string;
        isRegistered: boolean;
      }
    >();
    batchRosterStudents.forEach((s) => {
      map.set(s.usn.toUpperCase(), {
        id: s.id,
        usn: s.usn,
        name: s.full_name,
        email: s.email,
        isRegistered: false,
      });
    });
    registeredSectionStudents.forEach((p) => {
      const key = (p.usn || p.email).toUpperCase();
      const oneTime = oneTimeStudentCredentials.find(
        (c) => c.id === p.id || c.email.toLowerCase() === p.email.toLowerCase()
      );
      map.set(key, {
        id: p.id,
        profileId: p.id,
        usn: p.usn || 'REGISTERED',
        name: p.full_name,
        email: p.email,
        personalEmail: p.personal_email,
        phone: p.phone,
        password: oneTime?.temporary_password,
        isRegistered: true,
      });
    });
    return Array.from(map.values()).sort((a, b) => a.usn.localeCompare(b.usn));
  }, [batchRosterStudents, registeredSectionStudents]);

  const handleRosterFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // Reset input value immediately so re-uploading the same/edited file triggers onChange cleanly
    e.target.value = '';
    if (!file) return;
    setIsParsingUpload(true);
    setParseNotice(null);
    setUploadedFileName(file.name);
    setErrorMsg(null);

    try {
      const result = await parseUploadedStudentRosterFile({
        file,
        deptCode,
        semester: rosterSemester,
        section: rosterSection,
        usnPrefix,
        existingProfiles: allProfiles,
        preferUploadedEmail,
      });

      setStagedRows(result.students);
      if (result.rawTextPreview) {
        setRawPasteText(result.rawTextPreview);
      }
      if (result.notice) {
        setParseNotice(result.notice);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || `Failed to read file "${file.name}". Try pasting the raw lines below.`);
    } finally {
      setIsParsingUpload(false);
    }
  };

  const handleParseRawText = () => {
    setErrorMsg(null);
    const parsed = parseRawStudentText(rawPasteText);
    if (parsed.length === 0) {
      setErrorMsg('No valid student rows found in pasted text. Include at least a name, email, or phone per line.');
      return;
    }
    const generated = buildGeneratedStudentAccounts({
      rawRows: parsed,
      deptCode,
      semester: rosterSemester,
      section: rosterSection,
      usnPrefix,
      existingProfiles: allProfiles,
      preferUploadedEmail,
    });
    setStagedRows(generated);
    setParseNotice(
      `Generated working Email IDs & Passwords for ${generated.length} students (Semester ${rosterSemester} • Section ${rosterSection}). Review below and click Activate Logins.`
    );
  };

  const handleEnrollStagedStudents = async () => {
    if (stagedRows.length === 0) return;
    setErrorMsg(null);
    setIsProvisioning(true);

    const payloadStudents = stagedRows
      .filter((r) => r.generated_email.trim() && r.full_name.trim() && r.generated_password.trim())
      .map((r) => ({
        full_name: r.full_name.trim(),
        email: r.generated_email.trim().toLowerCase(),
        password: r.generated_password.trim(),
        usn: r.usn.trim().toUpperCase(),
        phone: r.phone.trim(),
        personal_email: r.personal_email.trim().toLowerCase(),
      }));

    const { data, error } = await invokeAdminProvisionEdgeFunction<{
      profiles: UserProfile[];
      rosterEntries: ClassRosterStudent[];
      oneTimeCredentials: OneTimeCredentialRecord[];
      errors?: string[];
    }>({
      action: 'create_students_batch',
      departmentId: hodDeptId,
      departmentName: hodDeptName,
      institution: 'P.E.S. College of Engineering, Mandya',
      semester: rosterSemester,
      section: rosterSection.toUpperCase(),
      students: payloadStudents,
    });

    if (error) {
      setIsProvisioning(false);
      setErrorMsg(error);
      return;
    }

    const issued = data?.oneTimeCredentials || [];
    if (issued.length > 0) {
      setOneTimeStudentCredentials((prev) => [...issued, ...prev]);
    }
    if (data?.errors && data.errors.length > 0) {
      setErrorMsg(data.errors.slice(0, 3).join(' | '));
    }

    (data?.profiles || []).forEach((p) => dbService.saveProfile(p));
    if (data?.rosterEntries?.length) {
      saveClassRosterBatch(data.rosterEntries);
    }
    await hydrateFromSupabase();
    reloadAllData();
    setIsProvisioning(false);

    showNotice(
      `Activated ${data?.profiles?.length || 0} Supabase Auth student account(s) for Semester ${rosterSemester} Section ${rosterSection}. Export the one-time passwords before refreshing.`
    );
    setStagedRows([]);
    setRawPasteText('');
    setUploadedFileName('');
    setParseNotice(null);
  };

  const handleCopyCredentials = (email: string, password: string, id: string) => {
    const text = `Email: ${email}\nPassword: ${password}`;
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDownloadSectionCredentialsCsv = () => {
    const rowsToExport = combinedRosterPreview.filter((s) => s.email);
    if (rowsToExport.length === 0) return;
    exportCredentialsCsv({
      students: rowsToExport.map((s) => ({
        full_name: s.name,
        usn: s.usn,
        semester: rosterSemester,
        section: rosterSection,
        email: s.email || '',
        temporary_password: s.password,
        phone: s.phone,
        personal_email: s.personalEmail,
      })),
      filename: `${deptCode}_Sem${rosterSemester}_Sec${rosterSection}_Student_Credentials.csv`,
    });
  };

  const handleGenerateBatchRoster = () => {
    const count = Math.max(1, Math.floor(Number(batchCount) || 0));
    if (!count) return;
    const start = Math.max(1, Number(startRollNo) || 1);
    const prefix = usnPrefix.trim().toUpperCase() || `4PS22${deptCode}`;

    const batch: ClassRosterStudent[] = [];
    for (let i = 0; i < count; i++) {
      const roll = start + i;
      const padded = String(roll).padStart(3, '0');
      const usn = `${prefix}${padded}`;
      batch.push({
        id: `roster-${hodDeptId}-sem${rosterSemester}-sec${rosterSection}-${usn}`,
        department: hodDeptName,
        department_id: hodDeptId,
        semester: rosterSemester,
        section: rosterSection.toUpperCase(),
        usn,
        full_name: `Student ${padded} (${rosterSection})`,
        created_at: new Date().toISOString(),
      });
    }

    saveClassRosterBatch(batch);
    showNotice(
      `Provisioned ${batch.length} students (${prefix}${String(start).padStart(3, '0')} – ${prefix}${String(
        start + count - 1
      ).padStart(3, '0')}) into Semester ${rosterSemester} Section ${rosterSection}.`
    );
  };

  const handleAddSingleRosterStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!singleName.trim()) return;
    setErrorMsg(null);
    setIsProvisioning(true);

    const [generated] = buildGeneratedStudentAccounts({
      rawRows: [
        {
          full_name: singleName.trim(),
          personal_email: singleEmail.trim().toLowerCase(),
          phone: singlePhone.trim(),
          usn: singleUsn.trim().toUpperCase(),
        },
      ],
      deptCode,
      semester: rosterSemester,
      section: rosterSection,
      usnPrefix,
      existingProfiles: allProfiles,
      preferUploadedEmail,
    });

    const { data, error } = await invokeAdminProvisionEdgeFunction<{
      profiles: UserProfile[];
      rosterEntries: ClassRosterStudent[];
      oneTimeCredentials: OneTimeCredentialRecord[];
      errors?: string[];
    }>({
      action: 'create_students_batch',
      departmentId: hodDeptId,
      departmentName: hodDeptName,
      institution: 'P.E.S. College of Engineering, Mandya',
      semester: rosterSemester,
      section: rosterSection.toUpperCase(),
      students: [
        {
          full_name: generated.full_name,
          email: generated.generated_email,
          password: generated.generated_password,
          usn: generated.usn,
          phone: generated.phone,
          personal_email: generated.personal_email,
        },
      ],
    });

    if (error || (data?.errors && data.errors.length > 0 && !(data?.profiles?.length))) {
      setIsProvisioning(false);
      setErrorMsg(error || data?.errors?.[0] || 'Failed to enroll student via Supabase Auth.');
      return;
    }

    const issued = data?.oneTimeCredentials || [];
    if (issued.length > 0) {
      setOneTimeStudentCredentials((prev) => [...issued, ...prev]);
    }
    (data?.profiles || []).forEach((p) => dbService.saveProfile(p));
    if (data?.rosterEntries?.length) {
      saveClassRosterBatch(data.rosterEntries);
    }
    await hydrateFromSupabase();
    reloadAllData();
    setIsProvisioning(false);

    setSingleUsn('');
    setSingleName('');
    setSingleEmail('');
    setSinglePhone('');
    showNotice(
      `Enrolled ${generated.full_name} (${generated.usn}) in Supabase Auth — Login Email: ${generated.generated_email} | One-Time Password: ${generated.generated_password}`
    );
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16 font-mono">
      {/* Hero Header */}
      <div className="relative rounded-3xl p-6 sm:p-8 overflow-hidden bg-gradient-to-r from-slate-950 via-purple-950/40 to-slate-900 border border-purple-500/30 shadow-[0_0_40px_rgba(168,85,247,0.15)]">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-purple-400 to-transparent"></div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-widest text-purple-400 mb-1.5">
              <CalendarClock className="w-4 h-4 animate-pulse" />
              <span>HOD TIMETABLE &amp; FACULTY ALLOCATION // {hodDept?.code || 'DEPT'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Faculty Sections, Timetable &amp; Student Rosters
            </h1>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl">
              Assign {hodDeptName} faculty to specific semesters &amp; sections (A, B, C), configure weekly timetable slots, and manage enrolled section rosters (e.g., 70 students per section).
            </p>
          </div>

          <div className="flex bg-slate-950/80 p-1 rounded-2xl border border-slate-800 self-start">
            <button
              type="button"
              onClick={() => setActiveView('allocations')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeView === 'allocations'
                  ? 'bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-[0_0_12px_rgba(168,85,247,0.4)]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Faculty Allocations ({deptAllocations.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveView('roster')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeView === 'roster'
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-black shadow-[0_0_12px_rgba(6,182,212,0.4)]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Section Rosters ({combinedRosterPreview.length})
            </button>
          </div>
        </div>
      </div>

      {notification && (
        <div className="p-4 rounded-2xl bg-emerald-950/80 border border-emerald-500/40 text-xs text-emerald-200 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span>{notification}</span>
          </div>
          <button type="button" onClick={() => setNotification(null)}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-950/80 border border-rose-500/40 text-xs text-rose-200 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button type="button" onClick={() => setErrorMsg(null)}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {activeView === 'allocations' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Allocate Faculty & Timetable Form */}
          <form
            onSubmit={handleAssignFaculty}
            className="lg:col-span-5 cyber-glass rounded-2xl border border-purple-500/30 p-6 space-y-5 text-xs h-fit"
          >
            <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-purple-300 border-b border-slate-800 pb-3">
              <Plus className="w-4 h-4 text-purple-400" />
              <span>Assign Teacher to Subject &amp; Section</span>
            </div>

            <div>
              <label className="block font-bold text-slate-300 uppercase mb-1">
                1. Subject / Course ({hodDept?.code})
              </label>
              <select
                value={selectedCourseId}
                onChange={(e) => setSelectedCourseId(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-cyan-200 font-semibold"
              >
                {deptCourses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.course_code}: {c.course_name} ({formatSemesterLabel(c.semester)})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-300 uppercase mb-1.5">
                2. Target Section
              </label>
              <div className="grid grid-cols-4 gap-2">
                {SECTIONS.map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => setSelectedSection(sec)}
                    className={`py-2 rounded-xl font-black border transition-all ${
                      selectedSection === sec
                        ? 'bg-purple-500 text-white border-purple-400 shadow-[0_0_12px_rgba(168,85,247,0.4)]'
                        : 'bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-600'
                    }`}
                  >
                    Sec {sec}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-300 uppercase mb-1">
                3. Assigned Faculty Member
              </label>
              <select
                value={selectedTeacherId}
                onChange={(e) => setSelectedTeacherId(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white font-semibold"
              >
                {deptTeachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.full_name} ({t.email})
                  </option>
                ))}
                <option value="manual">+ Enter Faculty Name &amp; Email Manually</option>
              </select>

              {selectedTeacherId === 'manual' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-2.5 p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <input
                    type="text"
                    value={manualTeacherName}
                    onChange={(e) => setManualTeacherName(e.target.value)}
                    placeholder="Faculty Name (e.g. Prof. Anitha)"
                    className="px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                  />
                  <input
                    type="email"
                    value={manualTeacherEmail}
                    onChange={(e) => setManualTeacherEmail(e.target.value)}
                    placeholder="Email (anitha@pesce.ac.in)"
                    className="px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-cyan-200"
                  />
                </div>
              )}
            </div>

            {/* Weekly Timetable Schedule */}
            <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-cyan-300 uppercase flex items-center space-x-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  <span>4. Weekly Class Timetable ({selectedDays.length} Days/Wk)</span>
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {ALL_DAYS.map((day) => {
                  const active = selectedDays.includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => toggleDay(day)}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-all ${
                        active
                          ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400'
                          : 'bg-slate-900 text-slate-500 border-slate-800'
                      }`}
                    >
                      {day.slice(0, 3)}
                    </button>
                  );
                })}
              </div>

              {/* Default Timing Quick Fill */}
              <div className="grid grid-cols-3 gap-2 pt-1">
                <div>
                  <label className="block text-[10px] text-slate-400 mb-0.5">Start Time</label>
                  <input
                    type="time"
                    value={defaultStartTime}
                    onChange={(e) => setDefaultStartTime(e.target.value)}
                    className="w-full px-2 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-white text-[11px]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 mb-0.5">End Time</label>
                  <input
                    type="time"
                    value={defaultEndTime}
                    onChange={(e) => setDefaultEndTime(e.target.value)}
                    className="w-full px-2 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-white text-[11px]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 mb-0.5">Room / Lab</label>
                  <input
                    type="text"
                    value={defaultRoom}
                    onChange={(e) => setDefaultRoom(e.target.value)}
                    className="w-full px-2 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-cyan-200 text-[11px]"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={applyTimingToAllDays}
                className="w-full py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-cyan-500/30 text-[11px] font-bold"
              >
                Apply Above Timing &amp; Room to All Selected Days
              </button>

              {selectedDays.length > 0 && (
                <div className="space-y-1.5 pt-2 border-t border-slate-800 max-h-40 overflow-y-auto">
                  {ALL_DAYS.filter((d) => selectedDays.includes(d)).map((day) => (
                    <div key={day} className="grid grid-cols-12 gap-1.5 items-center text-[11px]">
                      <span className="col-span-3 font-bold text-slate-300">{day.slice(0, 3)}</span>
                      <input
                        type="time"
                        value={customSlots[day]?.start || defaultStartTime}
                        onChange={(e) =>
                          setCustomSlots({
                            ...customSlots,
                            [day]: { ...customSlots[day], start: e.target.value },
                          })
                        }
                        className="col-span-3 px-1.5 py-1 bg-slate-900 border border-slate-800 rounded text-slate-200"
                      />
                      <input
                        type="time"
                        value={customSlots[day]?.end || defaultEndTime}
                        onChange={(e) =>
                          setCustomSlots({
                            ...customSlots,
                            [day]: { ...customSlots[day], end: e.target.value },
                          })
                        }
                        className="col-span-3 px-1.5 py-1 bg-slate-900 border border-slate-800 rounded text-slate-200"
                      />
                      <input
                        type="text"
                        value={customSlots[day]?.room || defaultRoom}
                        onChange={(e) =>
                          setCustomSlots({
                            ...customSlots,
                            [day]: { ...customSlots[day], room: e.target.value },
                          })
                        }
                        className="col-span-3 px-1.5 py-1 bg-slate-900 border border-slate-800 rounded text-cyan-300"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-500 via-indigo-500 to-cyan-500 hover:from-purple-400 hover:to-cyan-400 text-slate-950 font-black text-xs shadow-[0_0_20px_rgba(168,85,247,0.35)]"
            >
              ASSIGN FACULTY &amp; PUBLISH TIMETABLE
            </button>
          </form>

          {/* Right: Current Faculty Allocations */}
          <div className="lg:col-span-7 space-y-4">
            <div className="cyber-glass rounded-2xl border border-slate-800 p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <h2 className="text-base font-bold text-white flex items-center space-x-2">
                    <Layers className="w-5 h-5 text-cyan-400" />
                    <span>Assigned Subjects &amp; Class Timetable ({deptAllocations.length})</span>
                  </h2>
                  <p className="text-xs text-slate-400">
                    Students immediately see their assigned faculty profile and live attendance for these classes.
                  </p>
                </div>
              </div>

              {deptAllocations.length === 0 ? (
                <div className="p-8 rounded-2xl bg-slate-950/60 border border-slate-800 text-center space-y-2 text-xs text-slate-400">
                  <CalendarClock className="w-8 h-8 text-purple-400 mx-auto" />
                  <p className="font-bold text-slate-200">No faculty section allocations published yet.</p>
                  <p>Use the form on the left to assign a faculty member to a subject &amp; section (e.g., 7th Sem Section A) with weekly class timings.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {deptAllocations.map((alloc) => (
                    <div
                      key={alloc.id}
                      className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 hover:border-purple-500/40 transition-all space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold">
                            <span className="px-2.5 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-500/40">
                              {alloc.course_code}
                            </span>
                            <span className="px-2.5 py-0.5 rounded-full bg-purple-950 text-purple-300 border border-purple-500/40">
                              {formatSemesterLabel(alloc.semester)} • Section {alloc.section}
                            </span>
                            <span className="px-2.5 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-500/40">
                              {alloc.timetable.length} Days/Week
                            </span>
                          </div>
                          <h3 className="text-sm font-black text-white">{alloc.course_name}</h3>
                          <p className="text-xs text-indigo-300 font-semibold">
                            Assigned Faculty: {alloc.teacher_name}{' '}
                            <span className="text-slate-500 font-normal">({alloc.teacher_email})</span>
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => deleteFacultyAllocation(alloc.id)}
                          className="p-2 text-slate-500 hover:text-rose-400 hover:bg-rose-950/40 rounded-lg"
                          title="Remove allocation"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-2 pt-1 border-t border-slate-800/80">
                        {alloc.timetable.map((slot, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-[11px] text-slate-300"
                          >
                            <span className="font-bold text-cyan-300">{slot.day.slice(0, 3)}</span>
                            <span>
                              {slot.start_time}–{slot.end_time}
                            </span>
                            {slot.room && <span className="text-slate-500">({slot.room})</span>}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Department Teaching Staff Credentials (Unlocked once HOD is finalized by Admin) */}
            <div className="cyber-glass rounded-2xl border border-indigo-500/30 p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                    <KeyRound className="w-4 h-4 text-emerald-400" />
                    <span>Department Teaching Staff Credentials ({deptTeachers.length})</span>
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    All faculty accounts unlocked upon HOD finalization by Admin.
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => {
                      exportStaffCredentialsCsv({
                        staff: deptTeachers,
                        filename: `${deptCode}_teaching_staff_credentials.csv`,
                      });
                      showNotice(`Exported credentials CSV for ${deptTeachers.length} teaching staff.`);
                    }}
                    className="inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 text-[11px] font-bold"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export CSV</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowStaffDirectory((prev) => !prev)}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-cyan-300 text-[11px] font-bold"
                  >
                    {showStaffDirectory ? 'Hide Staff List' : 'View Credentials'}
                  </button>
                </div>
              </div>

              {showStaffDirectory && (
                <div className="overflow-x-auto max-h-72 rounded-xl border border-slate-800">
                  <table className="w-full text-left text-[11px]">
                    <thead className="bg-slate-900 text-slate-400 uppercase font-bold sticky top-0">
                      <tr>
                        <th className="py-2 px-3">Faculty</th>
                        <th className="py-2 px-3">Login Email</th>
                        <th className="py-2 px-3">Password</th>
                        <th className="py-2 px-3">Status</th>
                        <th className="py-2 px-3 text-right">Copy</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70">
                      {deptTeachers.map((t) => (
                        <tr key={t.id} className="hover:bg-slate-900/50">
                          <td className="py-2 px-3">
                            <div className="font-bold text-slate-200 flex items-center space-x-1.5">
                              <span>{t.full_name}</span>
                              {t.role === 'hod' && (
                                <span className="px-1.5 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-500/40 text-[9px] font-black">
                                  HOD
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] text-slate-500">{t.designation || 'Faculty'}</div>
                          </td>
                          <td className="py-2 px-3 font-mono text-cyan-300">{t.email}</td>
                          <td className="py-2 px-3 font-mono text-emerald-300">
                            {t.user_id ? 'Supabase Auth' : 'Legacy Unlinked'}
                          </td>
                          <td className="py-2 px-3">
                            {t.credentials_released === false ? (
                              <span className="text-amber-300 font-bold">Locked</span>
                            ) : (
                              <span className="text-emerald-300 font-bold">Active</span>
                            )}
                          </td>
                          <td className="py-2 px-3 text-right">
                            <button
                              type="button"
                              onClick={() => {
                                const text = `Name: ${t.full_name}\nRole: ${t.role.toUpperCase()}\nEmail: ${t.email}\nAuth: Managed by Supabase Auth`;
                                navigator.clipboard?.writeText(text).catch(() => {});
                                setCopiedId(t.id);
                                setTimeout(() => setCopiedId(null), 2000);
                              }}
                              className="p-1.5 rounded bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-slate-700"
                              title="Copy faculty credentials"
                            >
                              {copiedId === t.id ? (
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Section Student Rosters View (Supports 70+ students per section A, B, C) */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-5">
            {/* Target Semester & Section Picker */}
            <div className="cyber-glass rounded-2xl border border-cyan-500/30 p-6 space-y-4 text-xs">
              <div className="flex items-center space-x-2 font-bold uppercase tracking-wider text-cyan-300 border-b border-slate-800 pb-3">
                <GraduationCap className="w-4 h-4" />
                <span>Select Target Semester &amp; Section</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-400 uppercase mb-1">Semester</label>
                  <select
                    value={rosterSemester}
                    onChange={(e) => setRosterSemester(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-cyan-200 font-bold"
                  >
                    {['1', '2', '3', '4', '5', '6', '7', '8'].map((sem) => (
                      <option key={sem} value={sem}>
                        Semester {sem}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-400 uppercase mb-1">Section</label>
                  <select
                    value={rosterSection}
                    onChange={(e) => setRosterSection(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-purple-200 font-bold"
                  >
                    {SECTIONS.map((sec) => (
                      <option key={sec} value={sec}>
                        Section {sec}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* 1. Upload Raw Student Data (Excel, CSV, Word, Text) */}
              <div className="p-4 rounded-2xl bg-gradient-to-br from-cyan-950/40 via-slate-950 to-indigo-950/30 border border-cyan-500/40 space-y-3">
                <div className="flex items-center space-x-2 text-cyan-300 font-bold uppercase text-[11px]">
                  <UploadCloud className="w-4 h-4 text-cyan-400" />
                  <span>Upload Student List (Excel / CSV / Word)</span>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  Upload any Excel, CSV, or Word list for <strong className="text-white">Semester {rosterSemester} • Section {rosterSection}</strong> containing Name, Email ID, and Contact Number. The system generates working login Email IDs &amp; Passwords locally with zero API keys needed.
                </p>

                <label className="flex flex-col items-center justify-center border-2 border-dashed border-cyan-500/40 hover:border-cyan-400 rounded-xl p-4 bg-slate-950/70 hover:bg-slate-900/80 cursor-pointer transition-all text-center">
                  {isParsingUpload ? (
                    <Loader2 className="w-6 h-6 text-cyan-400 animate-spin mb-1" />
                  ) : (
                    <FileSpreadsheet className="w-6 h-6 text-cyan-400 mb-1" />
                  )}
                  <span className="font-bold text-slate-100 text-xs">
                    {isParsingUpload
                      ? 'Parsing Student List...'
                      : uploadedFileName
                      ? `Loaded: ${uploadedFileName}`
                      : 'Click to Upload Excel, CSV, or Word (.docx/.doc)'}
                  </span>
                  <span className="text-[10px] text-slate-500 mt-1">
                    Supports .xlsx, .xls, .csv, .tsv, .docx, .doc, .txt
                  </span>
                  <input
                    type="file"
                    accept=".xlsx,.xls,.ods,.csv,.tsv,.docx,.doc,.txt"
                    onChange={handleRosterFileUpload}
                    className="hidden"
                  />
                </label>

                <label className="flex items-center space-x-2 text-[11px] text-slate-300 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={preferUploadedEmail}
                    onChange={(e) => setPreferUploadedEmail(e.target.checked)}
                    className="rounded border-slate-600 bg-slate-900 text-cyan-500"
                  />
                  <span>Use uploaded email as Login ID when available (default generates @pesce.ac.in IDs)</span>
                </label>

                {parseNotice && (
                  <div className="p-2.5 rounded-xl bg-cyan-950/60 border border-cyan-500/30 text-[11px] text-cyan-200">
                    {parseNotice}
                  </div>
                )}

                {/* Paste Raw Student List Box */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase">
                    Or Paste Raw Student Data (Name, Email, Contact Number — 1 per line)
                  </label>
                  <textarea
                    rows={3}
                    value={rawPasteText}
                    onChange={(e) => setRawPasteText(e.target.value)}
                    placeholder={`Aarav Sharma, aarav@gmail.com, 9876543210\nDiya Patel, diya.p@yahoo.com, 9845012345`}
                    className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-[11px] text-slate-200"
                  />
                  <button
                    type="button"
                    onClick={handleParseRawText}
                    className="w-full py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-black text-xs"
                  >
                    EXTRACT &amp; GENERATE LOGIN CREDENTIALS
                  </button>
                </div>
              </div>

              {/* Quick Batch USN Provision (optional helper) */}
              <div className="p-4 rounded-2xl bg-slate-950/80 border border-emerald-500/30 space-y-3">
                <div className="flex items-center space-x-2 text-emerald-300 font-bold uppercase text-[11px]">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Quick Placeholder Batch (USN Range Only)</span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Need placeholder roll numbers without uploading a file? Provision any count of USNs for Section {rosterSection}.
                </p>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-0.5">Students</label>
                    <input
                      type="number"
                      min={1}
                      value={batchCount}
                      onChange={(e) => setBatchCount(Math.max(1, Number(e.target.value) || 1))}
                      className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-white font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-0.5">USN Prefix</label>
                    <input
                      type="text"
                      value={usnPrefix}
                      onChange={(e) => setUsnPrefix(e.target.value.toUpperCase())}
                      className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-cyan-200 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-0.5">Start #</label>
                    <input
                      type="number"
                      min={1}
                      value={startRollNo}
                      onChange={(e) => setStartRollNo(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-white font-bold"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleGenerateBatchRoster}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-xs"
                >
                  PROVISION {batchCount} USNs IN SECTION {rosterSection}
                </button>
              </div>

              {/* Add Individual Student + Generate Credentials */}
              <form onSubmit={handleAddSingleRosterStudent} className="space-y-2.5 pt-2 border-t border-slate-800">
                <div className="font-bold text-slate-300 uppercase text-[11px] flex items-center space-x-1.5">
                  <UserPlus className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Enroll Individual Student &amp; Generate Login</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    value={singleName}
                    onChange={(e) => setSingleName(e.target.value)}
                    placeholder="Full Name *"
                    className="px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white"
                  />
                  <input
                    type="text"
                    value={singleUsn}
                    onChange={(e) => setSingleUsn(e.target.value.toUpperCase())}
                    placeholder="USN (auto if blank)"
                    className="px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-cyan-200"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="email"
                    value={singleEmail}
                    onChange={(e) => setSingleEmail(e.target.value)}
                    placeholder="Personal Email (optional)"
                    className="px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-slate-200"
                  />
                  <input
                    type="text"
                    value={singlePhone}
                    onChange={(e) => setSinglePhone(e.target.value)}
                    placeholder="Contact Number"
                    className="px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-slate-200"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black"
                >
                  Enroll &amp; Issue Credentials
                </button>
              </form>
            </div>
          </div>

          {/* Right: Staging Preview + Enrolled Section Student Credentials Table */}
          <div className="lg:col-span-7 space-y-5">
            {stagedRows.length > 0 && (
              <div className="cyber-glass rounded-2xl border border-amber-500/40 p-5 space-y-4 shadow-[0_0_25px_rgba(245,158,11,0.15)]">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                  <div>
                    <h3 className="text-sm font-black text-amber-300 flex items-center space-x-2">
                      <KeyRound className="w-4 h-4" />
                      <span>
                        Review Parsed Students &amp; Generated Credentials ({stagedRows.length})
                      </span>
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      Target: Semester {rosterSemester} • Section {rosterSection}. Edit any field below before activating student accounts.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setStagedRows([])}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs font-bold"
                    >
                      Clear
                    </button>
                    <button
                      type="button"
                      onClick={handleEnrollStagedStudents}
                      className="px-4 py-1.5 rounded-lg bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 text-xs font-black"
                    >
                      ACTIVATE ALL {stagedRows.length} LOGINS
                    </button>
                  </div>
                </div>

                <div className="max-h-72 overflow-y-auto rounded-xl border border-slate-800">
                  <table className="w-full text-left text-[11px] text-slate-200">
                    <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 sticky top-0">
                      <tr>
                        <th className="px-2.5 py-2">USN</th>
                        <th className="px-2.5 py-2">Name</th>
                        <th className="px-2.5 py-2">Contact / Personal</th>
                        <th className="px-2.5 py-2">Generated Login Email</th>
                        <th className="px-2.5 py-2">Password</th>
                        <th className="px-2 py-2"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {stagedRows.map((row, idx) => (
                        <tr key={row.id}>
                          <td className="px-2 py-1.5">
                            <input
                              type="text"
                              value={row.usn}
                              onChange={(e) => {
                                const next = [...stagedRows];
                                next[idx] = { ...row, usn: e.target.value.toUpperCase() };
                                setStagedRows(next);
                              }}
                              className="w-24 px-2 py-1 bg-slate-950 border border-slate-800 rounded text-cyan-300 font-bold"
                            />
                          </td>
                          <td className="px-2 py-1.5">
                            <input
                              type="text"
                              value={row.full_name}
                              onChange={(e) => {
                                const next = [...stagedRows];
                                next[idx] = { ...row, full_name: e.target.value };
                                setStagedRows(next);
                              }}
                              className="w-32 px-2 py-1 bg-slate-950 border border-slate-800 rounded text-white font-semibold"
                            />
                          </td>
                          <td className="px-2 py-1.5 text-slate-400">
                            <div>{row.phone || '—'}</div>
                            {row.personal_email && (
                              <div className="text-[10px] truncate max-w-[120px]">{row.personal_email}</div>
                            )}
                          </td>
                          <td className="px-2 py-1.5">
                            <input
                              type="text"
                              value={row.generated_email}
                              onChange={(e) => {
                                const next = [...stagedRows];
                                next[idx] = { ...row, generated_email: e.target.value.toLowerCase() };
                                setStagedRows(next);
                              }}
                              className="w-44 px-2 py-1 bg-slate-950 border border-slate-800 rounded text-emerald-300 font-semibold"
                            />
                          </td>
                          <td className="px-2 py-1.5">
                            <input
                              type="text"
                              value={row.generated_password}
                              onChange={(e) => {
                                const next = [...stagedRows];
                                next[idx] = { ...row, generated_password: e.target.value };
                                setStagedRows(next);
                              }}
                              className="w-28 px-2 py-1 bg-slate-950 border border-slate-800 rounded text-amber-300 font-bold"
                            />
                          </td>
                          <td className="px-2 py-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                setStagedRows((prev) => prev.filter((r) => r.id !== row.id))
                              }
                              className="text-slate-500 hover:text-rose-400"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div className="cyber-glass rounded-2xl border border-slate-800 p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
                <div>
                  <h2 className="text-base font-bold text-white flex items-center space-x-2">
                    <Users className="w-5 h-5 text-cyan-400" />
                    <span>
                      Semester {rosterSemester} • Section {rosterSection} Enrolled Students ({combinedRosterPreview.length})
                    </span>
                  </h2>
                  <p className="text-xs text-slate-400">
                    {registeredSectionStudents.length} active student login(s) + {batchRosterStudents.length} roster entries.
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setShowPasswords((v) => !v)}
                    className="inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 font-bold"
                  >
                    {showPasswords ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{showPasswords ? 'Hide Passwords' : 'Show Passwords'}</span>
                  </button>
                  {combinedRosterPreview.some((s) => s.email) && (
                    <button
                      type="button"
                      onClick={handleDownloadSectionCredentialsCsv}
                      className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 border border-emerald-500/40 font-bold"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download CSV</span>
                    </button>
                  )}
                </div>
              </div>

              {combinedRosterPreview.length === 0 ? (
                <div className="p-8 rounded-2xl bg-slate-950/60 border border-slate-800 text-center text-xs text-slate-400">
                  No students in Semester {rosterSemester} Section {rosterSection} yet. Upload an Excel, CSV, or Word list (or paste raw rows) on the left to generate student login credentials.
                </div>
              ) : (
                <div className="max-h-[520px] overflow-y-auto rounded-xl border border-slate-800">
                  <table className="w-full text-left text-xs text-slate-300">
                    <thead className="bg-slate-950 text-[10px] uppercase font-bold text-slate-400 sticky top-0">
                      <tr>
                        <th className="px-3 py-2.5">#</th>
                        <th className="px-3 py-2.5">USN &amp; Name</th>
                        <th className="px-3 py-2.5">Login Email ID</th>
                        <th className="px-3 py-2.5">Password</th>
                        <th className="px-3 py-2.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80">
                      {combinedRosterPreview.map((st, idx) => (
                        <tr key={st.id} className="hover:bg-slate-900/50">
                          <td className="px-3 py-2.5 text-slate-500">{idx + 1}</td>
                          <td className="px-3 py-2.5">
                            <div className="font-bold text-cyan-300">{st.usn}</div>
                            <div className="text-white font-semibold">{st.name}</div>
                            {st.phone && <div className="text-[10px] text-slate-400">Ph: {st.phone}</div>}
                          </td>
                          <td className="px-3 py-2.5">
                            {st.email ? (
                              <div>
                                <div className="text-emerald-300 font-semibold">{st.email}</div>
                                {st.personalEmail && st.personalEmail !== st.email && (
                                  <div className="text-[10px] text-slate-500">Personal: {st.personalEmail}</div>
                                )}
                              </div>
                            ) : (
                              <span className="text-[10px] text-slate-500 italic">Roster only</span>
                            )}
                          </td>
                          <td className="px-3 py-2.5 font-mono">
                            {st.password ? (
                              <span className="px-2 py-0.5 rounded bg-amber-950/60 border border-amber-500/30 text-amber-300 font-bold text-[11px]">
                                {showPasswords ? st.password : '••••••••'}
                              </span>
                            ) : (
                              <span className="text-[10px] text-emerald-300/80">
                                {st.isRegistered ? 'Supabase Auth' : '—'}
                              </span>
                            )}
                          </td>
                          <td className="px-3 py-2.5 text-right">
                            <div className="inline-flex items-center space-x-1.5">
                              {st.email && st.password && (
                                <button
                                  type="button"
                                  onClick={() => handleCopyCredentials(st.email!, st.password!, st.id)}
                                  className="px-2 py-1 rounded bg-slate-800 hover:bg-cyan-950 text-cyan-300 text-[10px] font-bold inline-flex items-center space-x-1"
                                  title="Copy student login credentials"
                                >
                                  <Copy className="w-3 h-3" />
                                  <span>{copiedId === st.id ? 'Copied' : 'Copy'}</span>
                                </button>
                              )}
                              {st.profileId && (
                                <button
                                  type="button"
                                  disabled={isProvisioning}
                                  onClick={async () => {
                                    setErrorMsg(null);
                                    setIsProvisioning(true);
                                    const { data, error } = await invokeAdminProvisionEdgeFunction<{
                                      oneTimeCredential: OneTimeCredentialRecord;
                                    }>({
                                      action: 'reset_user_password',
                                      targetProfileId: st.profileId,
                                    });
                                    setIsProvisioning(false);
                                    if (error || !data?.oneTimeCredential) {
                                      setErrorMsg(error || 'Failed to reset student password.');
                                      return;
                                    }
                                    const cred = data.oneTimeCredential;
                                    setOneTimeStudentCredentials((prev) => [
                                      cred,
                                      ...prev.filter((c) => c.id !== cred.id),
                                    ]);
                                    showNotice(
                                      `Issued new one-time password for ${cred.full_name} (${cred.email}): ${cred.temporary_password}`
                                    );
                                  }}
                                  className="px-2 py-1 rounded bg-slate-800 hover:bg-amber-950 text-amber-300 border border-amber-500/30 text-[10px] font-bold disabled:opacity-40"
                                  title="Issue a new one-time temporary password in Supabase Auth"
                                >
                                  Reset PWD
                                </button>
                              )}
                              <button
                                type="button"
                                disabled={isProvisioning}
                                onClick={async () => {
                                  if (st.profileId) {
                                    const { error } = await invokeAdminProvisionEdgeFunction({
                                      action: 'delete_user_account',
                                      targetProfileId: st.profileId,
                                    });
                                    if (error) {
                                      setErrorMsg(error);
                                      return;
                                    }
                                    dbService.deleteProfile(st.profileId);
                                  } else {
                                    deleteClassRosterStudent(st.id);
                                  }
                                  setOneTimeStudentCredentials((prev) =>
                                    prev.filter((c) => c.id !== st.profileId && c.email !== st.email)
                                  );
                                  await hydrateFromSupabase();
                                  reloadAllData();
                                }}
                                className="p-1 text-slate-500 hover:text-rose-400 disabled:opacity-40"
                                title="Remove student from Auth & roster"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
