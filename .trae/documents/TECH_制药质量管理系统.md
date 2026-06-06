## 1. 架构设计

```mermaid
graph TB
    subgraph "前端层 (React + Vite)"
        UI["UI组件层<br/>页面组件/通用组件"]
        STATE["状态管理层<br/>React Context/useState"]
        ROUTE["路由层<br/>React Router"]
        SERVICE["服务层<br/>API调用/业务逻辑"]
    end

    subgraph "数据层 (Mock + LocalStorage)"
        MOCK["Mock数据层<br/>模拟后端数据"]
        STORAGE["本地存储<br/>LocalStorage持久化"]
        CHARTS["图表引擎<br/>Recharts数据可视化"]
    end

    subgraph "外部服务集成"
        NOTIFY["消息通知系统<br/>Web Notification API"]
        EXPORT["报表导出<br/>jsPDF/ExcelJS"]
    end

    UI --> ROUTE
    UI --> STATE
    STATE --> SERVICE
    SERVICE --> MOCK
    SERVICE --> STORAGE
    UI --> CHARTS
    UI --> NOTIFY
    SERVICE --> EXPORT
```

## 2. 技术描述

- **前端框架**: React@18.2.0 + TypeScript
- **构建工具**: Vite@5.0.0
- **样式方案**: TailwindCSS@3.4.0 + CSS变量主题
- **路由管理**: React Router@6.20.0
- **图表库**: Recharts@2.10.0
- **UI组件**: 自研组件库 + Lucide React图标
- **状态管理**: React Context + useState/useReducer
- **数据持久化**: LocalStorage模拟后端
- **日期处理**: date-fns
- **导出功能**: jspdf + exceljs

## 3. 路由定义

| 路由路径 | 页面组件 | 功能说明 |
|----------|----------|----------|
| `/` | Dashboard | 首页仪表盘，数据概览 |
| `/rd` | RnDList | 研发立项列表 |
| `/rd/new` | RnDNew | 新建立项申请 |
| `/rd/:id` | RnDDetail | 立项详情/查重报告 |
| `/registration` | RegistrationList | 注册申报列表 |
| `/registration/:id` | RegistrationDetail | 申报详情/完整性检查 |
| `/clinical` | ClinicalList | 临床试验列表 |
| `/clinical/:id` | ClinicalDetail | 试验详情/不良事件 |
| `/production` | ProductionList | 生产批号列表 |
| `/production/new` | ProductionNew | 新建生产批号 |
| `/production/:id` | ProductionDetail | 批号详情/工艺规程 |
| `/quality` | QualityList | 质量检验列表 |
| `/quality/:id` | QualityDetail | 检验详情/标准对比 |
| `/change` | ChangeList | 变更控制列表 |
| `/change/new` | ChangeNew | 新建变更申请 |
| `/change/:id` | ChangeDetail | 变更详情/审批流程 |
| `/release` | ReleaseList | 产品放行列表 |
| `/release/:id` | ReleaseDetail | 放行审核/电子放行单 |
| `/analytics` | Analytics | 管理层分析报表 |
| `/daily-report` | DailyReport | 质量日报 |
| `/notifications` | Notifications | 消息通知中心 |

## 4. 数据模型

### 4.1 数据模型ER图

```mermaid
erDiagram
    RND_PROJECT ||--o{ PATENT_CHECK : "has"
    RND_PROJECT ||--o{ REGISTRATION : "has"
    RND_PROJECT ||--o{ CLINICAL_TRIAL : "has"
    RND_PROJECT ||--o{ PRODUCTION_BATCH : "has"
    RND_PROJECT ||--o{ QUALITY_TEST : "has"
    RND_PROJECT ||--o{ CHANGE_REQUEST : "has"
    RND_PROJECT ||--o{ PRODUCT_RELEASE : "has"
    
    PRODUCTION_BATCH ||--o{ PROCESS_STEP : "has"
    PRODUCTION_BATCH ||--o{ MATERIAL_USAGE : "has"
    PRODUCTION_BATCH ||--o{ DEVIATION : "has"
    
    QUALITY_TEST ||--o{ TEST_ITEM : "has"
    QUALITY_TEST ||--o| DEVIATION : "triggers"
    
    CHANGE_REQUEST ||--o{ APPROVAL_STEP : "has"
    CHANGE_REQUEST ||--o{ TRAINING_NOTICE : "generates"
    
    PRODUCT_RELEASE ||--o{ RELEASE_CHECKLIST : "has"
    
    DAILY_REPORT ||--o{ PRODUCTION_BATCH : "summarizes"
    
    NOTIFICATION ||--o| RND_PROJECT : "related"
    NOTIFICATION ||--o| CLINICAL_TRIAL : "related"
    NOTIFICATION ||--o| DEVIATION : "related"
    NOTIFICATION ||--o| CHANGE_REQUEST : "related"
    NOTIFICATION ||--o| PRODUCT_RELEASE : "related"
    
    RND_PROJECT {
        string id PK
        string projectName
        string drugName
        string drugType
        string indication
        string applicant
        string status
        date applyDate
        number budget
        number progress
    }
    
    PATENT_CHECK {
        string id PK
        string projectId FK
        date checkDate
        number similarityScore
        json similarityReport
        json riskAssessment
        string status
    }
    
    REGISTRATION {
        string id PK
        string projectId FK
        string applicationNumber
        json documentChecklist
        json recommendedCountries
        string status
    }
    
    CLINICAL_TRIAL {
        string id PK
        string projectId FK
        string trialName
        string phase
        date startDate
        number targetEnrollment
        number currentEnrollment
        json adverseEvents
        string status
    }
    
    PRODUCTION_BATCH {
        string id PK
        string projectId FK
        string batchNumber
        date productionDate
        date expiryDate
        string status
        boolean isLocked
    }
    
    PROCESS_STEP {
        string id PK
        string batchId FK
        number stepNumber
        string operation
        string parameters
        string operator
        string status
    }
    
    MATERIAL_USAGE {
        string id PK
        string batchId FK
        string materialName
        string materialBatch
        date materialExpiry
        number quantity
        boolean isValid
    }
    
    QUALITY_TEST {
        string id PK
        string projectId FK
        string batchId FK
        string testType
        date testDate
        string tester
        string status
    }
    
    TEST_ITEM {
        string id PK
        string testId FK
        string itemName
        number standardMin
        number standardMax
        number actualValue
        string result
    }
    
    DEVIATION {
        string id PK
        string batchId FK
        string testId FK
        string description
        string rootCause
        string correctiveAction
        string status
        boolean isClosed
    }
    
    CHANGE_REQUEST {
        string id PK
        string projectId FK
        string changeType
        string description
        string reason
        string status
        date effectiveDate
    }
    
    APPROVAL_STEP {
        string id PK
        string changeId FK
        number stepNumber
        string approverRole
        string approver
        string status
        date approveDate
    }
    
    PRODUCT_RELEASE {
        string id PK
        string projectId FK
        string batchId FK
        date releaseDate
        json checklistResult
        string releaser
        string certificateNumber
        string status
    }
    
    DAILY_REPORT {
        string id PK
        date reportDate
        number batchCount
        number passRate
        number deviationCount
        json details
    }
    
    NOTIFICATION {
        string id PK
        string type
        string title
        string content
        string recipient
        boolean isRead
        string relatedType
        string relatedId
        date createdAt
    }
```

### 4.2 数据定义语言

```typescript
// 核心数据类型定义

export type RnDProject = {
  id: string;
  projectName: string;
  drugName: string;
  drugType: string;
  indication: string;
  applicant: string;
  status: 'draft' | 'submitted' | 'checking' | 'approved' | 'rejected';
  applyDate: string;
  budget: number;
  progress: number;
};

export type PatentCheck = {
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
    overallRisk: 'low' | 'medium' | 'high';
    patentRisk: string;
    literatureRisk: string;
    suggestions: string[];
  };
  status: 'pending' | 'completed' | 'failed';
};

export type ProductionBatch = {
  id: string;
  projectId: string;
  batchNumber: string;
  productionDate: string;
  expiryDate: string;
  status: 'created' | 'in_progress' | 'completed' | 'quality_check' | 'released' | 'rejected';
  isLocked: boolean;
  processSteps: ProcessStep[];
  materialUsage: MaterialUsage[];
};

export type QualityTest = {
  id: string;
  projectId: string;
  batchId: string;
  testType: 'intermediate' | 'final';
  testDate: string;
  tester: string;
  status: 'pending' | 'testing' | 'passed' | 'failed';
  testItems: TestItem[];
};

export type Deviation = {
  id: string;
  batchId: string;
  testId?: string;
  description: string;
  rootCause: string;
  correctiveAction: string;
  status: 'open' | 'investigating' | 'action_taken' | 'closed';
  isClosed: boolean;
  createdAt: string;
};

export type ChangeRequest = {
  id: string;
  projectId: string;
  changeType: 'process' | 'material' | 'equipment' | 'document' | 'other';
  description: string;
  reason: string;
  status: 'draft' | 'submitted' | 'approving' | 'approved' | 'rejected' | 'implemented';
  effectiveDate: string;
  approvalSteps: ApprovalStep[];
};

export type Notification = {
  id: string;
  type: 'patent_check' | 'alert' | 'deviation' | 'change' | 'release' | 'daily_report';
  title: string;
  content: string;
  recipient: string;
  isRead: boolean;
  relatedType: string;
  relatedId: string;
  createdAt: string;
};

export type DailyReport = {
  id: string;
  reportDate: string;
  batchCount: number;
  passRate: number;
  deviationCount: number;
  details: {
    batches: Array<{
      batchNumber: string;
      drugName: string;
      passRate: number;
    }>;
    deviations: Array<{
      id: string;
      batchNumber: string;
      description: string;
    }>;
  };
};
```
