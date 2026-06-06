import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import Layout from "@/components/Layout";
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import RnDList from "@/pages/RnDList";
import RnDDetail from "@/pages/RnDDetail";
import RegistrationList from "@/pages/RegistrationList";
import ClinicalTrialList from "@/pages/ClinicalTrialList";
import ProductionList from "@/pages/ProductionList";
import ProductionDetail from "@/pages/ProductionDetail";
import QualityTestList from "@/pages/QualityTestList";
import DeviationList from "@/pages/DeviationList";
import ChangeRequestList from "@/pages/ChangeRequestList";
import ProductReleaseList from "@/pages/ProductReleaseList";
import Analytics from "@/pages/Analytics";
import DailyReportList from "@/pages/DailyReportList";
import Notifications from "@/pages/Notifications";
import { useStore, initializeAuth } from "@/store/useStore";

const ProtectedRoute = ({ children, permission }: { children: React.ReactNode; permission?: string }) => {
  const { isAuthenticated, hasPermission } = useStore();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (permission && !hasPermission(permission)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

const AppRoutes = () => {
  const { isAuthenticated } = useStore();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    initializeAuth();
  }, []);

  useEffect(() => {
    if (!isAuthenticated && location.pathname !== '/login') {
      navigate('/login', { state: { from: location } });
    }
  }, [isAuthenticated, location.pathname, navigate]);

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<ProtectedRoute permission="dashboard"><Layout /></ProtectedRoute>}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<ProtectedRoute permission="dashboard"><Dashboard /></ProtectedRoute>} />
        <Route path="rd" element={<ProtectedRoute permission="rnd"><RnDList /></ProtectedRoute>} />
        <Route path="rd/:id" element={<ProtectedRoute permission="rnd-detail"><RnDDetail /></ProtectedRoute>} />
        <Route path="registration" element={<ProtectedRoute permission="registration"><RegistrationList /></ProtectedRoute>} />
        <Route path="clinical" element={<ProtectedRoute permission="clinical"><ClinicalTrialList /></ProtectedRoute>} />
        <Route path="clinical/:id" element={<ProtectedRoute permission="clinical"><ClinicalTrialList /></ProtectedRoute>} />
        <Route path="production" element={<ProtectedRoute permission="production"><ProductionList /></ProtectedRoute>} />
        <Route path="production/:id" element={<ProtectedRoute permission="production-detail"><ProductionDetail /></ProtectedRoute>} />
        <Route path="quality" element={<ProtectedRoute permission="quality"><QualityTestList /></ProtectedRoute>} />
        <Route path="deviation" element={<ProtectedRoute permission="deviation"><DeviationList /></ProtectedRoute>} />
        <Route path="change" element={<ProtectedRoute permission="change"><ChangeRequestList /></ProtectedRoute>} />
        <Route path="release" element={<ProtectedRoute permission="release"><ProductReleaseList /></ProtectedRoute>} />
        <Route path="analytics" element={<ProtectedRoute permission="analytics"><Analytics /></ProtectedRoute>} />
        <Route path="daily-report" element={<ProtectedRoute permission="daily-report"><DailyReportList /></ProtectedRoute>} />
        <Route path="notifications" element={<ProtectedRoute permission="notifications"><Notifications /></ProtectedRoute>} />
      </Route>
      <Route path="*" element={<div className="text-center py-20"><h1 className="text-4xl font-bold text-gray-300 mb-4">404</h1><p className="text-gray-500">页面未找到</p></div>} />
    </Routes>
  );
};

export default function App() {
  return (
    <Router>
      <AppRoutes />
    </Router>
  );
}
