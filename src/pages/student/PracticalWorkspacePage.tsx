import React, { useState, useEffect } from 'react';
import { useCourse } from '../../context/CourseContext';
import { WorkspaceContainer } from '../../components/workspaces/WorkspaceContainer';
import { dbService } from '../../lib/supabase';
import { ChallengeAttempt } from '../../types';
import { ArrowLeft, AlertCircle } from 'lucide-react';

interface PracticalWorkspacePageProps {
  challengeId: string;
  mode: 'practice' | 'assessment';
  onBack: () => void;
  onSubmitted: () => void;
  onSwitchChallenge?: (challengeId: string, mode: 'practice' | 'assessment') => void;
}

export const PracticalWorkspacePage: React.FC<PracticalWorkspacePageProps> = ({
  challengeId,
  mode,
  onBack,
  onSubmitted,
  onSwitchChallenge,
}) => {
  const { challenges, createAttempt } = useCourse();

  const [currentId, setCurrentId] = useState<string>(challengeId);

  useEffect(() => {
    setCurrentId(challengeId);
  }, [challengeId]);

  const challenge =
    challenges.find((c) => c.id === currentId) || dbService.getChallengeById(currentId);
  const [activeAttempt, setActiveAttempt] = useState<ChallengeAttempt | null>(null);

  useEffect(() => {
    if (challenge) {
      const newAttempt = createAttempt(currentId, mode);
      setActiveAttempt(newAttempt);
    }
  }, [currentId, mode, challenge?.id]);

  const handleSwitch = (newChallengeId: string, newMode: 'practice' | 'assessment') => {
    setCurrentId(newChallengeId);
    if (onSwitchChallenge) {
      onSwitchChallenge(newChallengeId, newMode);
    }
  };

  if (!challenge) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center max-w-md mx-auto space-y-4">
        <AlertCircle className="w-8 h-8 text-rose-500 mx-auto" />
        <h3 className="text-base font-bold text-slate-900">Challenge Not Found</h3>
        <p className="text-xs text-slate-500">
          The requested challenge does not exist or has not yet been published by the faculty.
        </p>
        <button
          type="button"
          onClick={onBack}
          className="text-xs px-4 py-2 bg-blue-600 text-white font-bold rounded-xl"
        >
          Return to My Challenges
        </button>
      </div>
    );
  }

  if (!activeAttempt) {
    return (
      <div className="p-12 text-center text-xs text-slate-500">
        Initializing workspace session...
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center space-x-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 px-3 py-1.5 rounded-lg hover:bg-slate-200/50 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Exit Workspace</span>
        </button>
      </div>

      <WorkspaceContainer
        challenge={challenge}
        attempt={activeAttempt}
        onSubmitted={onSubmitted}
        onSwitchChallenge={handleSwitch}
      />
    </div>
  );
};

