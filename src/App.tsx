import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Layout from "@/components/Layout";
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

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="rd" element={<RnDList />} />
          <Route path="rd/:id" element={<RnDDetail />} />
          <Route path="registration" element={<RegistrationList />} />
          <Route path="clinical" element={<ClinicalTrialList />} />
          <Route path="clinical/:id" element={<ClinicalTrialList />} />
          <Route path="production" element={<ProductionList />} />
          <Route path="production/:id" element={<ProductionDetail />} />
          <Route path="quality" element={<QualityTestList />} />
          <Route path="deviation" element={<DeviationList />} />
          <Route path="change" element={<ChangeRequestList />} />
          <Route path="release" element={<ProductReleaseList />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="daily-report" element={<DailyReportList />} />
          <Route path="notifications" element={<Notifications />} />
        </Route>
        <Route path="*" element={<div className="text-center py-20"><h1 className="text-4xl font-bold text-gray-300 mb-4">404</h1><p className="text-gray-500">页面未找到</p></div>} />
      </Routes>
    </Router>
  );
}
