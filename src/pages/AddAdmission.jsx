import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";
import { fetchPatientDetailsByPatientId } from "../services/patientLookup";
import { hospitalTheme } from "../theme/hospitalTheme";
import { getPatientLabel } from "../utils/patientHelpers";

const DEBOUNCE_MS = 450;
const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB per file

function AddAdmission() {
    const navigate = useNavigate();
    const [patientId, setPatientId] = useState("");
    const [patientRecord, setPatientRecord] = useState(null);
    const [patientLookupLoading, setPatientLookupLoading] = useState(false);
    const [patientLookupError, setPatientLookupError] = useState(null);
    
    const [admissionDate, setAdmissionDate] = useState("");
    const [dischargeDate, setDischargeDate] = useState("");
    const [insuranceCovered, setInsuranceCovered] = useState("0");
    const [dischargeSummary, setDischargeSummary] = useState("");
    const [receipts, setReceipts] = useState([]);
    
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState(null);
    const [allPatients, setAllPatients] = useState([]);

    useEffect(() => {
        API.get("/patients").then(res => {
            const list = Array.isArray(res.data) ? res.data : (res.data?.data || []);
            setAllPatients(list);
        }).catch(() => {});
    }, []);

    const debounceRef = useRef(null);

    const runPatientLookup = useCallback(async (id) => {
        const trimmed = String(id).trim();
        if (!trimmed) {
            setPatientRecord(null);
            setPatientLookupError(null);
            setPatientLookupLoading(false);
            return;
        }
        setPatientLookupLoading(true);
        setPatientLookupError(null);
        try {
            const result = await fetchPatientDetailsByPatientId(trimmed);
            if (result.ok) {
                setPatientRecord(result.patient);
                setPatientLookupError(null);
            } else {
                setPatientRecord(null);
                setPatientLookupError(result.error || null);
            }
        } finally {
            setPatientLookupLoading(false);
        }
    }, []);

    useEffect(() => {
        if (debounceRef.current) clearTimeout(debounceRef.current);
        const trimmed = String(patientId).trim();
        if (!trimmed) {
            setPatientRecord(null);
            setPatientLookupError(null);
            setPatientLookupLoading(false);
            return;
        }
        debounceRef.current = setTimeout(() => {
            runPatientLookup(trimmed);
        }, DEBOUNCE_MS);
    }, [patientId, runPatientLookup]);

    const resolvedName = patientRecord ? getPatientLabel(patientRecord, 0) : "";

    const handleReceiptsChange = (e) => {
        setMessage(null);
        const files = Array.from(e.target.files);
        e.target.value = ""; // Clear input to allow re-selection
        
        const validFiles = [];
        for (const f of files) {
            const okType = f.type === "application/pdf" || f.type.startsWith("image/");
            if (!okType) {
                setMessage({ type: "error", text: "Please upload PDFs or images only for receipts." });
                return;
            }
            if (f.size > MAX_FILE_BYTES) {
                setMessage({ type: "error", text: "Each file must be 10 MB or smaller." });
                return;
            }
            validFiles.push(f);
        }
        setReceipts(prev => [...prev, ...validFiles]);
    };

    const removeReceipt = (index) => {
        setReceipts(prev => prev.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage(null);
        
        const id = String(patientId).trim();
        if (!id) {
            setMessage({ type: "error", text: "Enter a patient ID." });
            return;
        }
        if (!patientRecord) {
            setMessage({ type: "error", text: "Wait for a valid patient to load before submitting." });
            return;
        }

        setSubmitting(true);
        try {
            const fd = new FormData();
            fd.append("patient_id", id);
            fd.append("admission_date", admissionDate);
            fd.append("discharge_date", dischargeDate);
            fd.append("insurance_covered", insuranceCovered);
            if (dischargeSummary.trim()) {
                fd.append("discharge_summary", dischargeSummary.trim());
            }
            
            receipts.forEach((file) => {
                fd.append("receipts[]", file);
            });

            await API.post("/admissions", fd);
            navigate("/dashboard/patients/admission", { replace: true });
        } catch (err) {
            setMessage({
                type: "error",
                text: err.response?.data?.message || "Could not save admission details. Please check all fields.",
            });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="mx-auto" style={{ maxWidth: "600px" }}>
            <div className="mb-4">
                <Link
                    to="/dashboard/patients/admission"
                    className="small text-decoration-none"
                    style={{ color: hospitalTheme.dashboardAccent }}
                >
                    ← Back to admissions
                </Link>
                <h1
                    className="h3 fw-bold mt-2 mb-1 text-start"
                    style={{ color: hospitalTheme.dashboardHeading }}
                >
                    Add Admission Details
                </h1>
                <p
                    className="text-start mb-0 small"
                    style={{ color: hospitalTheme.dashboardMuted }}
                >
                    Record a new patient admission and discharge details
                </p>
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
                <div className="card-body p-4">
                    {message?.type === "error" ? (
                        <div className="alert alert-danger py-2 small mb-3">
                            {message.text}
                        </div>
                    ) : null}

                    <form onSubmit={handleSubmit}>
                        {/* Patient ID */}
                        <div className="mb-3">
                            <label
                                htmlFor="admission-patient-id"
                                className="form-label fw-semibold small"
                                style={{ color: hospitalTheme.dashboardHeading }}
                            >
                                Patient ID
                            </label>
                            <input
                                id="admission-patient-id"
                                type="text"
                                className="form-control"
                                placeholder="e.g. PAT1234"
                                value={patientId}
                                onChange={(e) => setPatientId(e.target.value)}
                                list="admission-patients-datalist"
                                required
                                style={{ borderRadius: "10px" }}
                            />
                            <datalist id="admission-patients-datalist">
                                {allPatients.map(p => (
                                    <option key={p.id || p._id || p.patient_id} value={p.patient_id}>
                                        {p.name} {p.phone ? `(${p.phone})` : ""}
                                    </option>
                                ))}
                            </datalist>
                            {patientLookupLoading ? (
                                <p className="form-text small mb-0 mt-1" style={{ color: hospitalTheme.dashboardMuted }}>
                                    Looking up patient…
                                </p>
                            ) : null}
                            {!patientLookupLoading && patientLookupError && String(patientId).trim() ? (
                                <p className="form-text text-danger small mb-0 mt-1">
                                    {patientLookupError}
                                </p>
                            ) : null}
                        </div>

                        {/* Patient Name */}
                        <div className="mb-3">
                            <label
                                htmlFor="admission-patient-name"
                                className="form-label fw-semibold small"
                                style={{ color: hospitalTheme.dashboardHeading }}
                            >
                                Patient name
                            </label>
                            <input
                                id="admission-patient-name"
                                type="text"
                                className="form-control bg-light"
                                readOnly
                                tabIndex={-1}
                                value={
                                    patientLookupLoading
                                        ? "…"
                                        : resolvedName || (String(patientId).trim() ? "" : "Enter a patient ID above")
                                }
                                placeholder="Auto-filled from patient ID"
                                style={{ borderRadius: "10px" }}
                            />
                        </div>

                        {/* Admission Date */}
                        <div className="mb-3">
                            <label
                                htmlFor="admission-date"
                                className="form-label fw-semibold small"
                                style={{ color: hospitalTheme.dashboardHeading }}
                            >
                                Admission Date
                            </label>
                            <input
                                id="admission-date"
                                type="date"
                                className="form-control"
                                required
                                value={admissionDate}
                                onChange={(e) => setAdmissionDate(e.target.value)}
                                style={{ borderRadius: "10px" }}
                            />
                        </div>

                        {/* Discharge Date */}
                        <div className="mb-3">
                            <label
                                htmlFor="discharge-date"
                                className="form-label fw-semibold small"
                                style={{ color: hospitalTheme.dashboardHeading }}
                            >
                                Discharge Date
                            </label>
                            <input
                                id="discharge-date"
                                type="date"
                                className="form-control"
                                required
                                value={dischargeDate}
                                onChange={(e) => setDischargeDate(e.target.value)}
                                min={admissionDate}
                                style={{ borderRadius: "10px" }}
                            />
                        </div>

                        {/* Insurance Covered */}
                        <div className="mb-3">
                            <label
                                htmlFor="insurance-covered"
                                className="form-label fw-semibold small"
                                style={{ color: hospitalTheme.dashboardHeading }}
                            >
                                Insurance Covered
                            </label>
                            <select
                                id="insurance-covered"
                                className="form-select"
                                value={insuranceCovered}
                                onChange={(e) => setInsuranceCovered(e.target.value)}
                                style={{ borderRadius: "10px" }}
                            >
                                <option value="0">No</option>
                                <option value="1">Yes</option>
                            </select>
                        </div>

                        {/* Discharge Summary */}
                        <div className="mb-3">
                            <label
                                htmlFor="discharge-summary"
                                className="form-label fw-semibold small"
                                style={{ color: hospitalTheme.dashboardHeading }}
                            >
                                Discharge Summary
                            </label>
                            <textarea
                                id="discharge-summary"
                                className="form-control"
                                rows="3"
                                placeholder="Notes about the admission and discharge..."
                                value={dischargeSummary}
                                onChange={(e) => setDischargeSummary(e.target.value)}
                                style={{ borderRadius: "10px" }}
                            ></textarea>
                        </div>

                        {/* Receipts */}
                        <div className="mb-4">
                            <label
                                htmlFor="receipts"
                                className="form-label fw-semibold small"
                                style={{ color: hospitalTheme.dashboardHeading }}
                            >
                                Receipts (Optional)
                            </label>
                            <input
                                id="receipts"
                                type="file"
                                className="form-control"
                                accept=".pdf,image/*"
                                multiple
                                onChange={handleReceiptsChange}
                                style={{ borderRadius: "10px" }}
                            />
                            <p className="form-text small mb-2 mt-1" style={{ color: hospitalTheme.dashboardMuted }}>
                                You can select multiple files at once, or add them one by one. PDF or Images. Max 10 MB each.
                            </p>

                            {receipts.length > 0 && (
                                <div className="d-flex flex-column gap-2 mt-2">
                                    {receipts.map((file, index) => (
                                        <div key={index} className="d-flex align-items-center justify-content-between p-2 border rounded" style={{ backgroundColor: "#f8f9fa", borderColor: hospitalTheme.dashboardBorder }}>
                                            <span className="small text-truncate" style={{ maxWidth: "80%", color: hospitalTheme.dashboardHeading }}>
                                                {file.name}
                                            </span>
                                            <button 
                                                type="button" 
                                                className="btn btn-sm btn-outline-danger py-0 px-2" 
                                                onClick={() => removeReceipt(index)}
                                                style={{ fontSize: "1.2rem", lineHeight: "1" }}
                                            >
                                                &times;
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Submit */}
                        <div className="d-flex flex-column flex-sm-row gap-2">
                            <button
                                type="submit"
                                className="btn text-white fw-semibold"
                                disabled={submitting}
                                style={{
                                    background: hospitalTheme.gradientButton,
                                    border: "none",
                                    borderRadius: "10px",
                                }}
                            >
                                {submitting ? "Saving..." : "Save Details"}
                            </button>
                            <Link
                                to="/dashboard/patients/admission"
                                className="btn btn-outline-secondary"
                                style={{ borderRadius: "10px" }}
                            >
                                Cancel
                            </Link>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default AddAdmission;
