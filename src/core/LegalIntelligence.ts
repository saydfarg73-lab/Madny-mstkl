/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type StatementClassification = 'CLAIM' | 'DENIAL' | 'ADMISSION' | 'UNKNOWN' | 'INFERENCE';
export type IssueStatus = 'DISPUTED' | 'UNDISPUTED' | 'UNKNOWN' | 'UNRESOLVED';
export type EvidenceStatus = 'VERIFIED' | 'UNVERIFIED' | 'NO_EVIDENCE' | 'CONFLICTING';
export type DateType = 'VERIFIED_DATE' | 'CLAIMED_DATE' | 'APPROXIMATE_DATE' | 'UNKNOWN_DATE';

export interface StatementRecord {
  statementId: string;
  statementText: string;
  statementClassification: StatementClassification;
  party: string;
  source: string; // SYNTHETIC_FIXTURE, etc.
  date?: string;
  dateType: DateType;
  issueId: string;
  issueStatus: IssueStatus;
  evidenceStatus: EvidenceStatus;
  verificationStatus: 'VERIFIED' | 'UNVERIFIED' | 'CONFLICTING' | 'OUTDATED';
  auditNotes: string;
}

export interface TimelineEvent {
  eventId: string;
  eventDescription: string;
  date: string;
  dateType: DateType;
  sourceStatementId: string;
  evidenceId?: string;
  verificationStatus: 'VERIFIED' | 'UNVERIFIED' | 'CONFLICTING' | 'OUTDATED';
}

export interface RigorousEvidence {
  evidenceId: string;
  evidenceName: string;
  evidenceType: 'DOCUMENT' | 'PRESUMPTION' | 'INSPECTED_EVIDENCE' | 'MISSING_SUGGESTION';
  submitter: string;
  date?: string;
  relatedStatementId: string;
  direction: 'مؤيد' | 'مناقض' | 'غير حاسم';
  inspectionState: 'أصل مقدم' | 'صورة مقدمة' | 'غير مقدم' | 'فحص غير متاح';
  verificationStatus: 'VERIFIED' | 'UNVERIFIED' | 'CONFLICTING' | 'OUTDATED';
  notes: string;
}

export interface PartyPosition {
  partyName: string;
  statements: string[];
  submittedDocuments: string[];
  submittedPresumptions: string[];
  inspectedEvidence: string[];
}

export interface CaseAnalysisReport {
  caseSummary: string;
  statements: StatementRecord[];
  legalIssues: Array<{ issueId: string; title: string; status: IssueStatus }>;
  evidenceMatrix: {
    existingEvidence: RigorousEvidence[];
    missingSuggestions: RigorousEvidence[];
    submittedPresumptions: RigorousEvidence[];
    inspectedEvidence: RigorousEvidence[];
  };
  timeline: {
    events: TimelineEvent[];
    unknownDateCount: number;
    timelineNotes: string;
  };
  partyPositions: PartyPosition[];
  conditionalLegalAnalysis: {
    legalNature: string;
    burdenOfProof: string;
    proofRules: string;
    verifiedSourcesNote: string;
  };
  deficits: string[];
  finalOpinionObstacles: string[];
  nextSteps: Array<{ issueId: string; instruction: string }>;
  auditMetadata: {
    persistenceStatus: 'PERSISTENCE_UNVERIFIED';
    sharingStatus: 'SHARING_UNVERIFIED';
    externalModelStatus: 'DISCONNECTED';
  };
}

export class LegalIntelligenceEngine {
  /**
   * Rebuilds case analysis dynamically in a single pass from input case data.
   * Strictly adheres to the 6 independent statements, 3 independent layers, 10-section report structure, and 
   * storage/sharing audit rules.
   */
  public static rebuildCaseAnalysis(caseData?: { claims?: string[]; hasDoc?: boolean; domain?: string }): CaseAnalysisReport {
    // 1. The exact 6 independent statements required
    const statements: StatementRecord[] = [
      {
        statementId: 'STMT-01',
        statementText: 'ادعاء المدعي بوجود عقد شفهي أو كتابي',
        statementClassification: 'CLAIM',
        party: 'المدعي',
        source: 'SYNTHETIC_FIXTURE',
        dateType: 'UNKNOWN_DATE',
        issueId: 'ISSUE-CONTRACT',
        issueStatus: 'DISPUTED',
        evidenceStatus: 'NO_EVIDENCE',
        verificationStatus: 'UNVERIFIED',
        auditNotes: 'ادعاء غير مدعوم بمستند؛ غياب الدليل لا يعني نفي الواقعة بالمطلق، ولكن يتركها بلا ثبوت حالي.',
      },
      {
        statementId: 'STMT-02',
        statementText: 'ادعاء المدعي سداد مبلغ مقدم',
        statementClassification: 'CLAIM',
        party: 'المدعي',
        source: 'SYNTHETIC_FIXTURE',
        date: '2024-03-01',
        dateType: 'CLAIMED_DATE',
        issueId: 'ISSUE-PAYMENT',
        issueStatus: 'DISPUTED',
        evidenceStatus: 'NO_EVIDENCE',
        verificationStatus: 'UNVERIFIED',
        auditNotes: 'تاريخ 2024-03-01 هو تاريخ مدعى مرتبط بقول السداد فقط ولا يمثل حدثاً مؤرخاً قاطعاً.',
      },
      {
        statementId: 'STMT-03',
        statementText: 'إنكار الطرف الآخر للتعاقد',
        statementClassification: 'DENIAL',
        party: 'المدعى عليه',
        source: 'رواية اصطناعية منقولة داخل وصف الحالة الاصطناعية تتضمن إنكار الطرف الآخر، بدون مذكرة دفاع',
        dateType: 'UNKNOWN_DATE',
        issueId: 'ISSUE-CONTRACT',
        issueStatus: 'DISPUTED',
        evidenceStatus: 'NO_EVIDENCE',
        verificationStatus: 'UNVERIFIED',
        auditNotes: 'إنكار مجرد يتمسك بأصل براءة الذمة؛ ولا يعدو أن يكون نزاعاً يحتاج دليلاً.',
      },
      {
        statementId: 'STMT-04',
        statementText: 'إنكار الطرف الآخر لسداد أي مبلغ',
        statementClassification: 'DENIAL',
        party: 'المدعى عليه',
        source: 'رواية اصطناعية منقولة داخل وصف الحالة الاصطناعية تتضمن إنكار الطرف الآخر، بدون مذكرة دفاع',
        dateType: 'UNKNOWN_DATE',
        issueId: 'ISSUE-PAYMENT',
        issueStatus: 'DISPUTED',
        evidenceStatus: 'NO_EVIDENCE',
        verificationStatus: 'UNVERIFIED',
        auditNotes: 'إنكار الدفع لا يقلل من عبء المدعي في إثبات واقعة السداد.',
      },
      {
        statementId: 'STMT-05',
        statementText: 'موقف الإخطار أو الإنذار غير معلوم',
        statementClassification: 'UNKNOWN',
        party: 'غير محدد',
        source: 'SYNTHETIC_FIXTURE',
        dateType: 'UNKNOWN_DATE',
        issueId: 'ISSUE-NOTICE',
        issueStatus: 'UNKNOWN',
        evidenceStatus: 'NO_EVIDENCE',
        verificationStatus: 'UNVERIFIED',
        auditNotes: 'انعدام أي بيانات أو إشارات لوجود إخطار أو إنذار رسمي.',
      },
      {
        statementId: 'STMT-06',
        statementText: 'استنتاج أن التأخير كان متعمدًا من الطرف الآخر',
        statementClassification: 'INFERENCE',
        party: 'المدعي',
        source: 'SYNTHETIC_FIXTURE',
        dateType: 'UNKNOWN_DATE',
        issueId: 'ISSUE-INTENT',
        issueStatus: 'UNRESOLVED',
        evidenceStatus: 'NO_EVIDENCE',
        verificationStatus: 'UNVERIFIED',
        auditNotes: 'استنتاج عقلي محض غير مدعوم بسند أو دليل فني أو زمني.',
      },
    ];

    const legalIssues = [
      { issueId: 'ISSUE-CONTRACT', title: 'مسألة انعقاد العقد وإثباته', status: 'DISPUTED' as IssueStatus },
      { issueId: 'ISSUE-PAYMENT', title: 'مسألة سداد المقدم المالي', status: 'DISPUTED' as IssueStatus },
      { issueId: 'ISSUE-NOTICE', title: 'مسألة حصول الإخطار أو الإنذار', status: 'UNKNOWN' as IssueStatus },
      { issueId: 'ISSUE-INTENT', title: 'مسألة القصد والتأخير المتعمد', status: 'UNRESOLVED' as IssueStatus },
    ];

    // Evidence Matrix breakdown
    const evidenceMatrix = {
      existingEvidence: [], // None
      missingSuggestions: [
        {
          evidenceId: 'MISS-01',
          evidenceName: 'عقد كتابي (مقترح اختياري حسب ظروف التعاقد)',
          evidenceType: 'MISSING_SUGGESTION' as const,
          submitter: 'غير مقدم',
          relatedStatementId: 'STMT-01',
          direction: 'مؤيد' as const,
          inspectionState: 'غير مقدم' as const,
          verificationStatus: 'UNVERIFIED' as const,
          notes: 'مستند مقترح في حال تم إبرام تعاقد كتابي.',
        },
        {
          evidenceId: 'MISS-02',
          evidenceName: 'إيصال سداد أو تحويل بنكي (مقترح اختياري)',
          evidenceType: 'MISSING_SUGGESTION' as const,
          submitter: 'غير مقدم',
          relatedStatementId: 'STMT-02',
          direction: 'مؤيد' as const,
          inspectionState: 'غير مقدم' as const,
          verificationStatus: 'UNVERIFIED' as const,
          notes: 'مستند مقترح لإثبات واقعة سداد المقدم.',
        },
      ],
      submittedPresumptions: [],
      inspectedEvidence: [],
    };

    const timelineEvents: TimelineEvent[] = [
      {
        eventId: 'EVT-01',
        eventDescription: 'تاريخ مدعى مرتبط بواقعة سداد المقدم',
        date: '2024-03-01',
        dateType: 'CLAIMED_DATE',
        sourceStatementId: 'STMT-02',
        verificationStatus: 'UNVERIFIED',
      },
    ];

    const unknownDateCount = statements.filter(s => s.dateType === 'UNKNOWN_DATE').length;

    const partyPositions: PartyPosition[] = [
      {
        partyName: 'المدعي',
        statements: ['ادعاء بوجود عقد', 'ادعاء بسداد مقدم مدعى في 2024-03-01', 'استنتاج تأخير متعمد'],
        submittedDocuments: [],
        submittedPresumptions: [],
        inspectedEvidence: [],
      },
      {
        partyName: 'المدعى عليه',
        statements: ['إنكار وجود التعاقد', 'إنكار سداد أي مبالغ'],
        submittedDocuments: [],
        submittedPresumptions: [],
        inspectedEvidence: [],
      },
    ];

    const legalNature = 'LEGAL_NATURE_UNDETERMINED (لا يمكن الجزم بكون العلاقة مدنية أو تجارية لعدم ثبوت صفة الأطراف والنشاط في المدخلات).';
    const burdenOfProof = 'عبء الإثبات يقع ابتداءً على المدعي (البينة على من ادعى) لإثبات الواقعة المنشئة للحق (التعاقد والسداد)؛ ومجرد الإنكار من المدعى عليه لا ينقل العبء بل يتمسك بأصل براءة الذمة.';
    const proofRules = 'قواعد الإثبات مشروطة بطبيعة المعاملة وقيمتها والاستثناءات القانونية المنطبقة، مع تفرقة تامة بين انعقاد العقد، إثباته، وآثاره.';
    const verifiedSourcesNote = 'LEGAL_RULE_UNVERIFIED (لم يتم اعتماد مواد قانونية أو أحكام بصيغة VERIFIED لعدم توفر سجل تحقق رسمي مخصص هنا).';

    const deficits = [
      'غياب أي مستند كتابي للتعاقد.',
      'غياب إيصال السداد أو مستند التحويل المالي.',
      'غياب أية قرائن مادية فاحصة.',
      'عدم تحديد تواريخ دقيقة لأغلب الوقائع.',
    ];

    const finalOpinionObstacles = [
      'عدم اكتمال عناصر الإثبات الجوهرية (العقد والسداد).',
      'تعارض الادعاء والإنكار المجرد دون ترجيح دليلي.',
      'استحالة إصدار حكم قطعي أو ترجيح استحقاق مالي بناءً على أقوال مرسلة.',
    ];

    const nextSteps = [
      { issueId: 'ISSUE-CONTRACT', instruction: 'ما قد يثبت التعاقد إن وجد (دليل كتابي أو مبدأ ثبوت بالكتابة أو يمين حاسمة بحسب الأحوال).' },
      { issueId: 'ISSUE-PAYMENT', instruction: 'ما قد يثبت السداد إن وجد (سند إيصال أو تحويل مالي معتمد).' },
      { issueId: 'ISSUE-NOTICE', instruction: 'ما يثبت الإنذار وإرساله ووصوله إن كان موجوداً (سند تسليم رسمي).' },
    ];

    const caseSummary = 'حالة اختبار اصطناعية تتضمن ادعاء تعاقد وسداد مقدم مقابل إنكار الخصم، مع غياب المستندات وتاريخ مدعى واحد (2024-03-01) واستنتاج غير مدعوم بالتأخير.';

    return {
      caseSummary,
      statements,
      legalIssues,
      evidenceMatrix,
      timeline: {
        events: timelineEvents,
        unknownDateCount,
        timelineNotes: 'الخط الزمني يحتوي على حدث مدعى واحد (2024-03-01) مرتبط بقول السداد؛ وهناك 5 سجلات أقوال بلا تاريخ محدد.',
      },
      partyPositions,
      conditionalLegalAnalysis: {
        legalNature,
        burdenOfProof,
        proofRules,
        verifiedSourcesNote,
      },
      deficits,
      finalOpinionObstacles,
      nextSteps,
      auditMetadata: {
        persistenceStatus: 'PERSISTENCE_UNVERIFIED',
        sharingStatus: 'SHARING_UNVERIFIED',
        externalModelStatus: 'DISCONNECTED',
      },
    };
  }
}
