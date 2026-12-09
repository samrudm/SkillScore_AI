import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useCourse } from '../../context/CourseContext';
import {
  dbService,
  hydrateFromSupabase,
  invokeAdminProvisionEdgeFunction,
} from '../../lib/supabase';
import { UserProfile, UserRole } from '../../types';
import {
  Users,
  Search,
  Filter,
  Shield,
  GraduationCap,
  Building2,
  Calendar,
  Mail,
  CheckCircle2,
  UserCheck,
  Trash2,
  AlertTriangle,
} from 'lucide-react';

export const UsersManagerPage: React.FC = () => {
  const { user: currentUser } = useAuth();
  const { departments, allProfiles, reloadAllData } = useCourse();
  const [profiles, setProfiles] = useState<UserProfile[]>(() =>
    allProfiles.length > 0 ? allProfiles : dbService.getProfiles()
  );

  useEffect(() => {
    setProfiles(allProfiles.length > 0 ? allProfiles : dbService.getProfiles());
  }, [allProfiles]);

  const [search, setSearch] = useState<string>('');
  const [selectedRole, setSelectedRole] = useState<string>('all');
  const [selectedDept, setSelectedDept] = useState<string>('all');
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [confirmDeleteUser, setConfirmDeleteUser] = useState<UserProfile | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  const handleConfirmDelete = async () => {
    if (!confirmDeleteUser) return;
    const deletedName = confirmDeleteUser.full_name;
    const { error } = await invokeAdminProvisionEdgeFunction({
      action: 'delete_user_account',
      targetProfileId: confirmDeleteUser.id,
    });
    if (error) {
      setNotification(`Delete failed: ${error}`);
      setConfirmDeleteUser(null);
      return;
    }
    dbService.deleteProfile(confirmDeleteUser.id);
    setProfiles(dbService.getProfiles());
    await hydrateFromSupabase();
    reloadAllData();
    if (selectedUser?.id === confirmDeleteUser.id) {
      setSelectedUser(null);
    }
    setConfirmDeleteUser(null);
    setNotification(`Removed Supabase Auth & profile account for "${deletedName}".`);
    setTimeout(() => setNotification(null), 5000);
  };

  const filteredProfiles = profiles.filter((p) => {
    const matchesSearch =
      p.full_name.toLowerCase().includes(search.toLowerCase()) ||
      p.email.toLowerCase().includes(search.toLowerCase()) ||
      p.department.toLowerCase().includes(search.toLowerCase());

    const matchesRole = selectedRole === 'all' || p.role === selectedRole;
    const matchesDept = selectedDept === 'all' || p.department.toLowerCase().includes(selectedDept.toLowerCase());

    return matchesSearch && matchesRole && matchesDept;
  });

  const totalUsers = profiles.length;
  const facultyCount = profiles.filter((p) => p.role === 'teacher').length;
  const studentCount = profiles.filter((p) => p.role === 'student').length;
  const adminCount = profiles.filter((p) => p.role === 'admin').length;
  const hodCount = profiles.filter((p) => p.role === 'hod').length;

  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case 'admin':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-950/80 text-amber-300 border border-amber-500/40">
            <Shield className="w-3 h-3 text-amber-400" />
            <span>Administrator</span>
          </span>
        );
      case 'hod':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-bold bg-purple-950/80 text-purple-300 border border-purple-500/40 shadow-[0_0_8px_rgba(168,85,247,0.3)]">
            <Shield className="w-3 h-3 text-purple-400" />
            <span>HOD / Chair</span>
          </span>
        );
      case 'teacher':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-950/80 text-indigo-300 border border-indigo-500/40">
            <UserCheck className="w-3 h-3 text-indigo-400" />
            <span>Faculty</span>
          </span>
        );
      case 'student':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-bold bg-cyan-950/80 text-cyan-300 border border-cyan-500/40">
            <GraduationCap className="w-3 h-3 text-cyan-400" />
            <span>Student</span>
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 font-mono">
      {/* Header */}
      <div className="cyber-glass rounded-2xl border border-cyan-500/20 p-6 shadow-[0_0_30px_rgba(6,182,212,0.1)] relative overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-0.5 bg-gradient-to-r from-amber-500 via-indigo-500 to-cyan-400"></div>
        <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-cyan-400 mb-1">
          <Users className="w-4 h-4" />
          <span>INSTITUTIONAL DIRECTORY // SECURITY REGISTRY</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-tight">
          ENROLLED USERS & ACADEMIC ROSTER MATRIX
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Inspect, audit, and monitor all administrators, teaching faculty, and enrolled student accounts across academic departments.
        </p>
      </div>

      {notification && (
        <div className="p-3.5 rounded-2xl bg-emerald-950/80 border border-emerald-500/40 text-xs text-emerald-200 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span>{notification}</span>
          </div>
          <button type="button" onClick={() => setNotification(null)} className="text-emerald-300 font-bold">
            ✕
          </button>
        </div>
      )}

      {/* KPI Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
        <div className="cyber-glass p-4 rounded-2xl border border-cyan-500/20 shadow-sm flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-950/80 border border-cyan-500/40 text-cyan-400 flex items-center justify-center font-bold shadow-[0_0_10px_rgba(6,182,212,0.3)]">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-black text-slate-100 font-mono">{totalUsers}</div>
            <div className="text-[11px] font-semibold text-slate-400">Total Enrolled</div>
          </div>
        </div>

        <div className="cyber-glass p-4 rounded-2xl border border-purple-500/30 shadow-sm flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-purple-950/80 border border-purple-500/40 text-purple-400 flex items-center justify-center font-bold shadow-[0_0_10px_rgba(168,85,247,0.3)]">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-black text-purple-300 font-mono">{hodCount}</div>
            <div className="text-[11px] font-semibold text-slate-400">HODs / Chairs</div>
          </div>
        </div>

        <div className="cyber-glass p-4 rounded-2xl border border-indigo-500/30 shadow-sm flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-950/80 border border-indigo-500/40 text-indigo-400 flex items-center justify-center font-bold shadow-[0_0_10px_rgba(99,102,241,0.3)]">
            <UserCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-black text-slate-100 font-mono">{facultyCount}</div>
            <div className="text-[11px] font-semibold text-slate-400">Teaching Faculty</div>
          </div>
        </div>

        <div className="cyber-glass p-4 rounded-2xl border border-emerald-500/30 shadow-sm flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-950/80 border border-emerald-500/40 text-emerald-400 flex items-center justify-center font-bold shadow-[0_0_10px_rgba(16,185,129,0.3)]">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-black text-slate-100 font-mono">{studentCount}</div>
            <div className="text-[11px] font-semibold text-slate-400">Active Students</div>
          </div>
        </div>

        <div className="cyber-glass p-4 rounded-2xl border border-amber-500/30 shadow-sm flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-amber-950/80 border border-amber-500/40 text-amber-400 flex items-center justify-center font-bold shadow-[0_0_10px_rgba(245,158,11,0.3)]">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-black text-slate-100 font-mono">{adminCount}</div>
            <div className="text-[11px] font-semibold text-slate-400">Administrators</div>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="cyber-glass p-4 rounded-2xl border border-slate-800 shadow-sm flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-cyan-500/60 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search by name, email, department..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-700/80 rounded-xl text-xs text-cyan-200 placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-cyan-400 font-medium"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          {/* Role Filter */}
          <div className="flex items-center space-x-1 bg-slate-950 p-1 rounded-xl text-xs font-semibold border border-slate-800">
            <button
              type="button"
              onClick={() => setSelectedRole('all')}
              className={`px-2.5 py-1 rounded-lg transition-colors ${
                selectedRole === 'all' ? 'bg-cyan-500 text-slate-950 shadow-sm font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              All Roles
            </button>
            <button
              type="button"
              onClick={() => setSelectedRole('admin')}
              className={`px-2.5 py-1 rounded-lg transition-colors ${
                selectedRole === 'admin' ? 'bg-amber-500 text-slate-950 shadow-sm font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Admin
            </button>
            <button
              type="button"
              onClick={() => setSelectedRole('hod')}
              className={`px-2.5 py-1 rounded-lg transition-colors ${
                selectedRole === 'hod' ? 'bg-purple-500 text-slate-950 shadow-sm font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              HOD
            </button>
            <button
              type="button"
              onClick={() => setSelectedRole('teacher')}
              className={`px-2.5 py-1 rounded-lg transition-colors ${
                selectedRole === 'teacher' ? 'bg-indigo-500 text-slate-950 shadow-sm font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Faculty
            </button>
            <button
              type="button"
              onClick={() => setSelectedRole('student')}
              className={`px-2.5 py-1 rounded-lg transition-colors ${
                selectedRole === 'student' ? 'bg-blue-500 text-slate-950 shadow-sm font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Students
            </button>
          </div>

          {/* Department Filter */}
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs font-semibold text-cyan-300 focus:outline-none focus:ring-1 focus:ring-cyan-400"
          >
            <option value="all" className="bg-slate-950 text-slate-100">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.name}>
                {d.code} — {d.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="cyber-glass rounded-2xl border border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-950/80 border-b border-slate-800 font-bold uppercase tracking-wider text-slate-400 text-[10px]">
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Department & Semester</th>
                <th className="py-3 px-4">Institution</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredProfiles.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">
                    <Users className="w-8 h-8 mx-auto mb-2 opacity-40 text-cyan-400" />
                    <p className="font-semibold">No users found matching your criteria</p>
                  </td>
                </tr>
              ) : (
                filteredProfiles.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-900/60 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center space-x-3">
                        <div
                          className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs uppercase shadow-sm ${
                            p.role === 'admin'
                              ? 'bg-amber-950/80 text-amber-300 border border-amber-500/40'
                              : p.role === 'teacher'
                              ? 'bg-indigo-950/80 text-indigo-300 border border-indigo-500/40'
                              : 'bg-cyan-950/80 text-cyan-300 border border-cyan-500/40'
                          }`}
                        >
                          {p.full_name
                            .split(' ')
                            .map((n) => n[0])
                            .join('')
                            .slice(0, 2)}
                        </div>
                        <div>
                          <div className="font-bold text-slate-200 text-xs">{p.full_name}</div>
                          <div className="text-[11px] text-slate-400 font-mono flex items-center space-x-1">
                            <Mail className="w-3 h-3 text-slate-500" />
                            <span>{p.email}</span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">{getRoleBadge(p.role)}</td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-300">{p.department}</div>
                      {p.semester ? (
                        <div className="text-[11px] text-cyan-400 font-medium font-mono">
                          Semester {p.semester}
                          {p.section ? ` • Sec ${p.section}` : ''}
                          {p.usn ? ` • ${p.usn}` : ''}
                        </div>
                      ) : (
                        <div className="text-[11px] text-slate-500">
                          {p.role === 'hod' ? 'HOD' : p.role === 'admin' ? 'System Admin' : 'Faculty'}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-slate-400">{p.institution}</td>
                    <td className="py-3 px-4">
                      {p.credentials_released === false ? (
                        <span className="inline-flex items-center space-x-1 text-amber-300 bg-amber-950/80 px-2 py-0.5 rounded-full text-[11px] font-bold border border-amber-500/40">
                          <Shield className="w-3 h-3 text-amber-400" />
                          <span>Pending HOD</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center space-x-1 text-emerald-300 bg-emerald-950/80 px-2 py-0.5 rounded-full text-[11px] font-bold border border-emerald-500/40">
                          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                          <span>Active</span>
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center space-x-2">
                        <button
                          type="button"
                          onClick={() => setSelectedUser(p)}
                          className="px-2.5 py-1 text-xs font-semibold text-cyan-300 hover:text-cyan-200 hover:bg-cyan-950/60 rounded-lg transition-colors border border-cyan-500/30"
                        >
                          Inspect
                        </button>
                        <button
                          type="button"
                          disabled={currentUser?.id === p.id}
                          onClick={() => setConfirmDeleteUser(p)}
                          title={currentUser?.id === p.id ? 'Cannot delete active signed-in admin' : `Delete ${p.full_name}`}
                          className="inline-flex items-center space-x-1 px-2.5 py-1 text-xs font-semibold text-rose-300 hover:text-rose-200 hover:bg-rose-950/60 rounded-lg transition-colors border border-rose-500/30 disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* User Detail Inspection Modal */}
      {selectedUser && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center space-x-2">
                <Users className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-slate-900 text-sm">Account Inspection</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                ✕ Close
              </button>
            </div>

            <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-2xl">
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-sm uppercase ${
                  selectedUser.role === 'admin'
                    ? 'bg-amber-100 text-amber-800'
                    : selectedUser.role === 'teacher'
                    ? 'bg-indigo-100 text-indigo-800'
                    : 'bg-blue-100 text-blue-800'
                }`}
              >
                {selectedUser.full_name
                  .split(' ')
                  .map((n) => n[0])
                  .join('')
                  .slice(0, 2)}
              </div>
              <div>
                <div className="font-extrabold text-slate-900 text-sm">{selectedUser.full_name}</div>
                <div className="text-xs text-slate-500 font-mono">{selectedUser.email}</div>
                <div className="mt-1">{getRoleBadge(selectedUser.role)}</div>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500 font-medium">Institution</span>
                <span className="text-slate-900 font-semibold">{selectedUser.institution}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500 font-medium">Department</span>
                <span className="text-slate-900 font-semibold">{selectedUser.department}</span>
              </div>
              {selectedUser.semester && (
                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Semester Cohort</span>
                  <span className="text-blue-700 font-bold">Semester {selectedUser.semester}</span>
                </div>
              )}
              {selectedUser.designation && (
                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Designation</span>
                  <span className="text-indigo-700 font-bold">{selectedUser.designation}</span>
                </div>
              )}
              {selectedUser.qualification && (
                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Qualification</span>
                  <span className="text-slate-800 font-semibold">{selectedUser.qualification}</span>
                </div>
              )}
              {selectedUser.phone && (
                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Phone</span>
                  <span className="text-slate-800 font-mono">{selectedUser.phone}</span>
                </div>
              )}
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500 font-medium">Supabase Auth</span>
                <span className={`font-mono font-bold ${selectedUser.user_id ? 'text-emerald-700' : 'text-amber-700'}`}>
                  {selectedUser.user_id
                    ? `Verified UUID (${selectedUser.user_id.slice(0, 8)}…)`
                    : 'Legacy Pending Migration'}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500 font-medium">Enrolled Date</span>
                <span className="text-slate-700">
                  {new Date(selectedUser.created_at).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500 font-medium">Account ID</span>
                <span className="text-slate-500 font-mono text-[11px]">{selectedUser.id}</span>
              </div>
              {selectedUser.bio && (
                <div className="pt-2 space-y-1">
                  <span className="text-slate-500 font-medium block">Faculty Introduction</span>
                  <p className="text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-100 leading-relaxed max-h-24 overflow-y-auto">
                    {selectedUser.bio}
                  </p>
                </div>
              )}
              {(selectedUser.resume_url || (selectedUser.research_papers && selectedUser.research_papers.length > 0)) && (
                <div className="pt-2 flex items-center justify-between gap-2 text-[11px]">
                  {selectedUser.resume_url && (
                    <a
                      href={selectedUser.resume_url}
                      download={selectedUser.resume_url.startsWith('data:') ? selectedUser.resume_filename || 'Resume.pdf' : undefined}
                      target={selectedUser.resume_url.startsWith('data:') ? undefined : '_blank'}
                      rel="noopener noreferrer"
                      className="text-emerald-700 font-bold underline"
                    >
                      Resume: {selectedUser.resume_filename || 'View CV'}
                    </a>
                  )}
                  {selectedUser.research_papers && selectedUser.research_papers.length > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 font-bold">
                      {selectedUser.research_papers.length} Research Paper{selectedUser.research_papers.length === 1 ? '' : 's'}
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="pt-2 flex items-center justify-between gap-2">
              {currentUser?.id !== selectedUser.id ? (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteUser(selectedUser)}
                  className="inline-flex items-center space-x-1.5 px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete User</span>
                </button>
              ) : (
                <span className="text-[11px] text-slate-400">Active session account</span>
              )}
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete User Confirmation Modal */}
      {confirmDeleteUser && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-rose-500/40 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-[0_0_40px_rgba(244,63,94,0.25)]">
            <div className="flex items-center space-x-3 text-rose-400">
              <div className="p-2.5 rounded-xl bg-rose-950/80 border border-rose-500/40">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-black text-white">Delete Enrolled User?</h3>
                <p className="text-[11px] text-rose-300">This action cannot be undone.</p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-1 text-xs">
              <div className="font-bold text-white">{confirmDeleteUser.full_name}</div>
              <div className="text-slate-400">{confirmDeleteUser.email}</div>
              <div className="text-cyan-400 uppercase text-[11px] font-bold">
                Role: {confirmDeleteUser.role} • {confirmDeleteUser.department}
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-1 text-xs">
              <button
                type="button"
                onClick={() => setConfirmDeleteUser(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold shadow-[0_0_15px_rgba(244,63,94,0.4)]"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Confirm Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

