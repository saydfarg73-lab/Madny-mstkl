/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { FactItem } from './types';

export class FactLedgerEngine {
  /**
   * Parses text or document assertions into a rigorous Fact Ledger
   * distinguishing stated facts, contested claims, unknowns, and inferences.
   */
  public static extractFacts(rawText: string): FactItem[] {
    if (!rawText) return [];

    const facts: FactItem[] = [];
    const sentences = rawText.split(/[.،\n]+/).filter(s => s.trim().length > 3);

    sentences.forEach((sentence, idx) => {
      const trimmed = sentence.trim();
      let category: FactItem['category'] = 'stated';
      let confidence = 0.85;

      if (/يزعم|يدعي|يقول|ينكر|خلاف|نزاع|متنازع/i.test(trimmed)) {
        category = 'contested';
        confidence = 0.65;
      } else if (/مجهول|غير معلوم|يحتاج تحقق|لم يتبين/i.test(trimmed)) {
        category = 'unknown';
        confidence = 0.40;
      } else if (/يستنتج|يتبين|يحتمل/i.test(trimmed)) {
        category = 'inferred';
        confidence = 0.55;
      }

      facts.push({
        id: `FACT-${idx + 1}`,
        statement: trimmed,
        category,
        confidence,
      });
    });

    return facts;
  }
}
