/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  Scale,
  AlertCircle,
  Lock,
  Layers,
  FileCheck
} from 'lucide-react';
import { LegalIntelligenceEngine, CaseAnalysisReport } from './core/LegalIntelligence';

interface CaseItem {
  id: string;
  title: string;
  clientName: string;
  opposingParty: string;
  domain: 'civil' | 'commercial';
  status: 'pending_approval' | 'approved' | 'closed';
  createdDate: string;
  lastUpdated: string;
  messages: Array<{ role: 'user' | 'assistant'; content: string; timestamp: string }>;
  documents: Array<{ name: string; type: string; size: string; analysis?: string }>;
  parties: Array<{ name: string; role: string }>;
  reminders: Array<{ date: string; task: string }>;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<'home' | 'general' | 'special' | 'office' | 'laws' | 'synthetic'>('synthetic');
  const [generalMessages, setGeneralMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string; timestamp: string }>>([
    { role: 'assistant', content: 'أهلاً بك. أنا عبقرينو — الأستاذ المدني والتجاري. التخزين محلي (PERSISTENCE_UNVERIFIED) والمشاركة غير معتمدة (SHARING_UNVERIFIED).', timestamp: new Date().toLocaleTimeString('ar-EG') }
  ]);
  const [generalInput, setGeneralInput] = useState<string>('');
  const [cases, setCases] = useState<CaseItem[]>([]);
  const [currentCaseId, setCurrentCaseId] = useState<string | null>(null);

  const report: CaseAnalysisReport = LegalIntelligenceEngine.rebuildCaseAnalysis();

  useEffect(() => {
    const savedCases = localStorage.getItem('madny_cases');
    if (savedCases) {
      try {
        const parsed = JSON.parse(savedCases);
        setCases(parsed);
        if (parsed.length > 0) setCurrentCaseId(parsed[0].id);
      } catch {
        // fallback
      }
    } else {
      const defaultCase: CaseItem = {
        id: 'CASE-MADNY-V2-CLOSURE',
        title: 'حالة اختبار اصطناعية (الإغلاق النهائي للعيوب)',
        clientName: 'مدعي اصطناعي',
        opposingParty: 'مدعى عليه اصطناعي',
        domain: 'civil',
        status: 'pending_approval',
        createdDate: new Date().toLocaleDateString('ar-EG'),
        lastUpdated: new Date().toLocaleTimeString('ar-EG'),
        messages: [
          { role: 'assistant', content: 'تحذير: التخزين محلي على الجهاز (PERSISTENCE_UNVERIFIED). الاستشارة الخاصة مغلقة تماماً.', timestamp: new Date().toLocaleTimeString('ar-EG') }
        ],
        documents: [],
        parties: [{ name: 'المدعي', role: 'مدعي' }, { name: 'المدعى عليه', role: 'مدعى عليه' }],
        reminders: []
      };
      setCases([defaultCase]);
      setCurrentCaseId('CASE-MADNY-V2-CLOSURE');
    }
  }, []);

  return (
    <div className="min-h-screen text-[#F5E5BD] bg-[#24140f] font-sans flex flex-col selection:bg-[#D4AF37] selection:text-[#24140f]" dir="rtl">
      
      {/* Storage Audit Warning Banner */}
      <div className="bg-amber-950/90 border-b border-amber-600/50 px-4 py-2 text-center text-xs text-amber-200 font-bold flex items-center justify-center gap-2">
        <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
        <span>تدقيق التخزين: التخزين محلي على الجهاز (PERSISTENCE_UNVERIFIED) والمشاركة غير معتمدة (SHARING_UNVERIFIED). لا تستخدم بيانات سرية حقيقية.</span>
      </div>

      {/* Top Header */}
      <header className="flex items-center justify-between gap-8 px-6 py-4 bg-[#2B1914] border-b border-[#3A241B] sticky top-0 z-40 shadow-md">
        <div className="flex items-center gap-3 shrink-0 cursor-pointer" onClick={() => setActiveTab('synthetic')}>
          <div className="w-10 h-10 rounded-xl bg-[#3A241B] border border-[#D4AF37] flex items-center justify-center text-[#D4AF37]">
            <Scale className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-[#F5E5BD] whitespace-nowrap">
              عبقرينو — الأستاذ المدني والتجاري (Madny V2 — Final Defect Closure)
            </h1>
            <p className="text-xs text-[#E7C779]/80">عقل مدني وتجاري منظم — تقرير تحليلي من 10 أقسام متكاملة</p>
          </div>
        </div>

        <nav className="hidden lg:flex items-center gap-5 text-sm font-medium text-[#F5E5BD]/80">
          <button onClick={() => setActiveTab('home')} className={`hover:text-[#D4AF37] transition-colors whitespace-nowrap ${activeTab === 'home' ? 'text-[#D4AF37] font-bold border-b-2 border-[#D4AF37] pb-1' : ''}`}>الرئيسية</button>
          <button onClick={() => setActiveTab('general')} className={`hover:text-[#D4AF37] transition-colors whitespace-nowrap ${activeTab === 'general' ? 'text-[#D4AF37] font-bold border-b-2 border-[#D4AF37] pb-1' : ''}`}>العامة</button>
          <button onClick={() => setActiveTab('synthetic')} className={`hover:text-[#D4AF37] transition-colors whitespace-nowrap text-[#E7C779] font-bold ${activeTab === 'synthetic' ? 'border-b-2 border-[#D4AF37] pb-1' : ''}`}>التقرير التحليلي (10 أقسام)</button>
          <button onClick={() => setActiveTab('special')} className={`hover:text-[#D4AF37] transition-colors whitespace-nowrap opacity-60 ${activeTab === 'special' ? 'text-[#D4AF37] font-bold border-b-2 border-[#D4AF37] pb-1' : ''}`}>الخاصة (مقفلة)</button>
          <button onClick={() => setActiveTab('office')} className={`hover:text-[#D4AF37] transition-colors whitespace-nowrap ${activeTab === 'office' ? 'text-[#D4AF37] font-bold border-b-2 border-[#D4AF37] pb-1' : ''}`}>المكتب</button>
          <button onClick={() => setActiveTab('laws')} className={`hover:text-[#D4AF37] transition-colors whitespace-nowrap ${activeTab === 'laws' ? 'text-[#D4AF37] font-bold border-b-2 border-[#D4AF37] pb-1' : ''}`}>القوانين</button>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => setActiveTab('synthetic')}
            className="flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#24140f] bg-[#D4AF37] hover:bg-[#E7C779] rounded-lg transition-all shadow"
          >
            <Layers className="w-4 h-4" />
            <span>عرض التقرير القانوني</span>
          </button>
        </div>
      </header>

      {/* Mobile Tab Bar */}
      <div className="flex lg:hidden bg-[#2B1914] border-b border-[#3A241B] px-2 py-2 overflow-x-auto gap-2 justify-around sticky top-[105px] z-30 shadow">
        <button onClick={() => setActiveTab('home')} className={`px-2.5 py-1 text-xs rounded ${activeTab === 'home' ? 'bg-[#3A241B] text-[#D4AF37] font-bold' : 'text-[#F5E5BD]/70'}`}>الرئيسية</button>
        <button onClick={() => setActiveTab('general')} className={`px-2.5 py-1 text-xs rounded ${activeTab === 'general' ? 'bg-[#3A241B] text-[#D4AF37] font-bold' : 'text-[#F5E5BD]/70'}`}>العامة</button>
        <button onClick={() => setActiveTab('synthetic')} className={`px-2.5 py-1 text-xs rounded ${activeTab === 'synthetic' ? 'bg-[#3A241B] text-[#E7C779] font-bold' : 'text-[#F5E5BD]/70'}`}>التقرير</button>
        <button onClick={() => setActiveTab('special')} className={`px-2.5 py-1 text-xs rounded opacity-50`}>الخاصة</button>
        <button onClick={() => setActiveTab('office')} className={`px-2.5 py-1 text-xs rounded ${activeTab === 'office' ? 'bg-[#3A241B] text-[#D4AF37] font-bold' : 'text-[#F5E5BD]/70'}`}>المكتب</button>
        <button onClick={() => setActiveTab('laws')} className={`px-2.5 py-1 text-xs rounded ${activeTab === 'laws' ? 'bg-[#3A241B] text-[#D4AF37] font-bold' : 'text-[#F5E5BD]/70'}`}>القوانين</button>
      </div>

      <main className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full space-y-8">
        
        {/* ================= TAB 1: HOME ================= */}
        {activeTab === 'home' && (
          <div className="space-y-8 animate-fade-in">
            <div className="bg-[#2B1914] border border-[#3A241B] rounded-2xl p-8 md:p-12 shadow-2xl relative overflow-hidden">
              <div className="max-w-3xl space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#3A241B] border border-[#D4AF37]/40 text-xs font-medium text-[#E7C779]">
                  <Scale className="w-4 h-4 text-[#D4AF37]" />
                  <span>Madny V2 — Final Defect Closure</span>
                </div>
                
                <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight text-[#F5E5BD] leading-tight">
                  إصلاحات هندسية شاملة — 6 سجلات مستقلة و10 أقسام للتقرير
                </h2>
                
                <p className="text-base md:text-lg text-[#F5E5BD]/80 leading-relaxed">
                  تمت مراجعة وإصلاح محركات سجل الأقوال والوقائع، مصفوفة الأدلة، كشف التناقضات، وتدقيق التخزين والمشاركة.
                </p>

                <div className="pt-4 flex flex-wrap gap-4">
                  <button
                    onClick={() => setActiveTab('synthetic')}
                    className="px-6 py-3 rounded-xl bg-[#D4AF37] text-[#24140f] hover:bg-[#E7C779] font-bold text-sm transition-all shadow flex items-center gap-2"
                  >
                    <Layers className="w-4 h-4" />
                    <span>عرض التقرير التحليلي من 10 أقسام</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 2: GENERAL CONSULTATION ================= */}
        {activeTab === 'general' && (
          <div className="bg-[#2B1914] border border-[#3A241B] rounded-2xl shadow-xl flex flex-col h-[70vh] animate-fade-in">
            <div className="px-6 py-4 border-b border-[#3A241B] flex items-center justify-between bg-[#3A241B]/40 rounded-t-2xl">
              <span className="font-bold text-base text-[#F5E5BD]">الاستشارة العامة — تخزين محلي (PERSISTENCE_UNVERIFIED)</span>
              <span className="text-xs text-amber-300">تحذير: لا توجد اتصالات بخادم خارجي (DISCONNECTED)</span>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {generalMessages.map((m, idx) => (
                <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-xl rounded-xl p-4 text-sm leading-relaxed ${m.role === 'user' ? 'bg-[#3A241B] text-[#F5E5BD]' : 'bg-[#24140f] text-[#F5E5BD] border border-[#3A241B]'}`}>
                    <div className="text-[11px] text-[#E7C779] mb-1 font-bold">{m.role === 'user' ? 'أنت' : 'عبقرينو'} ({m.timestamp})</div>
                    <p>{m.content}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 border-t border-[#3A241B] bg-[#2B1914] flex gap-3">
              <input
                type="text"
                value={generalInput}
                onChange={(e) => setGeneralInput(e.target.value)}
                placeholder="اكتب استفساراً عاماً..."
                className="flex-1 bg-[#24140f] border border-[#3A241B] rounded-xl px-4 py-3 text-sm text-[#F5E5BD] outline-none"
              />
              <button
                onClick={() => {
                  if (!generalInput.trim()) return;
                  setGeneralMessages([
                    ...generalMessages,
                    { role: 'user', content: generalInput, timestamp: new Date().toLocaleTimeString('ar-EG') },
                    { role: 'assistant', content: 'تنبيه: التخزين محلي (PERSISTENCE_UNVERIFIED). الاستشارة العامة تقدم توجيهات أولية فقط.', timestamp: new Date().toLocaleTimeString('ar-EG') }
                  ]);
                  setGeneralInput('');
                }}
                className="px-6 py-3 bg-[#D4AF37] text-[#24140f] font-bold rounded-xl"
              >
                إرسال
              </button>
            </div>
          </div>
        )}

        {/* ================= TAB 3: THE 10-SECTION REPORT (SYNTHETIC V2) ================= */}
        {activeTab === 'synthetic' && (
          <div className="space-y-10 animate-fade-in">
            <div className="bg-[#2B1914] border border-[#3A241B] p-6 rounded-2xl shadow flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-[#F5E5BD] flex items-center gap-2">
                  <FileCheck className="w-5 h-5 text-[#D4AF37]" />
                  <span>التقرير القانوني التحليلي (10 أقسام متكاملة — Madny V2)</span>
                </h2>
                <p className="text-xs text-[#E7C779] mt-1">
                  تقرير مبني على إعادة بناء ديناميكية (`rebuildCaseAnalysis`) بدون تكرار أو دمج أقسام.
                </p>
              </div>
              <div className="text-left text-[11px] font-mono text-[#E7C779]/80 bg-[#3A241B] p-3 rounded-xl border border-[#D4AF37]/30">
                <div>التخزين: {report.auditMetadata.persistenceStatus}</div>
                <div>المشاركة: {report.auditMetadata.sharingStatus}</div>
                <div>النماذج: {report.auditMetadata.externalModelStatus}</div>
              </div>
            </div>

            {/* Section 1: Case Summary */}
            <section className="bg-[#2B1914] border border-[#3A241B] rounded-2xl p-6 shadow space-y-2">
              <h3 className="text-base font-bold text-[#D4AF37]">1. ملخص الحالة</h3>
              <p className="text-sm text-[#F5E5BD]/90 bg-[#24140f] p-4 rounded-xl border border-[#3A241B]">
                {report.caseSummary}
              </p>
            </section>

            {/* Section 2: Statement & Fact Ledger */}
            <section className="bg-[#2B1914] border border-[#3A241B] rounded-2xl p-6 shadow space-y-4">
              <h3 className="text-base font-bold text-[#D4AF37]">2. سجل الأقوال والوقائع (6 سجلات مستقلة وثلاث طبقات)</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead>
                    <tr className="border-b border-[#3A241B] text-[#E7C779]">
                      <th className="p-3">المعرف</th>
                      <th className="p-3">نص القول / الواقعة</th>
                      <th className="p-3">تصنيف القول (Statement Classification)</th>
                      <th className="p-3">حالة المسألة (Issue Status)</th>
                      <th className="p-3">حالة الدليل (Evidence Status)</th>
                      <th className="p-3">المصدر</th>
                      <th className="p-3">ملاحظات التدقيق</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#3A241B]/50">
                    {report.statements.map((s) => (
                      <tr key={s.statementId} className="hover:bg-[#3A241B]/30">
                        <td className="p-3 font-mono text-[#D4AF37]">{s.statementId}</td>
                        <td className="p-3 font-medium text-[#F5E5BD]">{s.statementText}</td>
                        <td className="p-3"><span className="px-2 py-0.5 rounded bg-[#3A241B] text-[#D4AF37] font-bold">{s.statementClassification}</span></td>
                        <td className="p-3"><span className="px-2 py-0.5 rounded bg-amber-950 text-amber-300">{s.issueStatus}</span></td>
                        <td className="p-3"><span className="px-2 py-0.5 rounded bg-red-950 text-red-300">{s.evidenceStatus}</span></td>
                        <td className="p-3">{s.source}</td>
                        <td className="p-3 text-[#F5E5BD]/70">{s.auditNotes}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Section 3: Legal Issues & Status */}
            <section className="bg-[#2B1914] border border-[#3A241B] rounded-2xl p-6 shadow space-y-3">
              <h3 className="text-base font-bold text-[#D4AF37]">3. المسائل القانونية وحالتها</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {report.legalIssues.map((li) => (
                  <div key={li.issueId} className="bg-[#24140f] p-4 rounded-xl border border-[#3A241B] flex items-center justify-between">
                    <div>
                      <span className="font-mono text-[#E7C779] text-[10px]">{li.issueId}</span>
                      <div className="font-bold text-[#F5E5BD] mt-0.5">{li.title}</div>
                    </div>
                    <span className="px-2.5 py-1 rounded bg-[#3A241B] text-[#D4AF37] font-bold text-[11px]">{li.status}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* Section 4: Evidence Matrix */}
            <section className="bg-[#2B1914] border border-[#3A241B] rounded-2xl p-6 shadow space-y-4">
              <h3 className="text-base font-bold text-[#D4AF37]">4. مصفوفة الأدلة (فصل صريح)</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="bg-[#24140f] p-4 rounded-xl border border-[#3A241B] space-y-2">
                  <div className="font-bold text-[#E7C779]">أ. أدلة موجودة فعلياً:</div>
                  <div className="text-[#F5E5BD]/60">لا توجد أدلة مقدمة في هذه الحالة.</div>
                </div>
                <div className="bg-[#24140f] p-4 rounded-xl border border-[#3A241B] space-y-2">
                  <div className="font-bold text-amber-400">ب. مستندات مقترحة مشروطة غير مقدمة:</div>
                  <ul className="list-disc list-inside text-amber-200/90 space-y-1">
                    {report.evidenceMatrix.missingSuggestions.map((m) => (
                      <li key={m.evidenceId}>{m.evidenceName} ({m.notes})</li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>

            {/* Section 5: Timeline */}
            <section className="bg-[#2B1914] border border-[#3A241B] rounded-2xl p-6 shadow space-y-3">
              <h3 className="text-base font-bold text-[#D4AF37]">5. الخط الزمني</h3>
              <div className="bg-[#24140f] p-4 rounded-xl border border-[#3A241B] text-xs text-[#F5E5BD]/90 space-y-2">
                <p>{report.timeline.timelineNotes}</p>
                <div className="text-[#E7C779] font-bold">عدد السجلات بلا تاريخ محدد: {report.timeline.unknownDateCount} سجلات أقوال.</div>
                {report.timeline.events.map((ev) => (
                  <div key={ev.eventId} className="bg-[#3A241B] p-3 rounded-lg border border-[#D4AF37]/30 mt-2">
                    <span className="font-mono text-[#D4AF37]">{ev.date}</span> ({ev.dateType}): {ev.eventDescription}
                  </div>
                ))}
              </div>
            </section>

            {/* Section 6: Party Positions */}
            <section className="bg-[#2B1914] border border-[#3A241B] rounded-2xl p-6 shadow space-y-3">
              <h3 className="text-base font-bold text-[#D4AF37]">6. مواقف الأطراف</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                {report.partyPositions.map((pp, idx) => (
                  <div key={idx} className="bg-[#24140f] p-4 rounded-xl border border-[#3A241B] space-y-2">
                    <div className="font-bold text-[#D4AF37]">الطرف: {pp.partyName}</div>
                    <div>الأقوال المسجلة: {pp.statements.join(' · ')}</div>
                  </div>
                ))}
              </div>
            </section>

            {/* Section 7: Conditional Legal Analysis */}
            <section className="bg-[#2B1914] border border-[#3A241B] rounded-2xl p-6 shadow space-y-3">
              <h3 className="text-base font-bold text-[#D4AF37]">7. التحليل القانوني المشروط</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="bg-[#24140f] p-4 rounded-xl border border-[#3A241B] space-y-1">
                  <div className="font-bold text-[#E7C779]">طبيعة العلاقة القانونية:</div>
                  <p className="text-[#F5E5BD]/90">{report.conditionalLegalAnalysis.legalNature}</p>
                </div>
                <div className="bg-[#24140f] p-4 rounded-xl border border-[#3A241B] space-y-1">
                  <div className="font-bold text-[#E7C779]">توزيع عبء الإثبات:</div>
                  <p className="text-[#F5E5BD]/90">{report.conditionalLegalAnalysis.burdenOfProof}</p>
                </div>
              </div>
            </section>

            {/* Section 8: Deficits */}
            <section className="bg-[#2B1914] border border-[#3A241B] rounded-2xl p-6 shadow space-y-3">
              <h3 className="text-base font-bold text-[#D4AF37]">8. النواقص</h3>
              <ul className="list-disc list-inside text-xs text-[#F5E5BD]/90 bg-[#24140f] p-4 rounded-xl border border-[#3A241B] space-y-1">
                {report.deficits.map((d, i) => <li key={i}>{d}</li>)}
              </ul>
            </section>

            {/* Section 9: Final Opinion Obstacles */}
            <section className="bg-[#2B1914] border border-[#3A241B] rounded-2xl p-6 shadow space-y-3">
              <h3 className="text-base font-bold text-[#D4AF37]">9. موانع الرأي النهائي</h3>
              <ul className="list-disc list-inside text-xs text-amber-300 bg-[#24140f] p-4 rounded-xl border border-[#3A241B] space-y-1">
                {report.finalOpinionObstacles.map((fo, i) => <li key={i}>{fo}</li>)}
              </ul>
            </section>

            {/* Section 10: Next Steps */}
            <section className="bg-[#2B1914] border border-[#3A241B] rounded-2xl p-6 shadow space-y-3">
              <h3 className="text-base font-bold text-[#D4AF37]">10. الخطوة التالية</h3>
              <div className="space-y-2 text-xs">
                {report.nextSteps.map((ns) => (
                  <div key={ns.issueId} className="bg-[#24140f] p-3.5 rounded-xl border border-[#3A241B]">
                    <span className="font-mono text-[#D4AF37]">{ns.issueId}: </span>
                    <span className="text-[#F5E5BD]/90">{ns.instruction}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* ================= TAB 4: OFFICE ================= */}
        {activeTab === 'office' && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-[#2B1914] border border-[#3A241B] p-6 rounded-2xl shadow">
              <h2 className="text-xl font-bold text-[#F5E5BD]">المكتب — تخزين محلي (PERSISTENCE_UNVERIFIED)</h2>
            </div>
          </div>
        )}

        {/* ================= TAB 5: LAWS ================= */}
        {activeTab === 'laws' && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-[#2B1914] border border-[#3A241B] p-6 rounded-2xl shadow">
              <h2 className="text-xl font-bold text-[#F5E5BD]">المكتبة القانونية — المصادر</h2>
            </div>
            <div className="bg-[#2B1914] border border-[#3A241B] p-6 rounded-2xl space-y-2">
              <div className="text-xs text-amber-400 font-bold">LEGAL_RULE_UNVERIFIED</div>
              <h3 className="font-bold text-[#F5E5BD]">قواعد عبء الإثبات</h3>
              <p className="text-sm text-[#F5E5BD]/80">"البينة على من ادعى واليمين على من أنكر، وفق شروط الإثبات الموضوعية."</p>
            </div>
          </div>
        )}

        {/* ================= TAB 6: SPECIAL (LOCKED) ================= */}
        {activeTab === 'special' && (
          <div className="bg-[#2B1914] border border-red-900/50 rounded-2xl p-12 text-center space-y-4">
            <Lock className="w-12 h-12 text-red-400 mx-auto" />
            <h2 className="text-xl font-bold text-red-200">الاستشارة الخاصة مغلقة تماماً</h2>
            <p className="text-xs text-[#F5E5BD]/70 max-w-md mx-auto">
              الاستشارة الخاصة مغلقة تماماً ولا يُسمح بفتحها أو تحصيل رسوم منها.
            </p>
          </div>
        )}
      </main>

      <footer className="py-4 text-center text-xs text-amber-300/80 border-t border-[#3A241B] bg-[#2B1914]">
        تدقيق التخزين والمشاركة: PERSISTENCE_UNVERIFIED &amp; SHARING_UNVERIFIED. الاستشارة الخاصة مغلقة تماماً.
      </footer>
    </div>
  );
}
