import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useCourse } from '../../context/CourseContext';
import { Course } from '../../types';
import { ALL_SEMESTERS, formatSemesterLabel } from '../../lib/semesterUtils';
import {
  BookOpen,
  Plus,
  Edit2,
  Trash2,
  Search,
  Filter,
  X,
  Check,
  Building2,
  UploadCloud,
  FileText,
  Link2,
  Sparkles,
  CheckCircle2,
  FileCheck,
  ExternalLink,
  Eye,
  EyeOff,
} from 'lucide-react';

interface CoursesManagerPageProps {
  onSelectCourse?: (course: Course) => void;
  isHodView?: boolean;
}

export const CoursesManagerPage: React.FC<CoursesManagerPageProps> = ({ onSelectCourse, isHodView }) => {
  const { user, role } = useAuth();
  const { courses, departments, addCourse, deleteCourse, activeCourse, setActiveCourse } = useCourse();

  const isHod = Boolean(isHodView || role === 'hod');
  const hodDept = departments.find(
    (d) =>
      (user?.department_id && d.id === user.department_id) ||
      (user?.department &&
        (d.name.toLowerCase() === user.department.toLowerCase() ||
          d.name.toLowerCase().includes(user.department.toLowerCase()) ||
          user.department.toLowerCase().includes(d.code.toLowerCase())))
  );

  const [search, setSearch] = useState<string>('');
  const [selectedDeptFilter, setSelectedDeptFilter] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);

  const [syllabusTab, setSyllabusTab] = useState<'upload' | 'url'>('upload');
  const [textbookTab, setTextbookTab] = useState<'upload' | 'url'>('upload');
  const [showSyllabusExtract, setShowSyllabusExtract] = useState<boolean>(false);
  const [showTextbookExtract, setShowTextbookExtract] = useState<boolean>(false);

  const [formData, setFormData] = useState<{
    course_code: string;
    course_name: string;
    department_id: string;
    department: string;
    semester: string;
    credits: number;
    teaching_hours: number;
    cie_marks: number;
    see_marks: number;
    textbooks: string;
    reference_books: string;
    syllabus_url: string;
    syllabus_filename: string;
    syllabus_content: string;
    textbook_url: string;
    textbook_filename: string;
    textbook_content: string;
  }>({
    course_code: '',
    course_name: '',
    department_id: hodDept?.id || departments[0]?.id || 'dept-cse',
    department: hodDept?.name || user?.department || departments[0]?.name || 'Computer Science and Engineering',
    semester: '7',
    credits: 3,
    teaching_hours: 40,
    cie_marks: 50,
    see_marks: 50,
    textbooks: '',
    reference_books: '',
    syllabus_url: '',
    syllabus_filename: '',
    syllabus_content: '',
    textbook_url: '',
    textbook_filename: '',
    textbook_content: '',
  });

  const matchesHodDepartment = (c: Course): boolean => {
    if (!isHod) return true;
    if (hodDept) {
      return (
        c.department_id === hodDept.id ||
        c.department.toLowerCase() === hodDept.name.toLowerCase() ||
        c.department.toLowerCase().includes(hodDept.code.toLowerCase())
      );
    }
    if (user?.department) {
      return c.department.toLowerCase() === user.department.toLowerCase();
    }
    return true;
  };

  const filteredCourses = courses.filter((c) => {
    if (!matchesHodDepartment(c)) return false;
    const matchesSearch =
      c.course_code.toLowerCase().includes(search.toLowerCase()) ||
      c.course_name.toLowerCase().includes(search.toLowerCase()) ||
      c.department.toLowerCase().includes(search.toLowerCase());
    if (isHod) return matchesSearch;
    const matchesDept =
      selectedDeptFilter === 'all' ||
      c.department_id === selectedDeptFilter ||
      c.department.toLowerCase().includes(selectedDeptFilter.toLowerCase());
    return matchesSearch && matchesDept;
  });

  const handleOpenAdd = () => {
    setEditingCourse(null);
    const defaultDept = isHod ? hodDept || departments[0] : departments[0];
    setFormData({
      course_code: '',
      course_name: '',
      department_id: defaultDept?.id || 'dept-cse',
      department: isHod
        ? hodDept?.name || user?.department || defaultDept?.name || 'Computer Science and Engineering'
        : defaultDept?.name || 'Computer Science and Engineering',
      semester: '7',
      credits: 3,
      teaching_hours: 40,
      cie_marks: 50,
      see_marks: 50,
      textbooks: '',
      reference_books: '',
      syllabus_url: '',
      syllabus_filename: '',
      syllabus_content: '',
      textbook_url: '',
      textbook_filename: '',
      textbook_content: '',
    });
    setSyllabusTab('upload');
    setTextbookTab('upload');
    setShowSyllabusExtract(false);
    setShowTextbookExtract(false);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (course: Course) => {
    setEditingCourse(course);
    setFormData({
      course_code: course.course_code,
      course_name: course.course_name,
      department_id: course.department_id || departments[0]?.id || 'dept-cse',
      department: course.department,
      semester: course.semester,
      credits: course.credits,
      teaching_hours: course.teaching_hours,
      cie_marks: course.cie_marks,
      see_marks: course.see_marks,
      textbooks: course.textbooks.join('\n'),
      reference_books: course.reference_books.join('\n'),
      syllabus_url: course.syllabus_url || '',
      syllabus_filename: course.syllabus_filename || '',
      syllabus_content: course.syllabus_content || '',
      textbook_url: course.textbook_url || '',
      textbook_filename: course.textbook_filename || '',
      textbook_content: course.textbook_content || '',
    });
    setSyllabusTab(course.syllabus_filename ? 'upload' : course.syllabus_url ? 'url' : 'upload');
    setTextbookTab(course.textbook_filename ? 'upload' : course.textbook_url ? 'url' : 'upload');
    setShowSyllabusExtract(Boolean(course.syllabus_content));
    setShowTextbookExtract(Boolean(course.textbook_content));
    setIsModalOpen(true);
  };

  const handleSyllabusFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFormData((prev) => ({
      ...prev,
      syllabus_filename: file.name,
    }));

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      if (result) {
        if (file.type.includes('text') || file.name.endsWith('.txt') || file.name.endsWith('.md')) {
          setFormData((prev) => ({
            ...prev,
            syllabus_content: result,
          }));
        } else {
          // Clean up binary noise from PDF and extract printable text tokens
          const printable = result
            .replace(/[^\x20-\x7E\n\r\t]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
          const previewContent =
            printable.length > 50
              ? printable.slice(0, 4000)
              : `[Uploaded Syllabus File: ${file.name} (${Math.round(file.size / 1024)} KB) - Attached for AI Challenge Grounding]`;
          setFormData((prev) => ({
            ...prev,
            syllabus_content: prev.syllabus_content || previewContent,
          }));
        }
        setShowSyllabusExtract(true);
      }
    };
    reader.readAsText(file);
  };

  const handleTextbookFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFormData((prev) => ({
      ...prev,
      textbook_filename: file.name,
    }));

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      if (result) {
        const printable = result
          .replace(/[^\x20-\x7E\n\r\t]/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();
        const previewContent =
          printable.length > 50
            ? printable.slice(0, 3000)
            : `[Prescribed Textbook File: ${file.name} (${Math.round(file.size / 1024)} KB) - Linked for AI Scenario Context]`;
        setFormData((prev) => ({
          ...prev,
          textbook_content: prev.textbook_content || previewContent,
        }));
        setShowTextbookExtract(true);
      }
    };
    reader.readAsText(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.course_code.trim() || !formData.course_name.trim()) {
      alert('Course Code and Name are required.');
      return;
    }

    const deptObj = departments.find((d) => d.id === formData.department_id);

    const courseToSave: Course = {
      id: editingCourse?.id || `course-${Date.now()}-${formData.course_code.toLowerCase()}`,
      course_code: formData.course_code.trim().toUpperCase(),
      course_name: formData.course_name.trim(),
      institution: 'P.E.S. College of Engineering, Mandya',
      department: deptObj?.name || formData.department,
      department_id: formData.department_id,
      semester: formData.semester,
      credits: Number(formData.credits) || 3,
      teaching_hours: Number(formData.teaching_hours) || 40,
      cie_marks: Number(formData.cie_marks) || 50,
      see_marks: Number(formData.see_marks) || 50,
      textbooks: formData.textbooks
        .split('\n')
        .map((t) => t.trim())
        .filter(Boolean),
      reference_books: formData.reference_books
        .split('\n')
        .map((r) => r.trim())
        .filter(Boolean),
      syllabus_url: formData.syllabus_url.trim() || undefined,
      syllabus_filename: formData.syllabus_filename.trim() || undefined,
      syllabus_content: formData.syllabus_content.trim() || undefined,
      textbook_url: formData.textbook_url.trim() || undefined,
      textbook_filename: formData.textbook_filename.trim() || undefined,
      textbook_content: formData.textbook_content.trim() || undefined,
    };

    addCourse(courseToSave);
    setIsModalOpen(false);
  };

  const handleDelete = (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete course "${name}"?`)) {
      deleteCourse(id);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 font-mono">
      {/* Header */}
      <div className="cyber-glass rounded-2xl border border-indigo-500/30 p-6 shadow-[0_0_30px_rgba(99,102,241,0.1)] relative overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-0.5 bg-gradient-to-r from-indigo-500 via-cyan-400 to-amber-500"></div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-indigo-400 mb-1">
              <BookOpen className="w-4 h-4" />
              <span>{isHod ? `DEPARTMENT CURRICULAR MATRIX // ${hodDept?.code || user?.department || 'HOD'}` : 'CURRICULAR CATALOG MATRIX'}</span>
            </div>
            <h1 className="text-2xl font-black text-slate-100 tracking-tight">
              {isHod ? `${hodDept?.name || user?.department || 'DEPARTMENT'} — CURRICULUM & COURSES` : 'INSTITUTIONAL SUBJECT CATALOG'}
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              {isHod
                ? 'Manage subjects exclusively for your department, configure credit schemes, and upload official syllabus & textbook copies.'
                : 'Read-only institutional view of engineering subjects maintained by respective Department HODs.'}
            </p>
          </div>

          {isHod && (
            <button
              type="button"
              onClick={handleOpenAdd}
              className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500 hover:from-indigo-400 hover:to-cyan-400 text-slate-950 text-xs font-bold transition-all shadow-[0_0_20px_rgba(99,102,241,0.35)]"
            >
              <Plus className="w-4 h-4 font-bold" />
              <span>ADD NEW SUBJECT</span>
            </button>
          )}
        </div>

        {/* Filter bar */}
        <div className="mt-5 pt-4 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-indigo-500/60 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search subjects or codes..."
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-950 border border-slate-700/80 rounded-xl text-cyan-200 placeholder:text-slate-600 focus:ring-1 focus:ring-indigo-400"
            />
          </div>

          {!isHod && (
            <div className="flex items-center space-x-2 text-xs">
              <span className="text-slate-400 font-semibold">Department:</span>
              <select
                value={selectedDeptFilter}
                onChange={(e) => setSelectedDeptFilter(e.target.value)}
                className="px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-xl text-cyan-300 font-bold text-xs focus:ring-1 focus:ring-indigo-400"
              >
                <option value="all" className="bg-slate-950 text-slate-100">All Departments ({courses.length})</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id} className="bg-slate-950 text-slate-100">
                    {d.code} — {d.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Courses Table */}
      <div className="cyber-glass rounded-2xl border border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-400">
            <thead className="bg-slate-950/80 text-[11px] uppercase tracking-wider text-slate-400 font-bold border-b border-slate-800">
              <tr>
                <th className="px-5 py-3.5">Course Code</th>
                <th className="px-5 py-3.5">Subject Title</th>
                <th className="px-5 py-3.5">Department</th>
                <th className="px-5 py-3.5">Semester</th>
                <th className="px-5 py-3.5">Credits / Hours</th>
                <th className="px-5 py-3.5">Scheme</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredCourses.map((c) => {
                const isActive = activeCourse?.id === c.id;
                return (
                  <tr key={c.id} className="hover:bg-slate-900/60 transition-colors">
                    <td className="px-5 py-3.5 font-mono font-bold text-cyan-400">
                      {c.course_code}
                      {isActive && (
                        <span className="ml-2 px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-500/40 font-mono text-[10px] font-bold shadow-[0_0_8px_rgba(16,185,129,0.3)]">
                          ACTIVE
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="font-bold text-slate-100 flex items-center space-x-2">
                        <span>{c.course_name}</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                        {(c.syllabus_filename || c.syllabus_url) && (
                          <span
                            title={c.syllabus_filename || c.syllabus_url}
                            className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md bg-cyan-950/80 text-cyan-300 border border-cyan-500/40 text-[10px] font-mono shadow-[0_0_8px_rgba(6,182,212,0.2)]"
                          >
                            <FileCheck className="w-3 h-3 text-cyan-400" />
                            <span>
                              Syllabus: {c.syllabus_filename ? (c.syllabus_filename.length > 20 ? c.syllabus_filename.slice(0, 18) + '...' : c.syllabus_filename) : 'Linked'}
                            </span>
                          </span>
                        )}
                        {(c.textbook_filename || c.textbook_url) && (
                          <span
                            title={c.textbook_filename || c.textbook_url}
                            className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md bg-indigo-950/80 text-indigo-300 border border-indigo-500/40 text-[10px] font-mono shadow-[0_0_8px_rgba(99,102,241,0.2)]"
                          >
                            <BookOpen className="w-3 h-3 text-indigo-400" />
                            <span>
                              Textbook: {c.textbook_filename ? (c.textbook_filename.length > 20 ? c.textbook_filename.slice(0, 18) + '...' : c.textbook_filename) : 'Linked'}
                            </span>
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-slate-300">
                      {c.department}
                    </td>
                    <td className="px-5 py-3.5 font-mono font-bold text-indigo-300">
                      Sem {c.semester}
                    </td>
                    <td className="px-5 py-3.5 text-slate-400">
                      {c.credits} Credits ({c.teaching_hours} Hours)
                    </td>
                    <td className="px-5 py-3.5 text-slate-400 font-mono text-[11px]">
                      CIE: {c.cie_marks} | SEE: {c.see_marks}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          type="button"
                          onClick={() => setActiveCourse(c)}
                          className={`text-xs px-2.5 py-1 rounded-lg font-bold transition-colors ${
                            isActive
                              ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/40 shadow-[0_0_10px_rgba(16,185,129,0.2)]'
                              : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-700'
                          }`}
                        >
                          {isActive ? 'Selected' : 'Set Active'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(c)}
                          className="p-1.5 text-slate-400 hover:text-cyan-400 rounded-lg hover:bg-slate-800 transition-colors"
                          title="Edit"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(c.id, c.course_name)}
                          className="p-1.5 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-slate-800 transition-colors"
                          title="Delete"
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
      </div>

      {/* Add / Edit Course Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="cyber-glass rounded-2xl border border-cyan-500/40 shadow-[0_0_50px_rgba(6,182,212,0.25)] max-w-3xl w-full p-6 max-h-[92vh] overflow-y-auto text-slate-100 font-mono relative">
            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-cyan-500 via-indigo-500 to-amber-500"></div>

            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-5">
              <div className="flex items-center space-x-3">
                <div className="p-2.5 bg-gradient-to-tr from-cyan-500 to-indigo-600 text-slate-950 rounded-xl shadow-[0_0_20px_rgba(6,182,212,0.3)]">
                  <BookOpen className="w-5 h-5 font-bold" />
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <h3 className="text-base font-black text-slate-100 uppercase tracking-tight">
                      {editingCourse ? 'Configure Subject Parameters' : 'Register New Engineering Subject'}
                    </h3>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-500/40">
                      ADMIN PORTAL
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Configure curriculum parameters and upload syllabus & textbook copies for AI challenge synthesis.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-cyan-400 rounded-lg hover:bg-slate-800/60 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 text-xs">
              {/* Course Code and Subject Name */}
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-1">
                  <label className="font-bold text-cyan-400 uppercase tracking-wider block mb-1.5">
                    Course Code *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.course_code}
                    onChange={(e) => setFormData({ ...formData, course_code: e.target.value })}
                    placeholder="P22CS502"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700/80 rounded-xl text-cyan-300 font-bold font-mono uppercase focus:ring-1 focus:ring-cyan-400 focus:border-cyan-400"
                  />
                </div>
                <div className="col-span-2">
                  <label className="font-bold text-slate-300 uppercase tracking-wider block mb-1.5">
                    Course / Subject Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.course_name}
                    onChange={(e) => setFormData({ ...formData, course_name: e.target.value })}
                    placeholder="Database Management Systems"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700/80 rounded-xl text-slate-100 font-semibold focus:ring-1 focus:ring-cyan-400 focus:border-cyan-400"
                  />
                </div>
              </div>

              {/* Department & Semester */}
              <div className={`grid ${isHod ? 'grid-cols-1' : 'grid-cols-2'} gap-3`}>
                {!isHod && (
                  <div>
                    <label className="font-bold text-slate-300 uppercase tracking-wider block mb-1.5">
                      Academic Department
                    </label>
                    <select
                      value={formData.department_id}
                      onChange={(e) => {
                        const dept = departments.find((d) => d.id === e.target.value);
                        setFormData({
                          ...formData,
                          department_id: e.target.value,
                          department: dept?.name || formData.department,
                        });
                      }}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700/80 rounded-xl text-cyan-200 font-semibold focus:ring-1 focus:ring-cyan-400"
                    >
                      {departments.map((d) => (
                        <option key={d.id} value={d.id} className="bg-slate-950 text-slate-100">
                          {d.code} — {d.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="font-bold text-slate-300 uppercase tracking-wider block mb-1.5">
                    Target Semester (Semesters 1 through 8) *
                  </label>
                  <select
                    value={formData.semester}
                    onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700/80 rounded-xl text-indigo-300 font-bold focus:ring-1 focus:ring-indigo-400"
                  >
                    {ALL_SEMESTERS.map((s) => (
                      <option key={s.value} value={s.value} className="bg-slate-950 text-slate-100">
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Credits, Hours, CIE, SEE */}
              <div className="grid grid-cols-4 gap-3 bg-slate-950/60 p-3 rounded-xl border border-slate-800">
                <div>
                  <label className="font-bold text-slate-400 uppercase tracking-wider block mb-1 text-[11px]">Credits</label>
                  <input
                    type="number"
                    min={1}
                    max={6}
                    value={formData.credits}
                    onChange={(e) => setFormData({ ...formData, credits: Number(e.target.value) })}
                    className="w-full px-2 py-1.5 bg-slate-900 border border-slate-700 rounded-lg font-mono font-bold text-center text-cyan-300 text-xs"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-400 uppercase tracking-wider block mb-1 text-[11px]">Hours</label>
                  <input
                    type="number"
                    min={10}
                    max={60}
                    value={formData.teaching_hours}
                    onChange={(e) =>
                      setFormData({ ...formData, teaching_hours: Number(e.target.value) })
                    }
                    className="w-full px-2 py-1.5 bg-slate-900 border border-slate-700 rounded-lg font-mono font-bold text-center text-cyan-300 text-xs"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-400 uppercase tracking-wider block mb-1 text-[11px]">CIE Marks</label>
                  <input
                    type="number"
                    value={formData.cie_marks}
                    onChange={(e) => setFormData({ ...formData, cie_marks: Number(e.target.value) })}
                    className="w-full px-2 py-1.5 bg-slate-900 border border-slate-700 rounded-lg font-mono font-bold text-center text-amber-300 text-xs"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-400 uppercase tracking-wider block mb-1 text-[11px]">SEE Marks</label>
                  <input
                    type="number"
                    value={formData.see_marks}
                    onChange={(e) => setFormData({ ...formData, see_marks: Number(e.target.value) })}
                    className="w-full px-2 py-1.5 bg-slate-900 border border-slate-700 rounded-lg font-mono font-bold text-center text-emerald-300 text-xs"
                  />
                </div>
              </div>

              {/* ======================================================== */}
              {/* SECTION 1: SYLLABUS COPY & DOCUMENT GROUNDING PROVISION */}
              {/* ======================================================== */}
              <div className="p-4 rounded-xl border border-cyan-500/30 bg-slate-950/70 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <FileText className="w-4 h-4 text-cyan-400" />
                    <span className="font-bold text-cyan-300 uppercase tracking-wider">
                      Syllabus Copy & Grounding Document
                    </span>
                    <span className="text-[10px] bg-cyan-950 text-cyan-400 border border-cyan-500/30 px-2 py-0.5 rounded font-mono">
                      AI CHALLENGE GROUNDING
                    </span>
                  </div>
                  <div className="flex items-center space-x-1 bg-slate-900 p-0.5 rounded-lg border border-slate-800">
                    <button
                      type="button"
                      onClick={() => setSyllabusTab('upload')}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-all ${
                        syllabusTab === 'upload'
                          ? 'bg-cyan-500 text-slate-950 shadow-[0_0_8px_rgba(6,182,212,0.4)]'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <UploadCloud className="w-3 h-3 inline mr-1" />
                      Upload File
                    </button>
                    <button
                      type="button"
                      onClick={() => setSyllabusTab('url')}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-all ${
                        syllabusTab === 'url'
                          ? 'bg-cyan-500 text-slate-950 shadow-[0_0_8px_rgba(6,182,212,0.4)]'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Link2 className="w-3 h-3 inline mr-1" />
                      Document URL
                    </button>
                  </div>
                </div>

                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Upload the official syllabus PDF/doc or provide a link. The AI engine will ground all practical scenarios, units, and rubrics directly in this syllabus.
                </p>

                {syllabusTab === 'upload' ? (
                  <div>
                    <label className="flex flex-col items-center justify-center border-2 border-dashed border-cyan-500/40 rounded-xl p-4 bg-slate-900/40 hover:bg-slate-900/80 hover:border-cyan-400 transition-all cursor-pointer group">
                      <UploadCloud className="w-6 h-6 text-cyan-400 group-hover:scale-110 transition-transform mb-1.5" />
                      <span className="font-bold text-slate-200 text-xs text-center">
                        {formData.syllabus_filename ? (
                          <span className="text-cyan-300 flex items-center justify-center space-x-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 inline" />
                            <span>Loaded: {formData.syllabus_filename}</span>
                          </span>
                        ) : (
                          'Click to upload or drag & drop Syllabus copy (.pdf, .txt, .docx, .md)'
                        )}
                      </span>
                      <span className="text-[10px] text-slate-500 mt-1">
                        Files are parsed on-device to extract curriculum units and topics for challenge generation.
                      </span>
                      <input
                        type="file"
                        accept=".pdf,.txt,.docx,.md"
                        onChange={handleSyllabusFileChange}
                        className="hidden"
                      />
                    </label>
                  </div>
                ) : (
                  <div>
                    <div className="relative">
                      <Link2 className="w-4 h-4 text-cyan-400 absolute left-3 top-2.5" />
                      <input
                        type="url"
                        value={formData.syllabus_url}
                        onChange={(e) => setFormData({ ...formData, syllabus_url: e.target.value })}
                        placeholder="https://pesce.ac.in/syllabus/2022/P22CS501.pdf or Google Drive link"
                        className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-cyan-200 font-mono text-xs focus:ring-1 focus:ring-cyan-400"
                      />
                    </div>
                  </div>
                )}

                {/* View/Edit Extracted Syllabus Content */}
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => setShowSyllabusExtract(!showSyllabusExtract)}
                    className="flex items-center space-x-1 text-[11px] text-cyan-400 hover:text-cyan-300 font-bold"
                  >
                    {showSyllabusExtract ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>
                      {showSyllabusExtract ? 'Hide' : 'View / Edit'} Extracted Syllabus Content{' '}
                      {formData.syllabus_content ? `(${formData.syllabus_content.length} characters)` : '(Paste or Edit)'}
                    </span>
                  </button>

                  {showSyllabusExtract && (
                    <div className="mt-2 space-y-1.5">
                      <textarea
                        rows={4}
                        value={formData.syllabus_content}
                        onChange={(e) => setFormData({ ...formData, syllabus_content: e.target.value })}
                        placeholder="Paste or fine-tune syllabus units and topics here (e.g., Unit 1: Introduction..., Unit 2: Process Models...)"
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700/80 rounded-xl text-slate-200 font-mono text-xs focus:ring-1 focus:ring-cyan-400"
                      />
                      <span className="text-[10px] text-slate-500 block">
                        Tip: Including "Unit 1: [Topic]", "Unit 2: [Topic]" automatically extracts separate units in the curriculum matrix.
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* ======================================================== */}
              {/* SECTION 2: TEXTBOOK DIGITAL COPY & REFERENCE PROVISION */}
              {/* ======================================================== */}
              <div className="p-4 rounded-xl border border-indigo-500/30 bg-slate-950/70 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <BookOpen className="w-4 h-4 text-indigo-400" />
                    <span className="font-bold text-indigo-300 uppercase tracking-wider">
                      Prescribed Textbook Copy & Digital Reference
                    </span>
                    <span className="text-[10px] bg-indigo-950 text-indigo-400 border border-indigo-500/30 px-2 py-0.5 rounded font-mono">
                      ACADEMIC GROUNDING
                    </span>
                  </div>
                  <div className="flex items-center space-x-1 bg-slate-900 p-0.5 rounded-lg border border-slate-800">
                    <button
                      type="button"
                      onClick={() => setTextbookTab('upload')}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-all ${
                        textbookTab === 'upload'
                          ? 'bg-indigo-500 text-slate-950 shadow-[0_0_8px_rgba(99,102,241,0.4)]'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <UploadCloud className="w-3 h-3 inline mr-1" />
                      Upload File
                    </button>
                    <button
                      type="button"
                      onClick={() => setTextbookTab('url')}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-all ${
                        textbookTab === 'url'
                          ? 'bg-indigo-500 text-slate-950 shadow-[0_0_8px_rgba(99,102,241,0.4)]'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Link2 className="w-3 h-3 inline mr-1" />
                      Digital URL
                    </button>
                  </div>
                </div>

                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Provide digital textbook copies, chapters, or digital library links. The AI will weave real textbook theories, formulas, and references into challenges.
                </p>

                {textbookTab === 'upload' ? (
                  <div>
                    <label className="flex flex-col items-center justify-center border-2 border-dashed border-indigo-500/40 rounded-xl p-4 bg-slate-900/40 hover:bg-slate-900/80 hover:border-indigo-400 transition-all cursor-pointer group">
                      <BookOpen className="w-6 h-6 text-indigo-400 group-hover:scale-110 transition-transform mb-1.5" />
                      <span className="font-bold text-slate-200 text-xs text-center">
                        {formData.textbook_filename ? (
                          <span className="text-indigo-300 flex items-center justify-center space-x-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 inline" />
                            <span>Loaded: {formData.textbook_filename}</span>
                          </span>
                        ) : (
                          'Click to upload or drag & drop Textbook / Chapter (.pdf, .txt, .epub, .md)'
                        )}
                      </span>
                      <span className="text-[10px] text-slate-500 mt-1">
                        Excerpts and chapter definitions are extracted to enrich scenario dilemmas.
                      </span>
                      <input
                        type="file"
                        accept=".pdf,.txt,.epub,.md"
                        onChange={handleTextbookFileChange}
                        className="hidden"
                      />
                    </label>
                  </div>
                ) : (
                  <div>
                    <div className="relative">
                      <Link2 className="w-4 h-4 text-indigo-400 absolute left-3 top-2.5" />
                      <input
                        type="url"
                        value={formData.textbook_url}
                        onChange={(e) => setFormData({ ...formData, textbook_url: e.target.value })}
                        placeholder="https://elibrary.pesce.ac.in/books/sommerville_se.pdf or Pearson / Springer Link"
                        className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-indigo-200 font-mono text-xs focus:ring-1 focus:ring-indigo-400"
                      />
                    </div>
                  </div>
                )}

                {/* View/Edit Extracted Textbook Content */}
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => setShowTextbookExtract(!showTextbookExtract)}
                    className="flex items-center space-x-1 text-[11px] text-indigo-400 hover:text-indigo-300 font-bold"
                  >
                    {showTextbookExtract ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>
                      {showTextbookExtract ? 'Hide' : 'View / Edit'} Textbook Reference Notes{' '}
                      {formData.textbook_content ? `(${formData.textbook_content.length} characters)` : '(Paste or Edit)'}
                    </span>
                  </button>

                  {showTextbookExtract && (
                    <div className="mt-2 space-y-1.5">
                      <textarea
                        rows={3}
                        value={formData.textbook_content}
                        onChange={(e) => setFormData({ ...formData, textbook_content: e.target.value })}
                        placeholder="Chapter references, key equations, or textbook excerpts to ground challenges in..."
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700/80 rounded-xl text-slate-200 font-mono text-xs focus:ring-1 focus:ring-indigo-400"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Textbooks & Reference Literature Bibliography */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-300 uppercase tracking-wider block mb-1">
                    Prescribed Textbooks (One per line)
                  </label>
                  <textarea
                    rows={2}
                    value={formData.textbooks}
                    onChange={(e) => setFormData({ ...formData, textbooks: e.target.value })}
                    placeholder="e.g. Fundamentals of Database Systems — Elmasri and Navathe, 7th Edition"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-slate-200 text-xs focus:ring-1 focus:ring-cyan-400"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-300 uppercase tracking-wider block mb-1">
                    Reference Literature (One per line)
                  </label>
                  <textarea
                    rows={2}
                    value={formData.reference_books}
                    onChange={(e) => setFormData({ ...formData, reference_books: e.target.value })}
                    placeholder="e.g. Database System Concepts — Silberschatz, Korth, Sudarshan"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-slate-200 text-xs focus:ring-1 focus:ring-cyan-400"
                  />
                </div>
              </div>

              {/* AI Curriculum Grounding Telemetry Card */}
              <div className="p-3.5 bg-gradient-to-r from-cyan-950/50 via-slate-950 to-indigo-950/50 border border-cyan-500/40 rounded-xl flex items-start space-x-3 text-cyan-200">
                <Sparkles className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5 animate-pulse" />
                <div className="space-y-1">
                  <div className="font-bold text-xs flex items-center space-x-2">
                    <span className="text-cyan-300">CURRICULUM-GROUNDED CHALLENGE SYNTHESIS ENGINE</span>
                    <span className="px-2 py-0.5 rounded text-[10px] bg-cyan-900/80 text-cyan-300 border border-cyan-400/40 font-mono">
                      ACTIVE
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed font-mono">
                    When teachers or students trigger practical challenge generation, the platform will use both this uploaded syllabus copy ({formData.syllabus_filename || formData.syllabus_url || 'Provided Document'}) and prescribed textbook material to construct verifiable engineering dilemmas, while also formulating novel challenges aligned to this exact curriculum.
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end space-x-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800 font-bold text-xs transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-slate-950 font-black text-xs uppercase tracking-wider shadow-[0_0_20px_rgba(6,182,212,0.4)] transition-all flex items-center space-x-2"
                >
                  <Check className="w-4 h-4" />
                  <span>{editingCourse ? 'Save Changes' : 'Register & Provision Subject'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

