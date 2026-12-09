import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const navigate = useNavigate();

    async function handleLogin(event) {
        event.preventDefault();
        setError("");

        try {
            const response = await fetch(
                "http://127.0.0.1:8000/api/login/",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        email: email,
                        password: password,
                    }),
                }
            );

            const data = await response.json();

            if (response.ok) {
                console.log("Login successful!");
                console.log("Token:", data.token);

                localStorage.setItem("token", data.token);

                // Open the dashboard after successful login
                navigate("/dashboard");
            } else {
                setError(
                    data.detail ||
                    data.error ||
                    data.non_field_errors?.[0] ||
                    "Login failed. Please check your credentials."
                );

                console.log("Login failed:", data);
            }
        } catch (error) {
            console.error("Error connecting to Django:", error);
            setError("Cannot connect to Django. Please check the server.");
        }
    }

    return (
        <div className="row justify-content-center">
            <div className="col-md-6">
                <h2 className="mb-4">Login</h2>

                {error && (
                    <div className="alert alert-danger">
                        {error}
                    </div>
                )}

                <form onSubmit={handleLogin}>
                    <div className="mb-3">
                        <label className="form-label">
                            Email
                        </label>

                        <input
                            type="email"
                            className="form-control"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(event) =>
                                setEmail(event.target.value)
                            }
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <label className="form-label">
                            Password
                        </label>

                        <input
                            type="password"
                            className="form-control"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(event) =>
                                setPassword(event.target.value)
                            }
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                    >
                        Login
                    </button>
                </form>

                <p className="mt-3">
                    Don't have an account? <Link to="/register">Register</Link>
                </p>
            </div>
        </div>
    );
}

export default Login;

