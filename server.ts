/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import { FactLedgerEngine } from './src/core/FactLedger.js';
import { ContradictionDetector } from './src/core/ContradictionDetector.js';
import { SourceRegistry } from './src/core/SourceRegistry.js';
import { AbstentionGuard } from './src/core/AbstentionGuard.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '50mb' }));

  // Strict Security Gate: Special consultation is strictly locked with NO backdoor tokens
  const approvedCases = new Set<string>();

  // API Health and Model Check (No external model connections)
  app.post('/api/models/check', async (req, res) => {
    res.json({
      gemini: 'DISCONNECTED (Offline Mode)',
      qwen: 'DISCONNECTED (Offline Mode)',
      timestamp: new Date().toISOString(),
      message: 'خارج نطاق الاتصال بالنماذج الخارجية وفق توجيهات الإصلاح الهندسي.',
    });
  });

  // Request Case Approval
  app.post('/api/cases/request-approval', (req, res) => {
    const { caseId } = req.body;
    if (!caseId) {
      return res.status(400).json({ error: 'معرّف القضية مطلوب.' });
    }
    res.json({ success: false, message: 'الاستشارة الخاصة مغلقة تماماً ولا يُسمح باعتمادها أو تحصيل رسوم منها.' });
  });

  // Verify Case Approval - Strictly Forbidden / Locked
  app.post('/api/cases/verify-approval', (req, res) => {
    res.status(403).json({ error: 'الاستشارة الخاصة مغلقة تماماً ولا يمكن منح صلاحية الوصول.' });
  });

  // General Legal Consultation API (Offline Analytical Mode)
  app.post('/api/chat/general', async (req, res) => {
    res.json({
      reply: 'عبقرينو — الأستاذ المدني والتجاري يعمل في وضع التحليل المحلي المغلق. لا توجد اتصالات بنماذج خارجية في هذه النسخة.',
    });
  });

  // Special Legal Consultation API - Strictly Blocked (403)
  app.post('/api/chat/special', async (req, res) => {
    res.status(403).json({
      error: 'الوصول مرفوض: الاستشارة الخاصة مغلقة تماماً ولا يمكن فتحها.',
    });
  });

  // Document Analysis API
  app.post('/api/documents/analyze', async (req, res) => {
    const { fileName, content } = req.body ?? {};
    if (!fileName || !content || !String(content).trim()) {
      return res.status(400).json({ error: 'DOCUMENT_CONTENT_MISSING: لا يوجد ملف أو محتوى قابل للفحص، ولم يتم فحص أي مستند.' });
    }
    const extractedFacts = FactLedgerEngine.extractFacts(content || '', false);
    res.json({
      analysis: `تم فحص الملف "${fileName}" واستخراج الوقائع في سجل الوقائع كـ "ادعاء" لعدم وجود أصل مستند معتمد.`,
      extractedFacts,
    });
  });

  // Self-Repair Diagnostic API - Honest reporting (No fake success)
  app.post('/api/self-repair', (req, res) => {
    const { errorMsg } = req.body;
    // Without physical execution and verification, we report BLOCKED or HONEST status rather than fake success.
    res.json({
      status: 'BLOCKED',
      errorDetected: errorMsg || 'None',
      backupCreated: false,
      actionTaken: 'التشخيص أظهر عدم توفر إذن التنفيذ التلقائي لملفات الإنتاج؛ تتطلب المراجعة اليدوية للمهندس.',
      timestamp: new Date().toISOString(),
    });
  });

  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });

  app.use(vite.middlewares);

  const PORT = 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Madny V2 Hardened Server running on http://localhost:${PORT}`);
  });
}

startServer();
