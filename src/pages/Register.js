
import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function Register() {
    const [form, setForm] = useState({
        name: "",
        last_name: "",
        email: "",
        password: ""
    });

    const navigate = useNavigate();

    const handleChange = (event) => {
        setForm({
            ...form,
            [event.target.name]: event.target.value
        });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        try {
            const response = await axios.post(
                "http://127.0.0.1:8000/api/register/",
                {
                    name: form.name,
                    email: form.email,
                    password: form.password
                },
                {
                    headers: {
                        "Content-Type": "application/json"
                    }
                }
            );

            console.log(
                "Registration successful:",
                response.data
            );

            alert("Registration successful! Please login.");

            navigate("/login");

        } catch (error) {
            console.error(
                "Registration status:",
                error.response?.status
            );

            console.error(
                "Registration error details:",
                error.response?.data
            );

            const errorData = error.response?.data;

            let errorMessage;

            if (errorData && typeof errorData === "object") {
                errorMessage = Object.entries(errorData)
                    .map(([field, messages]) => {
                        const details = Array.isArray(messages)
                            ? messages.join(", ")
                            : typeof messages === "string"
                                ? messages
                                : JSON.stringify(messages);

                        return `${field}: ${details}`;
                    })
                    .join("\n");
            } else {
                errorMessage =
                    errorData || error.message ||
                    "Registration failed. Please try again.";
            }

            alert("Registration failed:\n" + errorMessage);
        }
    };

    return (
        <div className="row justify-content-center">
            <div className="col-md-7">
                <h2 className="mb-4">Create Account</h2>

                <form onSubmit={handleSubmit}>
                    <div className="form-row">
                        <div className="form-group col-md-6">
                            <label>First Name</label>
                            <input
                                type="text"
                                name="name"
                                className="form-control"
                                value={form.name}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group col-md-6">
                            <label>Last Name</label>
                            <input
                                type="text"
                                name="last_name"
                                className="form-control"
                                value={form.last_name}
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Email</label>
                        <input
                            type="email"
                            name="email"
                            className="form-control"
                            value={form.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Password</label>
                        <input
                            type="password"
                            name="password"
                            className="form-control"
                            value={form.password}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                    >
                        Register
                    </button>
                </form>
            </div>
        </div>
    );
}

export default Register;



