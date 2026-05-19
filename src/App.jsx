import {
    BrowserRouter,
    Navigate,
    Outlet,
    Route,
    Routes,
    useLocation,
} from "react-router-dom";
import DashboardLayout from "./layouts/DashboardLayout";
import AddPatient from "./pages/AddPatient";
import AddAdmission from "./pages/AddAdmission";
import AdmissionList from "./pages/AdmissionList";
import AddReport from "./pages/AddReport";
import Dashboard from "./pages/Dashboard";
import EditPatient from "./pages/EditPatient";
import Login from "./pages/Login";
import PatientList from "./pages/PatientList";
import Reports from "./pages/Reports";
import SymptomChecker from "./pages/SymptomChecker";

function ProtectedRoute() {
    const token = localStorage.getItem("token");
    const location = useLocation();

    if (!token) {
        return (
            <Navigate to="/login" replace state={{ from: location.pathname }} />
        );
    }

    return <Outlet />;
}

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route element={<ProtectedRoute />}>
                    <Route path="/dashboard" element={<DashboardLayout />}>
                        <Route index element={<Dashboard />} />
                        <Route path="patients" element={<PatientList />} />
                        <Route path="patients/add" element={<AddPatient />} />
                        <Route path="patients/edit/:id" element={<EditPatient />} />
                        <Route path="patients/admission" element={<AdmissionList />} />
                        <Route path="patients/admission/add" element={<AddAdmission />} />
                        <Route path="reports/add" element={<AddReport />} />
                        <Route path="reports" element={<Reports />} />
                        <Route path="symptom-checker" element={<SymptomChecker />} />
                    </Route>
                </Route>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
