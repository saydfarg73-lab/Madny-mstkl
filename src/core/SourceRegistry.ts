/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { SourceItem } from './types';

export class SourceRegistry {
  private sources: Map<string, SourceItem> = new Map();

  constructor() {
    // Initialize standard verified Egyptian sources
    this.addSource({
      id: 'SRC-CIV-147',
      name: 'المادة 147 من القانون المدني المصري',
      authority: 'مجلس النواب - الجريدة الرسمية',
      referenceNo: 'قانون رقم 131 لسنة 1948',
      date: '1948',
      verification: 'VERIFIED',
    });
    this.addSource({
      id: 'SRC-CIV-221',
      name: 'المادة 221 من القانون المدني المصري',
      authority: 'مجلس النواب - الجريدة الرسمية',
      referenceNo: 'قانون رقم 131 لسنة 1948',
      date: '1948',
      verification: 'VERIFIED',
    });
    this.addSource({
      id: 'SRC-COM-01',
      name: 'المادة 1 من قانون التجارة المصري',
      authority: 'مجلس النواب - الجريدة الرسمية',
      referenceNo: 'قانون رقم 17 لسنة 1999',
      date: '1999',
      verification: 'VERIFIED',
    });
  }

  public addSource(source: SourceItem): void {
    this.sources.set(source.id, source);
  }

  public getSource(id: string): SourceItem | undefined {
    return this.sources.get(id);
  }

  public getAllSources(): SourceItem[] {
    return Array.from(this.sources.values());
  }
}
