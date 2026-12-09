
import { useEffect, useState } from "react";
import RecipeCard from "../components/RecipeCard";
import axios from "axios";

function RecipeList() {
    const [recipes, setRecipes] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Load all recipes when the page opens
    useEffect(() => {
        loadRecipes();
    }, []);

    // Fetch recipes from Django API
    const loadRecipes = async (keyword = "") => {
        try {
            setLoading(true);
            setError("");

            const response = await axios.get(
                "http://127.0.0.1:8000/api/recipes/",
                {
                    params: {
                        search: keyword
                    }
                }
            );

            // Support both a list and paginated API response
            const data = response.data;
            setRecipes(
                Array.isArray(data)
                    ? data
                    : Array.isArray(data.results)
                    ? data.results
                    : []
            );
        } catch (error) {
            console.error("Error loading recipes:", error);
            setError("Could not load recipes. Please check your Django server and API.");
        } finally {
            setLoading(false);
        }
    };

    // Handle search form submission
    const handleSearch = (event) => {
        event.preventDefault();
        loadRecipes(search);
    };

    return (
        <div>
            <h2 className="mb-4">Our Recipes</h2>

            <form
                className="d-flex mb-4"
                onSubmit={handleSearch}
            >
                <input
                    type="text"
                    className="form-control me-2"
                    placeholder="Search recipes"
                    value={search}
                    onChange={(event) =>
                        setSearch(event.target.value)
                    }
                />

                <button
                    type="submit"
                    className="btn btn-primary"
                >
                    Search
                </button>
            </form>

            {loading && <p>Loading recipes...</p>}

            {error && <p className="text-danger">{error}</p>}

            {!loading && !error && recipes.length === 0 && (
                <p>No recipes found.</p>
            )}

            {!loading && !error && recipes.length > 0 && (
                <div className="row">
                    {recipes.map((recipe) => (
                        <div
                            className="col-md-4 mb-4"
                            key={recipe.id}
                        >
                            <RecipeCard recipe={recipe} />
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default RecipeList;


