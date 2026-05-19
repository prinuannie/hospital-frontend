import API from "./api";
import {
    flattenPatientRecord,
    getPatientLabel,
} from "../utils/patientHelpers";

/**
 * Load patient name and record while the user types a business patient_id (e.g. PAT1234).
 * Calls GET /patients/by-patient-id/{patient_id}.
 *
 * @param {string} patientId Raw input; trimmed before request.
 * @returns {Promise<
 *   | { ok: true; patient: object; name: string; patientId: string }
 *   | { ok: false; patient: null; name: ""; error: string; status?: number }
 * >}
 */
export async function fetchPatientDetailsByPatientId(patientId) {
    const trimmed = String(patientId ?? "").trim();
    if (!trimmed) {
        return {
            ok: false,
            patient: null,
            name: "",
            error: "",
            status: 0,
        };
    }

    try {
        const res = await API.get(
            `/patients/by-patient-id/${encodeURIComponent(trimmed)}`
        );
        const raw = res.data?.data ?? res.data;
        if (!raw || typeof raw !== "object") {
            return {
                ok: false,
                patient: null,
                name: "",
                error: "Unexpected response for this patient ID.",
            };
        }
        const patient = flattenPatientRecord(raw);
        const name = getPatientLabel(patient, 0);
        return { ok: true, patient, name, patientId: trimmed };
    } catch (err) {
        const status = err?.response?.status;
        const error =
            status === 404
                ? "No patient found for this ID."
                : "Could not look up patient. Try again.";
        return { ok: false, patient: null, name: "", error, status };
    }
}
