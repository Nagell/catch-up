import type { Check } from './contract'
import { runExercise } from './run'
import type { ParsedExercise } from '../content/types'

export interface VerifyResult {
  /** Ids of checks that passed on the starter (a starter must fail at least one check). */
  starterFailed: string[]
  /** Checks that failed on the reference solution (must be empty). */
  solutionFailed: { id: string; message?: string }[]
}

/**
 * Run the checks against an exercise's starter and its reference solution.
 * A healthy exercise has a non-empty `starterFailed` and an empty `solutionFailed`.
 */
export async function verifyExercise(
  exercise: ParsedExercise,
  checks: Check[],
): Promise<VerifyResult> {
  const starter = await runExercise(exercise.starter, checks)
  const solution = await runExercise(exercise.solution, checks)
  return {
    starterFailed: starter.checks.filter((c) => !c.passed).map((c) => c.id),
    solutionFailed: solution.checks
      .filter((c) => !c.passed)
      .map((c) => ({ id: c.id, message: c.message })),
  }
}
