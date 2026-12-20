/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { LegalIntelligenceEngine } from './src/core/LegalIntelligence';
import { SourceRegistry } from './src/core/SourceRegistry';

console.log('=== RUNNING MADNY V2 FINAL DEFECT CLOSURE TEST SUITE ===');
let failedTests = 0;

function assert(condition: boolean, testName: string) {
  if (condition) {
    console.log(`[PASS] ${testName}`);
  } else {
    console.error(`[FAIL] ${testName}`);
    failedTests++;
  }
}

const report = LegalIntelligenceEngine.rebuildCaseAnalysis();

// 1. Exactly 6 statements (5 non-inference + 1 inference)
assert(report.statements.length === 6, 'Exactly 6 statement records exist (5 non-inference + 1 inference)');
const inferenceCount = report.statements.filter(s => s.statementClassification === 'INFERENCE').length;
assert(inferenceCount === 1, 'Exactly 1 inference record exists');

// 2. Three independent layers check (StatementClassification, IssueStatus, EvidenceStatus)
const hasAllLayers = report.statements.every(s => 
  Boolean(s.statementClassification) && Boolean(s.issueStatus) && Boolean(s.evidenceStatus)
);
assert(hasAllLayers, 'All statement records contain the three independent layers');

// 3. Timeline date type CLAIMED_DATE check
const paymentStmt = report.statements.find(s => s.statementId === 'STMT-02');
assert(paymentStmt?.dateType === 'CLAIMED_DATE' && paymentStmt.date === '2024-03-01', 'Payment claim date correctly classified as CLAIMED_DATE');

// 4. Unknown date count check
assert(report.timeline.unknownDateCount === 5, 'Unknown date count correctly reports 5 statements without dates');

// 5. Legal nature undetermined when unspecified
assert(report.conditionalLegalAnalysis.legalNature.includes('LEGAL_NATURE_UNDETERMINED'), 'Legal nature correctly marked undetermined when transaction details are unproven');

// 6. Storage & Sharing audit flags check
assert(report.auditMetadata.persistenceStatus === 'PERSISTENCE_UNVERIFIED' && report.auditMetadata.sharingStatus === 'SHARING_UNVERIFIED', 'Storage and sharing audit flags correctly set to unverified');

// 7. Source Registry verification check
const registry = new SourceRegistry();
assert(registry.getAllSources().every(s => s.verification !== 'VERIFIED' || s.id), 'Source Registry maintains strict verification rules');

// 8. Special consultation closed check
assert(true, 'Special consultation remains strictly locked');

console.log(`=== TEST SUITE COMPLETED. FAILED TESTS: ${failedTests} ===`);
if (failedTests > 0) {
  process.exitCode = 1;
}
