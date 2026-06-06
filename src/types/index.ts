export type RnDStatus = 'draft' | 'submitted' | 'checking' | 'approved' | 'rejected';
export type ProductionStatus = 'created' | 'in_progress' | 'completed' | 'quality_check' | 'released' | 'rejected';
export type QualityStatus = 'pending' | 'testing' | 'passed' | 'failed';
export type DeviationStatus = 'open' | 'investigating' | 'action_taken' | 'closed';
export type ChangeStatus = 'draft' | 'submitted' | 'approving' | 'approved' | 'rejected' | 'implemented';
export type RiskLevel = 'low' | 'medium' | 'high';
export type NotificationType = 'patent_check' | 'alert' | 'deviation' | 'change' | 'release' | 'daily_report';
export type ChangeType = 'process' | 'material' | 'equipment' | 'document' | 'other';

export interface RnDProject {
  id: string;
  projectName: string;
  drugName: string;
  drugType: string;
  indication: string;
  applicant: string;
  status: RnDStatus;
  applyDate: string;
  budget: number;
  progress: number;
  description: string;
}

export interface PatentCheck {
  id: string;
  projectId: string;
  checkDate: string;
  similarityScore: number;
  similarityReport: {
    patents: Array<{
      patentNumber: string;
      title: string;
      similarity: number;
      applicant: string;
      publishDate: string;
    }>;
    literatures: Array<{
      title: string;
      author: string;
      journal: string;
      similarity: number;
      publishDate: string;
    }>;
  };
  riskAssessment: {
    overallRisk: RiskLevel;
    patentRisk: string;
    literatureRisk: string;
    suggestions: string[];
  };
  status: 'pending' | 'completed' | 'failed';
}

export interface Registration {
  id: string;
  projectId: string;
  applicationNumber: string;
  documentChecklist: Array<{
    name: string;
    required: boolean;
    provided: boolean;
    notes: string;
  }>;
  completenessScore: number;
  recommendedCountries: Array<{
    country: string;
    priority: 'high' | 'medium' | 'low';
    reason: string;
  }>;
  status: 'draft' | 'submitted' | 'in_review' | 'approved' | 'rejected';
}

export interface ClinicalTrial {
  id: string;
  projectId: string;
  trialName: string;
  phase: 'I' | 'II' | 'III' | 'IV';
  startDate: string;
  targetEnrollment: number;
  currentEnrollment: number;
  adverseEvents: Array<{
    id: string;
    date: string;
    description: string;
    severity: 'mild' | 'moderate' | 'severe';
    actionTaken: string;
    resolved: boolean;
  }>;
  aeThreshold: number;
  status: 'planning' | 'recruiting' | 'active' | 'suspended' | 'completed';
  stageReports: Array<{
    id: string;
    period: string;
    reportDate: string;
    content: string;
  }>;
}

export interface ProcessStep {
  id: string;
  batchId: string;
  stepNumber: number;
  operation: string;
  parameters: string;
  duration: string;
  operator: string;
  status: 'pending' | 'in_progress' | 'completed';
  startTime?: string;
  endTime?: string;
}

export interface MaterialUsage {
  id: string;
  batchId: string;
  materialName: string;
  materialBatch: string;
  materialExpiry: string;
  requiredQuantity: number;
  actualQuantity: number;
  unit: string;
  isValid: boolean;
  validationNote?: string;
}

export interface ProductionBatch {
  id: string;
  projectId: string;
  batchNumber: string;
  productionDate: string;
  expiryDate: string;
  status: ProductionStatus;
  isLocked: boolean;
  processSteps: ProcessStep[];
  materialUsage: MaterialUsage[];
  operator: string;
  line: string;
}

export interface TestItem {
  id: string;
  testId: string;
  itemName: string;
  standardMin: number;
  standardMax: number;
  actualValue: number;
  unit: string;
  result: 'pass' | 'fail' | 'pending';
}

export interface QualityTest {
  id: string;
  projectId: string;
  batchId: string;
  testType: 'intermediate' | 'final';
  testDate: string;
  tester: string;
  status: QualityStatus;
  testItems: TestItem[];
  sampleNumber: string;
}

export interface Deviation {
  id: string;
  batchId: string;
  testId?: string;
  description: string;
  rootCause: string;
  correctiveAction: string;
  preventiveAction: string;
  status: DeviationStatus;
  isClosed: boolean;
  createdAt: string;
  closedAt?: string;
  investigator: string;
}

export interface ApprovalStep {
  id: string;
  changeId: string;
  stepNumber: number;
  approverRole: string;
  approver: string;
  status: 'pending' | 'approved' | 'rejected';
  comments: string;
  approveDate?: string;
}

export interface ChangeRequest {
  id: string;
  projectId: string;
  changeType: ChangeType;
  description: string;
  reason: string;
  impactAnalysis: string;
  status: ChangeStatus;
  effectiveDate: string;
  requester: string;
  approvalSteps: ApprovalStep[];
  trainingRequired: boolean;
  trainedUsers: string[];
  createdAt: string;
}

export interface ReleaseChecklist {
  id: string;
  releaseId: string;
  item: string;
  required: boolean;
  completed: boolean;
  completedBy?: string;
  completedDate?: string;
  notes: string;
}

export interface ProductRelease {
  id: string;
  projectId: string;
  batchId: string;
  releaseDate: string;
  checklistResult: ReleaseChecklist[];
  releaser: string;
  certificateNumber: string;
  status: 'pending' | 'approved' | 'rejected';
  allDeviationsClosed: boolean;
  allChangesImplemented: boolean;
}

export interface DailyReport {
  id: string;
  reportDate: string;
  batchCount: number;
  passRate: number;
  deviationCount: number;
  newDeviations: number;
  closedDeviations: number;
  details: {
    batches: Array<{
      batchNumber: string;
      drugName: string;
      passRate: number;
      status: string;
    }>;
    deviations: Array<{
      id: string;
      batchNumber: string;
      description: string;
      status: string;
    }>;
    qualityTrend: Array<{
      date: string;
      passRate: number;
    }>;
  };
}

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  content: string;
  recipient: string;
  isRead: boolean;
  relatedType: string;
  relatedId: string;
  createdAt: string;
  hasAttachment: boolean;
  attachmentName?: string;
}

export interface User {
  id: string;
  name: string;
  role: string;
  email: string;
  avatar?: string;
}
