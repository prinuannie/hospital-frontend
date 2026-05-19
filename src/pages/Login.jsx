import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import API from "../services/api";
import { hospitalTheme } from "../theme/hospitalTheme";

function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const navigate = useNavigate();
    const location = useLocation();

    const from =
        location.state?.from && location.state.from !== "/login"
            ? location.state.from
            : "/dashboard";

    useEffect(() => {
        if (localStorage.getItem("token")) {
            navigate(from, { replace: true });
        }
    }, [navigate, from]);

    const login = async (e) => {
        e.preventDefault();
        try {
            const response = await API.post("/login", {
                email,
                password,
            });

            localStorage.setItem("token", response.data.token);
            navigate(from, { replace: true });
        } catch {
            alert("Login Failed");
        }
    };

    return (
        <div
            className="container-fluid min-vh-100 d-flex align-items-center justify-content-center"
            style={{
                background: hospitalTheme.gradientPage,
            }}
        >
            <div
                className="card p-4 border-0"
                style={{
                    width: "100%",
                    maxWidth: "420px",
                    borderRadius: "16px",
                    backgroundColor: hospitalTheme.cardBg,
                    boxShadow: hospitalTheme.cardShadow,
                }}
            >
                <h2
                    className="text-center mb-1 fw-bold"
                    style={{ color: hospitalTheme.heading }}
                >
                    Admin Login
                </h2>
                <p
                    className="text-center mb-4"
                    style={{ color: hospitalTheme.subheading }}
                >
                    Sign in to access the hospital dashboard
                </p>

                <form onSubmit={login}>
                    <div className="mb-3">
                        <label
                            htmlFor="email"
                            className="form-label fw-semibold"
                            style={{ color: hospitalTheme.label }}
                        >
                            Email Address
                        </label>
                        <input
                            id="email"
                            type="email"
                            className="form-control"
                            placeholder="Enter your email"
                            style={{
                                borderColor: hospitalTheme.inputBorderEmail,
                                borderRadius: "10px",
                                padding: "10px 12px",
                            }}
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="mb-4">
                        <label
                            htmlFor="password"
                            className="form-label fw-semibold"
                            style={{ color: hospitalTheme.label }}
                        >
                            Password
                        </label>
                        <input
                            id="password"
                            type="password"
                            className="form-control"
                            placeholder="Enter your password"
                            style={{
                                borderColor: hospitalTheme.inputBorderPassword,
                                borderRadius: "10px",
                                padding: "10px 12px",
                            }}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="btn w-100 text-white fw-semibold"
                        style={{
                            background: hospitalTheme.gradientButton,
                            border: "none",
                            borderRadius: "10px",
                            padding: "10px 14px",
                        }}
                    >
                        Login
                    </button>
                </form>
            </div>
        </div>
    );
}

export default Login;