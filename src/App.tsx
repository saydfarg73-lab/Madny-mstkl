/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  Scale,
  BookOpen,
  Briefcase,
  ShieldCheck,
  Key,
  Upload,
  FileText,
  Camera,
  Mic,
  Clipboard,
  Activity,
  FileSearch,
  Link2,
  Users,
  Calendar,
  Copy,
  Download,
  Printer,
  Save,
  PlusCircle,
  Trash2,
  Search,
  CheckCircle,
  AlertCircle,
  Lock,
  Unlock,
  Send,
  RefreshCw,
  Eye,
  EyeOff,
  FileCheck,
  Layers
} from 'lucide-react';
import { LegalIntelligenceEngine } from './core/LegalIntelligence';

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
  const [activeTab, setActiveTab] = useState<'home' | 'general' | 'special' | 'office' | 'laws' | 'synthetic'>('home');
  const [customKey, setCustomKey] = useState<string>('');
  const [showKeyModal, setShowKeyModal] = useState<boolean>(false);
  const [keyInput, setKeyInput] = useState<string>('');
  const [showKeyText, setShowKeyText] = useState<boolean>(false);

  // General Chat state
  const [generalMessages, setGeneralMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string; timestamp: string }>>([
    { role: 'assistant', content: 'أهلاً بك. أنا عبقرينو — الأستاذ المدني والتجاري. سجلات القضايا مشتركة وتحت التدقيق المهني.', timestamp: new Date().toLocaleTimeString('ar-EG') }
  ]);
  const [generalInput, setGeneralInput] = useState<string>('');

  // Office & Cases state
  const [cases, setCases] = useState<CaseItem[]>([]);
  const [currentCaseId, setCurrentCaseId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showNewCaseModal, setShowNewCaseModal] = useState<boolean>(false);
  const [newCaseTitle, setNewCaseTitle] = useState<string>('');
  const [newCaseClient, setNewCaseClient] = useState<string>('');
  const [newCaseOpposing, setNewCaseOpposing] = useState<string>('');
  const [newCaseDomain, setNewCaseDomain] = useState<'civil' | 'commercial'>('civil');

  // Synthetic Test Case evaluation data
  const syntheticData = LegalIntelligenceEngine.evaluateSyntheticTestCase();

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
        id: 'CASE-SYNTHETIC-01',
        title: 'حالة اختبار اصطناعية: ادعاء تعاقد ومقدم دون مستند',
        clientName: 'مدعي اصطناعي',
        opposingParty: 'مدعى عليه اصطناعي',
        domain: 'civil',
        status: 'pending_approval', // Locked strictly per rules
        createdDate: new Date().toLocaleDateString('ar-EG'),
        lastUpdated: new Date().toLocaleTimeString('ar-EG'),
        messages: [
          { role: 'assistant', content: 'تحذير: السجلات مشتركة وتحت التدقيق. هذه قضية اصطناعية. الاستشارة الخاصة مغلقة تماماً.', timestamp: new Date().toLocaleTimeString('ar-EG') }
        ],
        documents: [],
        parties: [{ name: 'المدعي', role: 'مدعي' }, { name: 'المدعى عليه', role: 'مدعى عليه' }],
        reminders: []
      };
      setCases([defaultCase]);
      setCurrentCaseId('CASE-SYNTHETIC-01');
    }
  }, []);

  const triggerNotification = (msg: string) => {
    alert(msg);
  };

  const createNewCase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCaseTitle.trim()) return;

    const newId = `CASE-${Math.floor(1000 + Math.random() * 9000)}`;
    const newCase: CaseItem = {
      id: newId,
      title: newCaseTitle,
      clientName: newCaseClient || 'موكل',
      opposingParty: newCaseOpposing || 'خصم',
      domain: newCaseDomain,
      status: 'pending_approval',
      createdDate: new Date().toLocaleDateString('ar-EG'),
      lastUpdated: new Date().toLocaleTimeString('ar-EG'),
      messages: [{ role: 'assistant', content: 'تحذير: السجلات مشتركة. القضية مقفلة افتراضياً.', timestamp: new Date().toLocaleTimeString('ar-EG') }],
      documents: [],
      parties: [],
      reminders: []
    };

    setCases([newCase, ...cases]);
    setCurrentCaseId(newId);
    setShowNewCaseModal(false);
    setNewCaseTitle('');
    setNewCaseClient('');
    setNewCaseOpposing('');
    setActiveTab('synthetic');
  };

  return (
    <div className="min-h-screen text-[#F5E5BD] bg-[#24140f] font-sans flex flex-col selection:bg-[#D4AF37] selection:text-[#24140f]" dir="rtl">
      
      {/* Shared Records Warning Banner */}
      <div className="bg-amber-950/90 border-b border-amber-600/50 px-4 py-2 text-center text-xs text-amber-200 font-bold flex items-center justify-center gap-2">
        <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
        <span>تحذير تنظيمي: السجلات مشتركة وتحت التدقيق المهني الصارم. لا تستخدم بيانات قضايا حقيقية.</span>
      </div>

      {/* Top Header */}
      <header className="flex items-center justify-between gap-8 px-6 py-4 bg-[#2B1914] border-b border-[#3A241B] sticky top-0 z-40 shadow-md">
        <div className="flex items-center gap-3 shrink-0 cursor-pointer" onClick={() => setActiveTab('home')}>
          <div className="w-10 h-10 rounded-xl bg-[#3A241B] border border-[#D4AF37] flex items-center justify-center text-[#D4AF37]">
            <Scale className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-[#F5E5BD] whitespace-nowrap">
              عبقرينو — الأستاذ المدني والتجاري (Madny V2)
            </h1>
            <p className="text-xs text-[#E7C779]/80">عقل مدني وتجاري منظم — يبدأ بالواقعة والدليل</p>
          </div>
        </div>

        <nav className="hidden lg:flex items-center gap-5 text-sm font-medium text-[#F5E5BD]/80">
          <button onClick={() => setActiveTab('home')} className={`hover:text-[#D4AF37] transition-colors whitespace-nowrap ${activeTab === 'home' ? 'text-[#D4AF37] font-bold border-b-2 border-[#D4AF37] pb-1' : ''}`}>الرئيسية</button>
          <button onClick={() => setActiveTab('general')} className={`hover:text-[#D4AF37] transition-colors whitespace-nowrap ${activeTab === 'general' ? 'text-[#D4AF37] font-bold border-b-2 border-[#D4AF37] pb-1' : ''}`}>العامة</button>
          <button onClick={() => setActiveTab('synthetic')} className={`hover:text-[#D4AF37] transition-colors whitespace-nowrap text-[#E7C779] font-bold ${activeTab === 'synthetic' ? 'border-b-2 border-[#D4AF37] pb-1' : ''}`}>التحليل الاصطناعي (V2)</button>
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
            <span>فحص الحالة الاصطناعية</span>
          </button>
        </div>
      </header>

      {/* Mobile Tab Bar */}
      <div className="flex lg:hidden bg-[#2B1914] border-b border-[#3A241B] px-2 py-2 overflow-x-auto gap-2 justify-around sticky top-[105px] z-30 shadow">
        <button onClick={() => setActiveTab('home')} className={`px-2.5 py-1 text-xs rounded ${activeTab === 'home' ? 'bg-[#3A241B] text-[#D4AF37] font-bold' : 'text-[#F5E5BD]/70'}`}>الرئيسية</button>
        <button onClick={() => setActiveTab('general')} className={`px-2.5 py-1 text-xs rounded ${activeTab === 'general' ? 'bg-[#3A241B] text-[#D4AF37] font-bold' : 'text-[#F5E5BD]/70'}`}>العامة</button>
        <button onClick={() => setActiveTab('synthetic')} className={`px-2.5 py-1 text-xs rounded ${activeTab === 'synthetic' ? 'bg-[#3A241B] text-[#E7C779] font-bold' : 'text-[#F5E5BD]/70'}`}>التحليل الاصطناعي</button>
        <button onClick={() => setActiveTab('special')} className={`px-2.5 py-1 text-xs rounded opacity-50`}>الخاصة</button>
        <button onClick={() => setActiveTab('office')} className={`px-2.5 py-1 text-xs rounded ${activeTab === 'office' ? 'bg-[#3A241B] text-[#D4AF37] font-bold' : 'text-[#F5E5BD]/70'}`}>المكتب</button>
        <button onClick={() => setActiveTab('laws')} className={`px-2.5 py-1 text-xs rounded ${activeTab === 'laws' ? 'bg-[#3A241B] text-[#D4AF37] font-bold' : 'text-[#F5E5BD]/70'}`}>القوانين</button>
      </div>

      <main className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full">
        
        {/* ================= TAB 1: HOME ================= */}
        {activeTab === 'home' && (
          <div className="space-y-8 animate-fade-in">
            <div className="bg-[#2B1914] border border-[#3A241B] rounded-2xl p-8 md:p-12 shadow-2xl relative overflow-hidden">
              <div className="max-w-3xl space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#3A241B] border border-[#D4AF37]/40 text-xs font-medium text-[#E7C779]">
                  <Scale className="w-4 h-4 text-[#D4AF37]" />
                  <span>Madny V2 — عقل المستشار المدني والتجاري المنظم</span>
                </div>
                
                <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight text-[#F5E5BD] leading-tight">
                  التحليل القانوني القائم على الواقعة والدليل
                </h2>
                
                <p className="text-base md:text-lg text-[#F5E5BD]/80 leading-relaxed">
                  هذه النسخة مطورة للتركيز على سجل الوقائع الصارم، مصفوفة الأدلة، الخط الزمني، مواقف الأطراف، والتحليل القانوني متعدد المراحل دون أي افتراضات أو ادعاءات غير مسندة بالبيانات.
                </p>

                <div className="pt-4 flex flex-wrap gap-4">
                  <button
                    onClick={() => setActiveTab('synthetic')}
                    className="px-6 py-3 rounded-xl bg-[#D4AF37] text-[#24140f] hover:bg-[#E7C779] font-bold text-sm transition-all shadow flex items-center gap-2"
                  >
                    <Layers className="w-4 h-4" />
                    <span>عرض تحليل الحالة الاصطناعية (V2)</span>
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
              <span className="font-bold text-base text-[#F5E5BD]">الاستشارة العامة — السجلات مشتركة</span>
              <span className="text-xs text-amber-300">تحذير: لا تستخدم بيانات قضايا حقيقية</span>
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
                placeholder="اكتب استفساراً عاماً (ببيانات اصطناعية فقط)..."
                className="flex-1 bg-[#24140f] border border-[#3A241B] rounded-xl px-4 py-3 text-sm text-[#F5E5BD] outline-none"
              />
              <button
                onClick={() => {
                  if (!generalInput.trim()) return;
                  setGeneralMessages([
                    ...generalMessages,
                    { role: 'user', content: generalInput, timestamp: new Date().toLocaleTimeString('ar-EG') },
                    { role: 'assistant', content: 'تنبيه: السجلات مشتركة. الاستشارة العامة تقدم توجيهات أولية وتتطلب بيانات غير حقيقية.', timestamp: new Date().toLocaleTimeString('ar-EG') }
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

        {/* ================= TAB 3: SYNTHETIC V2 ANALYSIS VIEW ================= */}
        {activeTab === 'synthetic' && (
          <div className="space-y-8 animate-fade-in">
            <div className="bg-[#2B1914] border border-[#3A241B] p-6 rounded-2xl shadow">
              <h2 className="text-xl font-bold text-[#F5E5BD] flex items-center gap-2">
                <Layers className="w-5 h-5 text-[#D4AF37]" />
                <span>نتائج تحليل الحالة الاصطناعية (Madny V2)</span>
              </h2>
              <p className="text-xs text-[#E7C779] mt-1">
                اختبار الحالة: ادعاء عقد دون إرفاق، مقدم دون إيصال، إنكار الخصم، غياب الإنذار، واستنتاج تأخير متعمد دون دليل.
              </p>
            </div>

            {/* 1. Fact Ledger */}
            <div className="bg-[#2B1914] border border-[#3A241B] rounded-2xl p-6 shadow space-y-4">
              <h3 className="text-base font-bold text-[#D4AF37]">1. سجل الوقائع الحقيقي (Fact Ledger)</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead>
                    <tr className="border-b border-[#3A241B] text-[#E7C779]">
                      <th className="p-3">رقم</th>
                      <th className="p-3">نص الواقعة</th>
                      <th className="p-3">التصنيف</th>
                      <th className="p-3">الطرف</th>
                      <th className="p-3">المصدر</th>
                      <th className="p-3">حالة التحقق</th>
                      <th className="p-3">ملاحظات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#3A241B]/50">
                    {syntheticData.facts.map((f) => (
                      <tr key={f.factNo} className="hover:bg-[#3A241B]/30">
                        <td className="p-3 font-mono text-[#D4AF37]">{f.factNo}</td>
                        <td className="p-3 font-medium text-[#F5E5BD]">{f.statement}</td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${f.classification === 'ثابتة بمصدر' ? 'bg-green-950 text-green-300' : f.classification === 'متنازع عليها' ? 'bg-red-950 text-red-300' : 'bg-amber-950 text-amber-300'}`}>
                            {f.classification}
                          </span>
                        </td>
                        <td className="p-3">{f.party}</td>
                        <td className="p-3">{f.source}</td>
                        <td className="p-3 font-mono">{f.verification}</td>
                        <td className="p-3 text-[#F5E5BD]/70">{f.notes}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 2. Evidence Matrix */}
            <div className="bg-[#2B1914] border border-[#3A241B] rounded-2xl p-6 shadow space-y-4">
              <h3 className="text-base font-bold text-[#D4AF37]">2. مصفوفة الأدلة (Evidence Matrix)</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead>
                    <tr className="border-b border-[#3A241B] text-[#E7C779]">
                      <th className="p-3">اسم الدليل</th>
                      <th className="p-3">النوع</th>
                      <th className="p-3">المقدم</th>
                      <th className="p-3">الواقعة المرتبطة</th>
                      <th className="p-3">اتجاه الدلالة</th>
                      <th className="p-3">الأصل أم صورة</th>
                      <th className="p-3">التحقق</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#3A241B]/50">
                    {syntheticData.evidence.map((e, idx) => (
                      <tr key={idx} className="hover:bg-[#3A241B]/30">
                        <td className="p-3 font-bold text-[#F5E5BD]">{e.evidenceName}</td>
                        <td className="p-3">{e.type}</td>
                        <td className="p-3">{e.submitter}</td>
                        <td className="p-3 font-mono text-[#D4AF37]">{e.relatedFactNo}</td>
                        <td className="p-3"><span className="px-2 py-0.5 rounded bg-amber-950 text-amber-300 text-[11px]">{e.direction}</span></td>
                        <td className="p-3">{e.inspectedOriginal ? 'أصل' : 'صورة أو غير موجود'}</td>
                        <td className="p-3 font-mono">{e.verification}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 3. Timeline & Party Positions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-[#2B1914] border border-[#3A241B] rounded-2xl p-6 shadow space-y-3">
                <h3 className="text-base font-bold text-[#D4AF37]">3. الخط الزمني</h3>
                <ul className="space-y-2 text-xs">
                  {syntheticData.timeline.map((t, idx) => (
                    <li key={idx} className="bg-[#24140f] p-3 rounded-xl border border-[#3A241B]">
                      <div className="text-[#E7C779] font-bold">{t.date}</div>
                      <div className="text-[#F5E5BD] mt-1">{t.description}</div>
                      <div className="text-[#F5E5BD]/50 text-[10px] mt-1">التعارض: {t.contradictionNote}</div>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-[#2B1914] border border-[#3A241B] rounded-2xl p-6 shadow space-y-3">
                <h3 className="text-base font-bold text-[#D4AF37]">4. مواقف الأطراف</h3>
                <div className="space-y-4 text-xs">
                  {syntheticData.positions.map((p, idx) => (
                    <div key={idx} className="bg-[#24140f] p-3.5 rounded-xl border border-[#3A241B] space-y-1">
                      <div className="font-bold text-[#D4AF37]">الطرف: {p.partyName}</div>
                      <div>الطلبات: {p.demands.join(', ')}</div>
                      <div>الإنكار: {p.denials.length > 0 ? p.denials.join(', ') : 'لا يوجد'}</div>
                      <div>الدفوع: {p.defenses.length > 0 ? p.defenses.join(', ') : 'لا يوجد'}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 5. Multi-stage Legal Analysis */}
            <div className="bg-[#2B1914] border border-[#3A241B] rounded-2xl p-6 shadow space-y-4">
              <h3 className="text-base font-bold text-[#D4AF37]">5. التحليل القانوني متعدد المراحل</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="bg-[#24140f] p-4 rounded-xl border border-[#3A241B] space-y-2">
                  <div className="font-bold text-[#E7C779]">أ. العلاقة القانونية:</div>
                  <p className="text-[#F5E5BD]/90">{syntheticData.analysis.legalRelationship}</p>
                </div>
                <div className="bg-[#24140f] p-4 rounded-xl border border-[#3A241B] space-y-2">
                  <div className="font-bold text-[#E7C779]">ب. الوقائع الجوهرية:</div>
                  <ul className="list-disc list-inside text-[#F5E5BD]/90 space-y-1">
                    {syntheticData.analysis.essentialFacts.map((ef, i) => <li key={i}>{ef}</li>)}
                  </ul>
                </div>
                <div className="bg-[#24140f] p-4 rounded-xl border border-[#3A241B] space-y-2">
                  <div className="font-bold text-[#E7C779]">ج. عناصر الإثبات المطلوبة:</div>
                  <ul className="list-disc list-inside text-[#F5E5BD]/90 space-y-1">
                    {syntheticData.analysis.proofElements.map((pe, i) => <li key={i}>{pe}</li>)}
                  </ul>
                </div>
                <div className="bg-[#24140f] p-4 rounded-xl border border-[#3A241B] space-y-2">
                  <div className="font-bold text-[#E7C779]">هـ و و. الاحتمالات والعوائق المانعة:</div>
                  <ul className="list-disc list-inside text-[#F5E5BD]/90 space-y-1">
                    {syntheticData.analysis.blockingObstacles.map((bo, i) => <li key={i}>{bo}</li>)}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 4: OFFICE ================= */}
        {activeTab === 'office' && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-[#2B1914] border border-[#3A241B] p-6 rounded-2xl shadow">
              <h2 className="text-xl font-bold text-[#F5E5BD]">المكتب — السجلات مشتركة</h2>
              <p className="text-xs text-amber-300 mt-1">تنبيه: لا توجد قضايا حقيقية محفوظة. الاستشارة الخاصة مغلقة تماماً.</p>
            </div>
          </div>
        )}

        {/* ================= TAB 5: LAWS ================= */}
        {activeTab === 'laws' && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-[#2B1914] border border-[#3A241B] p-6 rounded-2xl shadow">
              <h2 className="text-xl font-bold text-[#F5E5BD]">المكتبة القانونية — المصادر الموثقة</h2>
            </div>
            <div className="bg-[#2B1914] border border-[#3A241B] p-6 rounded-2xl space-y-2">
              <div className="text-xs text-green-400 font-bold">VERIFIED</div>
              <h3 className="font-bold text-[#F5E5BD]">المادة 147 من القانون المدني المصري</h3>
              <p className="text-sm text-[#F5E5BD]/80">"العقد شريعة المتعاقدين، فلا يجوز نقضه ولا تعديله إلا باتفاق الطرفين أو للأسباب التي يقررها القانون."</p>
            </div>
          </div>
        )}

        {/* ================= TAB 6: SPECIAL (LOCKED) ================= */}
        {activeTab === 'special' && (
          <div className="bg-[#2B1914] border border-red-900/50 rounded-2xl p-12 text-center space-y-4">
            <Lock className="w-12 h-12 text-red-400 mx-auto" />
            <h2 className="text-xl font-bold text-red-200">الاستشارة الخاصة مغلقة تماماً</h2>
            <p className="text-xs text-[#F5E5BD]/70 max-w-md mx-auto">
              وفقاً لقواعد التشغيل الحالية لنسخة Madny V2، الاستشارة الخاصة مغلقة تماماً ولا يُسمح بفتحها أو تحصيل رسوم منها في هذه المرحلة.
            </p>
          </div>
        )}
      </main>

      <footer className="py-4 text-center text-xs text-amber-300/80 border-t border-[#3A241B] bg-[#2B1914]">
        تحذير: السجلات مشتركة وتحت التدقيق المهني الصارم. الاستشارة الخاصة مغلقة تماماً.
      </footer>
    </div>
  );
}
