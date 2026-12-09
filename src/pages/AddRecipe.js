
import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function AddRecipe() {
    const navigate = useNavigate();

    const [title, setTitle] = useState("");
    const [ingredients, setIngredients] = useState("");
    const [steps, setSteps] = useState("");
    const [cookingTime, setCookingTime] = useState("");
    const [difficulty, setDifficulty] = useState("Easy");
    const [image, setImage] = useState(null);

    const [error, setError] = useState("");

    const token = localStorage.getItem("token");

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");

        if (!token) {
            setError("Please log in before submitting a recipe.");
            return;
        }

        const formData = new FormData();

        formData.append("title", title);
        formData.append("ingredients", ingredients);
        formData.append("steps", steps);
        formData.append("cooking_time", cookingTime);
        formData.append("difficulty_level", difficulty);

        if (image) {
            formData.append("image", image);
        }

        try {
            await axios.post(
                "http://127.0.0.1:8000/api/recipes/",
                formData,
                {
                    headers: {
                        Authorization: `Token ${token}`
                    }
                }
            );

            alert("Recipe added successfully!");
            navigate("/dashboard");

        } catch (err) {
            console.error(err);

            if (err.response?.status === 401) {
                setError(
                    "Your login session is invalid or expired. Please log in again before submitting."
                );
                return;
            }

            setError(
                err.response?.data
                    ? JSON.stringify(err.response.data)
                    : "Unable to add recipe. Please try again."
            );
        }
    }

    return (
        <div className="container py-4">

            <button
                className="btn btn-outline-secondary mb-3"
                onClick={() => navigate("/dashboard")}
            >
                ← Back to Dashboard
            </button>

            <div className="card shadow p-4 mx-auto"
                style={{ maxWidth: "700px" }}>

                <h2 className="mb-2">Add Your Recipe 🍲</h2>

                <p className="text-muted">
                    Share your favourite food with the community.
                </p>

                {error && (
                    <div className="alert alert-danger">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>

                    <div className="mb-3">
                        <label className="form-label">
                            Recipe Title
                        </label>

                        <input
                            type="text"
                            className="form-control"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <label className="form-label">
                            Ingredients
                        </label>

                        <textarea
                            className="form-control"
                            rows="4"
                            value={ingredients}
                            onChange={(e) => setIngredients(e.target.value)}
                            placeholder="Enter ingredients..."
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <label className="form-label">
                            Preparation Steps
                        </label>

                        <textarea
                            className="form-control"
                            rows="5"
                            value={steps}
                            onChange={(e) => setSteps(e.target.value)}
                            placeholder="Explain how to prepare..."
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <label className="form-label">
                            Cooking Time (minutes)
                        </label>

                        <input
                            type="number"
                            className="form-control"
                            min="1"
                            value={cookingTime}
                            onChange={(e) => setCookingTime(e.target.value)}
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <label className="form-label">
                            Difficulty
                        </label>

                        <select
                            className="form-select"
                            value={difficulty}
                            onChange={(e) => setDifficulty(e.target.value)}
                        >
                            <option value="Easy">Easy</option>
                            <option value="Medium">Medium</option>
                            <option value="Hard">Hard</option>
                        </select>
                    </div>

                    <div className="mb-4">
                        <label className="form-label">
                            Recipe Image
                        </label>

                        <input
                            type="file"
                            className="form-control"
                            accept="image/*"
                            required
                            onChange={(e) => setImage(e.target.files[0])}
                        />
                    </div>

                    <button
                        type="submit"
                        className="btn btn-success w-100"
                    >
                        Submit Recipe
                    </button>

                </form>
            </div>
        </div>
    );
}

export default AddRecipe;

