/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type FactClassification = 'ثابتة بمصدر' | 'ادعاء' | 'متنازع عليها' | 'مجهولة' | 'استنتاج';
export type EvidenceDirection = 'مؤيد' | 'مناقض' | 'غير حاسم';
export type VerificationStatus = 'VERIFIED' | 'UNVERIFIED' | 'CONFLICTING' | 'OUTDATED';

export interface RigorousFact {
  factNo: string;
  statement: string;
  classification: FactClassification;
  party: string;
  date?: string;
  source: string;
  relatedDocument?: string;
  verification: VerificationStatus;
  notes: string;
}

export interface RigorousEvidence {
  evidenceName: string;
  type: string;
  submitter: string;
  date?: string;
  relatedFactNo: string;
  direction: EvidenceDirection;
  inspectedOriginal: boolean;
  verification: VerificationStatus;
}

export interface TimelineEvent {
  date: string;
  description: string;
  source: string;
  verification: VerificationStatus;
  contradictionNote?: string;
}

export interface PartyPosition {
  partyName: string;
  statements: string[];
  submittedDocuments: string[];
  submittedPresumptions: string[];
  inspectedEvidence: string[];
}

export interface MultiStageAnalysis {
  legalRelationship: string;
  domainContext: string;
  burdenOfProofAllocation: string;
  essentialFacts: string[];
  proofElements: string[];
  legalIssues: string[];
  blockingObstacles: string[];
  verifiedSources: string[];
  preliminaryAssessment: {
    contractStatus: string;
    paymentStatus: string;
    noticeStatus: string;
    intentStatus: string;
    finalSummary: string;
  };
}

export class LegalIntelligenceEngine {
  /**
   * Final precision audit implementation:
   * - Strict burden of proof allocation (constitutive fact vs opposing claim).
   * - Conditional proof rules based on transaction nature (Civil vs Commercial), value, and exceptions.
   * - Separation of party statements, documents, presumptions, and inspected evidence.
   * - Precise specification of missing evidence.
   * - Domain parameter support ('civil' vs 'commercial') for testing.
   */
  public static evaluateSyntheticTestCase(domain: 'civil' | 'commercial' = 'civil', hasActualDoc: boolean = false, hasDate: boolean = false): {
    facts: RigorousFact[];
    existingEvidence: RigorousEvidence[];
    missingEvidenceDetails: { noAttachedDocuments: boolean; noPresumptions: boolean; evidenceNotInspected: boolean };
    timelineNotes: string;
    timeline: TimelineEvent[];
    positions: PartyPosition[];
    analysis: MultiStageAnalysis;
  } {
    const facts: RigorousFact[] = [
      {
        factNo: 'F-01',
        statement: hasActualDoc ? 'وجود عقد كتابي مقدم فعلياً' : 'ادعاء المدعي بوجود عقد (شفهي أو كتابي)',
        classification: hasActualDoc ? 'ثابتة بمصدر' : 'ادعاء',
        party: 'المدعي',
        source: hasActualDoc ? 'مستند العقد المقدم' : 'أقوال المدعي (بلا مستند)',
        verification: hasActualDoc ? 'VERIFIED' : 'UNVERIFIED',
        notes: hasActualDoc ? 'تم فحص أصل المستند المرفق.' : 'غياب المستند يعني عدم ثبوت الواقعة حالياً، وعبء الإثبات يقع ابتداءً على المدعي باعتباره مُدعي الواقعة المنشئة للحق.',
      },
      {
        factNo: 'F-02',
        statement: 'ادعاء المدعي دفع مبلغ مقدم',
        classification: 'ادعاء',
        party: 'المدعي',
        source: 'أقوال المدعي (بلا إيصال أو تحويل)',
        verification: 'UNVERIFIED',
        notes: 'الواقعة المنشئة للمطالبة برد المقدم تقع على عاتق المدعي إثباتها، ومجرد الإنكار لا ينقل العبء ما لم يثبت المدعي أصل التعامل.',
      },
      {
        factNo: 'F-03',
        statement: 'إنكار الخصم للتعاقد والسداد',
        classification: 'متنازع عليها',
        party: 'المدعى عليه',
        source: 'وصف الحالة الاصطناعية — يتضمن إنكار الطرف الآخر (بدون مذكرة دفاع)',
        verification: 'CONFLICTING',
        notes: 'الإنكار المجرد لا يعدو أن يكون تمسكاً بالأصل (براءة الذمة)، ويبقى عبء إثبات الواقعة المنشئة للحق على المدعي.',
      },
      {
        factNo: 'F-04',
        statement: 'موقف الإخطار / الإنذار',
        classification: 'مجهولة',
        party: 'غير محدد',
        source: 'غير متاح بالبيانات',
        verification: 'UNVERIFIED',
        notes: 'لا توجد قرائن أو مستندات تثبت الإرسال أو الاستلام.',
      },
    ];

    const existingEvidence: RigorousEvidence[] = hasActualDoc ? [
      {
        evidenceName: 'عقد الاتفاق المقدم',
        type: 'مستند كتابي',
        submitter: 'المدعي',
        date: hasDate ? '2026-01-01' : undefined,
        relatedFactNo: 'F-01',
        direction: 'مؤيد',
        inspectedOriginal: true,
        verification: 'VERIFIED',
      }
    ] : [];

    const missingEvidenceDetails = {
      noAttachedDocuments: !hasActualDoc,
      noPresumptions: true,
      evidenceNotInspected: !hasActualDoc,
    };

    const timelineNotes = hasDate ? 'تم رصد تاريخ موثق واحد في المستند المقدم.' : 'الخط الزمني لا يحتوي على أحداث مؤرخة؛ وتاريخ إبرام العقد وسداد المقدم تتطلب التحديد بالأدلة خارج الخط الزمني.';

    const timeline: TimelineEvent[] = hasDate ? [
      {
        date: '2026-01-01',
        description: 'تاريخ ثابت بمستند العقد المقدم',
        source: 'مستند العقد المقدم',
        verification: 'VERIFIED',
      }
    ] : [];

    const positions: PartyPosition[] = [
      {
        partyName: 'المدعي',
        statements: ['ادعاء وجود عقد', 'ادعاء سداد مقدم'],
        submittedDocuments: hasActualDoc ? ['عقد اتفاق'] : [],
        submittedPresumptions: [],
        inspectedEvidence: hasActualDoc ? ['عقد اتفاق'] : [],
      },
      {
        partyName: 'المدعى عليه',
        statements: ['إنكار التعاقد', 'إنكار السداد'],
        submittedDocuments: [],
        submittedPresumptions: [],
        inspectedEvidence: [],
      },
    ];

    const burdenOfProofAllocation = domain === 'commercial' 
      ? 'في المعاملات التجارية: تسري حرية الإثبات بكافة الطرق (بما فيها البينة والقرائن والدفاتر التجارية) بغض النظر عن قيمة التصرف، مع بقاء عبء إثبات الواقعة المنشئة للحق على المدعي.'
      : 'في المعاملات المدنية: يخضع الإثبات لقواعد النصاب القانوني؛ فالالتزامات التي تزيد قيمتها على النصاب تتطلب دليلاً كتابياً، ما لم يوجد مبدأ ثبوت بالكتابة أو استحالة أدبية أو مادية، مع بقاء عبء إثبات الواقعة المنشئة للحق على المدعي (البينة على من ادعى).';

    const analysis: MultiStageAnalysis = {
      legalRelationship: domain === 'commercial' ? 'علاقة تجارية مدعاة (تخضع لقواعد الإثبات التجارية المرنة وحرية الإثبات).' : 'علاقة مدنية مدعاة (تخضع لقواعد الإثبات المدنية وقيمة التصرف).',
      domainContext: domain === 'commercial' ? 'قطاع تجاري' : 'قطاع مدني',
      burdenOfProofAllocation,
      essentialFacts: [
        'اثبات الواقعة المنشئة للحق (التعاقد وأثره المالي).',
      ],
      proofElements: [
        domain === 'commercial' 
          ? 'حرية الإثبات بكافة الطرق المقترحة قانوناً في التجارة.' 
          : 'الأدلة الكتابية أو ما يعادلها قانوناً بحسب قيمة التصرف والاستثناءات المنطبقة.',
      ],
      legalIssues: [
        'توزيع عبء الإثبات بين المدعي (مُثبت الواقعة المنشئة للحق) والمدعى عليه (المتمسك بالأصل وهو براءة الذمة).',
      ],
      blockingObstacles: [
        hasActualDoc ? 'وجود العقد يزيل عقبة الانعقاد، ويتبقى إثبات واقعة السداد.' : 'عدم وجود مستندات مرفقة وعدم التحقق من الأدلة يترك الدعوى بلا سند إثباتي كافٍ حالياً.',
      ],
      verifiedSources: [
        'أحكام عبء الإثبات وقواعد الإثبات في المواد المدنية والتجارية المصرية.',
      ],
      preliminaryAssessment: {
        contractStatus: hasActualDoc ? 'ثابت بمستند مؤيد' : 'غير ثابت لعدم وجود مستندات مرفقة',
        paymentStatus: 'غير ثابت لعدم تقديم إيصال سداد أو قرائن مادية',
        noticeStatus: 'غير معلوم لعدم توافر بيانات الإخطار',
        intentStatus: 'استنتاج غير مدعوم',
        finalSummary: `التقييم الأولي وفق البيانات المتاحة (${domain === 'commercial' ? 'تجاري' : 'مدني'}): ${hasActualDoc ? 'ثبت العقد بمستند، ويتبقى إثبات واقعة السداد.' : 'لا يمكن حسم الاستحقاق لغياب المستندات ومراعاة أن عبء الإثبات يقع على المدعي.'}`,
      },
    };

    return {
      facts,
      existingEvidence,
      missingEvidenceDetails,
      timelineNotes,
      timeline,
      positions,
      analysis,
    };
  }
}
