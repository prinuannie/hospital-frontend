import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import { hospitalTheme } from "../theme/hospitalTheme";

function AdmissionList() {
    const [admissions, setAdmissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [pagination, setPagination] = useState(null);

    const loadAdmissions = async (url = "/admissions") => {
        setLoading(true);
        setError(null);
        try {
            // Because our backend pagination returns a full object with data and links.
            const res = await API.get(url);
            const data = res.data;
            if (data && data.data) {
                setAdmissions(data.data);
                setPagination(data);
            } else {
                setAdmissions([]);
            }
        } catch {
            setError("Could not load admissions.");
            setAdmissions([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadAdmissions();
    }, []);

    const handlePageChange = (url) => {
        if (!url) return;
        const relativeUrl = url.replace(/.*\/api/, "");
        loadAdmissions(relativeUrl);
    };

    return (
        <div className="mx-auto" style={{ maxWidth: "1100px" }}>
            <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-3 mb-4">
                <div>
                    <h1
                        className="h3 fw-bold mb-1 text-start"
                        style={{ color: hospitalTheme.dashboardHeading }}
                    >
                        Patient Admissions
                    </h1>
                    <p
                        className="text-start mb-0 small"
                        style={{ color: hospitalTheme.dashboardMuted }}
                    >
                        All admission records in the system
                    </p>
                </div>
                <Link
                    to="/dashboard/patients/admission/add"
                    className="btn text-white fw-semibold text-nowrap"
                    style={{
                        background: hospitalTheme.gradientButton,
                        border: "none",
                        borderRadius: "8px",
                    }}
                >
                    Add admission
                </Link>
            </div>

            <div
                className="card border-0"
                style={{
                    borderRadius: "16px",
                    backgroundColor: "#ffffff",
                    border: `1px solid ${hospitalTheme.dashboardBorder}`,
                    boxShadow: hospitalTheme.dashboardCardShadow,
                }}
            >
                <div className="card-body p-0">
                    {loading ? (
                        <p className="text-muted p-4 mb-0">Loading admissions…</p>
                    ) : error ? (
                        <p className="text-danger p-4 mb-0">{error}</p>
                    ) : admissions.length === 0 ? (
                        <p className="text-muted p-4 mb-0">
                            No admissions yet.{" "}
                            <Link to="/dashboard/patients/admission/add">
                                Add your first admission record
                            </Link>
                            .
                        </p>
                    ) : (
                        <div className="table-responsive">
                            <table className="table table-hover align-middle mb-0">
                                <thead
                                    className="border-bottom"
                                    style={{
                                        background: "#f8fafc",
                                        color: hospitalTheme.dashboardMuted,
                                    }}
                                >
                                    <tr>
                                        <th className="ps-4 py-3 fw-semibold small text-uppercase">Patient ID</th>
                                        <th className="py-3 fw-semibold small text-uppercase">Patient Name</th>
                                        <th className="py-3 fw-semibold small text-uppercase">Admission Date</th>
                                        <th className="py-3 fw-semibold small text-uppercase">Discharge Date</th>
                                        <th className="pe-4 py-3 fw-semibold small text-uppercase">Insurance</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {admissions.map((adm) => (
                                        <tr key={adm._id || adm.id}>
                                            <td className="ps-4 py-3 text-muted">
                                                {adm.patient_id}
                                            </td>
                                            <td className="py-3 fw-medium" style={{ color: hospitalTheme.dashboardHeading }}>
                                                {adm.patient_name}
                                            </td>
                                            <td className="py-3 text-muted">
                                                {adm.admission_date}
                                            </td>
                                            <td className="py-3 text-muted">
                                                {adm.discharge_date}
                                            </td>
                                            <td className="pe-4 py-3">
                                                {adm.insurance_covered ? (
                                                    <span className="badge bg-success bg-opacity-10 text-success">Yes</span>
                                                ) : (
                                                    <span className="badge bg-secondary bg-opacity-10 text-secondary">No</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {pagination && pagination.last_page > 1 && (
                                <div className="d-flex justify-content-between align-items-center p-3 border-top" style={{ backgroundColor: "#f8fafc" }}>
                                    <div className="small text-muted">
                                        Showing {pagination.from} to {pagination.to} of {pagination.total} entries
                                    </div>
                                    <div className="btn-group">
                                        <button 
                                            className="btn btn-sm btn-outline-secondary" 
                                            disabled={!pagination.prev_page_url}
                                            onClick={() => handlePageChange(pagination.prev_page_url)}
                                        >
                                            Prev
                                        </button>
                                        <button 
                                            className="btn btn-sm btn-outline-secondary" 
                                            disabled={!pagination.next_page_url}
                                            onClick={() => handlePageChange(pagination.next_page_url)}
                                        >
                                            Next
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default AdmissionList;
