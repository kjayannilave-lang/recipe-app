import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const API_URL = "http://127.0.0.1:8000/api/recipes/";

function MyProfile() {
	const navigate = useNavigate();
	const [recipes, setRecipes] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");
	const token = localStorage.getItem("token");

	useEffect(() => {
		if (!token) {
			navigate("/login");
			return;
		}

		async function loadMyRecipes() {
			try {
				const response = await axios.get(API_URL, {
					headers: {
						Authorization: `Token ${token}`
					}
				});
				const data = Array.isArray(response.data)
					? response.data
					: response.data.results || [];

				setRecipes(data.filter((recipe) => recipe.is_owner));
			} catch (requestError) {
				if (requestError.response?.status === 401) {
					localStorage.removeItem("token");
					navigate("/login");
					return;
				}

				setError("Unable to load your recipes. Please try again.");
			} finally {
				setLoading(false);
			}
		}

		loadMyRecipes();
	}, [token, navigate]);

	return (
		<main className="container py-4">
			<div className="d-flex justify-content-between align-items-center mb-4">
				<div>
					<h1>My Recipes</h1>
					<p className="text-muted mb-0">Recipes you have shared.</p>
				</div>
				<div className="d-flex gap-2">
					<button
						className="btn btn-outline-secondary"
						onClick={() => navigate("/dashboard")}
					>
						Dashboard
					</button>
					<button
						className="btn btn-success"
						onClick={() => navigate("/add-recipe")}
					>
						Add Recipe
					</button>
				</div>
			</div>

			{loading && <p>Loading your recipes...</p>}
			{error && <p className="text-danger">{error}</p>}

			{!loading && !error && recipes.length === 0 && (
				<div className="text-center py-5">
					<h2>No recipes yet</h2>
					<p className="text-muted">Your recipes will appear here after you add one.</p>
					<button
						className="btn btn-success"
						onClick={() => navigate("/add-recipe")}
					>
						Add Your First Recipe
					</button>
				</div>
			)}

			<div className="row g-3">
				{!loading && !error && recipes.map((recipe) => (
					<article className="col-md-6 col-lg-4" key={recipe.id}>
						<div className="card h-100">
							{recipe.image && (
								<img
									src={recipe.image.startsWith("http")
										? recipe.image
										: `http://127.0.0.1:8000${recipe.image}`}
									className="card-img-top"
									alt={recipe.title}
									style={{ height: "200px", objectFit: "cover" }}
								/>
							)}
							<div className="card-body">
								<h2 className="h5 card-title">{recipe.title}</h2>
								<p className="text-muted">
									◉ {recipe.view_count ?? 0} views · ◷ {recipe.cooking_time ?? "—"}
									{recipe.cooking_time != null ? " min" : ""}
								</p>
								<p className="text-muted">
									Difficulty: {recipe.difficulty_level || "—"}
								</p>
								<h3 className="h6">Ingredients</h3>
								<p style={{ whiteSpace: "pre-line" }}>{recipe.ingredients}</p>
								<h3 className="h6">Preparation</h3>
								<p style={{ whiteSpace: "pre-line" }}>{recipe.steps}</p>
							</div>
						</div>
					</article>
				))}
			</div>
		</main>
	);
}

export default MyProfile;
