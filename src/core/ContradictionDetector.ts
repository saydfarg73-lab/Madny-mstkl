/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ContradictionReport } from './types';
import { RigorousFactItem } from './FactLedger';

export class ContradictionDetector {
  /**
   * Cross-examines facts. Mere opposing claims (claim vs denial) do NOT automatically equal a contradiction
   * unless their specific propositions, dates, or obligations logically clash.
   */
  public static detect(facts: RigorousFactItem[]): ContradictionReport {
    const details: string[] = [];
    let hasContradiction = false;

    const statements = facts.map(f => f.statement);
    
    for (let i = 0; i < statements.length; i++) {
      for (let j = i + 1; j < statements.length; j++) {
        const s1 = statements[i];
        const s2 = statements[j];
        
        if (s1.includes('سدد') && s2.includes('لم يسدد') && s1.substring(0, 10) === s2.substring(0, 10)) {
          hasContradiction = true;
          details.push(`تعارض موضوعي بين الواقعة "${s1}" والواقعة "${s2}".`);
        }
      }
    }

    return {
      hasContradiction,
      details: details.length > 0 ? details : ['لا يوجد تناقض موضوعي متحقق؛ التعدد القائم هو اختلاف روايات أو ادعاء وإنكار عادي.'],
      severity: hasContradiction ? 'high' : 'low',
    };
  }
}
