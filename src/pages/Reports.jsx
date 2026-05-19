import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";
import API from "../services/api";
import { hospitalTheme } from "../theme/hospitalTheme";

const REPORT_ITEMS = [
    {
        id: "recent-activity",
        title: "Recent activity",
        description: "Latest patient additions, admissions, and reports.",
    },
    {
        id: "monthly-admissions",
        title: "Monthly admissions",
        description: "Admission trends by month (placeholder).",
    },
    {
        id: "department-stats",
        title: "Department statistics",
        description: "Breakdown by department in pie chart format.",
    },
];

const DEPARTMENT_STATS = [
    { name: "Cardiology", value: 28 },
    { name: "Neurology", value: 18 },
    { name: "Oncology", value: 15 },
    { name: "Emergency", value: 24 },
    { name: "Pediatrics", value: 15 },
];

const DEPARTMENT_COLORS = [
    "#0d9488",
    "#2563eb",
    "#ec4899",
    "#f59e0b",
    "#10b981",
];

function Reports() {
    const [patients, setPatients] = useState([]);
    const [admissions, setAdmissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        let cancelled = false;

        async function loadData() {
            setLoading(true);
            setError(null);
            try {
                const [patientsRes, admissionsRes] = await Promise.all([
                    API.get("/patients"),
                    API.get("/admissions")
                ]);

                if (!cancelled) {
                    setPatients(patientsRes.data || []);
                    setAdmissions(admissionsRes.data || []);
                }
            } catch (err) {
                if (!cancelled) {
                    setError("Could not load report data.");
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        }

        loadData();
        return () => {
            cancelled = true;
        };
    }, []);
    return (
        <div className="mx-auto" style={{ maxWidth: "960px" }}>
            <div className="d-flex flex-column flex-sm-row align-items-start justify-content-between gap-3 mb-4">
                <div>
                    <h1
                        className="h3 fw-bold mb-2 text-start"
                        style={{ color: hospitalTheme.dashboardHeading }}
                    >
                        Reports
                    </h1>
                    <p
                        className="text-start mb-0 small"
                        style={{ color: hospitalTheme.dashboardMuted }}
                    >
                        Quick links to hospital reports. Click a card to jump
                        to the section below.
                    </p>
                </div>
                <Link
                    to="/dashboard/reports/add"
                    className="btn text-white fw-semibold text-nowrap"
                    style={{
                        background: hospitalTheme.gradientButton,
                        border: "none",
                        borderRadius: "8px",
                    }}
                >
                    Add report
                </Link>
            </div>

            <ul className="list-unstyled d-flex flex-column gap-3 mb-5">
                {REPORT_ITEMS.map((item) => (
                    <li key={item.id}>
                        <a
                            href={`#${item.id}`}
                            className="text-decoration-none d-block"
                        >
                            <div
                                className="p-4 rounded-3 border h-100 text-start"
                                style={{
                                    borderColor:
                                        hospitalTheme.dashboardBorder,
                                    background: "#ffffff",
                                    boxShadow:
                                        hospitalTheme.dashboardCardShadow,
                                }}
                            >
                                <h2
                                    className="h6 fw-bold mb-2"
                                    style={{
                                        color: hospitalTheme.dashboardAccent,
                                    }}
                                >
                                    {item.title}
                                </h2>
                                <p
                                    className="small mb-0"
                                    style={{
                                        color: hospitalTheme.dashboardMuted,
                                    }}
                                >
                                    {item.description}
                                </p>
                                <span
                                    className="small fw-semibold d-inline-block mt-2"
                                    style={{
                                        color: hospitalTheme.dashboardHeading,
                                    }}
                                >
                                    Jump to section →
                                </span>
                            </div>
                        </a>
                    </li>
                ))}
            </ul>

            <h2
                className="h5 fw-bold mb-3 text-start"
                style={{ color: hospitalTheme.dashboardHeading }}
            >
                Report details
            </h2>
            <div className="d-flex flex-column gap-4">
                {/* Recent Activity Section */}
                <section
                    id="recent-activity"
                    className="p-4 rounded-3 border text-start"
                    style={{
                        borderColor: hospitalTheme.dashboardBorder,
                        background: "#fafbfc",
                        scrollMarginTop: "88px",
                    }}
                >
                    <h3
                        className="h6 fw-bold mb-3"
                        style={{ color: hospitalTheme.dashboardHeading }}
                    >
                        Recent activity
                    </h3>
                    {loading ? (
                        <p className="small mb-0" style={{ color: hospitalTheme.dashboardMuted }}>
                            Loading activity data...
                        </p>
                    ) : error ? (
                        <p className="text-danger small mb-0">
                            {error}
                        </p>
                    ) : (
                        <div className="row g-3">
                            <div className="col-12">
                                <h5 className="fw-bold mb-3" style={{ color: hospitalTheme.dashboardHeading }}>
                                    Latest Admissions
                                </h5>
                                <div className="list-group">
                                    {(admissions.data || admissions).slice(-5).reverse().map((admission, index) => (
                                        <div
                                            key={admission.id || index}
                                            className="list-group-item border-0 px-0 py-2"
                                            style={{ background: "transparent" }}
                                        >
                                            <div className="d-flex justify-content-between align-items-center">
                                                <div>
                                                    <span className="fw-semibold" style={{ color: hospitalTheme.dashboardHeading }}>
                                                        Patient {admission.patient_id}
                                                    </span>
                                                    <span className="small ms-2" style={{ color: hospitalTheme.dashboardMuted }}>
                                                        Admission #{admission.id || index + 1}
                                                    </span>
                                                </div>
                                                <small style={{ color: hospitalTheme.dashboardMuted }}>
                                                    {admission.created_at ? new Date(admission.created_at).toLocaleDateString() : 'N/A'}
                                                </small>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </section>

                {/* Other Report Sections */}
                {REPORT_ITEMS.slice(1).map((item) => {
                    if (item.id === "department-stats") {
                        return (
                            <section
                                key={item.id}
                                id={item.id}
                                className="p-4 rounded-3 border text-start"
                                style={{
                                    borderColor: hospitalTheme.dashboardBorder,
                                    background: "#fafbfc",
                                    scrollMarginTop: "88px",
                                }}
                            >
                                <h3
                                    className="h6 fw-bold mb-2"
                                    style={{ color: hospitalTheme.dashboardHeading }}
                                >
                                    {item.title}
                                </h3>
                                <div className="row align-items-center gy-4">
                                    <div className="col-12 col-lg-6" style={{ minHeight: 320 }}>
                                        <ResponsiveContainer width="100%" height={320}>
                                            <PieChart>
                                                <Pie
                                                    data={DEPARTMENT_STATS}
                                                    dataKey="value"
                                                    nameKey="name"
                                                    cx="50%"
                                                    cy="50%"
                                                    outerRadius={110}
                                                    innerRadius={60}
                                                    paddingAngle={4}
                                                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                                >
                                                    {DEPARTMENT_STATS.map((entry, index) => (
                                                        <Cell
                                                            key={`cell-${entry.name}`}
                                                            fill={DEPARTMENT_COLORS[index % DEPARTMENT_COLORS.length]}
                                                        />
                                                    ))}
                                                </Pie>
                                                <Tooltip
                                                    formatter={(value) => [`${value}`, "Patients"]}
                                                    contentStyle={{
                                                        borderRadius: "12px",
                                                        border: "none",
                                                        boxShadow: hospitalTheme.dashboardCardShadow,
                                                    }}
                                                />
                                                <Legend
                                                    verticalAlign="bottom"
                                                    align="center"
                                                    iconType="circle"
                                                    wrapperStyle={{ fontSize: "0.85rem" }}
                                                />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    </div>
                                    <div className="col-12 col-lg-6">
                                        <div
                                            className="p-3 rounded-3 border h-100"
                                            style={{
                                                borderColor: hospitalTheme.dashboardBorder,
                                                background: "#ffffff",
                                            }}
                                        >
                                            <p className="small mb-3" style={{ color: hospitalTheme.dashboardMuted }}>
                                                Department patient distribution shown in a pie chart. Replace the sample dataset with real backend department counts when available.
                                            </p>
                                            <div className="d-flex flex-column gap-2">
                                                {DEPARTMENT_STATS.map((item, index) => (
                                                    <div
                                                        key={item.name}
                                                        className="d-flex justify-content-between align-items-center"
                                                    >
                                                        <div className="d-flex align-items-center gap-2">
                                                            <span
                                                                className="d-inline-block"
                                                                style={{
                                                                    width: 12,
                                                                    height: 12,
                                                                    borderRadius: "999px",
                                                                    background: DEPARTMENT_COLORS[index % DEPARTMENT_COLORS.length],
                                                                }}
                                                            />
                                                            <span style={{ color: hospitalTheme.dashboardHeading }}>
                                                                {item.name}
                                                            </span>
                                                        </div>
                                                        <span className="small fw-semibold" style={{ color: hospitalTheme.dashboardAccent }}>
                                                            {item.value}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </section>
                        );
                    }

                    return (
                        <section
                            key={item.id}
                            id={item.id}
                            className="p-4 rounded-3 border text-start"
                            style={{
                                borderColor: hospitalTheme.dashboardBorder,
                                background: "#fafbfc",
                                scrollMarginTop: "88px",
                            }}
                        >
                            <h3
                                className="h6 fw-bold mb-2"
                                style={{ color: hospitalTheme.dashboardHeading }}
                            >
                                {item.title}
                            </h3>
                            <p
                                className="small mb-0"
                                style={{ color: hospitalTheme.dashboardMuted }}
                            >
                                This is a placeholder for the{" "}
                                <strong>{item.title}</strong> report. Connect
                                this section to your API or export when ready.
                            </p>
                        </section>
                    );
                })}
            </div>
        </div>
    );
}

export default Reports;
