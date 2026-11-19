import React, { useState } from 'react';
import { useCourse } from '../../context/CourseContext';
import { Challenge } from '../../types';
import {
  FolderKanban,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Sparkles,
  Trash2,
  FileEdit,
  Eye,
  BookOpen,
} from 'lucide-react';
import { ChallengeReviewModal } from '../../components/challenges/ChallengeReviewModal';
import { ChallengeGeneratorModal } from '../../components/challenges/ChallengeGeneratorModal';

export const ChallengeLibraryPage: React.FC = () => {
  const {
    challenges,
    saveChallenge,
    deleteChallenge,
    assignChallenge,
    unassignChallenge,
    attempts,
    activeCourse,
  } = useCourse();

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [selectedChallengeForReview, setSelectedChallengeForReview] = useState<Challenge | null>(null);
  const [isGeneratorOpen, setIsGeneratorOpen] = useState<boolean>(false);
  const [notification, setNotification] = useState<string | null>(null);

  const filteredChallenges = challenges.filter((c) => {
    const matchesSearch =
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.challenge_type.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.scenario.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleAssign = (challenge: Challenge) => {
    assignChallenge(challenge.id);
    setNotification(`"${challenge.title}" is now assigned! It is immediately live and visible to all students.`);
    setTimeout(() => setNotification(null), 5000);
  };

  const handleUnassign = (challenge: Challenge) => {
    unassignChallenge(challenge.id);
    setNotification(`"${challenge.title}" has been moved to drafts and hidden from student view.`);
    setTimeout(() => setNotification(null), 5000);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-mono">
      {/* Header */}
      <div className="cyber-glass rounded-2xl border border-cyan-500/20 p-6 shadow-[0_0_30px_rgba(6,182,212,0.1)] relative overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-0.5 bg-gradient-to-r from-cyan-500 via-indigo-500 to-purple-500"></div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-cyan-400 mb-1">
              <FolderKanban className="w-4 h-4" />
              <span>SIMULATION REPOSITORY • {activeCourse.course_code}</span>
            </div>
            <h1 className="text-2xl font-black text-slate-100 tracking-tight">
              ASSESSMENT LIBRARY & RUBRIC REGISTRY
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Textbook-grounded assessments for <strong className="text-cyan-300">{activeCourse.course_name}</strong>. Published assessments are delivered only to {activeCourse.department} (Sem {activeCourse.semester}) students.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsGeneratorOpen(true)}
            className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 via-cyan-500 to-indigo-600 hover:from-blue-500 hover:to-cyan-400 text-slate-950 text-xs font-bold transition-all shadow-[0_0_20px_rgba(6,182,212,0.35)]"
          >
            <Plus className="w-4 h-4 font-bold" />
            <span>GENERATE ASSESSMENTS</span>
          </button>
        </div>

        {/* Search & Filters */}
        <div className="mt-6 pt-5 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-cyan-500/60 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search challenges, keywords..."
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-950 border border-slate-700/80 rounded-xl text-cyan-200 placeholder:text-slate-600 focus:ring-1 focus:ring-cyan-400 focus:border-cyan-400 font-mono"
            />
          </div>

          <div className="flex items-center space-x-2 text-xs">
            <span className="text-slate-400 font-semibold">Filter:</span>
            <button
              type="button"
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1 rounded-lg font-bold transition-colors ${
                statusFilter === 'all'
                  ? 'bg-cyan-500 text-slate-950 shadow-[0_0_10px_rgba(6,182,212,0.4)]'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              All ({challenges.length})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('published')}
              className={`px-3 py-1 rounded-lg font-bold transition-colors ${
                statusFilter === 'published'
                  ? 'bg-emerald-500 text-slate-950 shadow-[0_0_10px_rgba(16,185,129,0.4)]'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              Assigned ({challenges.filter((c) => c.status === 'published').length})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('draft')}
              className={`px-3 py-1 rounded-lg font-bold transition-colors ${
                statusFilter === 'draft'
                  ? 'bg-amber-500 text-slate-950 shadow-[0_0_10px_rgba(245,158,11,0.4)]'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              Drafts ({challenges.filter((c) => c.status === 'draft').length})
            </button>
          </div>
        </div>
      </div>

      {/* Assignment Feedback Banner */}
      {notification && (
        <div className="p-4 bg-emerald-950/60 border border-emerald-500/40 rounded-2xl flex items-center justify-between text-xs text-emerald-300 font-medium shadow-[0_0_20px_rgba(16,185,129,0.2)] animate-fade-in">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span>{notification}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotification(null)}
            className="text-emerald-400 hover:text-emerald-200 font-bold ml-4"
          >
            ✕
          </button>
        </div>
      )}

      {/* Challenges Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredChallenges.map((challenge) => (
          <div
            key={challenge.id}
            className="cyber-glass rounded-2xl border border-slate-800 hover:border-cyan-500/40 shadow-sm p-6 hover:shadow-[0_0_25px_rgba(6,182,212,0.15)] transition-all flex flex-col justify-between"
          >
            <div>
              {/* Badges row */}
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-cyan-950/80 text-cyan-300 border border-cyan-500/40">
                    {challenge.co_id}
                  </span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-700">
                    {challenge.difficulty}
                  </span>
                  {challenge.global_region && (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-indigo-950/80 text-indigo-300 border border-indigo-500/40">
                      🌍 {challenge.global_region}
                    </span>
                  )}
                  {challenge.due_date && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-950/80 text-amber-300 border border-amber-500/40">
                      Due: {new Date(challenge.due_date).toLocaleDateString()}
                    </span>
                  )}
                </div>

                {challenge.status === 'published' ? (
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full border bg-emerald-950/80 text-emerald-300 border-emerald-500/40 flex items-center space-x-1 shadow-[0_0_10px_rgba(16,185,129,0.2)]">
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                    <span>Live • Assigned</span>
                  </span>
                ) : (
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full border bg-amber-950/80 text-amber-300 border-amber-500/40 flex items-center space-x-1">
                    <Clock className="w-3 h-3 text-amber-400" />
                    <span>Draft</span>
                  </span>
                )}
              </div>

              {/* Title */}
              <h3 className="text-base font-bold text-slate-100 mb-2 leading-snug">
                {challenge.title}
              </h3>

              {/* Scenario excerpt */}
              <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed mb-4 font-sans">
                {challenge.scenario}
              </p>

              {/* Competencies preview */}
              <div className="flex flex-wrap gap-1.5 mb-4">
                {challenge.expected_competencies.slice(0, 3).map((comp, i) => (
                  <span
                    key={i}
                    className="text-[10px] font-medium px-2 py-0.5 bg-slate-900 text-slate-300 border border-slate-800 rounded"
                  >
                    {comp}
                  </span>
                ))}
                {challenge.expected_competencies.length > 3 && (
                  <span className="text-[10px] text-slate-500 font-medium">
                    +{challenge.expected_competencies.length - 3} more
                  </span>
                )}
              </div>
            </div>

            {/* Card Footer */}
            <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
              <div className="text-[11px] text-slate-500 font-mono">
                <span>Rubric: {challenge.rubric.length} Criteria</span>
                <span className="mx-1.5">•</span>
                <span className="text-cyan-400 font-semibold">
                  {attempts.filter((a) => a.challenge_id === challenge.id).length} Submissions
                </span>
              </div>

              <div className="flex items-center space-x-2">
                {challenge.status === 'published' ? (
                  <button
                    type="button"
                    onClick={() => handleUnassign(challenge)}
                    className="text-xs px-2.5 py-1.5 rounded-lg font-semibold bg-slate-900 hover:bg-rose-950/40 text-slate-400 hover:text-rose-300 border border-slate-800 hover:border-rose-500/40 transition-colors"
                  >
                    Unassign
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleAssign(challenge)}
                    className="text-xs px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold transition-all shadow-[0_0_10px_rgba(6,182,212,0.3)] flex items-center space-x-1"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-slate-950" />
                    <span>Assign</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setSelectedChallengeForReview(challenge)}
                  className="text-xs px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold rounded-lg transition-colors flex items-center space-x-1"
                >
                  <FileEdit className="w-3.5 h-3.5" />
                  <span>Review</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Review & Edit Modal */}
      {selectedChallengeForReview && (
        <ChallengeReviewModal
          challenge={selectedChallengeForReview}
          isOpen={Boolean(selectedChallengeForReview)}
          onClose={() => setSelectedChallengeForReview(null)}
          onSave={(saved) => {
            saveChallenge(saved);
            setSelectedChallengeForReview(null);
          }}
          onPublish={(pub) => {
            saveChallenge(pub);
            setSelectedChallengeForReview(null);
          }}
          onDelete={(id) => {
            deleteChallenge(id);
            setSelectedChallengeForReview(null);
          }}
        />
      )}

      {/* Generator Modal */}
      <ChallengeGeneratorModal
        isOpen={isGeneratorOpen}
        onClose={() => setIsGeneratorOpen(false)}
        onGenerated={(newC) => {
          setIsGeneratorOpen(false);
          setSelectedChallengeForReview(newC);
        }}
        onGeneratedMultiple={(generatedList) => {
          setIsGeneratorOpen(false);
          const dueLabel = generatedList[0]?.due_date
            ? ` (Due: ${new Date(generatedList[0].due_date).toLocaleDateString()})`
            : '';
          setNotification(
            `${generatedList.length} unique assessments generated & assigned for ${activeCourse.department} (Sem ${activeCourse.semester})${dueLabel}!`
          );
          setTimeout(() => setNotification(null), 6000);
        }}
      />
    </div>
  );
};

