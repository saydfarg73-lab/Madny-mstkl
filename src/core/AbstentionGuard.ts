/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export class AbstentionGuard {
  /**
   * Enforces epistemic discipline: prevents overconfidence or hallucination
   * when critical data or documents are missing.
   */
  public static evaluate(query: string, factsCount: number, docsCount: number): { shouldAbstain: boolean; message?: string } {
    if (!query || query.trim().length < 5) {
      return { shouldAbstain: true, message: 'السؤال قصير جداً ولا توجد وقائع كافية لإبداء رأي قانوني جازم.' };
    }

    if (/ملكية عقار|تزوير|فسخ عقد|إفلاس/i.test(query) && docsCount === 0 && factsCount < 2) {
      return {
        shouldAbstain: true,
        message: 'تم تفعيل حارس الامتناع (Abstention Guard): المسألة القانونية المطروحة تتطلب فحص المستندات الأصلية (مثل العقود والشيكات) ولا يمكن الجزم بها دون مرفقات.',
      };
    }

    return { shouldAbstain: false };
  }
}
