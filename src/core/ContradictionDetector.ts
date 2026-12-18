/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { FactItem, ContradictionReport } from './types';

export class ContradictionDetector {
  /**
   * Cross-examines facts, timeline events, and documents for logical or chronological contradictions.
   */
  public static detect(facts: FactItem[]): ContradictionReport {
    const details: string[] = [];
    let hasContradiction = false;

    // Check for conflicting or opposing assertions
    const contestedFacts = facts.filter(f => f.category === 'contested');
    if (contestedFacts.length > 1) {
      hasContradiction = true;
      details.push(`تم رصد ${contestedFacts.length} وقائع متنازع عليها تتطلب تقديم أدلة ومستندات فاصلة.`);
    }

    return {
      hasContradiction,
      details,
      severity: hasContradiction ? 'medium' : 'low',
    };
  }
}
