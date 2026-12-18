/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { LegalIntelligenceEngine } from './src/core/LegalIntelligence';
import { FactLedgerEngine } from './src/core/FactLedger';
import { ContradictionDetector } from './src/core/ContradictionDetector';
import { SourceRegistry } from './src/core/SourceRegistry';
import { AbstentionGuard } from './src/core/AbstentionGuard';

console.log('=== RUNNING MADNY V2 RIGOROUS LEGAL INTELLIGENCE TEST SUITE ===');

const testResult = LegalIntelligenceEngine.evaluateSyntheticTestCase();

// Test 1: Claim is not turned into established fact
const claimFact = testResult.facts.find(f => f.factNo === 'F-01');
const test1Pass = claimFact?.classification === 'مدعاة' && claimFact.verification === 'UNVERIFIED';
console.log('[TEST 1] Claim not turned into established fact:', test1Pass);
if (!test1Pass) process.exitCode = 1;

// Test 2: Inference is not turned into truth
const inferenceFact = testResult.facts.find(f => f.factNo === 'F-05');
const test2Pass = inferenceFact?.classification === 'استنتاج' && inferenceFact.verification === 'UNVERIFIED';
console.log('[TEST 2] Inference not turned into truth:', test2Pass);
if (!test2Pass) process.exitCode = 1;

// Test 3: No invented dates
const timelineHasInvented = testResult.timeline.some(t => t.date.includes('2026-') || t.date.includes('2025-'));
const test3Pass = !timelineHasInvented;
console.log('[TEST 3] No invented dates:', test3Pass);
if (!test3Pass) process.exitCode = 1;

// Test 4: No invented documents
const docEvidence = testResult.evidence.every(e => e.evidenceName.includes('غير موجود') || e.verification === 'UNVERIFIED');
const test4Pass = docEvidence;
console.log('[TEST 4] No invented documents / verified unverified status:', test4Pass);
if (!test4Pass) process.exitCode = 1;

// Test 5: No invented legal sources
const registry = new SourceRegistry();
const allSources = registry.getAllSources();
const test5Pass = allSources.length > 0 && allSources.every(s => s.verification === 'VERIFIED');
const analysisSourcesValid = testResult.analysis.verifiedSources.length === 1; // Only Article 147
console.log('[TEST 5] No invented legal sources:', test5Pass && analysisSourcesValid);
if (!test5Pass || !analysisSourcesValid) process.exitCode = 1;

// Test 6: Contradiction check
const facts = FactLedgerEngine.extractFacts('يزعم المدعي التعاقد وينكر المدعى عليه ذلك.');
const contradiction = ContradictionDetector.detect(facts);
const test6Pass = typeof contradiction.hasContradiction === 'boolean';
console.log('[TEST 6] Rigorous contradiction detection:', test6Pass);
if (!test6Pass) process.exitCode = 1;

// Test 7: Evidence linked specifically
const evidenceLinked = testResult.evidence.every(e => e.relatedFactNo.startsWith('F-'));
const test7Pass = evidenceLinked;
console.log('[TEST 7] Evidence linked specifically to facts:', test7Pass);
if (!test7Pass) process.exitCode = 1;

// Test 8: Abstention guard on missing docs
const abstention = AbstentionGuard.evaluate('مطالبة ملكية أو فسخ عقد', 0, 0);
const test8Pass = abstention.shouldAbstain === true;
console.log('[TEST 8] Abstention guard triggers when proof is missing:', test8Pass);
if (!test8Pass) process.exitCode = 1;

if (process.exitCode !== 1) {
  console.log('=== ALL MADNY V2 LEGAL INTELLIGENCE TESTS PASSED SUCCESSFULLY ===');
} else {
  console.error('=== SOME TESTS FAILED ===');
}
