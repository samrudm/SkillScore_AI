import { Challenge, Evaluation, Recommendation } from '../types';
import { dbService } from './supabase';

export function generatePersonalizedRecommendation(
  studentId: string,
  evaluation: Evaluation,
  currentChallengeId: string
): Recommendation | null {
  // 1. Identify the weakest competency
  const competencyEntries = Object.entries(evaluation.competency_scores);
  if (competencyEntries.length === 0) return null;

  // Sort ascending by score
  competencyEntries.sort((a, b) => a[1] - b[1]);
  const [weakestCompetency, lowestScore] = competencyEntries[0];

  // 2. Search available challenges for one that addresses this competency or follow-up
  const allChallenges = dbService.getChallenges(true); // published challenges

  // Filter out the current challenge
  const candidateChallenges = allChallenges.filter((c) => c.id !== currentChallengeId);

  // Find a challenge that targets this competency or topic
  let targetedChallenge = candidateChallenges.find((c) =>
    c.expected_competencies.some(
      (comp) => comp.toLowerCase().includes(weakestCompetency.toLowerCase()) ||
                weakestCompetency.toLowerCase().includes(comp.toLowerCase())
    )
  );

  // If none matched directly, check suggested_follow_up_competency on current challenge
  if (!targetedChallenge) {
    const currentChallenge = dbService.getChallengeById(currentChallengeId);
    if (currentChallenge?.suggested_follow_up_competency) {
      targetedChallenge = candidateChallenges.find((c) =>
        c.challenge_type.toLowerCase().includes(currentChallenge.suggested_follow_up_competency!.toLowerCase()) ||
        c.title.toLowerCase().includes(currentChallenge.suggested_follow_up_competency!.toLowerCase())
      );
    }
  }

  // Fallback to any other challenge
  if (!targetedChallenge && candidateChallenges.length > 0) {
    targetedChallenge = candidateChallenges[0];
  }

  if (!targetedChallenge) return null;

  // 3. Formulate transparent rule-based recommendation explanation
  const recommendationReason =
    lowestScore < 75
      ? `Based on your recent assessment, your performance in "${weakestCompetency}" scored ${lowestScore}%. We recommend practicing "${targetedChallenge.title}" to reinforce this competency before formal summative exams.`
      : `You demonstrated strong overall proficiency (${evaluation.final_score}%), with "${weakestCompetency}" (${lowestScore}%) having the highest room for further growth. Level up your engineering rigor with "${targetedChallenge.title}".`;

  const recommendation: Recommendation = {
    id: `rec-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    student_id: studentId,
    competency: weakestCompetency,
    challenge_id: targetedChallenge.id,
    challenge_title: targetedChallenge.title,
    recommendation_reason: recommendationReason,
    created_at: new Date().toISOString(),
    status: 'pending',
  };

  dbService.saveRecommendation(recommendation);
  return recommendation;
}

