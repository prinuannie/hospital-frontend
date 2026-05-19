import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import API from "../services/api";
import { hospitalTheme } from "../theme/hospitalTheme";

const PATIENT_CARD_FIELD = "patient_card_image";

function EditPatient() {
    const { id } = useParams();
    const navigate = useNavigate();
    
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [addedDate, setAddedDate] = useState("");
    
    const [cardImage, setCardImage] = useState(null);
    const [cardPreviewUrl, setCardPreviewUrl] = useState(null);
    
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState(null);

    useEffect(() => {
        let cancelled = false;
        async function fetchPatient() {
            try {
                const res = await API.get(`/patients/${id}`);
                if (!cancelled) {
                    const p = res.data;
                    setName(p.name || "");
                    setEmail(p.email || "");
                    setPhone(p.phone || "");
                    setAddedDate(p.added_date || "");
                    if (p.patient_card_image_url) {
                        setCardPreviewUrl(p.patient_card_image_url);
                    }
                }
            } catch {
                if (!cancelled) setMessage({ type: "error", text: "Could not load patient details." });
            } finally {
                if (!cancelled) setLoading(false);
            }
        }
        fetchPatient();
        return () => { cancelled = true; };
    }, [id]);

    useEffect(() => {
        return () => {
            // Only revoke if it's an object URL we created, not the server URL
            if (cardImage && cardPreviewUrl && cardPreviewUrl.startsWith('blob:')) {
                URL.revokeObjectURL(cardPreviewUrl);
            }
        };
    }, [cardImage, cardPreviewUrl]);

    const handleCardImageChange = (e) => {
        const file = e.target.files?.[0];
        
        if (cardImage && cardPreviewUrl && cardPreviewUrl.startsWith('blob:')) {
            URL.revokeObjectURL(cardPreviewUrl);
        }
        
        setCardImage(null);

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            setMessage({
                type: "error",
                text: "Please choose an image file (PNG, JPG, or WebP).",
            });
            e.target.value = "";
            return;
        }

        const maxBytes = 5 * 1024 * 1024;
        if (file.size > maxBytes) {
            setMessage({
                type: "error",
                text: "Image must be 5 MB or smaller.",
            });
            e.target.value = "";
            return;
        }

        setMessage(null);
        setCardImage(file);
        setCardPreviewUrl(URL.createObjectURL(file));
    };

    const clearCardImage = () => {
        if (cardImage && cardPreviewUrl && cardPreviewUrl.startsWith('blob:')) {
            URL.revokeObjectURL(cardPreviewUrl);
        }
        setCardPreviewUrl(null);
        setCardImage(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage(null);
        setSubmitting(true);
        try {
            const fd = new FormData();
            fd.append("_method", "PUT");
            fd.append("name", name);
            if (email) fd.append("email", email);
            if (phone) fd.append("phone", phone);
            if (addedDate) fd.append("added_date", addedDate);
            if (cardImage) fd.append(PATIENT_CARD_FIELD, cardImage);

            await API.post(`/patients/${id}`, fd);
            
            navigate("/dashboard/patients", { replace: true });
        } catch {
            setMessage({
                type: "error",
                text: "Could not update patient. Check fields and try again.",
            });
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return <div className="p-4 text-center text-muted">Loading patient...</div>;
    }

    return (
        <div className="mx-auto" style={{ maxWidth: "560px" }}>
            <div className="mb-4">
                <Link
                    to="/dashboard/patients"
                    className="small text-decoration-none"
                    style={{ color: hospitalTheme.dashboardAccent }}
                >
                    ← Back to patients
                </Link>
                <h1
                    className="h3 fw-bold mt-2 mb-1 text-start"
                    style={{ color: hospitalTheme.dashboardHeading }}
                >
                    Edit Patient
                </h1>
                <p
                    className="text-start mb-0 small"
                    style={{ color: hospitalTheme.dashboardMuted }}
                >
                    Update the patient's record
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
                                htmlFor="patient-name"
                                className="form-label fw-semibold small"
                                style={{ color: hospitalTheme.dashboardHeading }}
                            >
                                Full name
                            </label>
                            <input
                                id="patient-name"
                                type="text"
                                className="form-control"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                                placeholder="e.g. Jane Doe"
                                style={{ borderRadius: "10px" }}
                            />
                        </div>
                        <div className="mb-3">
                            <label
                                htmlFor="patient-email"
                                className="form-label fw-semibold small"
                                style={{ color: hospitalTheme.dashboardHeading }}
                            >
                                Email{" "}
                                <span className="fw-normal text-muted">
                                    (optional)
                                </span>
                            </label>
                            <input
                                id="patient-email"
                                type="email"
                                className="form-control"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="patient@example.com"
                                style={{ borderRadius: "10px" }}
                            />
                        </div>
                        <div className="mb-3">
                            <label
                                htmlFor="patient-phone"
                                className="form-label fw-semibold small"
                                style={{ color: hospitalTheme.dashboardHeading }}
                            >
                                Phone{" "}
                                <span className="fw-normal text-muted">
                                    (optional)
                                </span>
                            </label>
                            <input
                                id="patient-phone"
                                type="tel"
                                className="form-control"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                placeholder="+1 …"
                                style={{ borderRadius: "10px" }}
                            />
                        </div>
                        <div className="mb-3">
                            <label
                                htmlFor="patient-added-date"
                                className="form-label fw-semibold small"
                                style={{ color: hospitalTheme.dashboardHeading }}
                            >
                                Patient Added Date
                            </label>
                            <input
                                id="patient-added-date"
                                type="date"
                                className="form-control"
                                value={addedDate}
                                onChange={(e) => setAddedDate(e.target.value)}
                                required
                                style={{ borderRadius: "10px" }}
                            />
                        </div>

                        <div className="mb-4">
                            <label
                                htmlFor="patient-card-image"
                                className="form-label fw-semibold small"
                                style={{ color: hospitalTheme.dashboardHeading }}
                            >
                                Patient card image{" "}
                                <span className="fw-normal text-muted">
                                    (optional)
                                </span>
                            </label>
                            <input
                                id="patient-card-image"
                                type="file"
                                className="form-control"
                                accept="image/png,image/jpeg,image/jpg,image/webp"
                                onChange={handleCardImageChange}
                                style={{ borderRadius: "10px" }}
                            />
                            <p
                                className="form-text small mb-0 mt-1"
                                style={{ color: hospitalTheme.dashboardMuted }}
                            >
                                PNG, JPG, or WebP. Max 5 MB.
                            </p>
                            {cardPreviewUrl ? (
                                <div className="mt-3">
                                    <div className="d-flex align-items-start gap-3 flex-wrap">
                                        <img
                                            src={cardPreviewUrl}
                                            alt="Patient card preview"
                                            className="rounded border"
                                            style={{
                                                maxWidth: "100%",
                                                maxHeight: "200px",
                                                objectFit: "contain",
                                            }}
                                        />
                                        <button
                                            type="button"
                                            className="btn btn-sm btn-outline-secondary"
                                            onClick={clearCardImage}
                                        >
                                            Remove image
                                        </button>
                                    </div>
                                </div>
                            ) : null}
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
                                {submitting ? "Saving…" : "Update patient"}
                            </button>
                            <Link
                                to="/dashboard/patients"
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

export default EditPatient;
