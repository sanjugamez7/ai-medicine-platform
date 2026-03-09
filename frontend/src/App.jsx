import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import PatientRegister from "./pages/PatientRegister";
import PharmacyRegister from "./pages/PharmacyRegister";
import PharmacyDashboard from "./pages/PharmacyDashboard";
import PharmacyOrders from "./pages/PharmacyOrders";
import PharmacyInventory from "./pages/PharmacyInventory";
import PatientDashboard from "./pages/PatientDashboard";
import PatientOrders from "./pages/PatientOrders";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import AdminPharmacy from "./pages/AdminPharmacy";
import AdminMedicines from "./pages/AdminMedicines";
import AdminOrders from "./pages/AdminOrders";
import AdminManualReview from "./pages/AdminManualReview";
import PrescriptionResult from "./pages/PrescriptionResult";
import OrderTracking from "./pages/OrderTracking";
import Register from "./pages/Register";
import Notifications from "./pages/Notifications";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/patient-register" element={<PatientRegister />} />
        <Route path="/pharmacy-register" element={<PharmacyRegister />} />
        <Route path="/pharmacy-dashboard" element={<PharmacyDashboard />} />
        <Route path="/pharmacy-orders" element={<PharmacyOrders />} />
        <Route path="/pharmacy-inventory" element={<PharmacyInventory />} />
        <Route path="/patient-dashboard" element={<PatientDashboard />} />
        <Route path="/my-orders" element={<PatientOrders />} />
        <Route path="/admin-login" element={<AdminLogin />} />
        <Route path="/admin-dashboard" element={<AdminDashboard />} />
        <Route path="/admin-dashboard/pharmacy" element={<AdminPharmacy />} />
        <Route path="/admin-dashboard/medicines" element={<AdminMedicines />} />
        <Route path="/admin-dashboard/orders" element={<AdminOrders />} />
        <Route path="/admin-dashboard/manual-review" element={<AdminManualReview />} />
        <Route path="/prescription/:id" element={<PrescriptionResult />} />
        <Route path="/order/:orderId" element={<OrderTracking />} />
        <Route path="/notifications" element={<Notifications />} />
      </Routes>
    </Router>
  );
}

export default App;
