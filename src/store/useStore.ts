import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  RnDProject,
  PatentCheck,
  Registration,
  ClinicalTrial,
  ProductionBatch,
  QualityTest,
  Deviation,
  ChangeRequest,
  ProductRelease,
  DailyReport,
  Notification,
  User,
} from '../types';
import {
  mockRnDProjects,
  mockPatentChecks,
  mockRegistrations,
  mockClinicalTrials,
  mockProductionBatches,
  mockQualityTests,
  mockDeviations,
  mockChangeRequests,
  mockProductReleases,
  mockDailyReports,
  mockNotifications,
  mockUsers,
} from '../data/mockData';

interface PharmaState {
  currentUser: User;
  rndProjects: RnDProject[];
  patentChecks: PatentCheck[];
  registrations: Registration[];
  clinicalTrials: ClinicalTrial[];
  productionBatches: ProductionBatch[];
  qualityTests: QualityTest[];
  deviations: Deviation[];
  changeRequests: ChangeRequest[];
  productReleases: ProductRelease[];
  dailyReports: DailyReport[];
  notifications: Notification[];
  users: User[];
  
  setCurrentUser: (user: User) => void;
  addRnDProject: (project: RnDProject) => void;
  updateRnDProject: (id: string, updates: Partial<RnDProject>) => void;
  addPatentCheck: (check: PatentCheck) => void;
  addProductionBatch: (batch: ProductionBatch) => void;
  updateProductionBatch: (id: string, updates: Partial<ProductionBatch>) => void;
  addQualityTest: (test: QualityTest) => void;
  addDeviation: (deviation: Deviation) => void;
  updateDeviation: (id: string, updates: Partial<Deviation>) => void;
  addChangeRequest: (request: ChangeRequest) => void;
  updateChangeRequest: (id: string, updates: Partial<ChangeRequest>) => void;
  addProductRelease: (release: ProductRelease) => void;
  addNotification: (notification: Notification) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  getUnreadNotificationCount: () => number;
  getProjectById: (id: string) => RnDProject | undefined;
  getPatentCheckByProjectId: (projectId: string) => PatentCheck | undefined;
  getRegistrationByProjectId: (projectId: string) => Registration | undefined;
  getClinicalTrialByProjectId: (projectId: string) => ClinicalTrial | undefined;
  getBatchesByProjectId: (projectId: string) => ProductionBatch[];
  getQualityTestsByBatchId: (batchId: string) => QualityTest[];
  getDeviationsByBatchId: (batchId: string) => Deviation[];
  getChangesByProjectId: (projectId: string) => ChangeRequest[];
  getReleaseByBatchId: (batchId: string) => ProductRelease | undefined;
}

export const useStore = create<PharmaState>()(
  persist(
    (set, get) => ({
      currentUser: mockUsers[7],
      rndProjects: mockRnDProjects,
      patentChecks: mockPatentChecks,
      registrations: mockRegistrations,
      clinicalTrials: mockClinicalTrials,
      productionBatches: mockProductionBatches,
      qualityTests: mockQualityTests,
      deviations: mockDeviations,
      changeRequests: mockChangeRequests,
      productReleases: mockProductReleases,
      dailyReports: mockDailyReports,
      notifications: mockNotifications,
      users: mockUsers,

      setCurrentUser: (user) => set({ currentUser: user }),

      addRnDProject: (project) =>
        set((state) => ({ rndProjects: [...state.rndProjects, project] })),

      updateRnDProject: (id, updates) =>
        set((state) => ({
          rndProjects: state.rndProjects.map((p) =>
            p.id === id ? { ...p, ...updates } : p
          ),
        })),

      addPatentCheck: (check) =>
        set((state) => ({ patentChecks: [...state.patentChecks, check] })),

      addProductionBatch: (batch) =>
        set((state) => ({
          productionBatches: [...state.productionBatches, batch],
        })),

      updateProductionBatch: (id, updates) =>
        set((state) => ({
          productionBatches: state.productionBatches.map((b) =>
            b.id === id ? { ...b, ...updates } : b
          ),
        })),

      addQualityTest: (test) =>
        set((state) => ({ qualityTests: [...state.qualityTests, test] })),

      addDeviation: (deviation) =>
        set((state) => ({ deviations: [...state.deviations, deviation] })),

      updateDeviation: (id, updates) =>
        set((state) => ({
          deviations: state.deviations.map((d) =>
            d.id === id ? { ...d, ...updates } : d
          ),
        })),

      addChangeRequest: (request) =>
        set((state) => ({
          changeRequests: [...state.changeRequests, request],
        })),

      updateChangeRequest: (id, updates) =>
        set((state) => ({
          changeRequests: state.changeRequests.map((c) =>
            c.id === id ? { ...c, ...updates } : c
          ),
        })),

      addProductRelease: (release) =>
        set((state) => ({
          productReleases: [...state.productReleases, release],
        })),

      addNotification: (notification) =>
        set((state) => ({
          notifications: [notification, ...state.notifications],
        })),

      markNotificationRead: (id) =>
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === id ? { ...n, isRead: true } : n
          ),
        })),

      markAllNotificationsRead: () =>
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, isRead: true })),
        })),

      getUnreadNotificationCount: () =>
        get().notifications.filter((n) => !n.isRead).length,

      getProjectById: (id) => get().rndProjects.find((p) => p.id === id),

      getPatentCheckByProjectId: (projectId) =>
        get().patentChecks.find((c) => c.projectId === projectId),

      getRegistrationByProjectId: (projectId) =>
        get().registrations.find((r) => r.projectId === projectId),

      getClinicalTrialByProjectId: (projectId) =>
        get().clinicalTrials.find((t) => t.projectId === projectId),

      getBatchesByProjectId: (projectId) =>
        get().productionBatches.filter((b) => b.projectId === projectId),

      getQualityTestsByBatchId: (batchId) =>
        get().qualityTests.filter((t) => t.batchId === batchId),

      getDeviationsByBatchId: (batchId) =>
        get().deviations.filter((d) => d.batchId === batchId),

      getChangesByProjectId: (projectId) =>
        get().changeRequests.filter((c) => c.projectId === projectId),

      getReleaseByBatchId: (batchId) =>
        get().productReleases.find((r) => r.batchId === batchId),
    }),
    {
      name: 'pharma-qms-storage',
    }
  )
);
