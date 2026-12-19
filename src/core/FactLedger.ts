/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface RigorousFactItem {
  id: string;
  statement: string;
  classification: 'ثابتة بمصدر' | 'ادعاء' | 'متنازع عليها' | 'مجهولة' | 'استنتاج';
  party?: string;
  source: string;
  documentRef?: string;
  date?: string;
  verification: 'VERIFIED' | 'UNVERIFIED' | 'CONFLICTING' | 'OUTDATED';
  notes: string;
}

export class FactLedgerEngine {
  /**
   * Parses assertions ensuring user statements are NEVER automatically classified as established facts.
   * Distinguishes between: ثابتة بمصدر, ادعاء, متنازع عليها, مجهولة, استنتاج.
   */
  public static extractFacts(rawText: string, hasVerifiedDocument: boolean = false): RigorousFactItem[] {
    if (!rawText) return [];

    const facts: RigorousFactItem[] = [];
    const sentences = rawText.split(/[.،\n]+/).filter(s => s.trim().length > 3);

    sentences.forEach((sentence, idx) => {
      const trimmed = sentence.trim();
      let classification: RigorousFactItem['classification'] = 'ادعاء';
      let verification: RigorousFactItem['verification'] = 'UNVERIFIED';
      let notes = 'واقعة مدعاة من أحد الطرفين ولم يتم إثباتها مادياً.';

      if (/يزعم|يدعي|يقول|يطلب/i.test(trimmed)) {
        classification = 'ادعاء';
        verification = 'UNVERIFIED';
        notes = 'قول مرسل من أحد الأطراف بدون سند مادي مؤيد.';
      } else if (/ينكر|يخالف|نزاع|خلاف|ينازع/i.test(trimmed)) {
        classification = 'متنازع عليها';
        verification = 'CONFLICTING';
        notes = 'محل نزاع صريح يتطلب عبء إثبات.';
      } else if (/مجهول|غير معلوم|لم يثبت|غائب/i.test(trimmed)) {
        classification = 'مجهولة';
        verification = 'UNVERIFIED';
        notes = 'معلومة غائبة أو غير محددة في المستندات.';
      } else if (/يستنتج|يتبين|يحتمل|يظهر|يبدو/i.test(trimmed)) {
        classification = 'استنتاج';
        verification = 'UNVERIFIED';
        notes = 'استنتاج عقلي أو تأويل شخصي ولا يرقى لمرتبة الدليل.';
      } else {
        // Even if stated affirmatively, without verified doc, it is an 'ادعاء' NOT 'ثابتة بمصدر'
        if (hasVerifiedDocument) {
          classification = 'ثابتة بمصدر';
          verification = 'VERIFIED';
          notes = 'واقعة مدعومة بمستند رسمي تم فحص أصله.';
        } else {
          classification = 'ادعاء';
          verification = 'UNVERIFIED';
          notes = 'عبارة واردة من المستخدم ولم تُدعم بمستند معتمد؛ لا تعتبر واقعة ثابتة.';
        }
      }

      facts.push({
        id: `FACT-${idx + 1}`,
        statement: trimmed,
        classification,
        party: 'غير محدد',
        source: 'أقوال/مدخلات المستخدم',
        verification,
        notes,
      });
    });

    return facts;
  }
}
