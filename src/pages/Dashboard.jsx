import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import API from "../services/api";
import { hospitalTheme } from "../theme/hospitalTheme";
import { normalizePatientList } from "../utils/patientHelpers";

function Dashboard() {
    const [count, setCount] = useState(null);
    const [admissionCount, setAdmissionCount] = useState(null);
    const [chartData, setChartData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        let cancelled = false;

        async function load() {
            setLoading(true);
            setError(null);
            try {
                const [patientsRes, admissionsRes, statsRes] = await Promise.all([
                    API.get("/patients"),
                    API.get("/admissions"),
                    API.get("/dashboard/stats")
                ]);

                const list = normalizePatientList(patientsRes.data);
                if (!cancelled) {
                    setCount(list.length);
                    setAdmissionCount(admissionsRes.data?.total || 0);
                    setChartData(statsRes.data || []);
                }
            } catch {
                if (!cancelled) {
                    setError("Could not load dashboard statistics.");
                    setCount(null);
                    setAdmissionCount(null);
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        }

        load();
        return () => {
            cancelled = true;
        };
    }, []);

    return (
        <div className="mx-auto" style={{ maxWidth: "960px" }}>
            <h1
                className="h3 fw-bold mb-2 text-start"
                style={{ color: hospitalTheme.dashboardHeading }}
            >
                Dashboard
            </h1>
            <p
                className="text-start mb-4 small"
                style={{ color: hospitalTheme.dashboardMuted }}
            >
                Overview of your hospital records
            </p>

            <div className="row g-3 g-md-4">
                <div className="col-12 col-sm-6 col-xl-4">
                    <div
                        className="card h-100 text-start border-0"
                        style={{
                            borderRadius: "16px",
                            backgroundColor: "#ffffff",
                            border: `1px solid ${hospitalTheme.dashboardBorder}`,
                            boxShadow: hospitalTheme.dashboardCardShadow,
                        }}
                    >
                        <div className="card-body p-4">
                            <p
                                className="text-uppercase small fw-semibold mb-2"
                                style={{ color: hospitalTheme.dashboardAccent }}
                            >
                                Patients added
                            </p>
                            <p className="display-5 fw-bold mb-0">
                                <Link
                                    to="/dashboard/patients"
                                    className="text-decoration-none"
                                    style={{
                                        color: hospitalTheme.dashboardHeading,
                                    }}
                                    title="View patient list"
                                >
                                    {loading
                                        ? "…"
                                        : error
                                          ? "—"
                                          : count ?? 0}
                                </Link>
                            </p>
                            {error ? (
                                <p className="text-danger small mt-2 mb-0">
                                    {error}
                                </p>
                            ) : (
                                <p className="text-muted small mt-1 mb-0">
                                    Total patients in the system
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                <div className="col-12 col-sm-6 col-xl-4">
                    <div
                        className="card h-100 text-start border-0"
                        style={{
                            borderRadius: "16px",
                            backgroundColor: "#ffffff",
                            border: `1px solid ${hospitalTheme.dashboardBorder}`,
                            boxShadow: hospitalTheme.dashboardCardShadow,
                        }}
                    >
                        <div className="card-body p-4">
                            <p
                                className="text-uppercase small fw-semibold mb-2"
                                style={{ color: hospitalTheme.dashboardAccent }}
                            >
                                Admissions records
                            </p>
                            <p className="display-5 fw-bold mb-0">
                                <Link
                                    to="/dashboard/patients/admission"
                                    className="text-decoration-none"
                                    style={{
                                        color: hospitalTheme.dashboardHeading,
                                    }}
                                    title="View admission list"
                                >
                                    {loading
                                        ? "…"
                                        : error
                                          ? "—"
                                          : admissionCount ?? 0}
                                </Link>
                            </p>
                            {error ? (
                                <p className="text-danger small mt-2 mb-0">
                                    {error}
                                </p>
                            ) : (
                                <p className="text-muted small mt-1 mb-0">
                                    Total patient admissions
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <div className="row mt-4">
                <div className="col-12">
                    <div
                        className="card border-0"
                        style={{
                            borderRadius: "16px",
                            backgroundColor: "#ffffff",
                            border: `1px solid ${hospitalTheme.dashboardBorder}`,
                            boxShadow: hospitalTheme.dashboardCardShadow,
                        }}
                    >
                        <div className="card-body p-4">
                            <h5 className="fw-bold mb-4" style={{ color: hospitalTheme.dashboardHeading }}>
                                Patient & Admission Trends
                            </h5>
                            
                            {loading ? (
                                <div className="d-flex justify-content-center align-items-center" style={{ height: "300px" }}>
                                    <p className="text-muted">Loading chart data...</p>
                                </div>
                            ) : error ? (
                                <div className="d-flex justify-content-center align-items-center" style={{ height: "300px" }}>
                                    <p className="text-danger">Failed to load chart data.</p>
                                </div>
                            ) : chartData.length === 0 ? (
                                <div className="d-flex justify-content-center align-items-center" style={{ height: "300px" }}>
                                    <p className="text-muted">No data available for the last 6 months.</p>
                                </div>
                            ) : (
                                <div style={{ height: "300px", width: "100%" }}>
                                    <ResponsiveContainer>
                                        <LineChart
                                            data={chartData}
                                            margin={{
                                                top: 5,
                                                right: 30,
                                                left: 0,
                                                bottom: 5,
                                            }}
                                        >
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                                            <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                                            <YAxis tick={{ fontSize: 12, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                                            <Tooltip 
                                                contentStyle={{ borderRadius: "8px", border: "none", boxShadow: hospitalTheme.dashboardCardShadow }}
                                                itemStyle={{ fontSize: "14px", fontWeight: "500" }}
                                            />
                                            <Legend wrapperStyle={{ fontSize: "14px", paddingTop: "20px" }} />
                                            <Line 
                                                type="monotone" 
                                                name="New Patients" 
                                                dataKey="patients" 
                                                stroke={hospitalTheme.dashboardAccent} 
                                                strokeWidth={3}
                                                activeDot={{ r: 6 }} 
                                            />
                                            <Line 
                                                type="monotone" 
                                                name="Admissions" 
                                                dataKey="admissions" 
                                                stroke="#3b82f6" 
                                                strokeWidth={3}
                                                activeDot={{ r: 6 }} 
                                            />
                                        </LineChart>
                                    </ResponsiveContainer>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;
