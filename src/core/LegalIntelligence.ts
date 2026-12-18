/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type FactClassification = 'ثابتة بمصدر' | 'مدعاة' | 'متنازع عليها' | 'مجهولة' | 'استنتاج';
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
  inspectedOriginal: boolean; // true = أصل، false = صورة فقط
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
  demands: string[];
  claims: string[];
  denials: string[];
  defenses: string[];
  evidenceOffered: string[];
  unansweredPoints: string[];
}

export interface MultiStageAnalysis {
  legalRelationship: string;
  essentialFacts: string[];
  proofElements: string[];
  legalIssues: string[];
  possibleAlternatives: string[];
  blockingObstacles: string[];
  verifiedSources: string[];
}

export class LegalIntelligenceEngine {
  /**
   * Evaluates synthetic test case:
   * - Contract claimed without attachment
   * - Down payment claimed without receipt/transfer
   * - Opposing party denial
   * - No notice
   * - Intent inference without proof
   */
  public static evaluateSyntheticTestCase(): {
    facts: RigorousFact[];
    evidence: RigorousEvidence[];
    timeline: TimelineEvent[];
    positions: PartyPosition[];
    analysis: MultiStageAnalysis;
  } {
    const facts: RigorousFact[] = [
      {
        factNo: 'F-01',
        statement: 'ادعاء المدعي بوجود عقد إيجار/توريد شفهي أو كتابي غير مرفق',
        classification: 'مدعاة',
        party: 'المدعي',
        source: 'أقوال المدعي (بلا مستند)',
        verification: 'UNVERIFIED',
        notes: 'العقد لم يُقدم ماديًا؛ فلا يعتبر واقعة ثابتة.',
      },
      {
        factNo: 'F-02',
        statement: 'ادعاء المدعي سداد مبلغ مقدم دون إيصال سداد أو تحويل بنكي',
        classification: 'مدعاة',
        party: 'المدعي',
        source: 'أقوال المدعي',
        verification: 'UNVERIFIED',
        notes: 'الواقعة غير مدعومة بدليل مادي كتابي.',
      },
      {
        factNo: 'F-03',
        statement: 'إنكار الطرف الآخر (المتداعى عليه) للتعاقد وسداد أي مبالغ',
        classification: 'متنازع عليها',
        party: 'المدعى عليه',
        source: 'مذكرة دفاع المدعى عليه',
        verification: 'CONFLICTING',
        notes: 'تنازع صريح بين الادعاء والإنكار يستوجب عبء إثبات على المدعي.',
      },
      {
        factNo: 'F-04',
        statement: 'مجهولية وجود إنذار رسمي على يد محضر أو مكاتبة صحيحة',
        classification: 'مجهولة',
        party: 'غير محدد',
        source: 'ملف القضية',
        verification: 'UNVERIFIED',
        notes: 'لا توجد بيانات تفيد إرسال أو استلام إنذار.',
      },
      {
        factNo: 'F-05',
        statement: 'استنتاج المدعي بأن التأخير كان متعمداً من الطرف الآخر',
        classification: 'استنتاج',
        party: 'المدعي',
        source: 'تأويل شخصي',
        verification: 'UNVERIFIED',
        notes: 'استنتاج عقلي لا ترقى لمرتبة الواقعة الثابتة لعدم وجود دليل مادي.',
      },
    ];

    const evidence: RigorousEvidence[] = [
      {
        evidenceName: 'مستند العقد المزعوم',
        type: 'مستند كتابي (غير موجود)',
        submitter: 'المدعي',
        relatedFactNo: 'F-01',
        direction: 'غير حاسم',
        inspectedOriginal: false,
        verification: 'UNVERIFIED',
      },
      {
        evidenceName: 'إيصال السداد المقدم',
        type: 'إيصال / تحويل (غير موجود)',
        submitter: 'المدعي',
        relatedFactNo: 'F-02',
        direction: 'غير حاسم',
        inspectedOriginal: false,
        verification: 'UNVERIFIED',
      },
    ];

    const timeline: TimelineEvent[] = [
      {
        date: 'غير محدد في المستندات',
        description: 'تاريخ إبرام العقد المزعوم',
        source: 'ادعاء مرسل',
        verification: 'UNVERIFIED',
        contradictionNote: 'لا يوجد تاريخ مثبت لعدم تقديم العقد.',
      },
    ];

    const positions: PartyPosition[] = [
      {
        partyName: 'المدعي',
        demands: ['المطالبة برد المقدم والتعويض'],
        claims: ['إبرام تعاقد وسداد مقدم'],
        denials: [],
        defenses: [],
        evidenceOffered: ['أقوال مرسلة دون مستندات'],
        unansweredPoints: ['إثبات انعقاد الرابطة العقدية'],
      },
      {
        partyName: 'المدعى عليه',
        demands: ['رفض الدعوى لعدم الإثبات'],
        claims: ['عدم وجود أي تعاقد أو تعامل سابق'],
        denials: ['إنكار التعاقد وإنكار استلام أي مبالغ'],
        defenses: ['الدفع بجهل الدعوى وعدم وجود دليل كتابي'],
        evidenceOffered: [],
        unansweredPoints: [],
      },
    ];

    const analysis: MultiStageAnalysis = {
      legalRelationship: 'علاقة تعاقدية مدنية أو تجارية متنازع على أصل وجودها ذاته.',
      essentialFacts: [
        'اثبات وجود الرابطة العقدية (المادة 147 من القانون المدني تتطلب قيام العقد صحيحاً).',
        'إثبات واقعة دفع المقدم (عبء الإثبات على المدعي طبقاً لقواعد الإثبات العامة).',
      ],
      proofElements: [
        'دليل كتابي معتبر قانوناً لإثبات التعاقد والسداد (إذا تجاوز النص النصاب القانوني للاستشهادات بالشهادة).',
      ],
      legalIssues: [
        'مدى جواز الإثبات بالبينة في الالتزامات التعاقدية عند إنكار الخصم.',
      ],
      possibleAlternatives: [
        'رفض الدعوى لعدم الإثبات إذا عجز المدعي عن تقديم الدليل المادي.',
        'إحالة الدعوى للتحقيق أو توجيه اليمين المتممة في ضوء سلطة القاضي التقديرية وضوابط الإثبات.',
      ],
      blockingObstacles: [
        'غياب العقد المكتوب وعدم وجود إيصال سداد ينفي الوصول إلى نتيجة نهائية لصالح المدعي.',
      ],
      verifiedSources: [
        'المادة 147 من القانون المدني المصري (العقد شريعة المتعاقدين في حدود القانون).',
      ],
    };

    return { facts, evidence, timeline, positions, analysis };
  }
}
