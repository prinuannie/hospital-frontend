import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import { hospitalTheme } from "../theme/hospitalTheme";
import {
    getPatientCardImageCandidates,
    getPatientExtraFields,
    getPatientKey,
    getPatientLabel,
    normalizePatientList,
} from "../utils/patientHelpers";

function PatientCardThumb({ candidates, label }) {
    const [idx, setIdx] = useState(0);
    const [broken, setBroken] = useState(false);

    const key = useMemo(() => candidates.join("|"), [candidates]);

    useEffect(() => {
        setIdx(0);
        setBroken(false);
    }, [key]);

    if (!candidates.length || broken) {
        return (
            <span
                className="text-muted small"
                title={
                    broken
                        ? "Image could not be loaded (check URL or server storage)"
                        : undefined
                }
            >
                —
            </span>
        );
    }

    const src = candidates[idx] ?? candidates[0];

    return (
        <a
            href={src}
            target="_blank"
            rel="noopener noreferrer"
            className="d-inline-block"
            title="Open full size"
        >
            <img
                key={src}
                src={src}
                alt={`Patient card for ${label}`}
                className="rounded border bg-light"
                style={{
                    width: "72px",
                    height: "72px",
                    objectFit: "cover",
                }}
                loading="lazy"
                onError={() => {
                    setIdx((i) => {
                        if (i + 1 < candidates.length) return i + 1;
                        setBroken(true);
                        return i;
                    });
                }}
            />
        </a>
    );
}

function PatientList() {
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const apiOrigin = useMemo(() => {
        try {
            return new URL(API.defaults.baseURL || "").origin;
        } catch {
            return "http://127.0.0.1:8000";
        }
    }, []);

    useEffect(() => {
        let cancelled = false;

        async function load() {
            setLoading(true);
            setError(null);
            try {
                const res = await API.get("/patients");
                const list = normalizePatientList(res.data);
                if (!cancelled) setPatients(list);
            } catch {
                if (!cancelled) {
                    setError("Could not load patients.");
                    setPatients([]);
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
        <div className="mx-auto" style={{ maxWidth: "1100px" }}>
            <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-3 mb-4">
                <div>
                    <h1
                        className="h3 fw-bold mb-1 text-start"
                        style={{ color: hospitalTheme.dashboardHeading }}
                    >
                        Patients
                    </h1>
                    <p
                        className="text-start mb-0 small"
                        style={{ color: hospitalTheme.dashboardMuted }}
                    >
                        All patients registered in the system
                    </p>
                </div>
                <Link
                    to="/dashboard/patients/add"
                    className="btn text-white fw-semibold text-nowrap"
                    style={{
                        background: hospitalTheme.gradientButton,
                        border: "none",
                        borderRadius: "8px",
                    }}
                >
                    Add patient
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
                        <p className="text-muted p-4 mb-0">Loading patients…</p>
                    ) : error ? (
                        <p className="text-danger p-4 mb-0">{error}</p>
                    ) : patients.length === 0 ? (
                        <p className="text-muted p-4 mb-0">
                            No patients yet.{" "}
                            <Link to="/dashboard/patients/add">
                                Add your first patient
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
                                        <th
                                            className="ps-4 py-3 fw-semibold small text-uppercase"
                                            scope="col"
                                        >
                                            Patient ID
                                        </th>
                                        <th
                                            className="py-3 fw-semibold small text-uppercase"
                                            scope="col"
                                        >
                                            Name
                                        </th>
                                        <th
                                            className="py-3 fw-semibold small text-uppercase"
                                            scope="col"
                                        >
                                            Patient card image
                                        </th>
                                        <th
                                            className="pe-4 py-3 fw-semibold small text-uppercase"
                                            scope="col"
                                        >
                                            Details
                                        </th>
                                        <th
                                            className="pe-4 py-3 fw-semibold small text-uppercase text-end"
                                            scope="col"
                                        >
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {patients.map((p, i) => {
                                        const extras = getPatientExtraFields(p);
                                        const detailStr = Object.entries(extras)
                                            .map(([k, v]) => `${k}: ${v}`)
                                            .join(" · ");
                                        const candidates =
                                            getPatientCardImageCandidates(
                                                p,
                                                apiOrigin
                                            );
                                        const patientId =
                                            p.patient_id ?? p.id ?? p._id;
                                        return (
                                            <tr key={getPatientKey(p, i)}>
                                                <td className="ps-4 py-3">
                                                    {patientId != null ? patientId : "—"}
                                                </td>
                                                <td className="py-3">
                                                    {getPatientLabel(p, i)}
                                                </td>
                                                <td className="py-3">
                                                    <PatientCardThumb
                                                        candidates={candidates}
                                                        label={getPatientLabel(
                                                            p,
                                                            i
                                                        )}
                                                    />
                                                </td>
                                                <td className="pe-4 py-3 small text-muted">
                                                    {detailStr || "—"}
                                                </td>
                                                <td className="pe-4 py-3 text-end">
                                                    <Link
                                                        to={`/dashboard/patients/edit/${p._id || p.id}`}
                                                        className="btn btn-sm text-primary fw-semibold bg-primary bg-opacity-10 border-0"
                                                        style={{ borderRadius: "6px" }}
                                                    >
                                                        Edit
                                                    </Link>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default PatientList;
