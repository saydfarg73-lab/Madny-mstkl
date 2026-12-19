/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface LegalSourceItem {
  id: string;
  name: string;
  authority: string;
  referenceNo?: string;
  date?: string;
  verification: 'VERIFIED' | 'UNVERIFIED' | 'CONFLICTING' | 'OUTDATED';
  verificationNotes: string;
}

export class SourceRegistry {
  private sources: Map<string, LegalSourceItem> = new Map();

  constructor() {
    // Only strictly verified official legislative references
    this.addSource({
      id: 'SRC-CIV-147',
      name: 'المادة 147 من القانون المدني المصري',
      authority: 'مجلس النواب - الجريدة الرسمية',
      referenceNo: 'قانون رقم 131 لسنة 1948',
      date: '1948',
      verification: 'VERIFIED',
      verificationNotes: 'مبدأ العقد شريعة المتعاقدين متحقق وفق النصوص التشريعية الرسمية.',
    });
    this.addSource({
      id: 'SRC-UNVERIFIED-REF',
      name: 'مبادئ عامة أو أحكام غير موثقة',
      authority: 'غير متحقق منها',
      verification: 'UNVERIFIED',
      verificationNotes: 'التحقق غير متاح لعدم توفر المرجع الرسمي الموثق المباشر.',
    });
  }

  public addSource(source: LegalSourceItem): void {
    this.sources.set(source.id, source);
  }

  public getSource(id: string): LegalSourceItem | undefined {
    return this.sources.get(id);
  }

  public getAllSources(): LegalSourceItem[] {
    return Array.from(this.sources.values());
  }
}
