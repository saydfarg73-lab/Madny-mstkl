/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type VerificationState = 'VERIFIED' | 'UNVERIFIED' | 'CONFLICTING' | 'OUTDATED';

export interface FactItem {
  id: string;
  statement: string;
  category: 'stated' | 'contested' | 'unknown' | 'inferred';
  sourceId?: string;
  confidence: number;
}

export interface SourceItem {
  id: string;
  name: string;
  authority: string;
  referenceNo?: string;
  date?: string;
  verification: VerificationState;
  url?: string;
}

export interface ContradictionReport {
  hasContradiction: boolean;
  details: string[];
  severity: 'low' | 'medium' | 'high';
}
