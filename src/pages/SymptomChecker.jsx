import { useState } from "react";
import { hospitalTheme } from "../theme/hospitalTheme";

function SymptomChecker() {
    const [symptoms, setSymptoms] = useState("");
    const [results, setResults] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Common symptoms database
    const commonSymptoms = [
        "Fever",
        "Cough",
        "Sore Throat",
        "Headache",
        "Body Ache",
        "Fatigue",
        "Chills",
        "Runny Nose",
        "Sneezing",
        "Shortness of Breath",
        "Chest Pain",
        "Dizziness",
        "Nausea",
        "Vomiting",
        "Diarrhea",
        "Abdominal Pain",
        "Rash",
        "Loss of Taste",
        "Loss of Smell",
        "Joint Pain",
    ];

    const handleSymptomSelect = (symptom) => {
        const currentSymptoms = symptoms
            .split(",")
            .map((s) => s.trim())
            .filter((s) => s);

        if (currentSymptoms.includes(symptom)) {
            const filtered = currentSymptoms.filter((s) => s !== symptom);
            setSymptoms(filtered.join(", "));
        } else {
            currentSymptoms.push(symptom);
            setSymptoms(currentSymptoms.join(", "));
        }
    };

    const handleCheck = async () => {
        const selectedSymptoms = symptoms
            .split(",")
            .map((s) => s.trim())
            .filter((s) => s);

        if (selectedSymptoms.length === 0) {
            setError("Please select at least one symptom.");
            setResults(null);
            return;
        }

        const apiKey = import.meta.env.VITE_GOOGLE_API_KEY;
        if (!apiKey) {
            setError(
                "Google API key not configured. Please set VITE_GOOGLE_API_KEY in .env file."
            );
            setResults(null);
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const prompt = `You are a medical AI assistant. A patient has reported the following symptoms: ${selectedSymptoms.join(", ")}. 

Based on these symptoms, provide:
1. A list of 5-10 possible conditions or diagnoses (most likely first)
2. For each condition, provide a confidence level (0-100%)
3. Brief description of each condition
4. When they should seek medical attention

Format your response as a JSON object with this structure:
{
  "conditions": [
    {
      "name": "Condition Name",
      "confidence": 85,
      "description": "Brief description",
      "severity": "mild|moderate|severe"
    }
  ],
  "urgency": "routine|soon|emergency",
  "advice": "General medical advice"
}

Important: This is for educational purposes only. Always recommend consulting a healthcare professional.`;

            const response = await fetch(
                `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        contents: [
                            {
                                parts: [
                                    {
                                        text: prompt,
                                    },
                                ],
                            },
                        ],
                        generationConfig: {
                            temperature: 0.7,
                            maxOutputTokens: 1000,
                        },
                    }),
                }
            );

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(
                    errorData.error?.message || "Failed to get response from Google Gemini"
                );
            }

            const data = await response.json();
            const content = data.candidates[0].content.parts[0].text;

            // Parse the JSON response
            const jsonMatch = content.match(/\{[\s\S]*\}/);
            if (!jsonMatch) {
                throw new Error("Invalid response format from Gemini");
            }

            const parsedResult = JSON.parse(jsonMatch[0]);

            setResults({
                symptoms: selectedSymptoms,
                conditions: parsedResult.conditions || [],
                urgency: parsedResult.urgency || "routine",
                advice: parsedResult.advice || "",
            });
        } catch (err) {
            setError(
                err.message ||
                "An error occurred while checking symptoms. Please try again."
            );
            setResults(null);
        } finally {
            setLoading(false);
        }
    };

    const handleClear = () => {
        setSymptoms("");
        setResults(null);
        setError(null);
    };

    const isSymptomSelected = (symptom) => {
        const selected = symptoms
            .split(",")
            .map((s) => s.trim())
            .filter((s) => s);
        return selected.includes(symptom);
    };

    const getUrgencyColor = (urgency) => {
        switch (urgency) {
            case "emergency":
                return "#dc3545";
            case "soon":
                return "#ff9800";
            case "routine":
            default:
                return "#28a745";
        }
    };

    const getSeverityColor = (severity) => {
        switch (severity) {
            case "severe":
                return "#dc3545";
            case "moderate":
                return "#ff9800";
            case "mild":
            default:
                return "#28a745";
        }
    };


    return (
        <div className="mx-auto" style={{ maxWidth: "960px" }}>
            <div className="mb-4">
                <h1
                    className="h3 fw-bold mb-1 text-start"
                    style={{ color: hospitalTheme.dashboardHeading }}
                >
                    AI Symptom Checker
                </h1>
                <p
                    className="text-start mb-0 small"
                    style={{ color: hospitalTheme.dashboardMuted }}
                >
                    Powered by Google Gemini AI. Select your symptoms to get AI-driven preliminary assessment. This is not a substitute for professional medical advice.
                </p>
            </div>

            <div
                className="card border-0 mb-4"
                style={{
                    borderRadius: "16px",
                    backgroundColor: "#ffffff",
                    border: `1px solid ${hospitalTheme.dashboardBorder}`,
                    boxShadow: hospitalTheme.dashboardCardShadow,
                }}
            >
                <div className="card-body p-4">
                    <h5 className="fw-semibold mb-3" style={{ color: hospitalTheme.dashboardHeading }}>
                        Select Your Symptoms
                    </h5>
                    <div className="d-flex flex-wrap gap-2 mb-4">
                        {commonSymptoms.map((symptom) => (
                            <button
                                key={symptom}
                                onClick={() => handleSymptomSelect(symptom)}
                                className={`btn btn-sm ${
                                    isSymptomSelected(symptom)
                                        ? "btn-primary"
                                        : "btn-outline-secondary"
                                }`}
                                style={{
                                    borderRadius: "6px",
                                    fontSize: "0.875rem",
                                }}
                            >
                                {symptom}
                            </button>
                        ))}
                    </div>

                    {symptoms && (
                        <div className="mb-3">
                            <label className="form-label small fw-semibold">
                                Selected Symptoms:
                            </label>
                            <div
                                className="p-3"
                                style={{
                                    backgroundColor: "#f0f7ff",
                                    borderRadius: "8px",
                                    border: `1px solid ${hospitalTheme.dashboardBorder}`,
                                }}
                            >
                                <p className="mb-0 text-muted">{symptoms}</p>
                            </div>
                        </div>
                    )}

                    <div className="d-flex gap-2">
                        <button
                            onClick={handleCheck}
                            disabled={!symptoms || loading}
                            className="btn fw-semibold text-white"
                            style={{
                                background: hospitalTheme.gradientButton,
                                border: "none",
                                borderRadius: "8px",
                            }}
                        >
                            {loading ? "Analyzing with Gemini AI..." : "Check Symptoms"}
                        </button>
                        <button
                            onClick={handleClear}
                            className="btn btn-outline-secondary fw-semibold"
                            style={{ borderRadius: "8px" }}
                        >
                            Clear
                        </button>
                    </div>
                </div>
            </div>

            {error && (
                <div
                    className="alert alert-danger mb-4"
                    role="alert"
                    style={{ borderRadius: "8px" }}
                >
                    {error}
                </div>
            )}

            {results && (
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
                        <div className="mb-4">
                            <div className="d-flex align-items-center gap-2 mb-3">
                                <h5 className="fw-semibold mb-0" style={{ color: hospitalTheme.dashboardHeading }}>
                                    AI Assessment Results
                                </h5>
                                <span
                                    className="badge"
                                    style={{
                                        background: getUrgencyColor(results.urgency),
                                        color: "white",
                                    }}
                                >
                                    {results.urgency?.toUpperCase()}
                                </span>
                            </div>
                            <p className="small text-muted mb-0">
                                Based on symptoms: <strong>{results.symptoms.join(", ")}</strong>
                            </p>
                        </div>

                        {results.conditions && results.conditions.length > 0 ? (
                            <div className="mb-4">
                                <h6 className="fw-semibold mb-3" style={{ color: hospitalTheme.dashboardHeading }}>
                                    Possible Conditions (AI Analysis)
                                </h6>
                                <div className="space-y-3">
                                    {results.conditions.map((item, index) => (
                                        <div
                                            key={index}
                                            className="p-3"
                                            style={{
                                                backgroundColor: "#f8fafc",
                                                borderRadius: "8px",
                                                border: `1px solid ${hospitalTheme.dashboardBorder}`,
                                            }}
                                        >
                                            <div className="d-flex justify-content-between align-items-start mb-2">
                                                <div className="flex-grow-1">
                                                    <h6
                                                        className="fw-semibold mb-1"
                                                        style={{ color: hospitalTheme.dashboardHeading }}
                                                    >
                                                        {index + 1}. {item.name}
                                                    </h6>
                                                    <p className="small text-muted mb-2">
                                                        {item.description}
                                                    </p>
                                                    <div className="d-flex gap-2">
                                                        <span
                                                            className="badge bg-opacity-10"
                                                            style={{
                                                                background: getUrgencyColor(item.severity),
                                                                color: getSeverityColor(item.severity),
                                                            }}
                                                        >
                                                            {item.severity?.toUpperCase() || "MILD"}
                                                        </span>
                                                        <span className="small fw-semibold" style={{ color: getUrgencyColor(item.severity) }}>
                                                            {item.confidence}% match
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div
                                                className="progress"
                                                style={{ height: "6px", borderRadius: "3px" }}
                                            >
                                                <div
                                                    className="progress-bar"
                                                    role="progressbar"
                                                    style={{
                                                        width: `${item.confidence}%`,
                                                        background: getUrgencyColor(item.severity),
                                                    }}
                                                    aria-valuenow={item.confidence}
                                                    aria-valuemin="0"
                                                    aria-valuemax="100"
                                                ></div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : null}

                        {results.advice && (
                            <div
                                className="alert alert-info mb-3"
                                role="alert"
                                style={{ borderRadius: "8px" }}
                            >
                                <strong>AI Recommendation:</strong> {results.advice}
                            </div>
                        )}

                        <div
                            className="alert alert-warning mb-0"
                            role="alert"
                            style={{ borderRadius: "8px" }}
                        >
                            <strong>⚠️ Important Disclaimer:</strong> This AI-powered symptom checker is for educational and informational purposes only. It does not constitute medical advice, diagnosis, or treatment. Always consult a qualified healthcare professional for proper evaluation and medical advice. In case of emergency, call emergency services immediately.
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default SymptomChecker;
