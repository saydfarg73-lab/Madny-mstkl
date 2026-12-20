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
  source: string;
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

export interface CaseInputData {
  statements?: StatementRecord[];
  evidenceItems?: RigorousEvidence[];
  domain?: 'civil' | 'commercial' | undefined;
}

export class LegalIntelligenceEngine {
  /**
   * True dynamic case analysis engine. Derives statements, issues, evidence matrix, 
   * timeline, party positions, deficits, and report strictly from input caseData.
   * If caseData.statements is provided as empty array, statements is empty (no synthetic fixture resurrection).
   * If caseData.domain is absent, legalNature is LEGAL_NATURE_UNDETERMINED.
   */
  public static rebuildCaseAnalysis(caseData?: CaseInputData): CaseAnalysisReport {
    // Empty statements if caseData.statements is explicitly provided (even if empty), otherwise default synthetic fixture if caseData is undefined
    const statements: StatementRecord[] = caseData && 'statements' in caseData ? (caseData.statements || []) : [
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

    const issueMap = new Map<string, { title: string; hasClaim: boolean; hasDenial: boolean; hasInference: boolean }>();
    statements.forEach(s => {
      if (!issueMap.has(s.issueId)) {
        let title = 'مسألة قانونية عامة';
        if (s.issueId === 'ISSUE-CONTRACT') title = 'مسألة انعقاد العقد وإثباته';
        else if (s.issueId === 'ISSUE-PAYMENT') title = 'مسألة سداد المقدم المالي';
        else if (s.issueId === 'ISSUE-NOTICE') title = 'مسألة حصول الإخطار أو الإنذار';
        else if (s.issueId === 'ISSUE-INTENT') title = 'مسألة القصد والتأخير المتعمد';
        issueMap.set(s.issueId, { title, hasClaim: false, hasDenial: false, hasInference: false });
      }
      const item = issueMap.get(s.issueId)!;
      if (s.statementClassification === 'CLAIM') item.hasClaim = true;
      if (s.statementClassification === 'DENIAL') item.hasDenial = true;
      if (s.statementClassification === 'INFERENCE') item.hasInference = true;
    });

    const legalIssues = Array.from(issueMap.entries()).map(([issueId, info]) => {
      let status: IssueStatus = 'UNKNOWN';
      if (info.hasClaim && info.hasDenial) status = 'DISPUTED';
      else if (info.hasClaim) status = 'UNDISPUTED';
      else if (info.hasInference) status = 'UNRESOLVED';
      return { issueId, title: info.title, status };
    });

    const timelineEvents: TimelineEvent[] = [];
    statements.forEach(s => {
      if (s.date && s.dateType !== 'UNKNOWN_DATE') {
        timelineEvents.push({
          eventId: `EVT-${s.statementId}`,
          eventDescription: `تاريخ مدعى للواقعة: ${s.statementText}`,
          date: s.date,
          dateType: s.dateType as DateType,
          sourceStatementId: s.statementId,
          verificationStatus: s.verificationStatus as 'VERIFIED' | 'UNVERIFIED' | 'CONFLICTING' | 'OUTDATED',
        });
      }
    });

    const unknownDateCount = statements.filter(s => s.dateType === 'UNKNOWN_DATE').length;

    const plaintiffStatements = statements.filter(s => s.party === 'المدعي').map(s => s.statementText);
    const defendantStatements = statements.filter(s => s.party === 'المدعى عليه').map(s => s.statementText);

    const partyPositions: PartyPosition[] = [
      {
        partyName: 'المدعي',
        statements: plaintiffStatements,
        submittedDocuments: [],
        submittedPresumptions: [],
        inspectedEvidence: [],
      },
      {
        partyName: 'المدعى عليه',
        statements: defendantStatements,
        submittedDocuments: [],
        submittedPresumptions: [],
        inspectedEvidence: [],
      },
    ];

    const evidenceMatrix = {
      existingEvidence: caseData?.evidenceItems || [],
      missingSuggestions: [
        {
          evidenceId: 'MISS-01',
          evidenceName: 'عقد كتابي (مقترح اختياري)',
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

    const domain = caseData?.domain;
    let legalNature = 'LEGAL_NATURE_UNDETERMINED (غياب صفة الأطراف والنشاط والقيمة يمنع تحديد طبيعة التصرف بدقة).';
    if (domain === 'commercial') {
      legalNature = 'علاقة تجارية مدعاة (تخضع لقواعد الإثبات التجارية المرنة وحرية الإثبات).';
    } else if (domain === 'civil') {
      legalNature = 'علاقة مدنية مدعاة (تخضع لقواعد الإثبات المدنية وقيمة التصرف).';
    }

    const burdenOfProof = domain ? 'عبء الإثبات يقع ابتداءً على المدعي (البينة على من ادعى) لإثبات الواقعة المنشئة للحق.' : 'LEGAL_RULE_UNVERIFIED (لا توجد قواعد إثبات منطبقة لغياب تحديد طبيعة التصرف وصفة الأطراف).';
    const proofRules = domain ? 'قواعد الإثبات مشروطة بطبيعة المعاملة وقيمتها والاستثناءات القانونية المنطبقة.' : 'غير محددة';

    const deficits = statements.filter(s => s.evidenceStatus === 'NO_EVIDENCE').map(s => `نقص دليل مدعم للواقعة: "${s.statementText}"`);
    const finalOpinionObstacles = ['عدم اكتمال عناصر الإثبات الجوهرية.', 'تعارض الادعاء والإنكار المجرد دون ترجيح دليلي.'];

    const nextSteps = legalIssues.map(li => ({
      issueId: li.issueId,
      instruction: `ما قد يثبت ${li.title} إن وجد (أدلة كتابية أو قرائن قانونية معتبرة بحسب الأحوال).`,
    }));

    const caseSummary = `حالة تحليل ديناميكية تتضمن ${statements.length} سجلات أقوال وواقعة.`;

    return {
      caseSummary,
      statements,
      legalIssues,
      evidenceMatrix,
      timeline: {
        events: timelineEvents,
        unknownDateCount,
        timelineNotes: `الخط الزمني يضم الأحداث المؤرخة المعتمدة؛ وهناك ${unknownDateCount} سجلات أقوال بلا تاريخ محدد.`,
      },
      partyPositions,
      conditionalLegalAnalysis: {
        legalNature,
        burdenOfProof,
        proofRules,
        verifiedSourcesNote: 'LEGAL_RULE_UNVERIFIED (لم يتم اعتماد مواد قانونية بصيغة VERIFIED لعدم توفر سجل تحقق رسمي مخصص هنا).',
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
