import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { ResearchPaper, FacultyAcademicLinks } from '../types';
import { ALL_SEMESTERS } from '../lib/semesterUtils';
import {
  User,
  Shield,
  GraduationCap,
  Building,
  Save,
  Check,
  Award,
  FileText,
  Upload,
  BookOpen,
  Plus,
  Trash2,
  ExternalLink,
  Download,
  Briefcase,
  Globe,
  MapPin,
  Sparkles,
  Eye,
  Edit3,
  AlertCircle,
  X,
} from 'lucide-react';

const MAX_INLINE_FILE_BYTES = 1.5 * 1024 * 1024; // 1.5 MB limit for inline browser/Supabase storage

export const ProfilePage: React.FC = () => {
  const { user, updateProfile } = useAuth();

  const isFacultyProfile = user?.role === 'teacher' || user?.role === 'hod';

  // Core Identity state
  const [fullName, setFullName] = useState<string>(user?.full_name || '');
  const [semester, setSemester] = useState<string>(user?.semester || '7');
  const [section, setSection] = useState<string>(user?.section || 'A');
  const [usn, setUsn] = useState<string>(user?.usn || '');

  // Faculty / HOD Academic Portfolio state
  const [designation, setDesignation] = useState<string>(
    user?.designation || (user?.role === 'hod' ? 'Professor & Head of Department' : 'Assistant Professor')
  );
  const [qualification, setQualification] = useState<string>(user?.qualification || '');
  const [experienceYears, setExperienceYears] = useState<string>(
    user?.experience_years !== undefined ? String(user.experience_years) : ''
  );
  const [officeLocation, setOfficeLocation] = useState<string>(user?.office_location || '');
  const [bio, setBio] = useState<string>(user?.bio || '');

  // Specializations / Research Areas
  const [specializations, setSpecializations] = useState<string[]>(user?.specialization || []);
  const [newSpecInput, setNewSpecInput] = useState<string>('');

  // Resume / CV
  const [resumeFilename, setResumeFilename] = useState<string>(user?.resume_filename || '');
  const [resumeUrl, setResumeUrl] = useState<string>(user?.resume_url || '');
  const [resumeSummary, setResumeSummary] = useState<string>(user?.resume_summary || '');

  // Research Papers
  const [researchPapers, setResearchPapers] = useState<ResearchPaper[]>(user?.research_papers || []);
  const [showAddPaperForm, setShowAddPaperForm] = useState<boolean>(false);
  const [paperTitle, setPaperTitle] = useState<string>('');
  const [paperVenue, setPaperVenue] = useState<string>('');
  const [paperYear, setPaperYear] = useState<string>(String(new Date().getFullYear()));
  const [paperCoAuthors, setPaperCoAuthors] = useState<string>('');
  const [paperDoiUrl, setPaperDoiUrl] = useState<string>('');
  const [paperAbstract, setPaperAbstract] = useState<string>('');
  const [paperFileName, setPaperFileName] = useState<string>('');
  const [paperFileUrl, setPaperFileUrl] = useState<string>('');

  // Academic Links
  const [academicLinks, setAcademicLinks] = useState<FacultyAcademicLinks>(user?.academic_links || {});

  // UI feedback & preview mode
  const [isPreviewMode, setIsPreviewMode] = useState<boolean>(false);
  const [isSaved, setIsSaved] = useState<boolean>(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    setFullName(user.full_name || '');
    setSemester(user.semester || '7');
    setSection(user.section || 'A');
    setUsn(user.usn || '');
    setDesignation(
      user.designation || (user.role === 'hod' ? 'Professor & Head of Department' : 'Assistant Professor')
    );
    setQualification(user.qualification || '');
    setExperienceYears(user.experience_years !== undefined ? String(user.experience_years) : '');
    setOfficeLocation(user.office_location || '');
    setBio(user.bio || '');
    setSpecializations(user.specialization || []);
    setResumeFilename(user.resume_filename || '');
    setResumeUrl(user.resume_url || '');
    setResumeSummary(user.resume_summary || '');
    setResearchPapers(user.research_papers || []);
    setAcademicLinks(user.academic_links || {});
  }, [user?.id]);

  if (!user) return null;

  const commitFacultyUpdates = (overrides?: Partial<typeof user>) => {
    const parsedExp = experienceYears.trim() !== '' ? Number(experienceYears) : undefined;
    updateProfile({
      full_name: fullName.trim() || user.full_name,
      semester: user.role === 'student' ? semester : undefined,
      section: user.role === 'student' ? section.toUpperCase() : undefined,
      usn: user.role === 'student' && usn.trim() ? usn.trim().toUpperCase() : undefined,
      ...(isFacultyProfile
        ? {
            designation: designation.trim() || undefined,
            qualification: qualification.trim() || undefined,
            experience_years: parsedExp !== undefined && !isNaN(parsedExp) ? parsedExp : undefined,
            office_location: officeLocation.trim() || undefined,
            bio: bio.trim() || undefined,
            specialization: specializations,
            resume_filename: resumeFilename.trim() || undefined,
            resume_url: resumeUrl.trim() || undefined,
            resume_summary: resumeSummary.trim() || undefined,
            research_papers: researchPapers,
            academic_links: academicLinks,
          }
        : {}),
      ...overrides,
    });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2500);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setUploadError(null);
    commitFacultyUpdates();
  };

  const handleResumeUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);

    if (file.size > MAX_INLINE_FILE_BYTES) {
      setUploadError(
        `Resume file "${file.name}" exceeds 1.5 MB. Please upload a smaller PDF/DOC or paste an external Google Drive / portfolio Resume URL below.`
      );
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = typeof ev.target?.result === 'string' ? ev.target.result : '';
      if (dataUrl) {
        setResumeFilename(file.name);
        setResumeUrl(dataUrl);
      }
    };
    reader.readAsDataURL(file);
  };

  const handlePaperFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);

    if (file.size > MAX_INLINE_FILE_BYTES) {
      setUploadError(
        `Paper PDF "${file.name}" exceeds 1.5 MB. Please paste the DOI / IEEE / arXiv / Drive link instead.`
      );
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = typeof ev.target?.result === 'string' ? ev.target.result : '';
      if (dataUrl) {
        setPaperFileName(file.name);
        setPaperFileUrl(dataUrl);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddSpecialization = () => {
    const trimmed = newSpecInput.trim();
    if (!trimmed) return;
    if (!specializations.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      setSpecializations([...specializations, trimmed]);
    }
    setNewSpecInput('');
  };

  const handleRemoveSpecialization = (item: string) => {
    setSpecializations(specializations.filter((s) => s !== item));
  };

  const handleAddPaper = () => {
    if (!paperTitle.trim() || !paperVenue.trim()) {
      setUploadError('Please enter at least the Paper Title and Journal / Conference name.');
      return;
    }
    setUploadError(null);

    const newPaper: ResearchPaper = {
      id: `paper-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      title: paperTitle.trim(),
      journal_or_conference: paperVenue.trim(),
      year: paperYear.trim() || String(new Date().getFullYear()),
      co_authors: paperCoAuthors.trim() || undefined,
      doi_or_url: paperDoiUrl.trim() || undefined,
      abstract_summary: paperAbstract.trim() || undefined,
      file_name: paperFileName || undefined,
      file_url: paperFileUrl || undefined,
    };

    const nextPapers = [newPaper, ...researchPapers];
    setResearchPapers(nextPapers);

    // Persist immediately so newly added paper is never lost
    commitFacultyUpdates({ research_papers: nextPapers });

    // Reset form
    setPaperTitle('');
    setPaperVenue('');
    setPaperYear(String(new Date().getFullYear()));
    setPaperCoAuthors('');
    setPaperDoiUrl('');
    setPaperAbstract('');
    setPaperFileName('');
    setPaperFileUrl('');
    setShowAddPaperForm(false);
  };

  const handleDeletePaper = (paperId: string) => {
    const nextPapers = researchPapers.filter((p) => p.id !== paperId);
    setResearchPapers(nextPapers);
    commitFacultyUpdates({ research_papers: nextPapers });
  };

  const getSafeHref = (url?: string): string | undefined => {
    if (!url) return undefined;
    const trimmed = url.trim();
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('data:')) {
      return trimmed;
    }
    return `https://${trimmed}`;
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-16 font-mono">
      {/* Header */}
      <div className="cyber-glass rounded-2xl border border-cyan-500/20 p-6 shadow-[0_0_30px_rgba(6,182,212,0.1)] relative overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-0.5 bg-gradient-to-r from-cyan-500 via-indigo-500 to-purple-500"></div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3.5">
            <div className="p-3 bg-cyan-950/80 border border-cyan-500/40 text-cyan-400 rounded-2xl shadow-[0_0_15px_rgba(6,182,212,0.3)]">
              {isFacultyProfile ? <Briefcase className="w-6 h-6" /> : <User className="w-6 h-6" />}
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-100 tracking-tight">
                {isFacultyProfile
                  ? 'FACULTY PORTFOLIO, RESUME & RESEARCH PROFILE'
                  : 'OPERATOR IDENTITY & CREDENTIAL REGISTRY'}
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">
                {isFacultyProfile
                  ? 'Manage your academic introduction, curriculum vitae / resume, and published research papers.'
                  : 'Role-based identity separate from authentication credentials.'}
              </p>
            </div>
          </div>

          {isFacultyProfile && (
            <button
              type="button"
              onClick={() => setIsPreviewMode((prev) => !prev)}
              className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-cyan-500/40 text-xs font-bold transition-all self-start sm:self-center"
            >
              {isPreviewMode ? (
                <>
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>EDIT PORTFOLIO</span>
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5" />
                  <span>PREVIEW FACULTY BIO</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {uploadError && (
        <div className="p-3.5 bg-rose-950/70 border border-rose-500/40 rounded-xl text-xs text-rose-200 flex items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
            <span>{uploadError}</span>
          </div>
          <button type="button" onClick={() => setUploadError(null)} className="text-rose-300 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Faculty Public Portfolio Preview View */}
      {isFacultyProfile && isPreviewMode ? (
        <div className="space-y-6">
          {/* Showcase Card */}
          <div className="cyber-glass rounded-3xl border border-indigo-500/30 p-6 sm:p-8 shadow-[0_0_35px_rgba(99,102,241,0.15)] space-y-6 relative overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-800 pb-6">
              <div className="flex items-start space-x-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-600 to-cyan-500 flex items-center justify-center text-white font-black text-xl shadow-[0_0_20px_rgba(99,102,241,0.4)] flex-shrink-0">
                  {fullName
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase()}
                </div>
                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-white">{fullName || user.full_name}</h2>
                  <p className="text-sm text-indigo-300 font-bold mt-0.5">
                    {designation || 'Faculty Member'} • {user.department}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 mt-2 text-[11px] text-slate-400">
                    <span>{user.institution}</span>
                    {qualification && (
                      <>
                        <span>•</span>
                        <span className="text-cyan-300 font-semibold">{qualification}</span>
                      </>
                    )}
                    {experienceYears && (
                      <>
                        <span>•</span>
                        <span className="text-emerald-300 font-semibold">{experienceYears}+ Years Experience</span>
                      </>
                    )}
                  </div>
                  {officeLocation && (
                    <div className="flex items-center space-x-1.5 text-[11px] text-slate-400 mt-1.5">
                      <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                      <span>{officeLocation}</span>
                    </div>
                  )}
                </div>
              </div>

              {resumeUrl && (
                <a
                  href={getSafeHref(resumeUrl)}
                  download={resumeUrl.startsWith('data:') ? resumeFilename || 'Faculty_Resume.pdf' : undefined}
                  target={resumeUrl.startsWith('data:') ? undefined : '_blank'}
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-xs shadow-[0_0_18px_rgba(16,185,129,0.3)] flex-shrink-0"
                >
                  <Download className="w-4 h-4" />
                  <span>{resumeUrl.startsWith('data:') ? 'DOWNLOAD RESUME / CV' : 'VIEW RESUME / CV'}</span>
                </a>
              )}
            </div>

            {/* Introduction */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-widest text-cyan-400 flex items-center space-x-2">
                <Sparkles className="w-4 h-4" />
                <span>ABOUT &amp; ACADEMIC INTRODUCTION</span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed whitespace-pre-line">
                {bio.trim() ||
                  'No faculty introduction added yet. Switch to Edit Portfolio to introduce your teaching philosophy, domain expertise, and research focus.'}
              </p>
            </div>

            {/* Specializations */}
            {specializations.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-widest text-indigo-400">
                  RESEARCH &amp; TEACHING SPECIALIZATIONS
                </h3>
                <div className="flex flex-wrap gap-2">
                  {specializations.map((spec) => (
                    <span
                      key={spec}
                      className="px-3 py-1 rounded-full bg-indigo-950/80 border border-indigo-500/40 text-indigo-200 text-xs font-semibold"
                    >
                      {spec}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Resume Highlights */}
            {(resumeFilename || resumeSummary.trim()) && (
              <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-emerald-400 uppercase tracking-wider flex items-center space-x-1.5">
                    <FileText className="w-4 h-4" />
                    <span>CURRICULUM VITAE / RESUME HIGHLIGHTS</span>
                  </span>
                  {resumeFilename && <span className="text-[11px] text-slate-400">{resumeFilename}</span>}
                </div>
                {resumeSummary.trim() && (
                  <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">{resumeSummary}</p>
                )}
              </div>
            )}

            {/* Research Papers */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-widest text-purple-400 flex items-center space-x-2">
                <BookOpen className="w-4 h-4" />
                <span>PUBLISHED RESEARCH PAPERS ({researchPapers.length})</span>
              </h3>

              {researchPapers.length === 0 ? (
                <p className="text-xs text-slate-400 italic">No research papers published in this portfolio yet.</p>
              ) : (
                <div className="space-y-3">
                  {researchPapers.map((paper, idx) => (
                    <div
                      key={paper.id}
                      className="p-4 rounded-2xl bg-slate-950/80 border border-purple-500/25 space-y-1.5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <h4 className="text-xs sm:text-sm font-bold text-white">
                          [{idx + 1}] {paper.title}
                        </h4>
                        <span className="px-2 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-500/40 text-[10px] font-bold flex-shrink-0">
                          {paper.year}
                        </span>
                      </div>
                      <p className="text-[11px] text-cyan-300 font-semibold">{paper.journal_or_conference}</p>
                      {paper.co_authors && (
                        <p className="text-[11px] text-slate-400">Co-Authors: {paper.co_authors}</p>
                      )}
                      {paper.abstract_summary && (
                        <p className="text-xs text-slate-300 leading-relaxed pt-1">{paper.abstract_summary}</p>
                      )}
                      <div className="flex flex-wrap gap-3 pt-1.5 text-[11px]">
                        {paper.doi_or_url && (
                          <a
                            href={getSafeHref(paper.doi_or_url)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center space-x-1 text-cyan-400 hover:text-cyan-300 underline"
                          >
                            <ExternalLink className="w-3 h-3" />
                            <span>View Publication / DOI</span>
                          </a>
                        )}
                        {paper.file_url && (
                          <a
                            href={paper.file_url}
                            download={paper.file_name || 'Research_Paper.pdf'}
                            className="inline-flex items-center space-x-1 text-emerald-400 hover:text-emerald-300 underline"
                          >
                            <Download className="w-3 h-3" />
                            <span>Download Manuscript ({paper.file_name || 'PDF'})</span>
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* External Academic Profiles */}
            {Object.values(academicLinks).some((v) => v && v.trim()) && (
              <div className="pt-4 border-t border-slate-800 flex flex-wrap gap-2.5">
                {academicLinks.google_scholar && (
                  <a
                    href={getSafeHref(academicLinks.google_scholar)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-cyan-300 hover:border-cyan-400"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>Google Scholar</span>
                  </a>
                )}
                {academicLinks.orcid && (
                  <a
                    href={getSafeHref(academicLinks.orcid)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-emerald-300 hover:border-emerald-400"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>ORCID</span>
                  </a>
                )}
                {academicLinks.linkedin && (
                  <a
                    href={getSafeHref(academicLinks.linkedin)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-blue-300 hover:border-blue-400"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>LinkedIn</span>
                  </a>
                )}
                {academicLinks.github && (
                  <a
                    href={getSafeHref(academicLinks.github)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-200 hover:border-slate-400"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>GitHub</span>
                  </a>
                )}
                {academicLinks.personal_website && (
                  <a
                    href={getSafeHref(academicLinks.personal_website)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-purple-300 hover:border-purple-400"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>Faculty Website</span>
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Edit Form View */
        <form onSubmit={handleSave} className="space-y-6 text-xs">
          {/* 1. Core Identity Section */}
          <div className="cyber-glass rounded-2xl border border-cyan-500/20 p-6 shadow-sm space-y-5">
            <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-cyan-400 border-b border-slate-800 pb-3">
              <User className="w-4 h-4" />
              <span>1. Core Academic Identity</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="font-bold text-slate-300 uppercase tracking-wider block mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700/80 rounded-lg text-cyan-200 font-semibold focus:ring-1 focus:ring-cyan-400"
                />
              </div>

              <div>
                <label className="font-bold text-slate-300 uppercase tracking-wider block mb-1">
                  Institutional Email Address
                </label>
                <input
                  type="text"
                  disabled
                  value={user.email}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-400 font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="font-bold text-slate-300 uppercase tracking-wider block mb-1">
                  Assigned Role
                </label>
                <div className="flex items-center space-x-2 px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-cyan-300 font-bold capitalize">
                  {user.role === 'admin' ? (
                    <Building className="w-4 h-4 text-amber-400" />
                  ) : user.role === 'hod' ? (
                    <Award className="w-4 h-4 text-purple-400" />
                  ) : user.role === 'teacher' ? (
                    <Shield className="w-4 h-4 text-indigo-400" />
                  ) : (
                    <GraduationCap className="w-4 h-4 text-cyan-400" />
                  )}
                  <span>{user.role === 'hod' ? 'Head of Department (HOD)' : user.role === 'teacher' ? 'Teaching Faculty' : user.role}</span>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-300 uppercase tracking-wider block mb-1">
                  {user.role === 'student' ? 'Academic Semester' : isFacultyProfile ? 'Academic Designation / Title' : 'Scope'}
                </label>
                {user.role === 'student' ? (
                  <select
                    value={semester}
                    onChange={(e) => setSemester(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700/80 rounded-lg font-semibold text-cyan-200 focus:ring-1 focus:ring-cyan-400"
                  >
                    {ALL_SEMESTERS.map((s) => (
                      <option key={s.value} value={s.value} className="bg-slate-950 text-slate-100">
                        {s.label}
                      </option>
                    ))}
                  </select>
                ) : isFacultyProfile ? (
                  <input
                    type="text"
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value)}
                    placeholder="e.g., Associate Professor, Assistant Professor"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700/80 rounded-lg text-cyan-200 font-semibold focus:ring-1 focus:ring-cyan-400"
                  />
                ) : (
                  <input
                    type="text"
                    disabled
                    value="Institutional Administration"
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-400"
                  />
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="font-bold text-slate-300 uppercase tracking-wider block mb-1">
                  Institution
                </label>
                <input
                  type="text"
                  disabled
                  value={user.institution}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-400 font-medium"
                />
              </div>

              <div>
                <label className="font-bold text-slate-300 uppercase tracking-wider block mb-1">
                  Department
                </label>
                <input
                  type="text"
                  disabled
                  value={user.department}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-400 font-medium"
                />
              </div>
            </div>

            {user.role === 'student' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-slate-300 uppercase tracking-wider block mb-1">
                    Assigned Section
                  </label>
                  <select
                    value={section}
                    onChange={(e) => setSection(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700/80 rounded-lg font-semibold text-cyan-200 focus:ring-1 focus:ring-cyan-400"
                  >
                    {['A', 'B', 'C', 'D'].map((sec) => (
                      <option key={sec} value={sec} className="bg-slate-950 text-slate-100">
                        Section {sec}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-300 uppercase tracking-wider block mb-1">
                    University Seat Number (USN / Roll No)
                  </label>
                  <input
                    type="text"
                    value={usn}
                    onChange={(e) => setUsn(e.target.value.toUpperCase())}
                    placeholder="e.g., 4PS22CS001"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700/80 rounded-lg text-cyan-200 font-semibold focus:ring-1 focus:ring-cyan-400 uppercase"
                  />
                </div>
              </div>
            )}

            {isFacultyProfile && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
                <div>
                  <label className="font-bold text-slate-300 uppercase tracking-wider block mb-1">
                    Highest Qualification
                  </label>
                  <input
                    type="text"
                    value={qualification}
                    onChange={(e) => setQualification(e.target.value)}
                    placeholder="e.g., Ph.D. (CSE), M.Tech"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700/80 rounded-lg text-slate-200 focus:ring-1 focus:ring-cyan-400"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-300 uppercase tracking-wider block mb-1">
                    Teaching / Research Experience (Years)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={60}
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(e.target.value)}
                    placeholder="e.g., 10"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700/80 rounded-lg text-slate-200 focus:ring-1 focus:ring-cyan-400"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-300 uppercase tracking-wider block mb-1">
                    Cabin / Office Hours
                  </label>
                  <input
                    type="text"
                    value={officeLocation}
                    onChange={(e) => setOfficeLocation(e.target.value)}
                    placeholder="e.g., CS Block 302 • Mon/Wed 3-5 PM"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700/80 rounded-lg text-slate-200 focus:ring-1 focus:ring-cyan-400"
                  />
                </div>
              </div>
            )}

            <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-slate-500 text-[11px]">
              <span>
                Operator UID: <span className="font-mono text-cyan-400">{user.id}</span>
              </span>
              <span>
                Registered:{' '}
                {new Date(user.created_at).toLocaleDateString([], {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                })}
              </span>
            </div>
          </div>

          {/* Faculty-Only Enhanced Portfolio Sections */}
          {isFacultyProfile && (
            <>
              {/* 2. Faculty Introduction & Specializations */}
              <div className="cyber-glass rounded-2xl border border-indigo-500/25 p-6 shadow-sm space-y-5">
                <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-indigo-400 border-b border-slate-800 pb-3">
                  <Sparkles className="w-4 h-4" />
                  <span>2. Academic Introduction &amp; Research Specializations</span>
                </div>

                <div>
                  <label className="font-bold text-slate-300 uppercase tracking-wider block mb-1.5">
                    About Me / Introduction
                  </label>
                  <textarea
                    rows={4}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Introduce yourself to students and fellow faculty — share your academic background, subjects taught, lab mentorship, industry projects, and teaching philosophy..."
                    className="w-full p-3 bg-slate-950 border border-slate-700/80 rounded-xl text-slate-200 leading-relaxed focus:ring-1 focus:ring-indigo-400 focus:border-indigo-400"
                  />
                </div>

                <div className="space-y-2.5">
                  <label className="font-bold text-slate-300 uppercase tracking-wider block">
                    Areas of Expertise / Research Interests
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newSpecInput}
                      onChange={(e) => setNewSpecInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddSpecialization();
                        }
                      }}
                      placeholder="Type a domain (e.g., Cloud Computing, VLSI, Machine Learning) and click Add"
                      className="flex-1 px-3 py-2 bg-slate-950 border border-slate-700/80 rounded-lg text-slate-200 focus:ring-1 focus:ring-indigo-400"
                    />
                    <button
                      type="button"
                      onClick={handleAddSpecialization}
                      className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold inline-flex items-center space-x-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add</span>
                    </button>
                  </div>

                  {specializations.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {specializations.map((spec) => (
                        <span
                          key={spec}
                          className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-indigo-950/80 border border-indigo-500/40 text-indigo-200 text-xs font-semibold"
                        >
                          <span>{spec}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveSpecialization(spec)}
                            className="text-indigo-400 hover:text-rose-400"
                            title="Remove"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* 3. Resume / Curriculum Vitae (CV) */}
              <div className="cyber-glass rounded-2xl border border-emerald-500/25 p-6 shadow-sm space-y-5">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
                    <FileText className="w-4 h-4" />
                    <span>3. Curriculum Vitae (CV) / Resume</span>
                  </div>
                  {resumeUrl && (
                    <a
                      href={getSafeHref(resumeUrl)}
                      download={resumeUrl.startsWith('data:') ? resumeFilename || 'Faculty_Resume.pdf' : undefined}
                      target={resumeUrl.startsWith('data:') ? undefined : '_blank'}
                      rel="noopener noreferrer"
                      className="inline-flex items-center space-x-1.5 text-[11px] font-bold text-emerald-300 hover:text-emerald-200 underline"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{resumeFilename || 'Open Attached Resume'}</span>
                    </a>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2.5">
                    <span className="font-bold text-slate-300 uppercase tracking-wider block text-[11px]">
                      Upload Resume File (PDF, DOC, DOCX, TXT — Max 1.5 MB)
                    </span>
                    <label className="w-full flex items-center justify-center space-x-2 px-4 py-3 rounded-xl bg-emerald-950/40 hover:bg-emerald-900/50 border border-dashed border-emerald-500/50 text-emerald-300 cursor-pointer transition-all">
                      <Upload className="w-4 h-4" />
                      <span>{resumeFilename ? `Attached: ${resumeFilename}` : 'Choose Resume / CV File'}</span>
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx,.txt,.md"
                        onChange={handleResumeUpload}
                        className="hidden"
                      />
                    </label>
                    {resumeFilename && (
                      <button
                        type="button"
                        onClick={() => {
                          setResumeFilename('');
                          setResumeUrl('');
                        }}
                        className="text-[11px] text-rose-400 hover:text-rose-300 underline"
                      >
                        Remove attached file
                      </button>
                    )}
                  </div>

                  <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2">
                    <label className="font-bold text-slate-300 uppercase tracking-wider block text-[11px]">
                      Or Paste External CV / Portfolio Link
                    </label>
                    <input
                      type="text"
                      value={resumeUrl.startsWith('data:') ? '' : resumeUrl}
                      onChange={(e) => {
                        setResumeUrl(e.target.value);
                        if (!resumeFilename && e.target.value.trim()) {
                          setResumeFilename('External Resume Link');
                        }
                      }}
                      placeholder="https://drive.google.com/... or https://faculty.pesce.ac.in/cv"
                      className="w-full px-3 py-2.5 bg-slate-900 border border-slate-700/80 rounded-lg text-cyan-200 focus:ring-1 focus:ring-emerald-400"
                    />
                    <p className="text-[10px] text-slate-500">
                      {resumeUrl.startsWith('data:')
                        ? 'Currently using uploaded local file above. Clearing it lets you use an external link.'
                        : 'Supports Google Drive, Dropbox, GitHub Pages, or institutional CV URLs.'}
                    </p>
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-300 uppercase tracking-wider block mb-1.5">
                    Resume Summary / Key Academic Highlights (Patents, Funded Grants, Industry Roles)
                  </label>
                  <textarea
                    rows={3}
                    value={resumeSummary}
                    onChange={(e) => setResumeSummary(e.target.value)}
                    placeholder="Summarize key career milestones, grants/funding, courses coordinated, patents, or industry collaborations..."
                    className="w-full p-3 bg-slate-950 border border-slate-700/80 rounded-xl text-slate-200 leading-relaxed focus:ring-1 focus:ring-emerald-400"
                  />
                </div>
              </div>

              {/* 4. Research Papers & Publications */}
              <div className="cyber-glass rounded-2xl border border-purple-500/25 p-6 shadow-sm space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
                  <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-purple-400">
                    <BookOpen className="w-4 h-4" />
                    <span>4. Research Papers &amp; Publications ({researchPapers.length})</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowAddPaperForm((v) => !v)}
                    className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs transition-all shadow-[0_0_15px_rgba(168,85,247,0.3)]"
                  >
                    {showAddPaperForm ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                    <span>{showAddPaperForm ? 'CLOSE FORM' : 'ADD RESEARCH PAPER'}</span>
                  </button>
                </div>

                {showAddPaperForm && (
                  <div className="p-5 rounded-2xl bg-slate-950/90 border border-purple-500/40 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div className="md:col-span-2">
                        <label className="block font-bold text-slate-300 uppercase mb-1">
                          Paper Title *
                        </label>
                        <input
                          type="text"
                          value={paperTitle}
                          onChange={(e) => setPaperTitle(e.target.value)}
                          placeholder="e.g., Adaptive Telemetry Grading for Distributed Engineering Labs"
                          className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white focus:ring-1 focus:ring-purple-400"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-slate-300 uppercase mb-1">
                          Publication Year *
                        </label>
                        <input
                          type="text"
                          value={paperYear}
                          onChange={(e) => setPaperYear(e.target.value)}
                          placeholder="2025"
                          className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white focus:ring-1 focus:ring-purple-400"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block font-bold text-slate-300 uppercase mb-1">
                          Journal / Conference Name *
                        </label>
                        <input
                          type="text"
                          value={paperVenue}
                          onChange={(e) => setPaperVenue(e.target.value)}
                          placeholder="e.g., IEEE Transactions on Learning Technologies"
                          className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white focus:ring-1 focus:ring-purple-400"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-slate-300 uppercase mb-1">
                          Co-Authors (Optional)
                        </label>
                        <input
                          type="text"
                          value={paperCoAuthors}
                          onChange={(e) => setPaperCoAuthors(e.target.value)}
                          placeholder="e.g., Dr. A. Sharma, R. Kulkarni"
                          className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white focus:ring-1 focus:ring-purple-400"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block font-bold text-slate-300 uppercase mb-1">
                          DOI / IEEE / arXiv URL (Optional)
                        </label>
                        <input
                          type="text"
                          value={paperDoiUrl}
                          onChange={(e) => setPaperDoiUrl(e.target.value)}
                          placeholder="https://doi.org/10.1109/..."
                          className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-cyan-200 focus:ring-1 focus:ring-purple-400"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-slate-300 uppercase mb-1">
                          Or Attach Paper PDF (Max 1.5 MB)
                        </label>
                        <label className="w-full flex items-center justify-center space-x-2 px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-dashed border-purple-500/40 text-purple-300 cursor-pointer">
                          <Upload className="w-3.5 h-3.5" />
                          <span className="truncate">{paperFileName || 'Upload Paper PDF'}</span>
                          <input
                            type="file"
                            accept=".pdf,.doc,.docx"
                            onChange={handlePaperFileUpload}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-300 uppercase mb-1">
                        Abstract / Key Contribution (Optional)
                      </label>
                      <textarea
                        rows={2}
                        value={paperAbstract}
                        onChange={(e) => setPaperAbstract(e.target.value)}
                        placeholder="Brief 2-3 sentence summary of findings or methodology..."
                        className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-slate-200 focus:ring-1 focus:ring-purple-400"
                      />
                    </div>

                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowAddPaperForm(false)}
                        className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handleAddPaper}
                        className="px-5 py-2 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-bold shadow-[0_0_15px_rgba(168,85,247,0.3)]"
                      >
                        Save Publication to Profile
                      </button>
                    </div>
                  </div>
                )}

                {researchPapers.length === 0 ? (
                  <div className="p-6 rounded-2xl bg-slate-950/60 border border-slate-800 text-center text-slate-400">
                    No research papers added yet. Click <strong className="text-purple-300">ADD RESEARCH PAPER</strong> to build your publications list.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {researchPapers.map((paper, idx) => (
                      <div
                        key={paper.id}
                        className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 hover:border-purple-500/40 transition-all flex items-start justify-between gap-4"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-2 py-0.5 rounded bg-purple-950/80 text-purple-300 border border-purple-500/40 text-[10px] font-bold">
                              PAPER #{idx + 1} • {paper.year}
                            </span>
                            <span className="text-cyan-300 font-semibold text-[11px] truncate">
                              {paper.journal_or_conference}
                            </span>
                          </div>
                          <h4 className="text-sm font-bold text-white">{paper.title}</h4>
                          {paper.co_authors && (
                            <p className="text-[11px] text-slate-400">Authors: {paper.co_authors}</p>
                          )}
                          {paper.abstract_summary && (
                            <p className="text-xs text-slate-300 line-clamp-2 pt-0.5">{paper.abstract_summary}</p>
                          )}
                          <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px]">
                            {paper.doi_or_url && (
                              <a
                                href={getSafeHref(paper.doi_or_url)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center space-x-1 text-cyan-400 hover:text-cyan-300 underline"
                              >
                                <ExternalLink className="w-3 h-3" />
                                <span>Open DOI / Link</span>
                              </a>
                            )}
                            {paper.file_url && (
                              <a
                                href={paper.file_url}
                                download={paper.file_name || 'Paper.pdf'}
                                className="inline-flex items-center space-x-1 text-emerald-400 hover:text-emerald-300 underline"
                              >
                                <Download className="w-3 h-3" />
                                <span>Download ({paper.file_name || 'PDF'})</span>
                              </a>
                            )}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleDeletePaper(paper.id)}
                          className="p-2 text-slate-500 hover:text-rose-400 hover:bg-rose-950/40 rounded-lg transition-colors flex-shrink-0"
                          title="Delete paper"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 5. Academic Links */}
              <div className="cyber-glass rounded-2xl border border-slate-800 p-6 shadow-sm space-y-4">
                <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-slate-300 border-b border-slate-800 pb-3">
                  <Globe className="w-4 h-4 text-cyan-400" />
                  <span>5. Scholarly &amp; Professional Profiles (Optional)</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="font-bold text-slate-400 uppercase block mb-1">Google Scholar URL</label>
                    <input
                      type="text"
                      value={academicLinks.google_scholar || ''}
                      onChange={(e) =>
                        setAcademicLinks({ ...academicLinks, google_scholar: e.target.value })
                      }
                      placeholder="https://scholar.google.com/..."
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:ring-1 focus:ring-cyan-400"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-400 uppercase block mb-1">ORCID iD / URL</label>
                    <input
                      type="text"
                      value={academicLinks.orcid || ''}
                      onChange={(e) => setAcademicLinks({ ...academicLinks, orcid: e.target.value })}
                      placeholder="https://orcid.org/0000-..."
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:ring-1 focus:ring-cyan-400"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-400 uppercase block mb-1">LinkedIn Profile</label>
                    <input
                      type="text"
                      value={academicLinks.linkedin || ''}
                      onChange={(e) => setAcademicLinks({ ...academicLinks, linkedin: e.target.value })}
                      placeholder="https://linkedin.com/in/..."
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:ring-1 focus:ring-cyan-400"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-400 uppercase block mb-1">GitHub / Research Lab Repo</label>
                    <input
                      type="text"
                      value={academicLinks.github || ''}
                      onChange={(e) => setAcademicLinks({ ...academicLinks, github: e.target.value })}
                      placeholder="https://github.com/..."
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:ring-1 focus:ring-cyan-400"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="font-bold text-slate-400 uppercase block mb-1">Personal / Faculty Webpage</label>
                    <input
                      type="text"
                      value={academicLinks.personal_website || ''}
                      onChange={(e) =>
                        setAcademicLinks({ ...academicLinks, personal_website: e.target.value })
                      }
                      placeholder="https://pesce.ac.in/faculty/..."
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:ring-1 focus:ring-cyan-400"
                    />
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Save Button Row */}
          <div className="flex items-center justify-end gap-3 pt-2">
            {isFacultyProfile && (
              <button
                type="button"
                onClick={() => setIsPreviewMode(true)}
                className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 font-bold text-xs border border-slate-700"
              >
                <Eye className="w-4 h-4 text-cyan-400" />
                <span>PREVIEW</span>
              </button>
            )}
            <button
              type="submit"
              className="inline-flex items-center space-x-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-slate-950 font-black text-xs transition-all shadow-[0_0_20px_rgba(6,182,212,0.35)]"
            >
              {isSaved ? (
                <>
                  <Check className="w-4 h-4 text-emerald-950 font-bold" />
                  <span>{isFacultyProfile ? 'PORTFOLIO SAVED!' : 'CREDENTIALS COMMITTED!'}</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>{isFacultyProfile ? 'SAVE FACULTY PROFILE & PORTFOLIO' : 'COMMIT IDENTITY UPDATES'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
