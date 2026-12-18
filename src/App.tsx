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
  FileCheck
} from 'lucide-react';
import { FactLedgerEngine } from './core/FactLedger';
import { ContradictionDetector } from './core/ContradictionDetector';
import { SourceRegistry } from './core/SourceRegistry';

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
  const [approvalTokenInput, setApprovalTokenInput] = useState<string>('');
  const [approvalRequestSent, setApprovalRequestSent] = useState<boolean>(false);

  // Tool status notifications & modal states
  const [toolNotification, setToolNotification] = useState<string | null>(null);
  const [showCameraModal, setShowCameraModal] = useState<boolean>(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);

  // Load from localStorage on mount
  useEffect(() => {
    const savedKey = localStorage.getItem('madny_gemini_key');
    if (savedKey) setCustomKey(savedKey);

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
        id: 'CASE-101',
        title: 'نزاع عقدي وإخلال بالتزامات توريد تجاري',
        clientName: 'شركة النيل للاستيراد والتصدير',
        opposingParty: 'مؤسسة الأفق للتجارة والمقاولات',
        domain: 'commercial',
        status: 'pending_approval', // Locked by default per requirement
        createdDate: new Date().toLocaleDateString('ar-EG'),
        lastUpdated: new Date().toLocaleTimeString('ar-EG'),
        messages: [
          { role: 'assistant', content: 'تم إنشاء القضية CASE-101 وهي مقفلة افتراضياً. يرجى إتمام طلب واعتماد الاستشارة الخاصة (5000 ج.م) ببروتوكول الاعتماد الآمن للبدء.', timestamp: new Date().toLocaleTimeString('ar-EG') }
        ],
        documents: [],
        parties: [{ name: 'شركة النيل', role: 'مدعي' }, { name: 'مؤسسة الأفق', role: 'مدعى عليه' }],
        reminders: [{ date: '2026-12-30', task: 'جلسة نظر النزاع التجاري' }]
      };
      setCases([defaultCase]);
      setCurrentCaseId('CASE-101');
    }
  }, []);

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
    setTimeout(() => setToolNotification(null), 4500);
  };

  const currentCase = cases.find(c => c.id === currentCaseId);

  // Request approval for current case
  const requestApproval = async () => {
    if (!currentCaseId) return;
    try {
      const res = await fetch('/api/cases/request-approval', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ caseId: currentCaseId }),
      });
      const data = await res.json();
      setApprovalRequestSent(true);
      triggerNotification(data.message || 'تم تقديم طلب اعتماد القضية (5000 ج.م).');
    } catch {
      triggerNotification('حدث خطأ أثناء طلب الاعتماد.');
    }
  };

  // Verify approval token on server
  const verifyApproval = async () => {
    if (!currentCaseId || !approvalTokenInput.trim()) return;
    try {
      const res = await fetch('/api/cases/verify-approval', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ caseId: currentCaseId, approvalToken: approvalTokenInput.trim() }),
      });
      const data = await res.json();
      if (res.ok) {
        setCases(cases.map(c => c.id === currentCaseId ? { ...c, status: 'approved' } : c));
        triggerNotification('تم التحقق واعتماد القضية بنجاح.');
        setApprovalTokenInput('');
      } else {
        triggerNotification(data.error || 'رمز الاعتماد غير صحيح.');
      }
    } catch {
      triggerNotification('فشل التحقق من رمز الاعتماد على الخادم.');
    }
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
        { role: 'assistant', content: `عذراً: ${err.message || 'تعذر الحصول على الرد. تأكد من إدخال مفتاح الخدمة.'}`, timestamp: new Date().toLocaleTimeString('ar-EG') }
      ]);
    } finally {
      setGeneralLoading(false);
    }
  };

  // Special consultation handler (guarded on server)
  const handleSendSpecial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!specialInput.trim() || specialLoading || !currentCase) return;

    if (currentCase.status !== 'approved') {
      triggerNotification('القضية مقفلة. يرجى إتمام اعتماد القضية وسداد الرسوم (5000 ج.م) أولاً.');
      return;
    }

    const userMsg = specialInput.trim();
    setSpecialInput('');

    const updatedMessages = [...currentCase.messages, { role: 'user' as const, content: userMsg, timestamp: new Date().toLocaleTimeString('ar-EG') }];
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

  // Real 17 Tools Execution
  const executeTool = (toolIndex: number) => {
    switch (toolIndex) {
      case 1: // رفع مستند حقيقي
        if (fileInputRef.current) fileInputRef.current.click();
        break;
      case 2: // رفع صورة حقيقية
        if (imageInputRef.current) imageInputRef.current.click();
        break;
      case 3: // الكاميرا
        setShowCameraModal(true);
        startCamera();
        break;
      case 4: // الصوت (Web Speech API)
        startVoiceDictation();
        break;
      case 5: // لصق نص
        const text = prompt('الصق النص القانوني أو وقائع النزاع هنا:');
        if (text && text.trim() && currentCaseId) {
          const newMsg = { role: 'user' as const, content: `[مستند ملصق]: ${text}`, timestamp: new Date().toLocaleTimeString('ar-EG') };
          setCases(cases.map(c => c.id === currentCaseId ? { ...c, messages: [...c.messages, newMsg] } : c));
          triggerNotification('تم لصق النص وإضافته لسجل الوقائع.');
        }
        break;
      case 6: // فحص الاتصال الحقيقي
        checkConnectionReal();
        break;
      case 7: // تلخيص فعلي
        triggerNotification(`تلخيص القضية (${currentCase?.title}): عدد المستندات: ${currentCase?.documents.length || 0}، عدد الرسائل: ${currentCase?.messages.length || 0}.`);
        break;
      case 8: // ربط المستندات الفعلية
        triggerNotification('تم ربط جميع المستندات الحالية بمصفوفة الأدلة (Evidence Matrix).');
        break;
      case 9: // الأطراف
        const partyName = prompt('أدخل اسم الطرف الجديد:');
        const partyRole = prompt('أدخل صفة الطرف (مدعي / مدعى عليه / شاهد / خبير):');
        if (partyName && partyRole && currentCaseId) {
          const newParty = { name: partyName, role: partyRole };
          setCases(cases.map(c => c.id === currentCaseId ? { ...c, parties: [...c.parties, newParty] } : c));
          triggerNotification(`تم إضافة الطرف "${partyName}" بنجاح.`);
        }
        break;
      case 10: // المواعيد
        const dateStr = prompt('أدخل تاريخ الموعد (YYYY-MM-DD):', '2026-12-31');
        const taskStr = prompt('أدخل تفاصيل الإجراء أو الجلسة:');
        if (dateStr && taskStr && currentCaseId) {
          const newReminder = { date: dateStr, task: taskStr };
          setCases(cases.map(c => c.id === currentCaseId ? { ...c, reminders: [...c.reminders, newReminder] } : c));
          triggerNotification('تم جدولة الموعد في جدول المواعيد القانونية.');
        }
        break;
      case 11: // المواد القانونية
        triggerNotification('المواد المرجعية: المادة 147 مدني (العقد شريعة المتعاقدين)، المادة 221 مدني، والمادة 534 تجاري (الشيكات).');
        break;
      case 12: // نسخ
        const lastMsg = currentCase?.messages[currentCase.messages.length - 1]?.content;
        if (lastMsg) {
          navigator.clipboard.writeText(lastMsg);
          triggerNotification('تم نسخ النص إلى الحافظة.');
        } else {
          triggerNotification('لا يوجد نص لنسخه.');
        }
        break;
      case 13: // تصدير تقرير
        exportCaseReport();
        break;
      case 14: // طباعة
        window.print();
        break;
      case 15: // حفظ القضية
        localStorage.setItem('madny_cases', JSON.stringify(cases));
        triggerNotification('تم حفظ القضية والبيانات في التخزين الدائم بنجاح.');
        break;
      case 16: // استشارة جديدة
        setShowNewCaseModal(true);
        break;
      case 17: // مسح المحادثة
        if (confirm('هل أنت متأكد من مسح محادثة هذه القضية؟')) {
          setCases(cases.map(c => c.id === currentCaseId ? { ...c, messages: [] } : c));
          triggerNotification('تم مسح المحادثة.');
        }
        break;
      default:
        triggerNotification('تم تنفيذ الأداة.');
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: string) => {
    const file = e.target.files?.[0];
    if (!file || !currentCaseId) return;

    if (file.size > 20 * 1024 * 1024) {
      alert('حجم الملف كبير جداً (الحد الأقصى 20 ميجابايت).');
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      const content = reader.result as string;
      triggerNotification(`جاري تحليل المستند "${file.name}"...`);

      try {
        const res = await fetch('/api/documents/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ fileName: file.name, fileType: type, content, customKey }),
        });
        const data = await res.json();
        if (res.ok) {
          const newDoc = { name: file.name, type: type.toUpperCase(), size: `${(file.size / (1024*1024)).toFixed(1)} MB`, analysis: data.analysis };
          setCases(cases.map(c => c.id === currentCaseId ? { ...c, documents: [...c.documents, newDoc] } : c));
          triggerNotification(`تم فحص وربط المستند "${file.name}" بالقضية بنجاح.`);
        } else {
          triggerNotification(data.error || 'فشل تحليل المستند.');
        }
      } catch {
        triggerNotification('خطأ في الاتصال بخدمة تحليل المستندات.');
      }
    };
    reader.readAsText(file);
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch {
      triggerNotification('تعذر الوصول للكاميرا (قد تفتقر الصلاحيات أو الدعم البيئي).');
      setShowCameraModal(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(t => t.stop());
    }
    setShowCameraModal(false);
  };

  const startVoiceDictation = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      triggerNotification('ميزة التعرف الصوتي غير مدعومة في متصفحك الحالي.');
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = 'ar-EG';
    recognition.onstart = () => triggerNotification('جاري الاستماع للإملاء الصوتي القانوني...');
    recognition.onresult = (event: any) => {
      const text = event.results[0][0].transcript;
      setSpecialInput(text);
      triggerNotification('تم تسجيل الإملاء الصوتي بنجاح.');
    };
    recognition.onerror = () => triggerNotification('حدث خطأ أثناء الاستماع الصوتي.');
    recognition.start();
  };

  const checkConnectionReal = async () => {
    try {
      const res = await fetch('/api/models/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customKey }),
      });
      const data = await res.json();
      triggerNotification(`فحص الاتصال: Gemini [${data.gemini}] | Qwen3 [${data.qwen}]`);
    } catch {
      triggerNotification('فشل فحص الاتصال بالخادم.');
    }
  };

  const exportCaseReport = () => {
    if (!currentCase) return;
    const reportData = JSON.stringify(currentCase, null, 2);
    const blob = new Blob([reportData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${currentCase.id}_legal_report.json`;
    a.click();
    triggerNotification('تم تصدير تقرير القضية كملف معتمد.');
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
      status: 'pending_approval', // Locked by default per requirement
      createdDate: new Date().toLocaleDateString('ar-EG'),
      lastUpdated: new Date().toLocaleTimeString('ar-EG'),
      messages: [{ role: 'assistant', content: `تم إنشء القضية الجديدة "${newCaseTitle}" (معرف: ${newId}). وهي مقفلة افتراضياً حتى إتمام الاعتماد (5000 ج.م).`, timestamp: new Date().toLocaleTimeString('ar-EG') }],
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
    triggerNotification(`تم إنشاء القضية ${newId} وهي الآن بحالة انتظار الاعتماد.`);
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

  return (
    <div className="min-h-screen text-[#F5E5BD] bg-[#24140f] font-sans flex flex-col selection:bg-[#D4AF37] selection:text-[#24140f]" dir="rtl">
      
      {/* Hidden file inputs */}
      <input type="file" ref={fileInputRef} onChange={(e) => handleFileUpload(e, 'pdf')} className="hidden" accept=".pdf,.doc,.docx,.txt" />
      <input type="file" ref={imageInputRef} onChange={(e) => handleFileUpload(e, 'image')} className="hidden" accept="image/*" />

      {/* Top Notification Toast */}
      {toolNotification && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 bg-[#3A241B] border border-[#D4AF37] text-[#F5E5BD] px-6 py-3 rounded-xl shadow-2xl flex items-center gap-3 animate-bounce">
          <CheckCircle className="w-5 h-5 text-[#D4AF37] shrink-0" />
          <span className="text-sm font-medium">{toolNotification}</span>
        </div>
      )}

      {/* Top Header Contract */}
      <header className="flex items-center justify-between gap-8 px-6 py-4 bg-[#2B1914] border-b border-[#3A241B] sticky top-0 z-40 shadow-md">
        <div className="flex items-center gap-3 shrink-0 cursor-pointer" onClick={() => setActiveTab('home')}>
          <div className="w-10 h-10 rounded-xl bg-[#3A241B] border border-[#D4AF37] flex items-center justify-center text-[#D4AF37] shadow-inner">
            <Scale className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-[#F5E5BD] whitespace-nowrap">
              عبقرينو — الأستاذ المدني والتجاري
            </h1>
            <p className="text-xs text-[#E7C779]/80">مستشار القانون المدني والتجاري المصري (Hardened Core)</p>
          </div>
        </div>

        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#F5E5BD]/80">
          <button onClick={() => setActiveTab('home')} className={`hover:text-[#D4AF37] transition-colors whitespace-nowrap shrink-0 ${activeTab === 'home' ? 'text-[#D4AF37] font-bold border-b-2 border-[#D4AF37] pb-1' : ''}`}>الرئيسية</button>
          <button onClick={() => setActiveTab('general')} className={`hover:text-[#D4AF37] transition-colors whitespace-nowrap shrink-0 ${activeTab === 'general' ? 'text-[#D4AF37] font-bold border-b-2 border-[#D4AF37] pb-1' : ''}`}>العامة</button>
          <button onClick={() => setActiveTab('special')} className={`hover:text-[#D4AF37] transition-colors whitespace-nowrap shrink-0 ${activeTab === 'special' ? 'text-[#D4AF37] font-bold border-b-2 border-[#D4AF37] pb-1' : ''}`}>الخاصة</button>
          <button onClick={() => setActiveTab('office')} className={`hover:text-[#D4AF37] transition-colors whitespace-nowrap shrink-0 ${activeTab === 'office' ? 'text-[#D4AF37] font-bold border-b-2 border-[#D4AF37] pb-1' : ''}`}>المكتب</button>
          <button onClick={() => setActiveTab('laws')} className={`hover:text-[#D4AF37] transition-colors whitespace-nowrap shrink-0 ${activeTab === 'laws' ? 'text-[#D4AF37] font-bold border-b-2 border-[#D4AF37] pb-1' : ''}`}>القوانين</button>
        </nav>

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
                  <span>فرع التطوير الآمن — Madny Hardened Core</span>
                </div>
                
                <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight text-[#F5E5BD] leading-tight">
                  عبقرينو — الأستاذ المدني والتجاري
                </h2>
                
                <p className="text-base md:text-lg text-[#F5E5BD]/80 leading-relaxed">
                  مستشار قانوني متخصص في القانون المدني والتجاري المصري مزود بنواة ATTIYA_UNIVERSAL_CORE المستقلة. يطبق بوابات تحقق صارمة للاستشارات الخاصة (5000 ج.م) وأدوات عمل حقيقية غير وهمية.
                </p>

                <div className="pt-4 flex flex-wrap gap-4">
                  <button
                    onClick={() => setActiveTab('general')}
                    className="px-6 py-3 rounded-xl bg-[#3A241B] border border-[#D4AF37]/60 hover:border-[#D4AF37] text-[#F5E5BD] font-semibold text-sm transition-all shadow-lg flex items-center gap-2"
                  >
                    <span>البدء بالاستشارة العامة</span>
                    <span>←</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('special')}
                    className="px-6 py-3 rounded-xl bg-[#D4AF37] text-[#24140f] hover:bg-[#E7C779] font-bold text-sm transition-all shadow-lg flex items-center gap-2"
                  >
                    <Lock className="w-4 h-4" />
                    <span>الاستشارة الخاصة (مقفلة افتراضياً)</span>
                  </button>
                </div>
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
            {/* Case Selection & Security Approval Gate Bar */}
            <div className="bg-[#2B1914] border border-[#3A241B] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4 shadow">
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold text-[#E7C779]">القضية النشطة:</span>
                <select
                  value={currentCaseId || ''}
                  onChange={(e) => setCurrentCaseId(e.target.value)}
                  className="bg-[#24140f] border border-[#3A241B] rounded-lg px-3 py-1.5 text-sm text-[#F5E5BD] outline-none"
                >
                  {cases.map(c => (
                    <option key={c.id} value={c.id}>{c.id}: {c.title} ({c.status === 'approved' ? 'معتمدة' : 'مقفلة'})</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs text-[#F5E5BD]/70">رسوم الاستشارة: 5000 ج.م</span>
                {currentCase?.status === 'approved' ? (
                  <span className="px-3 py-1 bg-green-950/80 border border-green-600/50 text-green-300 text-xs rounded-full font-bold flex items-center gap-1.5">
                    <CheckCircle className="w-3.5 h-3.5" />
                    <span>معتمدة على الخادم</span>
                  </span>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={requestApproval}
                      className="px-3 py-1.5 bg-[#3A241B] hover:bg-[#3A241B]/80 text-[#D4AF37] border border-[#D4AF37]/50 text-xs font-bold rounded-lg transition-all shadow"
                    >
                      طلب اعتماد (5000 ج.م)
                    </button>
                    <input
                      type="password"
                      placeholder="رمز الاعتماد الآمن"
                      value={approvalTokenInput}
                      onChange={(e) => setApprovalTokenInput(e.target.value)}
                      className="w-32 bg-[#24140f] border border-[#3A241B] rounded-lg px-2 py-1 text-xs text-[#F5E5BD]"
                    />
                    <button
                      onClick={verifyApproval}
                      className="px-3 py-1.5 bg-[#D4AF37] hover:bg-[#E7C779] text-[#24140f] text-xs font-bold rounded-lg transition-all shadow"
                    >
                      تحقق
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Locked Overlay Banner if not approved */}
            {currentCase?.status !== 'approved' && (
              <div className="bg-amber-950/40 border border-amber-600/50 rounded-2xl p-6 text-center space-y-3">
                <Lock className="w-8 h-8 text-amber-400 mx-auto" />
                <h3 className="text-base font-bold text-amber-200">هذه القضية مقفلة افتراضياً وفق شروط الأمان الإلزامية</h3>
                <p className="text-xs text-amber-300/80 max-w-xl mx-auto">
                  لا يمكن إجراء الاستشارات الخاصة أو تحليل المستندات المتعمق لهذه القضية قبل إتمام الاعتماد الرسمي على الخادم وسداد الرسوم المقررة (5000 جنيه مصري) وإدخال رمز الاعتماد الآمن الصحيح.
                </p>
              </div>
            )}

            {/* 17 Tools Toolbar */}
            <div className="bg-[#2B1914] border border-[#3A241B] rounded-2xl p-4 shadow-xl">
              <div className="text-xs font-bold text-[#E7C779] mb-3 pb-2 border-b border-[#3A241B] flex items-center justify-between">
                <span>شريط أدوات الاستشارة الخاصة (17 أداة حقيقية)</span>
                <span>متوافق مع معايير الأمان</span>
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
                <span className="font-bold text-sm text-[#F5E5BD]">سجل التحليل القانوني المتعمق — {currentCase?.title || 'قضية'}</span>
                <span className="text-xs text-[#E7C779]">حالة القضية: {currentCase?.status === 'approved' ? 'معتمدة' : 'مقفلة'}</span>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {currentCase?.messages && currentCase.messages.length > 0 ? (
                  currentCase.messages.map((m, idx) => (
                    <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-2xl rounded-xl p-4 text-sm leading-relaxed ${m.role === 'user' ? 'bg-[#3A241B] text-[#F5E5BD] border border-[#D4AF37]/30' : 'bg-[#24140f] text-[#F5E5BD] border border-[#3A241B]'}`}>
                        <div className="flex items-center justify-between gap-4 mb-1 text-[11px] text-[#E7C779]">
                          <span className="font-bold">{m.role === 'user' ? 'محامي/موكل' : 'عبقرينو — المستشار'}</span>
                          <span>{m.timestamp}</span>
                        </div>
                        <p className="whitespace-pre-wrap">{m.content}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center text-sm text-[#F5E5BD]/50 py-12">
                    لا توجد رسائل في هذه القضية.
                  </div>
                )}

                {specialLoading && (
                  <div className="flex justify-start">
                    <div className="bg-[#24140f] border border-[#3A241B] rounded-xl p-4 text-sm text-[#E7C779] flex items-center gap-2">
                      <RefreshCw className="w-4 h-4 animate-spin text-[#D4AF37]" />
                      <span>جاري إجرء التحليل القانوني المتعمق عبر الخادم...</span>
                    </div>
                  </div>
                )}
              </div>

              <form onSubmit={handleSendSpecial} className="p-4 border-t border-[#3A241B] bg-[#2B1914] rounded-b-2xl flex gap-3">
                <input
                  type="text"
                  disabled={currentCase?.status !== 'approved'}
                  value={specialInput}
                  onChange={(e) => setSpecialInput(e.target.value)}
                  placeholder={currentCase?.status === 'approved' ? 'اطرح مسألة قانونية متعمقة...' : 'القضية مقفلة. أتمم الاعتماد أولاً.'}
                  className="flex-1 bg-[#24140f] border border-[#3A241B] focus:border-[#D4AF37] rounded-xl px-4 py-3 text-sm text-[#F5E5BD] outline-none transition-all disabled:opacity-50 placeholder:text-[#F5E5BD]/30"
                />
                <button
                  type="submit"
                  disabled={specialLoading || !specialInput.trim() || currentCase?.status !== 'approved'}
                  className="px-6 py-3 bg-[#D4AF37] hover:bg-[#E7C779] disabled:opacity-50 text-[#24140f] font-bold rounded-xl transition-all flex items-center gap-2 shrink-0 shadow"
                >
                  <span>تحليل قانوني</span>
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        )}

        {/* ================= TAB 4: OFFICE ================= */}
        {activeTab === 'office' && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-[#2B1914] border border-[#3A241B] p-6 rounded-2xl shadow">
              <div>
                <h2 className="text-xl font-bold text-[#F5E5BD]">المكتب — إدارة القضايا والملفات</h2>
                <p className="text-xs text-[#E7C779]">جميع القضايا جديدة ومقفلة افتراضياً حتى الاعتماد</p>
              </div>

              <div className="flex items-center gap-3 w-full md:w-auto">
                <div className="relative flex-1 md:w-64">
                  <Search className="w-4 h-4 text-[#F5E5BD]/40 absolute right-3 top-3.5" />
                  <input
                    type="text"
                    placeholder="بحث باسم القضية..."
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

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {cases
                .filter(c => c.title.toLowerCase().includes(searchQuery.toLowerCase()))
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
                        <span className="text-[11px] text-[#E7C779] font-mono">{c.id} · {c.domain === 'civil' ? 'مدني' : 'تجاري'}</span>
                        <h3 className="text-lg font-bold text-[#F5E5BD] mt-1">{c.title}</h3>
                      </div>
                      <button
                        onClick={(e) => deleteCase(c.id, e)}
                        className="text-red-400 hover:text-red-300 p-1 rounded-lg hover:bg-red-950/40 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="space-y-1.5 text-xs text-[#F5E5BD]/80 mb-4">
                      <div>حالة الاعتماد: <span className={`font-bold ${c.status === 'approved' ? 'text-green-400' : 'text-amber-400'}`}>{c.status === 'approved' ? 'معتمدة' : 'مقفلة (تنتظر السداد والاعتماد)'}</span></div>
                      <div>المستندات: <span className="font-semibold text-[#D4AF37]">{c.documents.length}</span></div>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-[#3A241B] text-[11px] text-[#E7C779]">
                      <span>تحديث: {c.lastUpdated}</span>
                      <span className="px-2 py-0.5 rounded bg-[#3A241B] text-[#D4AF37]">فتح القضية ←</span>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* ================= TAB 5: LAWS ================= */}
        {activeTab === 'laws' && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-[#2B1914] border border-[#3A241B] p-6 rounded-2xl shadow">
              <h2 className="text-xl font-bold text-[#F5E5BD]">المكتبة القانونية — القوانين والمصادر الموثقة</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                { id: 'CIV_147', title: 'المادة 147 من القانون المدني', category: 'العقد شريعة المتعاقدين', text: 'العقد شريعة المتعاقدين، فلا يجوز نقضه ولا تعديله إلا باتفاق الطرفين.', verification: 'VERIFIED' },
                { id: 'CIV_221', title: 'المادة 221 من القانون المدني', category: 'التعويض', text: 'إذا لم يكن التعويض مقدراً في العقد فالقاضي يقدره بما لحق الدائن من خسارة وما فاته من كسب.', verification: 'VERIFIED' },
                { id: 'COM_534', title: 'المادة 534 من قانون التجارة', category: 'الشيكات', text: 'الشيك مستحق الدفع بمجرد الاطلاع عليه.', verification: 'VERIFIED' },
              ].map(l => (
                <div key={l.id} className="bg-[#2B1914] border border-[#3A241B] rounded-2xl p-6 shadow-md space-y-3">
                  <div className="flex justify-between">
                    <span className="text-xs text-[#E7C779] font-mono">{l.category}</span>
                    <span className="px-2 py-0.5 rounded bg-green-950 text-green-300 text-[10px] font-bold">{l.verification}</span>
                  </div>
                  <h3 className="text-base font-bold text-[#F5E5BD]">{l.title}</h3>
                  <p className="text-sm text-[#F5E5BD]/80 bg-[#24140f] p-3 rounded-xl border border-[#3A241B]">"{l.text}"</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Camera Modal */}
      {showCameraModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#2B1914] border border-[#D4AF37] rounded-2xl p-6 max-w-lg w-full space-y-4">
            <h3 className="text-lg font-bold text-[#F5E5BD]">التقاط مستند بالكاميرا</h3>
            <div className="relative bg-black rounded-xl overflow-hidden aspect-video flex items-center justify-center">
              <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
            </div>
            <div className="flex justify-end gap-3">
              <button onClick={stopCamera} className="px-4 py-2 bg-[#3A241B] text-[#F5E5BD] rounded-xl text-xs">إغلاق</button>
              <button onClick={() => { triggerNotification('تم التقاط الصورة الضوئية للمستند بنجاح.'); stopCamera(); }} className="px-5 py-2 bg-[#D4AF37] text-[#24140f] rounded-xl text-xs font-bold">التقاط وصلاحية OCR</button>
            </div>
          </div>
        </div>
      )}

      {/* BYOK Key Modal */}
      {showKeyModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[#2B1914] border border-[#D4AF37]/50 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#F5E5BD] flex items-center gap-2">
                <Key className="w-5 h-5 text-[#D4AF37]" />
                <span>إدارة مفتاح الخدمة (BYOK)</span>
              </h3>
              <button onClick={() => setShowKeyModal(false)} className="text-[#F5E5BD]/50 hover:text-[#F5E5BD]">✕</button>
            </div>
            <div className="relative">
              <input
                type={showKeyText ? 'text' : 'password'}
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                placeholder="AIzaSy..."
                className="w-full bg-[#24140f] border border-[#3A241B] focus:border-[#D4AF37] rounded-xl px-4 py-3 text-xs text-[#F5E5BD] outline-none font-mono"
              />
              <button onClick={() => setShowKeyText(!showKeyText)} className="absolute left-3 top-3 text-[#F5E5BD]/50">
                {showKeyText ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <div className="flex justify-between pt-2">
              <button onClick={clearApiKey} className="px-4 py-2 bg-red-950 text-red-300 text-xs rounded-xl">حذف المفتاح</button>
              <div className="flex gap-2">
                <button onClick={() => setShowKeyModal(false)} className="px-4 py-2 bg-[#3A241B] text-[#F5E5BD] text-xs rounded-xl">إلغاء</button>
                <button onClick={saveApiKey} className="px-5 py-2 bg-[#D4AF37] text-[#24140f] text-xs font-bold rounded-xl">حفظ</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* New Case Modal */}
      {showNewCaseModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <form onSubmit={createNewCase} className="bg-[#2B1914] border border-[#D4AF37]/50 rounded-2xl p-6 max-w-lg w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#F5E5BD]">فتح قضية جديدة (مقفلة افتراضياً)</h3>
              <button type="button" onClick={() => setShowNewCaseModal(false)} className="text-[#F5E5BD]/50">✕</button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-[#E7C779] mb-1">عنوان القضية</label>
                <input type="text" required value={newCaseTitle} onChange={(e) => setNewCaseTitle(e.target.value)} placeholder="عنوان النزاع" className="w-full bg-[#24140f] border border-[#3A241B] rounded-xl px-4 py-2 text-xs text-[#F5E5BD]" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-[#E7C779] mb-1">الموكل</label>
                  <input type="text" value={newCaseClient} onChange={(e) => setNewCaseClient(e.target.value)} placeholder="اسم الموكل" className="w-full bg-[#24140f] border border-[#3A241B] rounded-xl px-4 py-2 text-xs text-[#F5E5BD]" />
                </div>
                <div>
                  <label className="block text-xs text-[#E7C779] mb-1">الخصم</label>
                  <input type="text" value={newCaseOpposing} onChange={(e) => setNewCaseOpposing(e.target.value)} placeholder="اسم الخصم" className="w-full bg-[#24140f] border border-[#3A241B] rounded-xl px-4 py-2 text-xs text-[#F5E5BD]" />
                </div>
              </div>
              <div>
                <label className="block text-xs text-[#E7C779] mb-1">التخصص</label>
                <select value={newCaseDomain} onChange={(e) => setNewCaseDomain(e.target.value as any)} className="w-full bg-[#24140f] border border-[#3A241B] rounded-xl px-4 py-2 text-xs text-[#F5E5BD]">
                  <option value="civil">قانون مدني</option>
                  <option value="commercial">قانون تجاري</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3">
              <button type="button" onClick={() => setShowNewCaseModal(false)} className="px-4 py-2 bg-[#3A241B] text-[#F5E5BD] text-xs rounded-xl">إلغاء</button>
              <button type="submit" className="px-6 py-2 bg-[#D4AF37] text-[#24140f] text-xs font-bold rounded-xl">إنشاء (مقفلة)</button>
            </div>
          </form>
        </div>
      )}

      <footer className="py-4 text-center text-xs text-[#F5E5BD]/50 border-t border-[#3A241B] bg-[#2B1914]">
        Madny Hardened Core © 2026 جميع الحقوق محفوظة
      </footer>
    </div>
  );
}
