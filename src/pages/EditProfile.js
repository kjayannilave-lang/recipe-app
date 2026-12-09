import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const PROFILE_URL = "http://127.0.0.1:8000/api/profile/";

function EditProfile() {
    const navigate = useNavigate();
    const [firstName, setFirstName] = useState("");
    const [email, setEmail] = useState("");
    const [profilePicture, setProfilePicture] = useState("");
    const [pictureFile, setPictureFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const token = localStorage.getItem("token");

    useEffect(() => {
        if (!pictureFile) {
            setPreviewUrl("");
            return undefined;
        }

        const objectUrl = URL.createObjectURL(pictureFile);
        setPreviewUrl(objectUrl);

        return () => URL.revokeObjectURL(objectUrl);
    }, [pictureFile]);

    useEffect(() => {
        if (!token) {
            navigate("/login");
            return;
        }

        async function loadProfile() {
            try {
                const response = await axios.get(PROFILE_URL, {
                    headers: { Authorization: `Token ${token}` }
                });
                setFirstName(response.data.first_name || "");
                setEmail(response.data.email || "");
                setProfilePicture(response.data.profile_picture || "");
            } catch (requestError) {
                if (requestError.response?.status === 401) {
                    localStorage.removeItem("token");
                    navigate("/login");
                    return;
                }

                setError("Unable to load your profile. Please try again.");
            } finally {
                setLoading(false);
            }
        }

        loadProfile();
    }, [token, navigate]);

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");
        setMessage("");
        setSaving(true);

        try {
            const formData = new FormData();
            formData.append("first_name", firstName.trim());

            if (pictureFile) {
                formData.append("profile_picture", pictureFile);
            }

            const response = await axios.put(
                PROFILE_URL,
                formData,
                { headers: { Authorization: `Token ${token}` } }
            );
            setFirstName(response.data.first_name || firstName.trim());
            setProfilePicture(response.data.profile_picture || profilePicture);
            setPictureFile(null);
            setMessage("Profile updated successfully.");
        } catch (requestError) {
            if (requestError.response?.status === 401) {
                localStorage.removeItem("token");
                navigate("/login");
                return;
            }

            const detail = requestError.response?.data?.first_name?.[0];
            setError(detail || "Unable to save your profile. Please try again.");
        } finally {
            setSaving(false);
        }
    }

    return (
        <main className="container py-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h1>Edit Profile</h1>
                <button
                    className="btn btn-outline-secondary"
                    onClick={() => navigate("/dashboard")}
                >
                    Dashboard
                </button>
            </div>

            <section className="card p-4 mx-auto" style={{ maxWidth: "600px" }}>
                {loading && <p>Loading profile...</p>}
                {!loading && error && <div className="alert alert-danger">{error}</div>}
                {!loading && message && <div className="alert alert-success">{message}</div>}

                {!loading && !error && (
                    <form onSubmit={handleSubmit}>
                        <div className="mb-3">
                            <label className="form-label" htmlFor="profile-first-name">
                                First name
                            </label>
                            <input
                                id="profile-first-name"
                                className="form-control"
                                type="text"
                                value={firstName}
                                onChange={(event) => setFirstName(event.target.value)}
                                required
                            />
                        </div>

                        <div className="mb-3">
                            <label className="form-label" htmlFor="profile-email">
                                Email
                            </label>
                            <input
                                id="profile-email"
                                className="form-control"
                                type="email"
                                value={email}
                                readOnly
                            />
                        </div>

                        <div className="mb-3">
                            <label className="form-label" htmlFor="profile-picture">
                                Profile picture
                            </label>
                            <div className="mb-2">
                                {(previewUrl || profilePicture) ? (
                                    <img
                                        src={previewUrl || profilePicture}
                                        alt="Profile"
                                        width="112"
                                        height="112"
                                        style={{ objectFit: "cover", borderRadius: "50%" }}
                                    />
                                ) : (
                                    <div
                                        className="rounded-circle bg-light d-grid place-items-center"
                                        style={{ width: "112px", height: "112px", fontSize: "2rem" }}
                                    >
                                        {firstName.charAt(0).toUpperCase() || "?"}
                                    </div>
                                )}
                            </div>
                            <input
                                id="profile-picture"
                                className="form-control"
                                type="file"
                                accept="image/*"
                                onChange={(event) => setPictureFile(event.target.files?.[0] || null)}
                            />
                        </div>

                        <button className="btn btn-success" type="submit" disabled={saving}>
                            {saving ? "Saving..." : "Save Changes"}
                        </button>
                    </form>
                )}
            </section>
        </main>
    );
}

export default EditProfile;