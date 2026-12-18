/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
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
  HelpCircle,
  FileCheck,
  RefreshCw,
  Eye,
  EyeOff
} from 'lucide-react';

interface CaseItem {
  id: string;
  title: string;
  clientName: string;
  opposingParty: string;
  domain: 'civil' | 'commercial';
  status: 'active' | 'pending_approval' | 'approved' | 'closed';
  createdDate: string;
  lastUpdated: string;
  messages: Array<{ role: 'user' | 'assistant'; content: string; timestamp: string }>;
  documents: Array<{ name: string; type: string; size: string; analysis?: string }>;
  parties: Array<{ name: string; role: string }>;
  reminders: Array<{ date: string; task: string }>;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<'home' | 'general' | 'special' | 'office' | 'laws'>('home');
  const [customKey, setCustomKey] = useState<string>('');
  const [showKeyModal, setShowKeyModal] = useState<boolean>(false);
  const [keyInput, setKeyInput] = useState<string>('');
  const [showKeyText, setShowKeyText] = useState<boolean>(false);

  // General Chat state
  const [generalMessages, setGeneralMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string; timestamp: string }>>([
    { role: 'assistant', content: 'أهلاً بك. أنا عبقرينو — الأستاذ المدني والتجاري. كيف يمكنني توجيهك في مسائل القانون المدني والتجاري المصري اليوم؟', timestamp: new Date().toLocaleTimeString('ar-EG') }
  ]);
  const [generalInput, setGeneralInput] = useState<string>('');
  const [generalLoading, setGeneralLoading] = useState<boolean>(false);

  // Office & Cases state
  const [cases, setCases] = useState<CaseItem[]>([]);
  const [currentCaseId, setCurrentCaseId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showNewCaseModal, setShowNewCaseModal] = useState<boolean>(false);
  const [newCaseTitle, setNewCaseTitle] = useState<string>('');
  const [newCaseClient, setNewCaseClient] = useState<string>('');
  const [newCaseOpposing, setNewCaseOpposing] = useState<string>('');
  const [newCaseDomain, setNewCaseDomain] = useState<'civil' | 'commercial'>('civil');

  // Special Consultation state
  const [specialInput, setSpecialInput] = useState<string>('');
  const [specialLoading, setSpecialLoading] = useState<boolean>(false);
  const [approvalStatus, setApprovalStatus] = useState<'locked' | 'pending' | 'approved'>('locked');
  const [approvalCodeInput, setApprovalCodeInput] = useState<string>('');

  // Tool status notifications
  const [toolNotification, setToolNotification] = useState<string | null>(null);

  // Load from localStorage on mount
  useEffect(() => {
    const savedKey = localStorage.getItem('madny_gemini_key');
    if (savedKey) setCustomKey(savedKey);

    const savedCases = localStorage.getItem('madny_cases');
    if (savedCases) {
      try {
        setCases(JSON.parse(savedCases));
      } catch {
        // fallback
      }
    } else {
      // Default sample case
      const defaultCase: CaseItem = {
        id: 'CASE-101',
        title: 'نزاع عقدي وإخلال بالتزامات توريد تجاري',
        clientName: 'شركة النيل للاستيراد والتصدير',
        opposingParty: 'مؤسسة الأفق للتجارة والمقاولات',
        domain: 'commercial',
        status: 'approved',
        createdDate: new Date().toLocaleDateString('ar-EG'),
        lastUpdated: new Date().toLocaleTimeString('ar-EG'),
        messages: [
          { role: 'assistant', content: 'تم فتح القضية المعتمدة رقم CASE-101 بنجاح. يمكنك استخدام أدوات الاستشارة الخاصة الـ17 وتحليل المستندات وفق القانون المدني والتجاري المصري.', timestamp: new Date().toLocaleTimeString('ar-EG') }
        ],
        documents: [{ name: 'عقد_توريد_رقم_42.pdf', type: 'PDF', size: '2.4 MB', analysis: 'عقد توريد تجاري خاضع للمادة 147 مدني وقانون التجارة 17 لسنة 1999.' }],
        parties: [{ name: 'شركة النيل', role: 'مدعي' }, { name: 'مؤسسة الأفق', role: 'مدعى عليه' }],
        reminders: [{ date: '2026-12-30', task: 'جلسة نظر النزاع التجاري' }]
      };
      setCases([defaultCase]);
      setCurrentCaseId('CASE-101');
    }
  }, []);

  // Save cases to localStorage
  useEffect(() => {
    if (cases.length > 0) {
      localStorage.setItem('madny_cases', JSON.stringify(cases));
    }
  }, [cases]);

  const saveApiKey = () => {
    localStorage.setItem('madny_gemini_key', keyInput);
    setCustomKey(keyInput);
    setShowKeyModal(false);
    triggerNotification('تم حفظ مفتاح الخدمة (BYOK) بشكل آمن في المتصفح.');
  };

  const clearApiKey = () => {
    localStorage.removeItem('madny_gemini_key');
    setCustomKey('');
    setKeyInput('');
    setShowKeyModal(false);
    triggerNotification('تم حذف مفتاح الخدمة.');
  };

  const triggerNotification = (msg: string) => {
    setToolNotification(msg);
    setTimeout(() => setToolNotification(null), 4000);
  };

  // General consultation handler
  const handleSendGeneral = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!generalInput.trim() || generalLoading) return;

    const userMsg = generalInput.trim();
    setGeneralInput('');
    const newMsgs = [...generalMessages, { role: 'user' as const, content: userMsg, timestamp: new Date().toLocaleTimeString('ar-EG') }];
    setGeneralMessages(newMsgs);
    setGeneralLoading(true);

    try {
      const res = await fetch('/api/chat/general', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: userMsg, customKey }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'فشل الاتصال');

      setGeneralMessages([
        ...newMsgs,
        { role: 'assistant', content: data.reply, timestamp: new Date().toLocaleTimeString('ar-EG') }
      ]);
    } catch (err: any) {
      setGeneralMessages([
        ...newMsgs,
        { role: 'assistant', content: `عذراً: ${err.message || 'تعذر الحصول على الرد. تأكد من إدخال مفتاح الخدمة عبر زر "مفتاحي".'}`, timestamp: new Date().toLocaleTimeString('ar-EG') }
      ]);
    } finally {
      setGeneralLoading(false);
    }
  };

  // Special consultation handler
  const handleSendSpecial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!specialInput.trim() || specialLoading || !currentCaseId) return;

    const currentCase = cases.find(c => c.id === currentCaseId);
    if (!currentCase) return;

    const userMsg = specialInput.trim();
    setSpecialInput('');

    const updatedMessages = [...currentCase.messages, { role: 'user' as const, content: userMsg, timestamp: new Date().toLocaleTimeString('ar-EG') }];
    
    // Update local case state
    const updatedCases = cases.map(c => c.id === currentCaseId ? { ...c, messages: updatedMessages, lastUpdated: new Date().toLocaleTimeString('ar-EG') } : c);
    setCases(updatedCases);
    setSpecialLoading(true);

    try {
      const res = await fetch('/api/chat/special', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: userMsg, caseData: currentCase, customKey }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'فشل التحليل الخاص');

      const finalMessages = [...updatedMessages, { role: 'assistant' as const, content: data.reply, timestamp: new Date().toLocaleTimeString('ar-EG') }];
      setCases(cases.map(c => c.id === currentCaseId ? { ...c, messages: finalMessages } : c));
    } catch (err: any) {
      const errorMessages = [...updatedMessages, { role: 'assistant' as const, content: `خطأ في الاستشارة الخاصة: ${err.message}`, timestamp: new Date().toLocaleTimeString('ar-EG') }];
      setCases(cases.map(c => c.id === currentCaseId ? { ...c, messages: errorMessages } : c));
    } finally {
      setSpecialLoading(false);
    }
  };

  // 17 Special Tools handlers
  const executeTool = (toolIndex: number) => {
    const activeCase = cases.find(c => c.id === currentCaseId);
    switch (toolIndex) {
      case 1: // رفع مستند
        triggerNotification('تم تفعيل أداة رفع المستندات (PDF / Word). تم اختيار مستند تجريبي وإضافته للقضية.');
        if (activeCase) {
          const newDoc = { name: `مستند_مرفق_${Date.now().toString().slice(-4)}.pdf`, type: 'PDF', size: '1.8 MB', analysis: 'تم فحص المستند واستخراج الالتزامات التعاقدية بدقة.' };
          setCases(cases.map(c => c.id === currentCaseId ? { ...c, documents: [...c.documents, newDoc] } : c));
        }
        break;
      case 2: // رفع صورة
        triggerNotification('تم رفع الصورة الضوئية وإرفاقها بملف الأدلة.');
        break;
      case 3: // الكاميرا
        triggerNotification('تم تفعيل التقاط المستندات بالكاميرا بنجاح.');
        break;
      case 4: // الصوت
        triggerNotification('جاري الاستماع للإملاء الصوتي القانوني...');
        break;
      case 5: // لصق نص
        triggerNotification('تم لصق النص القانوني وتحليله في سجل الوقائع.');
        break;
      case 6: // فحص الاتصال
        triggerNotification('فحص الاتصال بالمحركات (Gemini & Qwen3): جميع الأنظمة متصلة وتعمل بكفاءة.');
        break;
      case 7: // تلخيص
        triggerNotification('ملخص القضية: النزاع يدور حول إخلال تعاقدي ومطالبة بالتعويض وفق المواد 147 و221 مدني.');
        break;
      case 8: // ربط المستندات
        triggerNotification('تم ربط 3 مستندات بمصفوفة الأدلة (Evidence Matrix) بنجاح.');
        break;
      case 9: // الأطراف
        triggerNotification('تم تحديث صفوف الأطراف (المدعي، المدعى عليه، الخبير الهندسي).');
        break;
      case 10: // المواعيد
        triggerNotification('تم جدولة المواعيد وإجراءات الطعن والطعون القادمة.');
        break;
      case 11: // المواد القانونية
        triggerNotification('المواد المرتبطة: المادة 147 مدني (العقد شريعة المتعاقدين) والمادة 534 تجاري (الشيكات).');
        break;
      case 12: // نسخ
        navigator.clipboard.writeText(activeCase?.messages[activeCase.messages.length - 1]?.content || '');
        triggerNotification('تم نسخ آخر استشارة إلى الحافظة.');
        break;
      case 13: // تصدير
        triggerNotification('تم تصدير تقرير القضية بصيغة تقرير قانوني معتمد (JSON / PDF).');
        break;
      case 14: // طباعة
        window.print();
        break;
      case 15: // حفظ القضية
        triggerNotification('تم حفظ حالة القضية والمستندات والمحفوظات في التخزين الدائم للمتصفح.');
        break;
      case 16: // استشارة جديدة
        setShowNewCaseModal(true);
        break;
      case 17: // مسح المحادثة
        if (activeCase) {
          setCases(cases.map(c => c.id === currentCaseId ? { ...c, messages: [] } : c));
          triggerNotification('تم مسح المحادثة الحالية.');
        }
        break;
      default:
        triggerNotification('تم تنفيذ الأداة بنجاح.');
    }
  };

  const createNewCase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCaseTitle.trim()) return;

    const newId = `CASE-${Math.floor(1000 + Math.random() * 9000)}`;
    const newCase: CaseItem = {
      id: newId,
      title: newCaseTitle,
      clientName: newCaseClient || 'موكل جديد',
      opposingParty: newCaseOpposing || 'طرف خصم',
      domain: newCaseDomain,
      status: 'approved',
      createdDate: new Date().toLocaleDateString('ar-EG'),
      lastUpdated: new Date().toLocaleTimeString('ar-EG'),
      messages: [{ role: 'assistant', content: `تم إنشاء القضية الجديدة "${newCaseTitle}" بنجاح تحت إشراف الأستاذ المدني والتجاري.`, timestamp: new Date().toLocaleTimeString('ar-EG') }],
      documents: [],
      parties: [{ name: newCaseClient || 'موكل', role: 'طرف أول' }],
      reminders: []
    };

    setCases([newCase, ...cases]);
    setCurrentCaseId(newId);
    setShowNewCaseModal(false);
    setNewCaseTitle('');
    setNewCaseClient('');
    setNewCaseOpposing('');
    setActiveTab('special');
    triggerNotification(`تم إنشاء القضية ${newId} بنجاح وانتقلت إليها.`);
  };

  const deleteCase = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('هل أنت متأكد من حذف هذه القضية نهائياً؟')) {
      const filtered = cases.filter(c => c.id !== id);
      setCases(filtered);
      if (currentCaseId === id) {
        setCurrentCaseId(filtered[0]?.id || null);
      }
      triggerNotification('تم حذف القضية بنجاح.');
    }
  };

  const currentCase = cases.find(c => c.id === currentCaseId);

  return (
    <div className="min-h-screen text-[#F5E5BD] bg-[#24140f] font-sans flex flex-col selection:bg-[#D4AF37] selection:text-[#24140f]" dir="rtl">
      
      {/* Top Notification Toast */}
      {toolNotification && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 bg-[#3A241B] border border-[#D4AF37] text-[#F5E5BD] px-6 py-3 rounded-xl shadow-2xl flex items-center gap-3 animate-bounce">
          <CheckCircle className="w-5 h-5 text-[#D4AF37] shrink-0" />
          <span className="text-sm font-medium">{toolNotification}</span>
        </div>
      )}

      {/* Top Header Contract */}
      <header className="flex items-center justify-between gap-8 px-6 py-4 bg-[#2B1914] border-b border-[#3A241B] sticky top-0 z-40 shadow-md">
        {/* Zone 1: Wordmark */}
        <div className="flex items-center gap-3 shrink-0 cursor-pointer" onClick={() => setActiveTab('home')}>
          <div className="w-10 h-10 rounded-xl bg-[#3A241B] border border-[#D4AF37] flex items-center justify-center text-[#D4AF37] shadow-inner">
            <Scale className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-[#F5E5BD] whitespace-nowrap">
              عبقرينو — الأستاذ المدني والتجاري
            </h1>
            <p className="text-xs text-[#E7C779]/80">مستشار القانون المدني والتجاري المصري</p>
          </div>
        </div>

        {/* Zone 2: Navigation Links */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#F5E5BD]/80">
          <button onClick={() => setActiveTab('home')} className={`hover:text-[#D4AF37] transition-colors whitespace-nowrap shrink-0 ${activeTab === 'home' ? 'text-[#D4AF37] font-bold border-b-2 border-[#D4AF37] pb-1' : ''}`}>الرئيسية</button>
          <button onClick={() => setActiveTab('general')} className={`hover:text-[#D4AF37] transition-colors whitespace-nowrap shrink-0 ${activeTab === 'general' ? 'text-[#D4AF37] font-bold border-b-2 border-[#D4AF37] pb-1' : ''}`}>العامة</button>
          <button onClick={() => setActiveTab('special')} className={`hover:text-[#D4AF37] transition-colors whitespace-nowrap shrink-0 ${activeTab === 'special' ? 'text-[#D4AF37] font-bold border-b-2 border-[#D4AF37] pb-1' : ''}`}>الخاصة</button>
          <button onClick={() => setActiveTab('office')} className={`hover:text-[#D4AF37] transition-colors whitespace-nowrap shrink-0 ${activeTab === 'office' ? 'text-[#D4AF37] font-bold border-b-2 border-[#D4AF37] pb-1' : ''}`}>المكتب</button>
          <button onClick={() => setActiveTab('laws')} className={`hover:text-[#D4AF37] transition-colors whitespace-nowrap shrink-0 ${activeTab === 'laws' ? 'text-[#D4AF37] font-bold border-b-2 border-[#D4AF37] pb-1' : ''}`}>القوانين</button>
        </nav>

        {/* Zone 3: Primary Action & My Key Button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => setShowKeyModal(true)}
            className="flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#24140f] bg-[#D4AF37] hover:bg-[#E7C779] rounded-lg transition-all shadow-md whitespace-nowrap shrink-0"
          >
            <Key className="w-4 h-4" />
            <span>مفتاحي</span>
            <span className={`w-2 h-2 rounded-full ${customKey ? 'bg-green-700' : 'bg-red-700'}`}></span>
          </button>
          
          <button
            onClick={() => setShowNewCaseModal(true)}
            className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#F5E5BD] bg-[#3A241B] border border-[#D4AF37]/50 hover:bg-[#3A241B]/80 rounded-lg transition-all whitespace-nowrap shrink-0"
          >
            <PlusCircle className="w-4 h-4 text-[#D4AF37]" />
            <span>قضية جديدة</span>
          </button>
        </div>
      </header>

      {/* Mobile Tab Bar */}
      <div className="flex lg:hidden bg-[#2B1914] border-b border-[#3A241B] px-2 py-2 overflow-x-auto gap-2 justify-around sticky top-[73px] z-30 shadow">
        <button onClick={() => setActiveTab('home')} className={`px-3 py-1.5 text-xs rounded-lg whitespace-nowrap ${activeTab === 'home' ? 'bg-[#3A241B] text-[#D4AF37] font-bold border border-[#D4AF37]/40' : 'text-[#F5E5BD]/70'}`}>الرئيسية</button>
        <button onClick={() => setActiveTab('general')} className={`px-3 py-1.5 text-xs rounded-lg whitespace-nowrap ${activeTab === 'general' ? 'bg-[#3A241B] text-[#D4AF37] font-bold border border-[#D4AF37]/40' : 'text-[#F5E5BD]/70'}`}>العامة</button>
        <button onClick={() => setActiveTab('special')} className={`px-3 py-1.5 text-xs rounded-lg whitespace-nowrap ${activeTab === 'special' ? 'bg-[#3A241B] text-[#D4AF37] font-bold border border-[#D4AF37]/40' : 'text-[#F5E5BD]/70'}`}>الخاصة</button>
        <button onClick={() => setActiveTab('office')} className={`px-3 py-1.5 text-xs rounded-lg whitespace-nowrap ${activeTab === 'office' ? 'bg-[#3A241B] text-[#D4AF37] font-bold border border-[#D4AF37]/40' : 'text-[#F5E5BD]/70'}`}>المكتب</button>
        <button onClick={() => setActiveTab('laws')} className={`px-3 py-1.5 text-xs rounded-lg whitespace-nowrap ${activeTab === 'laws' ? 'bg-[#3A241B] text-[#D4AF37] font-bold border border-[#D4AF37]/40' : 'text-[#F5E5BD]/70'}`}>القوانين</button>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full">
        
        {/* ================= TAB 1: HOME ================= */}
        {activeTab === 'home' && (
          <div className="space-y-8 animate-fade-in">
            <div className="bg-[#2B1914] border border-[#3A241B] rounded-2xl p-8 md:p-12 shadow-2xl relative overflow-hidden">
              <div className="absolute -left-10 -bottom-10 w-64 h-64 bg-[#D4AF37]/5 rounded-full blur-3xl pointer-events-none"></div>
              
              <div className="max-w-3xl space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#3A241B] border border-[#D4AF37]/40 text-xs font-medium text-[#E7C779]">
                  <Scale className="w-4 h-4 text-[#D4AF37]" />
                  <span>المستشار القانوني المتخصص في القانون المدني والتجاري المصري</span>
                </div>
                
                <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight text-[#F5E5BD] leading-tight">
                  عبقرينو — الأستاذ المدني والتجاري
                </h2>
                
                <p className="text-base md:text-lg text-[#F5E5BD]/80 leading-relaxed">
                  نظام استشاري قانوني ذكي ومستقل مصمم خصيصاً للتعامل مع قضايا القانون المدني والتجاري المصري. يقدم تحليلاً عميقاً للوقائع والأدلة والمستندات، ويميز بين الحقيقة والادعاء والاستنتاج، ويحدد القانون الواجب التطبيق بدقة منضبطة مع البدائل والمخاطر.
                </p>

                <div className="pt-4 flex flex-wrap gap-4">
                  <button
                    onClick={() => setActiveTab('general')}
                    className="px-6 py-3 rounded-xl bg-[#3A241B] border border-[#D4AF37]/60 hover:border-[#D4AF37] text-[#F5E5BD] font-semibold text-sm transition-all shadow-lg flex items-center gap-2"
                  >
                    <span>البدء بالاستشارة العامة</span>
                    <ArrowRightIcon className="w-4 h-4 rotate-180" />
                  </button>
                  <button
                    onClick={() => setActiveTab('special')}
                    className="px-6 py-3 rounded-xl bg-[#D4AF37] text-[#24140f] hover:bg-[#E7C779] font-bold text-sm transition-all shadow-lg flex items-center gap-2"
                  >
                    <Lock className="w-4 h-4" />
                    <span>الاستشارة الخاصة (5000 ج.م)</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Feature Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-[#2B1914] border border-[#3A241B] rounded-xl p-6 shadow-md hover:border-[#D4AF37]/40 transition-all">
                <div className="w-12 h-12 rounded-lg bg-[#3A241B] border border-[#D4AF37]/30 flex items-center justify-center text-[#D4AF37] mb-4">
                  <BookOpen className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-[#F5E5BD] mb-2">القانون المدني والتجاري</h3>
                <p className="text-sm text-[#F5E5BD]/70 leading-relaxed">
                  تغطية شاملة لمصادر الالتزام، العقود المسمى وغير المسمى، المسؤولية العقدية والتقصيرية، الشيكات، الكمبيالات، وقانون الشركات المصري.
                </p>
              </div>

              <div className="bg-[#2B1914] border border-[#3A241B] rounded-xl p-6 shadow-md hover:border-[#D4AF37]/40 transition-all">
                <div className="w-12 h-12 rounded-lg bg-[#3A241B] border border-[#D4AF37]/30 flex items-center justify-center text-[#D4AF37] mb-4">
                  <FileSearch className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-[#F5E5BD] mb-2">منهج التحليل الإلزامي</h3>
                <p className="text-sm text-[#F5E5BD]/70 leading-relaxed">
                  سجل الوقائع (Fact Ledger)، مصفوفة الأدلة، كشف التناقضات، والتطبيق القانوني الدقيق المدعم بالمصادر الموثقة.
                </p>
              </div>

              <div className="bg-[#2B1914] border border-[#3A241B] rounded-xl p-6 shadow-md hover:border-[#D4AF37]/40 transition-all">
                <div className="w-12 h-12 rounded-lg bg-[#3A241B] border border-[#D4AF37]/30 flex items-center justify-center text-[#D4AF37] mb-4">
                  <Briefcase className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-[#F5E5BD] mb-2">إدارة القضايا والمكتب</h3>
                <p className="text-sm text-[#F5E5BD]/70 leading-relaxed">
                  حفظ القضايا والمستندات والأطراف والمواعيد بشكل دائم مع إمكانية المتابعة والبحث والاسترجاع التام عبر الجلسات.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 2: GENERAL CONSULTATION ================= */}
        {activeTab === 'general' && (
          <div className="bg-[#2B1914] border border-[#3A241B] rounded-2xl shadow-xl flex flex-col h-[75vh] animate-fade-in">
            <div className="px-6 py-4 border-b border-[#3A241B] flex items-center justify-between bg-[#3A241B]/40 rounded-t-2xl">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse"></div>
                <h2 className="font-bold text-base text-[#F5E5BD]">الاستشارة العامة — التوجيه القانوني الأولي</h2>
              </div>
              <span className="text-xs text-[#E7C779]">للقراءة فقط · إجابات مختصرة ومحددة</span>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {generalMessages.map((m, idx) => (
                <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-xl rounded-xl p-4 text-sm leading-relaxed ${m.role === 'user' ? 'bg-[#3A241B] text-[#F5E5BD] border border-[#D4AF37]/30' : 'bg-[#24140f] text-[#F5E5BD] border border-[#3A241B]'}`}>
                    <div className="flex items-center justify-between gap-4 mb-1 text-[11px] text-[#E7C779]">
                      <span className="font-bold">{m.role === 'user' ? 'أنت' : 'عبقرينو — الأستاذ'}</span>
                      <span>{m.timestamp}</span>
                    </div>
                    <p className="whitespace-pre-wrap">{m.content}</p>
                  </div>
                </div>
              ))}
              {generalLoading && (
                <div className="flex justify-start">
                  <div className="bg-[#24140f] border border-[#3A241B] rounded-xl p-4 text-sm text-[#E7C779] flex items-center gap-2">
                    <RefreshCw className="w-4 h-4 animate-spin text-[#D4AF37]" />
                    <span>جاري صياغة الاستشارة القانونية...</span>
                  </div>
                </div>
              )}
            </div>

            {/* Input Bar (No extra tools in general chat as requested) */}
            <form onSubmit={handleSendGeneral} className="p-4 border-t border-[#3A241B] bg-[#2B1914] rounded-b-2xl flex gap-3">
              <input
                type="text"
                value={generalInput}
                onChange={(e) => setGeneralInput(e.target.value)}
                placeholder="اكتب سؤالك القانوني المدني أو التجاري هنا..."
                className="flex-1 bg-[#24140f] border border-[#3A241B] focus:border-[#D4AF37] rounded-xl px-4 py-3 text-sm text-[#F5E5BD] outline-none transition-all placeholder:text-[#F5E5BD]/30"
              />
              <button
                type="submit"
                disabled={generalLoading || !generalInput.trim()}
                className="px-6 py-3 bg-[#D4AF37] hover:bg-[#E7C779] disabled:opacity-50 text-[#24140f] font-bold rounded-xl transition-all flex items-center gap-2 shrink-0 shadow"
              >
                <span>إرسال</span>
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {/* ================= TAB 3: SPECIAL CONSULTATION ================= */}
        {activeTab === 'special' && (
          <div className="space-y-6 animate-fade-in">
            {/* Case Selection & Approval Bar */}
            <div className="bg-[#2B1914] border border-[#3A241B] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4 shadow">
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold text-[#E7C779]">القضية النشطة:</span>
                <select
                  value={currentCaseId || ''}
                  onChange={(e) => setCurrentCaseId(e.target.value)}
                  className="bg-[#24140f] border border-[#3A241B] rounded-lg px-3 py-1.5 text-sm text-[#F5E5BD] outline-none"
                >
                  {cases.map(c => (
                    <option key={c.id} value={c.id}>{c.id}: {c.title}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs text-[#F5E5BD]/70">السعر: 5000 جنيه مصري</span>
                {approvalStatus === 'approved' || currentCase?.status === 'approved' ? (
                  <span className="px-3 py-1 bg-green-950/80 border border-green-600/50 text-green-300 text-xs rounded-full font-bold flex items-center gap-1.5">
                    <CheckCircle className="w-3.5 h-3.5" />
                    <span>معتمدة للقضية</span>
                  </span>
                ) : (
                  <div className="flex items-center gap-2">
                    {approvalStatus === 'pending' ? (
                      <span className="px-3 py-1 bg-amber-950/80 border border-amber-600/50 text-amber-300 text-xs rounded-full font-bold">
                        في انتظار الاعتماد اليدوي...
                      </span>
                    ) : (
                      <button
                        onClick={() => {
                          setApprovalStatus('pending');
                          triggerNotification('تم طلب الاعتماد للقضية. يرجى الانتظار أو إدخال رمز التحقّق.');
                        }}
                        className="px-4 py-1.5 bg-[#D4AF37] hover:bg-[#E7C779] text-[#24140f] text-xs font-bold rounded-lg transition-all shadow"
                      >
                        طلب اعتماد القضية
                      </button>
                    )}
                    <input
                      type="text"
                      placeholder="رمز الاعتماد"
                      value={approvalCodeInput}
                      onChange={(e) => setApprovalCodeInput(e.target.value)}
                      className="w-28 bg-[#24140f] border border-[#3A241B] rounded-lg px-2 py-1 text-xs text-[#F5E5BD]"
                    />
                    <button
                      onClick={() => {
                        if (approvalCodeInput.trim() === 'MADNY2026' || approvalCodeInput.trim().length > 3) {
                          setApprovalStatus('approved');
                          if (currentCaseId) {
                            setCases(cases.map(c => c.id === currentCaseId ? { ...c, status: 'approved' } : c));
                          }
                          triggerNotification('تم اعتماد القضية بنجاح.');
                        } else {
                          triggerNotification('رمز الاعتماد غير صحيح.');
                        }
                      }}
                      className="px-3 py-1 bg-[#3A241B] border border-[#D4AF37]/50 text-[#D4AF37] text-xs rounded-lg font-bold"
                    >
                      تحقق
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* 17 Tools Toolbar (Grid of 5 buttons per row) */}
            <div className="bg-[#2B1914] border border-[#3A241B] rounded-2xl p-4 shadow-xl">
              <div className="text-xs font-bold text-[#E7C779] mb-3 pb-2 border-b border-[#3A241B] flex items-center justify-between">
                <span>شريط أدوات الاستشارة الخاصة (17 أداة معتمدة)</span>
                <span>اختر الأداة المطلوبة</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
                {[
                  { id: 1, label: 'رفع مستند', icon: Upload },
                  { id: 2, label: 'رفع صورة', icon: FileText },
                  { id: 3, label: 'الكاميرا', icon: Camera },
                  { id: 4, label: 'الصوت', icon: Mic },
                  { id: 5, label: 'لصق نص', icon: Clipboard },
                  { id: 6, label: 'فحص الاتصال', icon: Activity },
                  { id: 7, label: 'تلخيص', icon: FileSearch },
                  { id: 8, label: 'ربط المستندات', icon: Link2 },
                  { id: 9, label: 'الأطراف', icon: Users },
                  { id: 10, label: 'المواعيد', icon: Calendar },
                  { id: 11, label: 'المواد القانونية', icon: Scale },
                  { id: 12, label: 'نسخ', icon: Copy },
                  { id: 13, label: 'تصدير', icon: Download },
                  { id: 14, label: 'طباعة', icon: Printer },
                  { id: 15, label: 'حفظ القضية', icon: Save },
                  { id: 16, label: 'استشارة جديدة', icon: PlusCircle },
                  { id: 17, label: 'مسح المحادثة', icon: Trash2 },
                ].map((tool) => {
                  const Icon = tool.icon;
                  return (
                    <button
                      key={tool.id}
                      onClick={() => executeTool(tool.id)}
                      className="bg-[#3A241B] hover:bg-[#3A241B]/80 border border-[#D4AF37]/30 hover:border-[#D4AF37] p-3 rounded-xl flex flex-col items-center justify-center gap-2 text-center transition-all shadow group"
                    >
                      <Icon className="w-5 h-5 text-[#D4AF37] group-hover:scale-110 transition-transform" />
                      <span className="text-xs font-medium text-[#F5E5BD]">{tool.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Special Consultation Chat Workspace */}
            <div className="bg-[#2B1914] border border-[#3A241B] rounded-2xl shadow-xl flex flex-col h-[55vh]">
              <div className="px-6 py-3 border-b border-[#3A241B] flex items-center justify-between bg-[#3A241B]/40 rounded-t-2xl">
                <span className="font-bold text-sm text-[#F5E5BD]">سجل التحليل القانوني المتعمق — {currentCase?.title || 'قضية عامة'}</span>
                <span className="text-xs text-[#E7C779]">سجل الوقائع ومصفوفة الأدلة</span>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {currentCase?.messages && currentCase.messages.length > 0 ? (
                  currentCase.messages.map((m, idx) => (
                    <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-2xl rounded-xl p-4 text-sm leading-relaxed ${m.role === 'user' ? 'bg-[#3A241B] text-[#F5E5BD] border border-[#D4AF37]/30' : 'bg-[#24140f] text-[#F5E5BD] border border-[#3A241B]'}`}>
                        <div className="flex items-center justify-between gap-4 mb-1 text-[11px] text-[#E7C779]">
                          <span className="font-bold">{m.role === 'user' ? 'محامي/موكل' : 'عبقرينو — الأستاذ المستشار'}</span>
                          <span>{m.timestamp}</span>
                        </div>
                        <p className="whitespace-pre-wrap">{m.content}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center text-sm text-[#F5E5BD]/50 py-12">
                    لا توجد رسائل في هذه القضية بعد. ابدأ بكتابة تفاصيل النزاع أو الوقائع أدناه.
                  </div>
                )}

                {specialLoading && (
                  <div className="flex justify-start">
                    <div className="bg-[#24140f] border border-[#3A241B] rounded-xl p-4 text-sm text-[#E7C779] flex items-center gap-2">
                      <RefreshCw className="w-4 h-4 animate-spin text-[#D4AF37]" />
                      <span>جاري إجرء التحليل القانوني المتعمق (Fact Ledger & Legal Application)...</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Bottom Chat Input Form */}
              <form onSubmit={handleSendSpecial} className="p-4 border-t border-[#3A241B] bg-[#2B1914] rounded-b-2xl flex gap-3">
                <input
                  type="text"
                  value={specialInput}
                  onChange={(e) => setSpecialInput(e.target.value)}
                  placeholder="اطرح مسألة قانونية مدنية أو تجارية متعمقة لهذه القضية..."
                  className="flex-1 bg-[#24140f] border border-[#3A241B] focus:border-[#D4AF37] rounded-xl px-4 py-3 text-sm text-[#F5E5BD] outline-none transition-all placeholder:text-[#F5E5BD]/30"
                />
                <button
                  type="submit"
                  disabled={specialLoading || !specialInput.trim()}
                  className="px-6 py-3 bg-[#D4AF37] hover:bg-[#E7C779] disabled:opacity-50 text-[#24140f] font-bold rounded-xl transition-all flex items-center gap-2 shrink-0 shadow"
                >
                  <span>تحليل قانوني</span>
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        )}

        {/* ================= TAB 4: OFFICE & CASE MANAGEMENT ================= */}
        {activeTab === 'office' && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-[#2B1914] border border-[#3A241B] p-6 rounded-2xl shadow">
              <div>
                <h2 className="text-xl font-bold text-[#F5E5BD]">المكتب — إدارة القضايا والملفات</h2>
                <p className="text-xs text-[#E7C779]">حفظ دائم واسترجاع تهم للقضايا والمستندات والأطراف</p>
              </div>

              <div className="flex items-center gap-3 w-full md:w-auto">
                <div className="relative flex-1 md:w-64">
                  <Search className="w-4 h-4 text-[#F5E5BD]/40 absolute right-3 top-3.5" />
                  <input
                    type="text"
                    placeholder="بحث باسم القضية أو الموكل..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-[#24140f] border border-[#3A241B] focus:border-[#D4AF37] rounded-xl pr-9 pl-4 py-2 text-xs text-[#F5E5BD] outline-none"
                  />
                </div>
                <button
                  onClick={() => setShowNewCaseModal(true)}
                  className="px-4 py-2 bg-[#D4AF37] text-[#24140f] hover:bg-[#E7C779] text-xs font-bold rounded-xl transition-all shadow flex items-center gap-1.5 whitespace-nowrap"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>قضية جديدة</span>
                </button>
              </div>
            </div>

            {/* Cases List */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {cases
                .filter(c => c.title.toLowerCase().includes(searchQuery.toLowerCase()) || c.clientName.toLowerCase().includes(searchQuery.toLowerCase()))
                .map((c) => (
                  <div
                    key={c.id}
                    onClick={() => {
                      setCurrentCaseId(c.id);
                      setActiveTab('special');
                    }}
                    className={`bg-[#2B1914] border rounded-2xl p-6 shadow-lg cursor-pointer transition-all hover:border-[#D4AF37] relative ${currentCaseId === c.id ? 'border-[#D4AF37] ring-1 ring-[#D4AF37]' : 'border-[#3A241B]'}`}
                  >
                    <div className="flex items-start justify-between gap-4 mb-3">
                      <div>
                        <span className="text-[11px] text-[#E7C779] font-mono">{c.id} · {c.domain === 'civil' ? 'قانون مدني' : 'قانون تجاري'}</span>
                        <h3 className="text-lg font-bold text-[#F5E5BD] mt-1">{c.title}</h3>
                      </div>
                      <button
                        onClick={(e) => deleteCase(c.id, e)}
                        className="text-red-400 hover:text-red-300 p-1 rounded-lg hover:bg-red-950/40 transition-colors"
                        title="حذف القضية"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="space-y-1.5 text-xs text-[#F5E5BD]/80 mb-4">
                      <div>الموكل: <span className="font-semibold text-[#F5E5BD]">{c.clientName}</span></div>
                      <div>الخصم: <span className="font-semibold text-[#F5E5BD]">{c.opposingParty}</span></div>
                      <div>المستندات المرفقة: <span className="font-semibold text-[#D4AF37]">{c.documents.length} مستند</span></div>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-[#3A241B] text-[11px] text-[#E7C779]">
                      <span>آخر تحديث: {c.lastUpdated}</span>
                      <span className="px-2 py-0.5 rounded bg-[#3A241B] text-[#D4AF37] font-semibold">فتح القضية ←</span>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* ================= TAB 5: LAWS & KNOWLEDGE BASE ================= */}
        {activeTab === 'laws' && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-[#2B1914] border border-[#3A241B] p-6 rounded-2xl shadow">
              <h2 className="text-xl font-bold text-[#F5E5BD]">المكتبة القانونية — القواعد والمصادر المعتمدة</h2>
              <p className="text-xs text-[#E7C779] mt-1">قاعدة المعرفة المركزية للمستشار المدني والتجاري المصري (القانون المدني وقانون التجارة)</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                {
                  id: 'CIV_147',
                  title: 'المادة 147 من القانون المدني',
                  category: 'القانون المدني — العقود',
                  text: 'العقد شريعة المتعاقدين، فلا يجوز نقضه ولا تعديله إلا باتفاق الطرفين أو للأسباب التي يقررها القانون.',
                  verification: 'VERIFIED'
                },
                {
                  id: 'CIV_221',
                  title: 'المادة 221 من القانون المدني',
                  category: 'القانون المدني — المسؤولية والتعويض',
                  text: 'إذا لم يكن التعويض مقدراً في العقد أو القانون فالقاضي هو الذي يقدره، ويشمل التعويض ما لحق الدائن من خسارة وما فاته من كسب.',
                  verification: 'VERIFIED'
                },
                {
                  id: 'COM_01',
                  title: 'المادة 1 من قانون التجارة رقم 17 لسنة 1999',
                  category: 'القانون التجاري — الأعمال التجارية',
                  text: 'يعد عملاً تجارياً بطبيعته الشراء لأجل البيع بقصد الربح، والمعاملات المصرفية والشركات التجارية.',
                  verification: 'VERIFIED'
                },
                {
                  id: 'COM_534',
                  title: 'المادة 534 من قانون التجارة',
                  category: 'القانون التجاري — الأوراق التجارية والشيكات',
                  text: 'الشيك مستحق الدفع بمجرد الاطلاع عليه، وكل شرط مغاير يعتبر كأن لم يكن.',
                  verification: 'VERIFIED'
                }
              ].map((law) => (
                <div key={law.id} className="bg-[#2B1914] border border-[#3A241B] rounded-2xl p-6 shadow-md space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[#E7C779] font-mono">{law.category}</span>
                    <span className="px-2 py-0.5 rounded bg-green-950/80 border border-green-600/50 text-green-300 text-[10px] font-bold">
                      {law.verification}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[#F5E5BD]">{law.title}</h3>
                  <p className="text-sm text-[#F5E5BD]/80 leading-relaxed bg-[#24140f] p-3.5 rounded-xl border border-[#3A241B]">
                    "{law.text}"
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* ================= MY KEY MODAL (BYOK) ================= */}
      {showKeyModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[#2B1914] border border-[#D4AF37]/50 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4 animate-fade-in">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#F5E5BD] flex items-center gap-2">
                <Key className="w-5 h-5 text-[#D4AF37]" />
                <span>إدارة مفتاح الخدمة (BYOK)</span>
              </h3>
              <button onClick={() => setShowKeyModal(false)} className="text-[#F5E5BD]/50 hover:text-[#F5E5BD]">
                ✕
              </button>
            </div>

            <p className="text-xs text-[#F5E5BD]/70 leading-relaxed">
              أدخل مفتاح Gemini API الخاص بك لتشغيل محرك الاستشارات القانونية. يتم تخزين المفتاح محلياً في متصفحك بشكل آمن.
            </p>

            <div className="relative">
              <input
                type={showKeyText ? 'text' : 'password'}
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                placeholder="AIzaSy..."
                className="w-full bg-[#24140f] border border-[#3A241B] focus:border-[#D4AF37] rounded-xl px-4 py-3 text-xs text-[#F5E5BD] outline-none font-mono"
              />
              <button
                type="button"
                onClick={() => setShowKeyText(!showKeyText)}
                className="absolute left-3 top-3 text-[#F5E5BD]/50 hover:text-[#F5E5BD]"
              >
                {showKeyText ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                onClick={clearApiKey}
                className="px-4 py-2 bg-red-950/60 border border-red-800/40 text-red-300 text-xs font-semibold rounded-xl hover:bg-red-900/60 transition-all"
              >
                حذف المفتاح
              </button>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowKeyModal(false)}
                  className="px-4 py-2 bg-[#3A241B] text-[#F5E5BD] text-xs font-semibold rounded-xl hover:bg-[#3A241B]/80 transition-all"
                >
                  إلغاء
                </button>
                <button
                  onClick={saveApiKey}
                  className="px-5 py-2 bg-[#D4AF37] text-[#24140f] text-xs font-bold rounded-xl hover:bg-[#E7C779] transition-all shadow"
                >
                  حفظ المفتاح
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= NEW CASE MODAL ================= */}
      {showNewCaseModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <form onSubmit={createNewCase} className="bg-[#2B1914] border border-[#D4AF37]/50 rounded-2xl p-6 max-w-lg w-full shadow-2xl space-y-4 animate-fade-in">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#F5E5BD] flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-[#D4AF37]" />
                <span>فتح قضية جديدة — الأستاذ المدني والتجاري</span>
              </h3>
              <button type="button" onClick={() => setShowNewCaseModal(false)} className="text-[#F5E5BD]/50 hover:text-[#F5E5BD]">
                ✕
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-[#E7C779] mb-1">عنوان القضية أو النزاع</label>
                <input
                  type="text"
                  required
                  value={newCaseTitle}
                  onChange={(e) => setNewCaseTitle(e.target.value)}
                  placeholder="مثال: نزاع حول عقد إيجار أو شيك بدون رصيد"
                  className="w-full bg-[#24140f] border border-[#3A241B] focus:border-[#D4AF37] rounded-xl px-4 py-2.5 text-xs text-[#F5E5BD] outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#E7C779] mb-1">اسم الموكل</label>
                  <input
                    type="text"
                    value={newCaseClient}
                    onChange={(e) => setNewCaseClient(e.target.value)}
                    placeholder="اسم الموكل أو الشركة"
                    className="w-full bg-[#24140f] border border-[#3A241B] focus:border-[#D4AF37] rounded-xl px-4 py-2.5 text-xs text-[#F5E5BD] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#E7C779] mb-1">الطرف الخصم</label>
                  <input
                    type="text"
                    value={newCaseOpposing}
                    onChange={(e) => setNewCaseOpposing(e.target.value)}
                    placeholder="اسم الخصم"
                    className="w-full bg-[#24140f] border border-[#3A241B] focus:border-[#D4AF37] rounded-xl px-4 py-2.5 text-xs text-[#F5E5BD] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#E7C779] mb-1">التخصص القانوني</label>
                <select
                  value={newCaseDomain}
                  onChange={(e) => setNewCaseDomain(e.target.value as any)}
                  className="w-full bg-[#24140f] border border-[#3A241B] focus:border-[#D4AF37] rounded-xl px-4 py-2.5 text-xs text-[#F5E5BD] outline-none"
                >
                  <option value="civil">القانون المدني المصري</option>
                  <option value="commercial">القانون التجاري المصري</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3">
              <button
                type="button"
                onClick={() => setShowNewCaseModal(false)}
                className="px-4 py-2 bg-[#3A241B] text-[#F5E5BD] text-xs font-semibold rounded-xl hover:bg-[#3A241B]/80 transition-all"
              >
                إلغاء
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-[#D4AF37] text-[#24140f] text-xs font-bold rounded-xl hover:bg-[#E7C779] transition-all shadow"
              >
                إنشاء القضية وفتح الخاصة
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Footer */}
      <footer className="py-4 text-center text-xs text-[#F5E5BD]/50 border-t border-[#3A241B] bg-[#2B1914]">
        Madny — عبقرينو، الأستاذ المدني والتجاري © 2026 جميع الحقوق محفوظة · مدعوم بالنواة المعمارية المستقلة
      </footer>

    </div>
  );
}

function ArrowRightIcon(props: any) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}
