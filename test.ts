/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { LegalIntelligenceEngine } from './src/core/LegalIntelligence';
import { SourceRegistry } from './src/core/SourceRegistry';

console.log('=== RUNNING MADNY V2 FINAL PRECISION AUDIT TEST SUITE ===');
let failedTests = 0;

function assert(condition: boolean, testName: string) {
  if (condition) {
    console.log(`[PASS] ${testName}`);
  } else {
    console.error(`[FAIL] ${testName}`);
    failedTests++;
  }
}

// 1. Test Civil vs Commercial domain flexibility
const civilData = LegalIntelligenceEngine.evaluateSyntheticTestCase('civil', false, false);
const commercialData = LegalIntelligenceEngine.evaluateSyntheticTestCase('commercial', false, false);
assert(
  civilData.analysis.domainContext !== commercialData.analysis.domainContext &&
  civilData.analysis.burdenOfProofAllocation.includes('المدنية') &&
  commercialData.analysis.burdenOfProofAllocation.includes('التجارية'),
  'Domain switch from civil to commercial correctly adapts proof allocation rules dynamically'
);

// 2. Test defendant denial without memorandum source precision
const denialFact = commercialData.facts.find(f => f.factNo === 'F-03');
assert(denialFact?.source === 'وصف الحالة الاصطناعية — يتضمن إنكار الطرف الآخر (بدون مذكرة دفاع)', 'Defendant denial source accurately reflects absence of defense memorandum');

// 3. Test presence of actual document (hasActualDoc = true)
const withDocData = LegalIntelligenceEngine.evaluateSyntheticTestCase('civil', true, true);
assert(withDocData.existingEvidence.length === 1 && withDocData.facts.find(f => f.factNo === 'F-01')?.verification === 'VERIFIED', 'Actual document inspection successfully marks fact verified');

// 4. Test presence of established date
assert(withDocData.timeline.length === 1 && withDocData.timeline[0].date === '2026-01-01', 'Established date correctly populated in timeline when present');

// 5. Test no invented claims or documents
assert(withDocData.missingEvidenceDetails.noAttachedDocuments === false, 'Missing documents state accurately reflects actual document presence');

// 6. Source Registry integrity check
const registry = new SourceRegistry();
assert(registry.getAllSources().length > 0 && registry.getSource('SRC-CIV-147')?.verification === 'VERIFIED', 'Source Registry maintains verified official sources');

console.log(`=== TEST SUITE COMPLETED. FAILED TESTS: ${failedTests} ===`);
if (failedTests > 0) {
  process.exitCode = 1;
}
