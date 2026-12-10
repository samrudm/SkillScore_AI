import React, { useState, useMemo } from 'react';
import { useCourse } from '../../context/CourseContext';
import {
  dbService,
  hydrateFromSupabase,
  invokeAdminProvisionEdgeFunction,
} from '../../lib/supabase';
import { Department, OneTimeCredentialRecord, UserProfile } from '../../types';
import {
  ParsedStaffRow,
  ParsedStudentRow,
  buildGeneratedStaffAccounts,
  buildGeneratedStudentAccounts,
  exportCredentialsCsv,
  exportStaffCredentialsCsv,
  parseRawStudentText,
  parseUploadedStaffFile,
  parseUploadedStudentRosterFile,
} from '../../lib/studentRosterParser';
import {
  Shield,
  Users,
  UploadCloud,
  FileSpreadsheet,
  KeyRound,
  Award,
  CheckCircle2,
  AlertTriangle,
  Copy,
  Download,
  Eye,
  EyeOff,
  Trash2,
  UserPlus,
  Loader2,
  Building2,
  Lock,
  Unlock,
  X,
} from 'lucide-react';

export const AdminStaffProvisioningPage: React.FC = () => {
  const { departments, allProfiles, addDepartment, reloadAllData } = useCourse();

  const [selectedDeptId, setSelectedDeptId] = useState<string>(departments[0]?.id || 'dept-cse');
  const activeDept: Department =
    departments.find((d) => d.id === selectedDeptId) || departments[0];

  const matchesDept = (p: UserProfile, dept: Department) =>
    p.department_id === dept.id ||
    p.department.toLowerCase() === dept.name.toLowerCase() ||
    p.department.toLowerCase().includes(dept.code.toLowerCase());

  const deptStaff = useMemo(() => {
    if (!activeDept) return [];
    return allProfiles
      .filter((p) => (p.role === 'teacher' || p.role === 'hod') && matchesDept(p, activeDept))
      .sort((a, b) => (a.role === 'hod' ? -1 : b.role === 'hod' ? 1 : a.full_name.localeCompare(b.full_name)));
  }, [allProfiles, activeDept]);

  const finalizedHod = useMemo(
    () => deptStaff.find((s) => s.role === 'hod') || null,
    [deptStaff]
  );

  // Provision mode toggle: Staff/HOD vs Direct Student Provisioning
  const [provisionMode, setProvisionMode] = useState<'staff' | 'students'>('staff');
  const [studentSemester, setStudentSemester] = useState<string>('7');
  const [studentSection, setStudentSection] = useState<string>('A');
  const [studentUsnPrefix, setStudentUsnPrefix] = useState<string>('4PS22CS');
  const [stagedStudents, setStagedStudents] = useState<ParsedStudentRow[]>([]);
  const [singleStudentUsn, setSingleStudentUsn] = useState<string>('');
  const [oneTimeStudentCreds, setOneTimeStudentCreds] = useState<OneTimeCredentialRecord[]>([]);

  // Upload & Paste state
  const [uploadedFileName, setUploadedFileName] = useState<string>('');
  const [isParsing, setIsParsing] = useState<boolean>(false);
  const [rawPaste, setRawPaste] = useState<string>('');
  const [preferUploadedEmail, setPreferUploadedEmail] = useState<boolean>(false);
  const [stagedStaff, setStagedStaff] = useState<ParsedStaffRow[]>([]);
  const [parseNotice, setParseNotice] = useState<string | null>(null);

  // Individual Staff form
  const [singleName, setSingleName] = useState<string>('');
  const [singleDesignation, setSingleDesignation] = useState<string>('Assistant Professor');
  const [singleEmail, setSingleEmail] = useState<string>('');
  const [singlePhone, setSinglePhone] = useState<string>('');

  // UI feedback
  const [showPasswords, setShowPasswords] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [oneTimeCredentials, setOneTimeCredentials] = useState<OneTimeCredentialRecord[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [notification, setNotification] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 6000);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !activeDept) return;

    setIsParsing(true);
    setErrorMsg(null);
    setParseNotice(null);
    setUploadedFileName(file.name);

    try {
      const res = await parseUploadedStaffFile({
        file,
        deptCode: activeDept.code,
        existingProfiles: allProfiles,
        preferUploadedEmail,
      });
      setStagedStaff(res.staff);
      if (res.rawTextPreview) setRawPaste(res.rawTextPreview);
      if (res.notice) setParseNotice(res.notice);
    } catch (err: any) {
      setErrorMsg(err?.message || `Could not parse "${file.name}". Try pasting rows below.`);
    } finally {
      setIsParsing(false);
    }
  };

  const handleParsePaste = () => {
    if (!activeDept) return;
    setErrorMsg(null);
    const base = parseRawStudentText(rawPaste);
    if (base.length === 0) {
      setErrorMsg('No staff rows detected. Enter Name, Email, Contact Number per line.');
      return;
    }

    const lines = rawPaste.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const desigRe = /\b(professor|assoc\.?\s*prof|asst\.?\s*prof|assistant\s+professor|associate\s+professor|lecturer|dean|hod)\b/i;

    const generated = buildGeneratedStaffAccounts({
      rawRows: base.map((r, i) => ({
        full_name: r.full_name,
        personal_email: r.personal_email,
        phone: r.phone,
        designation: (lines[i] || '').match(desigRe)?.[0] || 'Assistant Professor',
      })),
      deptCode: activeDept.code,
      existingProfiles: allProfiles,
      preferUploadedEmail,
    });

    setStagedStaff(generated);
    setParseNotice(
      `Generated credentials for ${generated.length} teaching staff in ${activeDept.code}. Review and save below.`
    );
  };

  const handleActivateStagedStaff = async () => {
    if (stagedStaff.length === 0 || !activeDept) return;
    setErrorMsg(null);
    setIsSubmitting(true);

    const payloadRows = stagedStaff
      .filter((r) => r.generated_email.trim() && r.full_name.trim() && r.generated_password.trim())
      .map((r) => ({
        full_name: r.full_name.trim(),
        email: r.generated_email.trim().toLowerCase(),
        password: r.generated_password.trim(),
        designation: r.designation.trim() || 'Assistant Professor',
        phone: r.phone.trim(),
        personal_email: r.personal_email.trim().toLowerCase(),
      }));

    const { data, error } = await invokeAdminProvisionEdgeFunction<{
      profiles: UserProfile[];
      oneTimeCredentials: OneTimeCredentialRecord[];
      errors?: string[];
    }>({
      action: 'create_staff_batch',
      departmentId: activeDept.id,
      departmentName: activeDept.name,
      institution: 'P.E.S. College of Engineering, Mandya',
      staffRows: payloadRows,
    });

    if (error) {
      setIsSubmitting(false);
      setErrorMsg(error);
      return;
    }

    const issued = data?.oneTimeCredentials || [];
    if (issued.length > 0) {
      setOneTimeCredentials((prev) => [...issued, ...prev]);
    }
    if (data?.errors && data.errors.length > 0) {
      setErrorMsg(data.errors.slice(0, 3).join(' | '));
    }

    (data?.profiles || []).forEach((p) => dbService.saveProfile(p));
    await hydrateFromSupabase();
    reloadAllData();
    setIsSubmitting(false);

    setStagedStaff([]);
    setRawPaste('');
    setUploadedFileName('');
    setParseNotice(null);

    const isDeptHodReady = Boolean(finalizedHod);
    const added = data?.profiles?.length || 0;
    if (isDeptHodReady) {
      showToast(
        `Created & ACTIVATED Supabase Auth accounts for ${added} staff in ${activeDept.code}. Copy or export the one-time passwords below.`
      );
    } else {
      showToast(
        `Created Supabase Auth accounts for ${added} staff in ${activeDept.code}. Appoint a department HOD ("Make HOD") to unlock teacher logins.`
      );
    }
  };

  const handleAddSingleStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!singleName.trim() || !activeDept) return;
    setErrorMsg(null);
    setIsSubmitting(true);

    const [generated] = buildGeneratedStaffAccounts({
      rawRows: [
        {
          full_name: singleName.trim(),
          personal_email: singleEmail.trim().toLowerCase(),
          phone: singlePhone.trim(),
          designation: singleDesignation.trim() || 'Assistant Professor',
        },
      ],
      deptCode: activeDept.code,
      existingProfiles: allProfiles,
      preferUploadedEmail,
    });

    const { data, error } = await invokeAdminProvisionEdgeFunction<{
      profiles: UserProfile[];
      oneTimeCredentials: OneTimeCredentialRecord[];
      errors?: string[];
    }>({
      action: 'create_staff_batch',
      departmentId: activeDept.id,
      departmentName: activeDept.name,
      institution: 'P.E.S. College of Engineering, Mandya',
      staffRows: [
        {
          full_name: generated.full_name,
          email: generated.generated_email,
          password: generated.generated_password,
          designation: generated.designation,
          phone: generated.phone,
          personal_email: generated.personal_email,
        },
      ],
    });

    if (error || (data?.errors && data.errors.length > 0 && !(data?.profiles?.length))) {
      setIsSubmitting(false);
      setErrorMsg(error || data?.errors?.[0] || 'Failed to provision staff account.');
      return;
    }

    const issued = data?.oneTimeCredentials || [];
    if (issued.length > 0) {
      setOneTimeCredentials((prev) => [...issued, ...prev]);
    }
    (data?.profiles || []).forEach((p) => dbService.saveProfile(p));
    await hydrateFromSupabase();
    reloadAllData();
    setIsSubmitting(false);

    setSingleName('');
    setSingleEmail('');
    setSinglePhone('');
    const created = data?.profiles?.[0];
    showToast(
      `Created Supabase Auth account for ${created?.full_name || generated.full_name} (${
        created?.email || generated.generated_email
      }). Save the one-time password shown below.`
    );
  };

  /**
   * Appoints a staff member as the Department HOD via secure server-side Edge Function,
   * reverts any previous HOD to teacher, updates Department hod_name, AND unlocks teacher logins.
   */
  const handleFinalizeAsHod = async (targetStaff: UserProfile) => {
    if (!activeDept) return;
    setErrorMsg(null);
    setIsSubmitting(true);

    const { error } = await invokeAdminProvisionEdgeFunction({
      action: 'finalize_hod_and_unlock_dept',
      targetProfileId: targetStaff.id,
      departmentId: activeDept.id,
      departmentName: activeDept.name,
    });

    if (error) {
      setIsSubmitting(false);
      setErrorMsg(error);
      return;
    }

    await hydrateFromSupabase();
    reloadAllData();
    setIsSubmitting(false);
    showToast(
      `HOD Finalized: ${targetStaff.full_name} is now HOD of ${activeDept.code}! All ${deptStaff.length} faculty credentials in ${activeDept.name} are now ACTIVE.`
    );
  };

  const handleReleaseAllPendingTeachers = async () => {
    if (!activeDept || !finalizedHod) return;
    setErrorMsg(null);
    setIsSubmitting(true);

    const { error } = await invokeAdminProvisionEdgeFunction({
      action: 'release_pending_teachers',
      departmentId: activeDept.id,
      departmentName: activeDept.name,
    });

    if (error) {
      setIsSubmitting(false);
      setErrorMsg(error);
      return;
    }

    await hydrateFromSupabase();
    reloadAllData();
    setIsSubmitting(false);
    showToast(`All teaching staff credentials in ${activeDept.code} are now ACTIVE.`);
  };

  const handleDeleteStaffMember = async (staff: UserProfile) => {
    setErrorMsg(null);
    setIsSubmitting(true);
    const { error } = await invokeAdminProvisionEdgeFunction({
      action: 'delete_user_account',
      targetProfileId: staff.id,
    });
    if (error) {
      setIsSubmitting(false);
      setErrorMsg(error);
      return;
    }
    dbService.deleteProfile(staff.id);
    setOneTimeCredentials((prev) => prev.filter((c) => c.id !== staff.id));
    await hydrateFromSupabase();
    reloadAllData();
    setIsSubmitting(false);
    showToast(`Deleted Supabase Auth & profile account for ${staff.full_name}.`);
  };

  // Student Provisioning Handlers (Admin Direct Mode)
  const deptStudents = useMemo(() => {
    if (!activeDept) return [];
    return allProfiles
      .filter((p) => p.role === 'student' && matchesDept(p, activeDept))
      .sort((a, b) => (a.usn || a.full_name).localeCompare(b.usn || b.full_name));
  }, [allProfiles, activeDept]);

  const handleStudentFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !activeDept) return;
    setIsParsing(true);
    setErrorMsg(null);
    setParseNotice(null);
    setUploadedFileName(file.name);
    try {
      const res = await parseUploadedStudentRosterFile({
        file,
        deptCode: activeDept.code,
        semester: studentSemester,
        section: studentSection,
        usnPrefix: studentUsnPrefix || `4PS22${activeDept.code}`,
        existingProfiles: allProfiles,
        preferUploadedEmail,
      });
      setStagedStudents(res.students);
      if (res.rawTextPreview) setRawPaste(res.rawTextPreview);
      if (res.notice) setParseNotice(res.notice);
    } catch (err: any) {
      setErrorMsg(err?.message || `Failed to parse "${file.name}".`);
    } finally {
      setIsParsing(false);
    }
  };

  const handleParseStudentPaste = () => {
    if (!activeDept) return;
    setErrorMsg(null);
    const parsed = parseRawStudentText(rawPaste);
    if (parsed.length === 0) {
      setErrorMsg('No student rows detected. Enter Name, Email, Phone per line.');
      return;
    }
    const generated = buildGeneratedStudentAccounts({
      rawRows: parsed,
      deptCode: activeDept.code,
      semester: studentSemester,
      section: studentSection,
      usnPrefix: studentUsnPrefix || `4PS22${activeDept.code}`,
      existingProfiles: allProfiles,
      preferUploadedEmail,
    });
    setStagedStudents(generated);
    setParseNotice(`Generated credentials for ${generated.length} students (${activeDept.code} Sem ${studentSemester} Sec ${studentSection}).`);
  };

  const handleEnrollStagedStudentsAdmin = async () => {
    if (stagedStudents.length === 0 || !activeDept) return;
    setErrorMsg(null);
    setIsSubmitting(true);

    const payloadStudents = stagedStudents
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
      oneTimeCredentials: OneTimeCredentialRecord[];
      errors?: string[];
    }>({
      action: 'create_students_batch',
      departmentId: activeDept.id,
      departmentName: activeDept.name,
      institution: 'P.E.S. College of Engineering, Mandya',
      semester: studentSemester,
      section: studentSection.toUpperCase(),
      students: payloadStudents,
    });

    if (error) {
      setIsSubmitting(false);
      setErrorMsg(error);
      return;
    }

    const issued = data?.oneTimeCredentials || [];
    if (issued.length > 0) {
      setOneTimeStudentCreds((prev) => [...issued, ...prev]);
    }
    if (data?.errors?.length) {
      setErrorMsg(data.errors.slice(0, 3).join(' | '));
    }

    (data?.profiles || []).forEach((p) => dbService.saveProfile(p));
    await hydrateFromSupabase();
    reloadAllData();
    setIsSubmitting(false);
    setStagedStudents([]);
    setRawPaste('');
    setUploadedFileName('');
    setParseNotice(null);
    showToast(`Created ${data?.profiles?.length || 0} student Supabase Auth login(s) in ${activeDept.code}.`);
  };

  const handleAddSingleStudentAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!singleName.trim() || !activeDept) return;
    setErrorMsg(null);
    setIsSubmitting(true);

    const [generated] = buildGeneratedStudentAccounts({
      rawRows: [
        {
          full_name: singleName.trim(),
          personal_email: singleEmail.trim().toLowerCase(),
          phone: singlePhone.trim(),
          usn: singleStudentUsn.trim().toUpperCase(),
        },
      ],
      deptCode: activeDept.code,
      semester: studentSemester,
      section: studentSection,
      usnPrefix: studentUsnPrefix || `4PS22${activeDept.code}`,
      existingProfiles: allProfiles,
      preferUploadedEmail,
    });

    const { data, error } = await invokeAdminProvisionEdgeFunction<{
      profiles: UserProfile[];
      oneTimeCredentials: OneTimeCredentialRecord[];
      errors?: string[];
    }>({
      action: 'create_students_batch',
      departmentId: activeDept.id,
      departmentName: activeDept.name,
      institution: 'P.E.S. College of Engineering, Mandya',
      semester: studentSemester,
      section: studentSection.toUpperCase(),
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

    if (error || (data?.errors?.length && !(data?.profiles?.length))) {
      setIsSubmitting(false);
      setErrorMsg(error || data?.errors?.[0] || 'Failed to provision student account.');
      return;
    }

    const issued = data?.oneTimeCredentials || [];
    if (issued.length > 0) {
      setOneTimeStudentCreds((prev) => [...issued, ...prev]);
    }
    (data?.profiles || []).forEach((p) => dbService.saveProfile(p));
    await hydrateFromSupabase();
    reloadAllData();
    setIsSubmitting(false);
    setSingleName('');
    setSingleEmail('');
    setSinglePhone('');
    setSingleStudentUsn('');
    showToast(
      `Created Student Auth account: ${generated.generated_email} | One-Time Password: ${generated.generated_password}`
    );
  };

  const handleCopyCredentials = (staff: UserProfile) => {
    const oneTime = oneTimeCredentials.find((c) => c.id === staff.id || c.email === staff.email);
    const text = `Role: ${staff.role === 'hod' ? 'HOD' : 'Teaching Faculty'}\nDepartment: ${
      staff.department
    }\nLogin Email: ${staff.email}${
      oneTime ? `\nTemporary Password: ${oneTime.temporary_password}` : '\nPassword: (Managed via Supabase Auth)'
    }`;
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(staff.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleResetUserPassword = async (target: UserProfile, targetType: 'staff' | 'student') => {
    setErrorMsg(null);
    setIsSubmitting(true);
    const { data, error } = await invokeAdminProvisionEdgeFunction<{
      oneTimeCredential: OneTimeCredentialRecord;
    }>({
      action: 'reset_user_password',
      targetProfileId: target.id,
    });
    setIsSubmitting(false);

    if (error || !data?.oneTimeCredential) {
      setErrorMsg(error || 'Failed to issue a new temporary password.');
      return;
    }

    const cred = data.oneTimeCredential;
    if (targetType === 'staff') {
      setOneTimeCredentials((prev) => [cred, ...prev.filter((c) => c.id !== cred.id)]);
    } else {
      setOneTimeStudentCreds((prev) => [cred, ...prev.filter((c) => c.id !== cred.id)]);
    }
    showToast(
      `Issued new one-time password for ${cred.full_name} (${cred.email}): ${cred.temporary_password}`
    );
  };

  const pendingCount = deptStaff.filter((s) => s.credentials_released === false).length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16 font-mono">
      {/* Hero Banner */}
      <div className="relative rounded-3xl p-6 sm:p-8 overflow-hidden bg-gradient-to-r from-slate-950 via-slate-900 to-amber-950/40 border border-amber-500/30 shadow-[0_0_40px_rgba(245,158,11,0.15)]">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-amber-400 to-transparent"></div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-widest text-amber-400 mb-1.5">
              <Shield className="w-4 h-4 animate-pulse" />
              <span>ADMIN GOVERNANCE // SUPABASE AUTH PROVISIONING</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Staff, HOD &amp; Student Auth Provisioning
            </h1>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
              Generate login Email IDs &amp; Passwords stored directly in Supabase Authentication for Teaching Staff, appoint a Department HOD, or directly enroll Students.
            </p>
          </div>
          <div className="inline-flex bg-slate-950/90 p-1 rounded-2xl border border-slate-800 text-xs font-bold">
            <button
              type="button"
              onClick={() => setProvisionMode('staff')}
              className={`px-4 py-2 rounded-xl transition-all ${
                provisionMode === 'staff'
                  ? 'bg-amber-500 text-slate-950 shadow-[0_0_12px_rgba(245,158,11,0.35)]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Teaching Staff &amp; HOD ({deptStaff.length})
            </button>
            <button
              type="button"
              onClick={() => setProvisionMode('students')}
              className={`px-4 py-2 rounded-xl transition-all ${
                provisionMode === 'students'
                  ? 'bg-cyan-500 text-slate-950 shadow-[0_0_12px_rgba(6,182,212,0.35)]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Students ({deptStudents.length})
            </button>
          </div>
        </div>
      </div>

      {/* Department Selector Strip */}
      <div className="cyber-glass rounded-2xl border border-slate-800 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center space-x-2 text-xs">
          <Building2 className="w-4 h-4 text-amber-400" />
          <span className="font-bold text-slate-300 uppercase">Target Department:</span>
          <div className="flex flex-wrap gap-2">
            {departments.map((dept) => {
              const count = allProfiles.filter(
                (p) => (p.role === 'teacher' || p.role === 'hod') && matchesDept(p, dept)
              ).length;
              const hasHod = allProfiles.some((p) => p.role === 'hod' && matchesDept(p, dept));
              const isSelected = activeDept?.id === dept.id;
              return (
                <button
                  key={dept.id}
                  type="button"
                  onClick={() => {
                    setSelectedDeptId(dept.id);
                    setStudentUsnPrefix(`4PS22${dept.code}`);
                    setStagedStaff([]);
                    setStagedStudents([]);
                    setRawPaste('');
                    setUploadedFileName('');
                    setParseNotice(null);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all inline-flex items-center space-x-1.5 ${
                    isSelected
                      ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.35)]'
                      : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-amber-500/40'
                  }`}
                >
                  <span>{dept.code}</span>
                  <span className="opacity-75">({count})</span>
                  {hasHod && (
                    <span
                      className={`w-2 h-2 rounded-full ${
                        isSelected ? 'bg-emerald-950' : 'bg-emerald-400'
                      }`}
                      title="HOD Finalized"
                    ></span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {notification && (
        <div className="p-4 rounded-2xl bg-emerald-950/80 border border-emerald-500/40 text-xs text-emerald-200 flex items-center justify-between gap-2">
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
        <div className="p-4 rounded-2xl bg-rose-950/80 border border-rose-500/40 text-xs text-rose-200 flex items-center justify-between gap-2">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button type="button" onClick={() => setErrorMsg(null)}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {provisionMode === 'students' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 cyber-glass rounded-2xl border border-cyan-500/30 p-6 space-y-4 text-xs h-fit">
            <div className="flex items-center space-x-2 font-bold uppercase tracking-wider text-cyan-300 border-b border-slate-800 pb-3">
              <KeyRound className="w-4 h-4 text-cyan-400" />
              <span>Generate Student Logins ({activeDept?.code})</span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Semester</label>
                <select
                  value={studentSemester}
                  onChange={(e) => setStudentSemester(e.target.value)}
                  className="w-full px-2.5 py-2 bg-slate-950 border border-slate-700 rounded-lg text-cyan-200 font-bold"
                >
                  {['1', '2', '3', '4', '5', '6', '7', '8'].map((s) => (
                    <option key={s} value={s}>Sem {s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Section</label>
                <select
                  value={studentSection}
                  onChange={(e) => setStudentSection(e.target.value)}
                  className="w-full px-2.5 py-2 bg-slate-950 border border-slate-700 rounded-lg text-cyan-200 font-bold"
                >
                  {['A', 'B', 'C', 'D'].map((sec) => (
                    <option key={sec} value={sec}>Sec {sec}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">USN Prefix</label>
                <input
                  type="text"
                  value={studentUsnPrefix}
                  onChange={(e) => setStudentUsnPrefix(e.target.value.toUpperCase())}
                  className="w-full px-2.5 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white uppercase"
                />
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-950/80 border border-cyan-500/30 space-y-3">
              <label className="flex flex-col items-center justify-center border-2 border-dashed border-cyan-500/40 hover:border-cyan-400 rounded-xl p-4 bg-slate-900/50 cursor-pointer text-center transition-all">
                {isParsing ? <Loader2 className="w-6 h-6 text-cyan-400 animate-spin mb-1" /> : <FileSpreadsheet className="w-6 h-6 text-cyan-400 mb-1" />}
                <span className="text-white font-bold">
                  {uploadedFileName ? `Selected: ${uploadedFileName}` : 'Upload Excel / CSV / Word Student List'}
                </span>
                <input type="file" accept=".xlsx,.xls,.csv,.docx,.txt" onChange={handleStudentFileUpload} className="hidden" />
              </label>

              <textarea
                rows={4}
                value={rawPaste}
                onChange={(e) => setRawPaste(e.target.value)}
                placeholder={'Paste raw student list:\n1. Ananya Rao, ananya@gmail.com, 9845012345\n2. Rahul Verma, rahul@gmail.com, 9845098765'}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-slate-200 text-[11px]"
              />
              <button
                type="button"
                onClick={handleParseStudentPaste}
                className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 font-bold border border-cyan-500/30"
              >
                Parse &amp; Generate Student Credentials
              </button>
            </div>

            <form onSubmit={handleAddSingleStudentAdmin} className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2.5">
              <div className="font-bold text-slate-200 uppercase text-[11px]">Or Enroll Single Student Directly</div>
              <input
                type="text"
                required
                value={singleName}
                onChange={(e) => setSingleName(e.target.value)}
                placeholder="Student Full Name"
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={singleStudentUsn}
                  onChange={(e) => setSingleStudentUsn(e.target.value.toUpperCase())}
                  placeholder="USN (Optional)"
                  className="px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-cyan-300 uppercase"
                />
                <input
                  type="text"
                  value={singlePhone}
                  onChange={(e) => setSinglePhone(e.target.value)}
                  placeholder="Contact Number"
                  className="px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-slate-200"
                />
              </div>
              <input
                type="email"
                value={singleEmail}
                onChange={(e) => setSingleEmail(e.target.value)}
                placeholder="Personal Email (Optional)"
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-slate-200"
              />
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-slate-950 font-black disabled:opacity-50"
              >
                {isSubmitting ? 'CREATING AUTH ACCOUNT...' : 'CREATE STUDENT IN SUPABASE AUTH'}
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-4">
            {stagedStudents.length > 0 && (
              <div className="cyber-glass rounded-2xl border border-emerald-500/40 p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-sm font-bold text-emerald-300">
                    Staged Students ({stagedStudents.length}) — Ready for Supabase Auth
                  </div>
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={handleEnrollStagedStudentsAdmin}
                    className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black disabled:opacity-50"
                  >
                    {isSubmitting ? 'CREATING ACCOUNTS...' : `CREATE ${stagedStudents.length} STUDENT LOGINS`}
                  </button>
                </div>
                <div className="max-h-60 overflow-y-auto rounded-xl border border-slate-800">
                  <table className="w-full text-left text-[11px]">
                    <thead className="bg-slate-950 text-slate-400 uppercase font-bold sticky top-0">
                      <tr>
                        <th className="p-2">USN</th>
                        <th className="p-2">Name</th>
                        <th className="p-2">Generated Email</th>
                        <th className="p-2">Temp Password</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {stagedStudents.map((s) => (
                        <tr key={s.id}>
                          <td className="p-2 text-cyan-300 font-bold">{s.usn}</td>
                          <td className="p-2 text-white">{s.full_name}</td>
                          <td className="p-2 text-emerald-300">{s.generated_email}</td>
                          <td className="p-2 text-amber-300 font-bold">{s.generated_password}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {oneTimeStudentCreds.length > 0 && (
              <div className="cyber-glass rounded-2xl border border-emerald-500/40 p-5 bg-emerald-950/20 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-bold text-emerald-300">
                    One-Time Student Credentials Created ({oneTimeStudentCreds.length})
                  </div>
                  <div className="text-[11px] text-slate-300">
                    Export now — temporary passwords are not stored in the database.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    exportCredentialsCsv({
                      students: oneTimeStudentCreds,
                      filename: `${activeDept?.code || 'DEPT'}_Student_OneTime_Credentials.csv`,
                    })
                  }
                  className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-emerald-500 text-slate-950 text-xs font-black"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export One-Time CSV</span>
                </button>
              </div>
            )}

            <div className="cyber-glass rounded-2xl border border-slate-800 p-6 space-y-3">
              <h2 className="text-base font-bold text-white">
                {activeDept?.code} Enrolled Students ({deptStudents.length})
              </h2>
              <div className="max-h-[460px] overflow-y-auto rounded-xl border border-slate-800">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-950 text-[10px] uppercase font-bold text-slate-400 sticky top-0">
                    <tr>
                      <th className="px-3 py-2.5">Student &amp; USN</th>
                      <th className="px-3 py-2.5">Sem / Sec</th>
                      <th className="px-3 py-2.5">Login Email</th>
                      <th className="px-3 py-2.5">Auth Status</th>
                    </tr>
                  </thead>
                    <tbody className="divide-y divide-slate-800/80">
                    {deptStudents.map((st) => {
                      const tempStud = oneTimeStudentCreds.find((c) => c.id === st.id);
                      return (
                      <tr key={st.id} className="hover:bg-slate-900/50">
                        <td className="px-3 py-2">
                          <div className="font-bold text-white">{st.full_name}</div>
                          <div className="text-[10px] text-cyan-400">{st.usn || '—'}</div>
                        </td>
                        <td className="px-3 py-2">Sem {st.semester || '7'} • {st.section || 'A'}</td>
                        <td className="px-3 py-2 text-emerald-300">{st.email}</td>
                        <td className="px-3 py-2">
                          <div className="flex items-center justify-between gap-2">
                            {tempStud?.temporary_password ? (
                              <span className="px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-500/40 text-[10px] font-bold">
                                {tempStud.temporary_password}
                              </span>
                            ) : (
                              <span className="text-[10px] text-emerald-300">
                                {st.user_id ? 'Supabase Auth' : 'Legacy Unlinked'}
                              </span>
                            )}
                            {st.user_id && (
                              <button
                                type="button"
                                disabled={isSubmitting}
                                onClick={() => handleResetUserPassword(st, 'student')}
                                className="px-2 py-0.5 rounded bg-slate-800 hover:bg-amber-950 text-amber-300 border border-amber-500/30 text-[10px] font-bold disabled:opacity-50"
                                title="Issue a new one-time temporary password in Supabase Auth"
                              >
                                Reset PWD
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      ) : (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Staff Credential Generator */}
        <div className="lg:col-span-5 cyber-glass rounded-2xl border border-amber-500/30 p-6 space-y-5 text-xs h-fit">
          <div className="flex items-center space-x-2 font-bold uppercase tracking-wider text-amber-300 border-b border-slate-800 pb-3">
            <KeyRound className="w-4 h-4 text-amber-400" />
            <span>Step 1: Generate Staff Credentials ({activeDept?.code})</span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-950/80 border border-amber-500/30 space-y-3">
            <div className="flex items-center space-x-2 font-bold text-amber-300 uppercase text-[11px]">
              <UploadCloud className="w-4 h-4" />
              <span>Upload Teaching Staff List (Excel / CSV / Word)</span>
            </div>

            <label className="flex flex-col items-center justify-center border-2 border-dashed border-amber-500/40 hover:border-amber-400 rounded-xl p-4 bg-slate-900/50 cursor-pointer text-center transition-all">
              {isParsing ? (
                <Loader2 className="w-6 h-6 text-amber-400 animate-spin mb-1" />
              ) : (
                <FileSpreadsheet className="w-6 h-6 text-amber-400 mb-1" />
              )}
              <span className="font-bold text-slate-100">
                {isParsing
                  ? 'Parsing Staff List...'
                  : uploadedFileName
                  ? `Loaded: ${uploadedFileName}`
                  : 'Upload Staff Excel, CSV, or Word (.docx)'}
              </span>
              <span className="text-[10px] text-slate-500 mt-1">
                Columns: Staff Name, Email ID, Contact Number, Designation
              </span>
              <input
                type="file"
                accept=".xlsx,.xls,.ods,.csv,.tsv,.docx,.doc,.txt"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>

            <label className="flex items-center space-x-2 text-[11px] text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={preferUploadedEmail}
                onChange={(e) => setPreferUploadedEmail(e.target.checked)}
                className="rounded border-slate-600 bg-slate-900 text-amber-500"
              />
              <span>Keep uploaded email if valid (default creates @pesce.ac.in IDs)</span>
            </label>

            {parseNotice && (
              <div className="p-2.5 rounded-xl bg-amber-950/50 border border-amber-500/30 text-[11px] text-amber-200">
                {parseNotice}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-slate-400 uppercase">
                Or Paste Raw Teaching Staff List (1 per line)
              </label>
              <textarea
                rows={3}
                value={rawPaste}
                onChange={(e) => setRawPaste(e.target.value)}
                placeholder={`Dr. M. C. Padma, padma@gmail.com, 9876543210, Professor\nProf. Soundarya R V, soundarya@gmail.com, 9845012345, Assistant Professor`}
                className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-xl text-[11px] text-slate-200"
              />
              <button
                type="button"
                onClick={handleParsePaste}
                className="w-full py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs"
              >
                GENERATE STAFF EMAILS &amp; PASSWORDS
              </button>
            </div>
          </div>

          {/* Individual Staff Add */}
          <form onSubmit={handleAddSingleStaff} className="space-y-2.5 pt-2 border-t border-slate-800">
            <div className="font-bold text-slate-300 uppercase text-[11px] flex items-center space-x-1.5">
              <UserPlus className="w-3.5 h-3.5 text-amber-400" />
              <span>Or Add Individual Faculty to {activeDept?.code}</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                value={singleName}
                onChange={(e) => setSingleName(e.target.value)}
                placeholder="Faculty Full Name *"
                className="px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white"
              />
              <input
                type="text"
                value={singleDesignation}
                onChange={(e) => setSingleDesignation(e.target.value)}
                placeholder="Designation"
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
              className="w-full py-2 rounded-xl bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-amber-300 border border-amber-500/40 font-black transition-all"
            >
              Add Staff &amp; Generate Credentials
            </button>
          </form>
        </div>

        {/* Right: Staged Staff Preview + Department Staff Roster & HOD Appointment */}
        <div className="lg:col-span-7 space-y-5">
          {stagedStaff.length > 0 && (
            <div className="cyber-glass rounded-2xl border border-cyan-500/40 p-5 space-y-4 shadow-[0_0_25px_rgba(6,182,212,0.15)]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div>
                  <h3 className="text-sm font-black text-cyan-300">
                    Review Generated {activeDept?.code} Teaching Staff ({stagedStaff.length})
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Edit any name, designation, email, or password before saving to the department.
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setStagedStaff([])}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs font-bold"
                  >
                    Clear
                  </button>
                  <button
                    type="button"
                    onClick={handleActivateStagedStaff}
                    className="px-4 py-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-emerald-500 text-slate-950 text-xs font-black"
                  >
                    SAVE {stagedStaff.length} STAFF TO {activeDept?.code}
                  </button>
                </div>
              </div>

              <div className="max-h-64 overflow-y-auto rounded-xl border border-slate-800">
                <table className="w-full text-left text-[11px] text-slate-200">
                  <thead className="bg-slate-950 text-[10px] uppercase text-slate-400 sticky top-0">
                    <tr>
                      <th className="px-2.5 py-2">Staff Name</th>
                      <th className="px-2.5 py-2">Designation</th>
                      <th className="px-2.5 py-2">Generated Login Email</th>
                      <th className="px-2.5 py-2">Password</th>
                      <th className="px-2 py-2"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {stagedStaff.map((row, idx) => (
                      <tr key={row.id}>
                        <td className="px-2 py-1.5">
                          <input
                            type="text"
                            value={row.full_name}
                            onChange={(e) => {
                              const next = [...stagedStaff];
                              next[idx] = { ...row, full_name: e.target.value };
                              setStagedStaff(next);
                            }}
                            className="w-36 px-2 py-1 bg-slate-950 border border-slate-800 rounded text-white font-semibold"
                          />
                        </td>
                        <td className="px-2 py-1.5">
                          <input
                            type="text"
                            value={row.designation}
                            onChange={(e) => {
                              const next = [...stagedStaff];
                              next[idx] = { ...row, designation: e.target.value };
                              setStagedStaff(next);
                            }}
                            className="w-32 px-2 py-1 bg-slate-950 border border-slate-800 rounded text-slate-300"
                          />
                        </td>
                        <td className="px-2 py-1.5">
                          <input
                            type="text"
                            value={row.generated_email}
                            onChange={(e) => {
                              const next = [...stagedStaff];
                              next[idx] = { ...row, generated_email: e.target.value.toLowerCase() };
                              setStagedStaff(next);
                            }}
                            className="w-44 px-2 py-1 bg-slate-950 border border-slate-800 rounded text-emerald-300 font-semibold"
                          />
                        </td>
                        <td className="px-2 py-1.5">
                          <input
                            type="text"
                            value={row.generated_password}
                            onChange={(e) => {
                              const next = [...stagedStaff];
                              next[idx] = { ...row, generated_password: e.target.value };
                              setStagedStaff(next);
                            }}
                            className="w-28 px-2 py-1 bg-slate-950 border border-slate-800 rounded text-amber-300 font-bold"
                          />
                        </td>
                        <td className="px-2 py-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setStagedStaff((prev) => prev.filter((r) => r.id !== row.id))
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

          {/* One-Time Temporary Passwords Panel (In-Memory Only) */}
          {oneTimeCredentials.length > 0 && (
            <div className="cyber-glass rounded-2xl border border-emerald-500/40 p-5 space-y-3 bg-emerald-950/20">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-500/20 pb-2">
                <div>
                  <h3 className="text-sm font-bold text-emerald-300 flex items-center space-x-2">
                    <KeyRound className="w-4 h-4" />
                    <span>One-Time Credentials Created ({oneTimeCredentials.length})</span>
                  </h3>
                  <p className="text-[11px] text-slate-300">
                    Passwords are NOT saved in the database or browser storage. Export or copy them now before leaving or refreshing.
                  </p>
                </div>
                <div className="flex items-center space-x-2 text-xs">
                  <button
                    type="button"
                    onClick={() =>
                      exportStaffCredentialsCsv({
                        staff: oneTimeCredentials,
                        filename: `${activeDept?.code || 'DEPT'}_OneTime_Staff_Credentials.csv`,
                      })
                    }
                    className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export One-Time CSV</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setOneTimeCredentials([])}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 font-bold"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Department HOD Status & Credentials Table */}
          <div className="cyber-glass rounded-2xl border border-slate-800 p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <h2 className="text-base font-bold text-white flex items-center space-x-2">
                  <Award className="w-5 h-5 text-purple-400" />
                  <span>
                    Step 2: {activeDept?.code} Faculty &amp; HOD Finalization ({deptStaff.length})
                  </span>
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  {activeDept?.name}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                {oneTimeCredentials.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowPasswords((v) => !v)}
                    className="inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 font-bold"
                  >
                    {showPasswords ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{showPasswords ? 'Hide Temp Passwords' : 'Show Temp Passwords'}</span>
                  </button>
                )}
                {deptStaff.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      exportStaffCredentialsCsv({
                        staff: deptStaff.map((s) => ({
                          ...s,
                          temporary_password: oneTimeCredentials.find((c) => c.id === s.id)?.temporary_password,
                        })),
                        filename: `${activeDept?.code || 'DEPT'}_Staff_HOD_Directory.csv`,
                      })
                    }
                    className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 border border-emerald-500/40 font-bold"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download CSV</span>
                  </button>
                )}
              </div>
            </div>

            {/* HOD Finalization Status Banner */}
            {deptStaff.length > 0 && (
              finalizedHod ? (
                <div className="p-3.5 rounded-2xl bg-emerald-950/40 border border-emerald-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="flex items-start space-x-2.5">
                    <Unlock className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold text-emerald-200">
                        HOD Finalized: {finalizedHod.full_name} ({finalizedHod.email})
                      </div>
                      <p className="text-emerald-300/80 text-[11px]">
                        All teaching staff credentials in {activeDept?.code} are unlocked and active for login.
                      </p>
                    </div>
                  </div>
                  {pendingCount > 0 && (
                    <button
                      type="button"
                      onClick={handleReleaseAllPendingTeachers}
                      className="px-3 py-1.5 rounded-xl bg-emerald-500 text-slate-950 font-black flex-shrink-0"
                    >
                      Activate {pendingCount} Pending
                    </button>
                  )}
                </div>
              ) : (
                <div className="p-3.5 rounded-2xl bg-amber-950/40 border border-amber-500/40 flex items-start space-x-2.5 text-xs">
                  <Lock className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-amber-200">
                      HOD Not Finalized Yet for {activeDept?.code}
                    </div>
                    <p className="text-amber-300/80 text-[11px]">
                      Teachers below remain locked (<span className="text-white font-semibold">Pending HOD</span>) until you click <strong className="text-purple-300">Make HOD</strong> on a department staff member.
                    </p>
                  </div>
                </div>
              )
            )}

            {deptStaff.length === 0 ? (
              <div className="p-8 rounded-2xl bg-slate-950/60 border border-slate-800 text-center text-xs text-slate-400">
                No teaching staff provisioned for {activeDept?.code} yet. Upload or paste your staff list on the left to generate Email IDs &amp; Passwords.
              </div>
            ) : (
              <div className="max-h-[520px] overflow-y-auto rounded-xl border border-slate-800">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-950 text-[10px] uppercase font-bold text-slate-400 sticky top-0">
                    <tr>
                      <th className="px-3 py-2.5">Staff &amp; Role</th>
                      <th className="px-3 py-2.5">Login Email ID</th>
                      <th className="px-3 py-2.5">Password</th>
                      <th className="px-3 py-2.5">Access</th>
                      <th className="px-3 py-2.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {deptStaff.map((staff) => {
                      const isHod = staff.role === 'hod';
                      const isReleased = staff.credentials_released !== false;
                      return (
                        <tr
                          key={staff.id}
                          className={isHod ? 'bg-purple-950/20' : 'hover:bg-slate-900/50'}
                        >
                          <td className="px-3 py-2.5">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-bold text-white">{staff.full_name}</span>
                              {isHod ? (
                                <span className="px-2 py-0.5 rounded-full bg-purple-950 text-purple-300 border border-purple-400/50 text-[9px] font-black">
                                  ★ FINALIZED HOD
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded-full bg-indigo-950 text-indigo-300 border border-indigo-500/30 text-[9px] font-bold">
                                  FACULTY
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] text-slate-400 mt-0.5">
                              {staff.designation || 'Faculty'}
                              {staff.phone ? ` • Ph: ${staff.phone}` : ''}
                            </div>
                          </td>
                          <td className="px-3 py-2.5">
                            <div className="text-cyan-300 font-semibold">{staff.email}</div>
                            {staff.personal_email && staff.personal_email !== staff.email && (
                              <div className="text-[10px] text-slate-500">Personal: {staff.personal_email}</div>
                            )}
                          </td>
                          <td className="px-3 py-2.5 font-mono">
                            {(() => {
                              const temp = oneTimeCredentials.find(
                                (c) => c.id === staff.id || c.email === staff.email
                              )?.temporary_password;
                              if (temp) {
                                return (
                                  <span className="px-2 py-0.5 rounded bg-amber-950/60 border border-amber-500/30 text-amber-300 font-bold text-[11px]">
                                    {showPasswords ? temp : '••••••••'}
                                  </span>
                                );
                              }
                              return (
                                <span className="text-[10px] text-emerald-300/80">
                                  {staff.user_id ? 'Supabase Auth' : 'Legacy Unlinked'}
                                </span>
                              );
                            })()}
                          </td>
                          <td className="px-3 py-2.5">
                            {isReleased ? (
                              <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-500/40 text-[10px] font-bold">
                                <Unlock className="w-3 h-3" />
                                <span>Active</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-amber-950 text-amber-300 border border-amber-500/40 text-[10px] font-bold">
                                <Lock className="w-3 h-3" />
                                <span>Pending HOD</span>
                              </span>
                            )}
                          </td>
                          <td className="px-3 py-2.5 text-right">
                            <div className="inline-flex items-center space-x-1.5">
                              {!isHod && (
                                <button
                                  type="button"
                                  disabled={isSubmitting}
                                  onClick={() => handleFinalizeAsHod(staff)}
                                  className="px-2.5 py-1 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-[10px] font-black shadow-[0_0_10px_rgba(168,85,247,0.3)] disabled:opacity-50"
                                  title="Appoint as Department HOD and unlock all teachers' credentials"
                                >
                                  Make HOD
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleCopyCredentials(staff)}
                                className="px-2 py-1 rounded bg-slate-800 hover:bg-cyan-950 text-cyan-300 text-[10px] font-bold"
                                title="Copy credentials"
                              >
                                {copiedId === staff.id ? 'Copied' : 'Copy'}
                              </button>
                              {staff.user_id && (
                                <button
                                  type="button"
                                  disabled={isSubmitting}
                                  onClick={() => handleResetUserPassword(staff, 'staff')}
                                  className="px-2 py-1 rounded bg-slate-800 hover:bg-amber-950 text-amber-300 border border-amber-500/30 text-[10px] font-bold disabled:opacity-40"
                                  title="Issue a new one-time password in Supabase Auth"
                                >
                                  Reset PWD
                                </button>
                              )}
                              <button
                                type="button"
                                disabled={isSubmitting}
                                onClick={() => handleDeleteStaffMember(staff)}
                                className="p-1 text-slate-500 hover:text-rose-400 disabled:opacity-40"
                                title="Delete staff member from Auth and database"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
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
