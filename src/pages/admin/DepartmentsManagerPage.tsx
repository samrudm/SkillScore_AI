import React, { useState } from 'react';
import { useCourse } from '../../context/CourseContext';
import { Department } from '../../types';
import { Building2, Plus, Edit2, Trash2, Search, X, Check, BookOpen } from 'lucide-react';

interface DepartmentsManagerPageProps {
  onSelectDepartmentForCourses?: (deptId: string) => void;
}

export const DepartmentsManagerPage: React.FC<DepartmentsManagerPageProps> = ({
  onSelectDepartmentForCourses,
}) => {
  const { departments, courses, addDepartment, deleteDepartment } = useCourse();

  const [search, setSearch] = useState<string>('');
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingDept, setEditingDept] = useState<Department | null>(null);

  const [formData, setFormData] = useState<{
    code: string;
    name: string;
    hod_name: string;
    description: string;
  }>({
    code: '',
    name: '',
    hod_name: '',
    description: '',
  });

  const filteredDepts = departments.filter(
    (d) =>
      d.name.toLowerCase().includes(search.toLowerCase()) ||
      d.code.toLowerCase().includes(search.toLowerCase())
  );

  const handleOpenAdd = () => {
    setEditingDept(null);
    setFormData({ code: '', name: '', hod_name: '', description: '' });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (dept: Department) => {
    setEditingDept(dept);
    setFormData({
      code: dept.code,
      name: dept.name,
      hod_name: dept.hod_name || '',
      description: dept.description || '',
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.code.trim() || !formData.name.trim()) {
      alert('Department Code and Name are required.');
      return;
    }

    const dept: Department = {
      id: editingDept?.id || `dept-${Date.now()}-${formData.code.toLowerCase()}`,
      code: formData.code.trim().toUpperCase(),
      name: formData.name.trim(),
      hod_name: formData.hod_name.trim(),
      description: formData.description.trim(),
      created_at: editingDept?.created_at || new Date().toISOString(),
    };

    addDepartment(dept);
    setIsModalOpen(false);
  };

  const handleDelete = (id: string, name: string) => {
    const deptCourses = courses.filter((c) => c.department_id === id);
    if (deptCourses.length > 0) {
      if (
        !confirm(
          `Department "${name}" currently has ${deptCourses.length} associated course(s). Are you sure you want to delete it?`
        )
      ) {
        return;
      }
    } else if (!confirm(`Are you sure you want to delete department "${name}"?`)) {
      return;
    }
    deleteDepartment(id);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 font-mono">
      {/* Header */}
      <div className="cyber-glass rounded-2xl border border-amber-500/30 p-6 shadow-[0_0_30px_rgba(245,158,11,0.1)] relative overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-0.5 bg-gradient-to-r from-amber-500 via-cyan-400 to-indigo-500"></div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-amber-400 mb-1">
              <Building2 className="w-4 h-4" />
              <span>INSTITUTIONAL INFRASTRUCTURE // DEPARTMENTS</span>
            </div>
            <h1 className="text-2xl font-black text-slate-100 tracking-tight">
              DEPARTMENT REGISTRY & EXPANSION MATRIX
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Configure and administer institutional engineering departments, assign department chairs, and expand academic scope.
            </p>
          </div>

          <button
            type="button"
            onClick={handleOpenAdd}
            className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 text-xs font-bold transition-all shadow-[0_0_20px_rgba(245,158,11,0.35)]"
          >
            <Plus className="w-4 h-4 font-bold" />
            <span>ADD NEW DEPARTMENT</span>
          </button>
        </div>

        {/* Search */}
        <div className="mt-5 pt-4 border-t border-slate-800 flex items-center justify-between">
          <div className="relative w-72">
            <Search className="w-4 h-4 text-amber-500/60 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search departments..."
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-950 border border-slate-700/80 rounded-xl text-amber-200 placeholder:text-slate-600 focus:ring-1 focus:ring-amber-400"
            />
          </div>
          <span className="text-xs font-semibold text-slate-400 font-mono">
            {filteredDepts.length} DEPARTMENTS REGISTERED
          </span>
        </div>
      </div>

      {/* Departments Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredDepts.map((dept) => {
          const deptCourses = courses.filter(
            (c) => c.department_id === dept.id || c.department.toLowerCase().includes(dept.code.toLowerCase())
          );
          return (
            <div
              key={dept.id}
              className="cyber-glass rounded-2xl border border-slate-800 hover:border-amber-500/40 p-6 shadow-sm hover:shadow-[0_0_25px_rgba(245,158,11,0.15)] transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="px-2.5 py-1 rounded-lg bg-amber-950/80 text-amber-300 border border-amber-500/40 font-mono font-bold text-xs shadow-[0_0_10px_rgba(245,158,11,0.2)]">
                    {dept.code}
                  </span>
                  <div className="flex items-center space-x-1">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(dept)}
                      className="p-1.5 text-slate-400 hover:text-cyan-400 rounded-lg hover:bg-slate-800 transition-colors"
                      title="Edit"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(dept.id, dept.name)}
                      className="p-1.5 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-slate-800 transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <h3 className="text-base font-bold text-slate-100 mb-1">{dept.name}</h3>
                <p className="text-xs text-slate-400 line-clamp-3 mb-4 leading-relaxed font-sans">
                  {dept.description || 'Undergraduate and postgraduate engineering program.'}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-800 flex items-center justify-between text-xs">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">
                    Head of Department
                  </span>
                  <span className="font-semibold text-slate-300">{dept.hod_name || 'Designated Chair'}</span>
                </div>

                <span className="px-2.5 py-1 rounded-full bg-slate-900 border border-slate-700 text-slate-300 font-mono font-bold text-[11px]">
                  {deptCourses.length} Courses
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / Edit Department Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="relative bg-slate-900/95 border border-amber-500/40 shadow-[0_0_50px_rgba(245,158,11,0.25)] rounded-3xl max-w-lg w-full p-6 text-slate-100 overflow-hidden font-mono">
            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-amber-500 via-orange-400 to-amber-500"></div>

            <div className="flex items-center justify-between pb-3 border-b border-amber-500/20 mb-4">
              <div className="flex items-center space-x-2">
                <Building2 className="w-5 h-5 text-amber-400" />
                <h3 className="text-base font-bold text-amber-300">
                  {editingDept ? 'EDIT DEPARTMENT MATRIX' : 'REGISTER NEW DEPARTMENT'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-amber-300 rounded-lg hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-1">
                  <label className="font-bold text-amber-400 uppercase block mb-1">
                    Code (e.g. ECE)
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                    placeholder="AIML"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-amber-200 font-bold font-mono uppercase focus:ring-1 focus:ring-amber-400"
                  />
                </div>
                <div className="col-span-2">
                  <label className="font-bold text-slate-300 uppercase block mb-1">
                    Department Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Electronics and Communication Engineering"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-slate-100 font-semibold focus:ring-1 focus:ring-amber-400"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-300 uppercase block mb-1">
                  Head of Department (HOD)
                </label>
                <input
                  type="text"
                  value={formData.hod_name}
                  onChange={(e) => setFormData({ ...formData, hod_name: e.target.value })}
                  placeholder="e.g. Dr. K. A. Radhakrishna Rao"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-slate-200 focus:ring-1 focus:ring-amber-400"
                />
              </div>

              <div>
                <label className="font-bold text-slate-300 uppercase block mb-1">
                  Department Scope & Description
                </label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Core focus areas, laboratory facilities, research domains..."
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-slate-200 focus:ring-1 focus:ring-amber-400 font-sans"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800 font-semibold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-bold text-xs shadow-[0_0_15px_rgba(245,158,11,0.3)]"
                >
                  {editingDept ? 'Update Department' : 'Create Department'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

