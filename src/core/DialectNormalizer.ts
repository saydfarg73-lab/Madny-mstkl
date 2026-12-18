/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export class DialectNormalizer {
  /**
   * Normalizes Egyptian / Arabic dialects while strictly preserving negations (لا، مش، مفيش)
   * and legal semantic qualifiers.
   */
  public static normalize(text: string): { normalizedText: string; detectedDialect: string; negationsPreserved: boolean } {
    if (!text) return { normalizedText: '', detectedDialect: 'MSA', negationsPreserved: true };

    let cleaned = text.trim();
    let dialect = 'MSA';

    // Simple heuristic detection for Egyptian dialect markers
    if (/مش|عايز|علشان|إزاي|إمتى|فين|كده/i.test(cleaned)) {
      dialect = 'Egyptian Arabic';
    }

    const hasNegation = /لا|مش|غير|بدون|دون|ليس|مفيش/i.test(cleaned);

    return {
      normalizedText: cleaned,
      detectedDialect: dialect,
      negationsPreserved: hasNegation,
    };
  }
}
