import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";
import { fetchPatientDetailsByPatientId } from "../services/patientLookup";
import { hospitalTheme } from "../theme/hospitalTheme";
import { getPatientLabel } from "../utils/patientHelpers";

const DEBOUNCE_MS = 450;
const MAX_FILE_BYTES = 15 * 1024 * 1024;

function AddReport() {
    const navigate = useNavigate();
    const [patientId, setPatientId] = useState("");
    const [patientRecord, setPatientRecord] = useState(null);
    const [patientLookupLoading, setPatientLookupLoading] = useState(false);
    const [patientLookupError, setPatientLookupError] = useState(null);
    const [file, setFile] = useState(null);
    const [title, setTitle] = useState("");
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

    const resolvedName = patientRecord
        ? getPatientLabel(patientRecord, 0)
        : "";

    const handleFileChange = (e) => {
        const f = e.target.files?.[0];
        setMessage(null);
        setFile(null);
        e.target.value = "";
        if (!f) return;
        const okType =
            f.type === "application/pdf" ||
            f.type.startsWith("image/");
        if (!okType) {
            setMessage({
                type: "error",
                text: "Please upload a PDF or an image (PNG, JPG, WebP).",
            });
            return;
        }
        if (f.size > MAX_FILE_BYTES) {
            setMessage({
                type: "error",
                text: "File must be 15 MB or smaller.",
            });
            return;
        }
        setFile(f);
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
            setMessage({
                type: "error",
                text: "Wait for a valid patient to load before submitting.",
            });
            return;
        }
        if (!file) {
            setMessage({
                type: "error",
                text: "Attach a PDF or image for the report.",
            });
            return;
        }

        setSubmitting(true);
        try {
            const fd = new FormData();
            fd.append("patient_id", id);
            fd.append("report_name", title.trim() || file.name);
            fd.append("file", file);

            await API.post("/upload-report", fd);
            navigate("/dashboard/reports", { replace: true });
        } catch {
            setMessage({
                type: "error",
                text: "Could not upload the report. Check the patient ID and file, then try again.",
            });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="mx-auto" style={{ maxWidth: "560px" }}>
            <div className="mb-4">
                <Link
                    to="/dashboard/reports"
                    className="small text-decoration-none"
                    style={{ color: hospitalTheme.dashboardAccent }}
                >
                    ← Back to reports
                </Link>
                <h1
                    className="h3 fw-bold mt-2 mb-1 text-start"
                    style={{ color: hospitalTheme.dashboardHeading }}
                >
                    Add report
                </h1>
                <p
                    className="text-start mb-0 small"
                    style={{ color: hospitalTheme.dashboardMuted }}
                >
                    Link a report file to a patient record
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
                        <div className="mb-3">
                            <label
                                htmlFor="report-patient-id"
                                className="form-label fw-semibold small"
                                style={{ color: hospitalTheme.dashboardHeading }}
                            >
                                Patient ID
                            </label>
                            <input
                                id="report-patient-id"
                                type="text"
                                className="form-control"
                                placeholder="e.g. PAT1234"
                                value={patientId}
                                onChange={(e) => setPatientId(e.target.value)}
                                list="patients-datalist"
                                style={{ borderRadius: "10px" }}
                            />
                            <datalist id="patients-datalist">
                                {allPatients.map(p => (
                                    <option key={p.id || p._id || p.patient_id} value={p.patient_id}>
                                        {p.name} {p.phone ? `(${p.phone})` : ""}
                                    </option>
                                ))}
                            </datalist>
                            {patientLookupLoading ? (
                                <p
                                    className="form-text small mb-0 mt-1"
                                    style={{ color: hospitalTheme.dashboardMuted }}
                                >
                                    Looking up patient…
                                </p>
                            ) : null}
                            {!patientLookupLoading &&
                                patientLookupError &&
                                String(patientId).trim() ? (
                                <p className="form-text text-danger small mb-0 mt-1">
                                    {patientLookupError}
                                </p>
                            ) : null}
                        </div>

                        <div className="mb-3">
                            <label
                                htmlFor="report-patient-name"
                                className="form-label fw-semibold small"
                                style={{ color: hospitalTheme.dashboardHeading }}
                            >
                                Patient name
                            </label>
                            <input
                                id="report-patient-name"
                                type="text"
                                className="form-control bg-light"
                                readOnly
                                tabIndex={-1}
                                value={
                                    patientLookupLoading
                                        ? "…"
                                        : resolvedName ||
                                        (String(patientId).trim()
                                            ? ""
                                            : "Enter a patient ID above")
                                }
                                placeholder="Auto-filled from patient ID"
                                style={{ borderRadius: "10px" }}
                            />
                            <p
                                className="form-text small mb-0 mt-1"
                                style={{ color: hospitalTheme.dashboardMuted }}
                            >
                                Filled automatically when the ID matches a
                                patient.
                            </p>
                            {patientRecord && (
                                <div className="mt-2 p-3 border rounded" style={{ backgroundColor: "#f8f9fa", borderColor: hospitalTheme.dashboardBorder }}>
                                    <h6 className="fw-semibold mb-2" style={{ color: hospitalTheme.dashboardHeading, fontSize: "0.85rem" }}>Patient Details</h6>
                                    <div className="small" style={{ color: hospitalTheme.dashboardMuted }}>
                                        {patientRecord.email && <div><strong>Email:</strong> {patientRecord.email}</div>}
                                        {patientRecord.phone && <div><strong>Phone:</strong> {patientRecord.phone}</div>}
                                        {patientRecord.gender && <div><strong>Gender:</strong> {patientRecord.gender}</div>}
                                        {patientRecord.blood_group && <div><strong>Blood Group:</strong> {patientRecord.blood_group}</div>}
                                        {patientRecord.dob && <div><strong>DOB:</strong> {patientRecord.dob}</div>}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="mb-3">
                            <label
                                htmlFor="report-title"
                                className="form-label fw-semibold small"
                                style={{ color: hospitalTheme.dashboardHeading }}
                            >
                                Report title{" "}
                                <span className="fw-normal text-muted">
                                    (optional)
                                </span>
                            </label>
                            <input
                                id="report-title"
                                type="text"
                                className="form-control"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="e.g. Lab results — March"
                                style={{ borderRadius: "10px" }}
                            />
                        </div>

                        <div className="mb-4">
                            <label
                                htmlFor="report-file"
                                className="form-label fw-semibold small"
                                style={{ color: hospitalTheme.dashboardHeading }}
                            >
                                Report file (PDF or image)
                            </label>
                            <input
                                id="report-file"
                                type="file"
                                className="form-control"
                                accept=".pdf,application/pdf,image/png,image/jpeg,image/jpg,image/webp"
                                onChange={handleFileChange}
                                style={{ borderRadius: "10px" }}
                            />
                            <p
                                className="form-text small mb-0 mt-1"
                                style={{ color: hospitalTheme.dashboardMuted }}
                            >
                                {file
                                    ? `Selected: ${file.name}`
                                    : "PDF, PNG, JPG, or WebP. Max 15 MB."}
                            </p>
                        </div>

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
                                {submitting ? "Uploading…" : "Save report"}
                            </button>
                            <Link
                                to="/dashboard/reports"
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

export default AddReport;
