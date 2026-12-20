export function engineerMayFinishFix(architectAnswered: boolean): boolean {
  return architectAnswered === true;
}

export function reviewRoundAllowed(
  round: number,
  maxReviewRounds: number,
): boolean {
  if (!Number.isInteger(round) || !Number.isInteger(maxReviewRounds)) {
    return false;
  }
  if (maxReviewRounds < 1) {
    return false;
  }
  return round >= 1 && round <= maxReviewRounds;
}

export function questionMustEscalate(
  askedRounds: number,
  maxQuestionRoundsBeforeEscalate: number,
): boolean {
  if (
    !Number.isInteger(maxQuestionRoundsBeforeEscalate) ||
    maxQuestionRoundsBeforeEscalate < 1
  ) {
    return true;
  }
  if (!Number.isInteger(askedRounds)) {
    return false;
  }
  return askedRounds >= maxQuestionRoundsBeforeEscalate;
}
