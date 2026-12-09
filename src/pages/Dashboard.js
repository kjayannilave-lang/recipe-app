
import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./Dashboard.css";

const API_URL = "http://127.0.0.1:8000/api/recipes/";
const PROFILE_URL = "http://127.0.0.1:8000/api/profile/";

function Dashboard() {
    const navigate = useNavigate();

    const [recipes, setRecipes] = useState([]);
    const [profile, setProfile] = useState({});
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [reloadKey, setReloadKey] = useState(0);

    const token = localStorage.getItem("token");

    useEffect(() => {
        async function loadDashboard() {
            setLoading(true);
            setError("");

            try {
                const headers = {
                    Authorization: `Token ${token}`
                };

                const [recipeResponse, profileResponse] =
                    await Promise.all([
                        axios.get(API_URL, { headers }),
                        axios.get(PROFILE_URL, { headers }).catch(() => ({
                            data: {}
                        }))
                    ]);

                const recipeData = recipeResponse.data;

                setRecipes(
                    Array.isArray(recipeData)
                        ? recipeData
                        : recipeData.results || []
                );

                setProfile(profileResponse.data || {});
            } catch (err) {
                console.error("Dashboard loading error:", err);

                setError(
                    "Unable to load recipes. Please check that Django is running."
                );
            } finally {
                setLoading(false);
            }
        }

        if (!token) {
            navigate("/login");
            return;
        }

        loadDashboard();
    }, [token, navigate, reloadKey]);

    function logout() {
        localStorage.removeItem("token");
        navigate("/login");
    }

    function openRecipe(recipe) {
        // Show complete recipe details in a modal.
        setSelectedRecipe(recipe);
    }

    const [selectedRecipe, setSelectedRecipe] = useState(null);

    function getImage(recipe) {
        if (recipe.image) {
            return recipe.image.startsWith("http")
                ? recipe.image
                : `http://127.0.0.1:8000${recipe.image}`;
        }

        return "";
    }

    const filteredRecipes = recipes.filter((recipe) => {
        const query = search.toLowerCase();

        return (
            (recipe.title || "").toLowerCase().includes(query) ||
            (recipe.ingredients || "").toLowerCase().includes(query)
        );
    });

    const username =
        profile.username ||
        profile.name ||
        profile.first_name ||
        "Food Lover";

    return (
        <div className="recipe-app">

            {/* Sidebar */}
            <aside className="sidebar">
                <div className="brand">
                    <span className="brand-icon">♨</span>
                    <div>
                        <h2>Recipe</h2>
                        <span>Sharing Platform</span>
                    </div>
                </div>

                <nav className="side-nav">
                    <button
                        className="nav-item active"
                        onClick={() => navigate("/dashboard")}
                    >
                        <span>⌂</span> Dashboard
                    </button>

                    <button
                        className="nav-item"
                        onClick={() => navigate("/my-recipes")}
                    >
                        <span>▤</span> My Recipes
                    </button>

                    <button
                        className="nav-item"
                        onClick={() => navigate("/profile")}
                    >
                        <span>♙</span> Profile
                    </button>

                    <button className="nav-item" onClick={logout}>
                        <span>⇥</span> Logout
                    </button>
                </nav>

                <div className="sidebar-footer">
                    <div className="chef-icon">♨</div>
                    <h3>Cook · Share · Enjoy</h3>
                    <p>Good food brings people together.</p>
                    <span>♥</span>
                </div>
            </aside>

            {/* Main content */}
            <main className="main-content">

                <header className="topbar">
                    <div className="search-box">
                        <span>⌕</span>
                        <input
                            type="text"
                            placeholder="Search recipes or ingredients..."
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                        />
                        {search && (
                            <button onClick={() => setSearch("")}>
                                ✕
                            </button>
                        )}
                    </div>

                    <div className="top-profile">
                        <div className="top-avatar">
                            {profile.profile_picture ? (
                                <img
                                    src={profile.profile_picture}
                                    alt={`${username} profile`}
                                    style={{
                                        width: "100%",
                                        height: "100%",
                                        objectFit: "cover",
                                        borderRadius: "50%"
                                    }}
                                />
                            ) : (
                                username.charAt(0).toUpperCase()
                            )}
                        </div>
                        <div>
                            <strong>{username}</strong>
                            <small>Welcome back!</small>
                        </div>
                    </div>
                </header>

                {/* Welcome banner */}
                <section className="hero-banner">
                    <div className="hero-content">
                        <span className="hero-tag">
                            YOUR FOOD, YOUR STORY
                        </span>

                        <h1>
                            Discover Delicious
                            <br />
                            Recipes!
                        </h1>

                        <p>
                            Explore new flavours, share your creations,
                            <br className="desktop-break" />
                            and find your next favourite meal.
                        </p>

                       <button
    className="hero-button"
   onClick={() => navigate("/add-recipe")}
>
    + Add Your Recipe
</button>
                    </div>

                    <div className="hero-decoration">
                        <span>✦</span>
                        <span>♡</span>
                        <span>✿</span>
                    </div>
                </section>

                {/* Recipe section */}
                <section className="recipes-section">
                    <div className="section-heading">
                        <div>
                            <span className="section-eyebrow">
                                MADE WITH LOVE
                            </span>
                            <h2>Explore All Recipes <span>✦</span></h2>
                            <p>
                                Find something delicious to make today.
                            </p>
                        </div>

                        <span className="recipe-count">
                            {filteredRecipes.length} recipes
                        </span>
                    </div>

                    {loading && (
                        <div className="status-message">
                            <span className="loading-spinner"></span>
                            <p>Preparing something delicious...</p>
                        </div>
                    )}

                    {!loading && error && (
                        <div className="status-message error-message">
                            <p>{error}</p>
                            <button
                                className="primary-button"
                                onClick={() => setReloadKey((key) => key + 1)}
                            >
                                Try Again
                            </button>
                        </div>
                    )}

                    {!loading && !error && filteredRecipes.length === 0 && (
                        <div className="empty-state">
                            <div>🥗</div>
                            <h3>
                                {search
                                    ? "No recipes found"
                                    : "Your recipe collection starts here"}
                            </h3>
                            <p>
                                {search
                                    ? "Try another recipe name or ingredient."
                                    : "Be the first to share a delicious recipe with the community."}
                            </p>
                            {search && (
                                <button
                                    className="primary-button"
                                    onClick={() => setSearch("")}
                                >
                                    Show all recipes
                                </button>
                            )}
                        </div>
                    )}

                    <div className="recipe-grid">
                        {!loading &&
                            !error &&
                            filteredRecipes.map((recipe) => (
                                <article
                                    className="recipe-card"
                                    key={recipe.id}
                                >
                                    <div className="recipe-image">
                                        {getImage(recipe) ? (
                                            <img
                                                src={getImage(recipe)}
                                                alt={recipe.title}
                                                onError={(event) => {
                                                    event.currentTarget.style.display =
                                                        "none";
                                                }}
                                            />
                                        ) : (
                                            <div className="image-placeholder">
                                                <span>♨</span>
                                                <small>Made with love</small>
                                            </div>
                                        )}

                                        <span className="image-label">
                                            {recipe.difficulty || "Homemade"}
                                        </span>
                                    </div>

                                    <div className="recipe-info">
                                        <div className="recipe-author">
                                            <span className="author-avatar">
                                                {(
                                                    recipe.author_name ||
                                                    recipe.username ||
                                                    recipe.user_name ||
                                                    "C"
                                                ).charAt(0).toUpperCase()}
                                            </span>

                                            <span>
                                                {recipe.author_name ||
                                                    recipe.username ||
                                                    recipe.user_name ||
                                                    "Community Chef"}
                                            </span>
                                        </div>

                                        <h3 title={recipe.title}>
                                            {recipe.title}
                                        </h3>

                                        <div className="recipe-meta">
                                            <span>
                                                ◉ {recipe.view_count ?? 0} views
                                            </span>
                                            <span>
                                                ◷ {recipe.cooking_time ?? "—"}
                                                {recipe.cooking_time != null
                                                    ? " min"
                                                    : ""}
                                            </span>
                                        </div>

                                        <button
                                            className="view-recipe-button"
                                            onClick={() =>
                                                openRecipe(recipe)
                                            }
                                        >
                                            View Recipe <span>→</span>
                                        </button>
                                    </div>
                                </article>
                            ))}
                    </div>
                </section>

                <footer className="dashboard-footer">
                    Made with <span>♥</span> for food lovers everywhere.
                </footer>
            </main>

            {/* Profile sidebar */}
            <aside className="right-sidebar">
                <div className="welcome-card">
                    <span>HELLO, CHEF!</span>
                    <h3>Welcome back, {username} 👋</h3>
                    <p>What delicious thing will you make today?</p>
                    <div className="welcome-decoration">✿</div>
                </div>

                <div className="profile-card">
                    <h3>Your Profile</h3>

                    <div className="large-avatar">
                        {profile.profile_picture ? (
                            <img
                                src={profile.profile_picture}
                                alt={`${username} profile`}
                                style={{
                                    width: "100%",
                                    height: "100%",
                                    objectFit: "cover",
                                    borderRadius: "50%"
                                }}
                            />
                        ) : (
                            username.charAt(0).toUpperCase()
                        )}
                    </div>

                    <h4>{username}</h4>
                    <p className="profile-subtitle">
                        Community Food Lover
                    </p>

                    <div className="profile-stats">
                        <div>
                            <strong>
                                {recipes.filter((recipe) => {
                                    const owner =
                                        recipe.owner_username ||
                                        recipe.author_username ||
                                        recipe.username;

                                    return owner && owner === username;
                                }).length}
                            </strong>
                            <span>My Recipes*</span>
                        </div>

                        <div>
                            <strong>
                                {recipes.reduce(
                                    (total, recipe) =>
                                        total +
                                        Number(recipe.view_count || 0),
                                    0
                                )}
                            </strong>
                            <span>Total Views</span>
                        </div>
                    </div>

                    <button
                        className="profile-button"
                        onClick={() => navigate("/profile")}
                    >
                        ✎ Edit Profile
                    </button>
                    <small className="stats-note">
                        *Based on available recipe owner data.
                    </small>
                </div>

                <div className="quick-links-card">
                    <h3>Quick Links</h3>

                    <button onClick={() => navigate("/my-recipes")}>
                        <span>▤</span> My Recipes
                    </button>

                    <button onClick={() => navigate("/profile")}>
                        <span>⚙</span> Profile Settings
                    </button>

                    <button onClick={logout}>
                        <span>⇥</span> Sign Out
                    </button>
                </div>

                <div className="mood-card">
                    <span className="mood-heart">♡</span>
                    <p>Good Food</p>
                    <h3>Good Mood!</h3>
                    <span className="mood-caption">
                        A little love in every bite.
                    </span>
                </div>
            </aside>

            {/* Recipe details popup */}
            {selectedRecipe && (
                <div
                    className="modal-backdrop"
                    onClick={() => setSelectedRecipe(null)}
                >
                    <div
                        className="recipe-modal"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <button
                            className="modal-close"
                            onClick={() => setSelectedRecipe(null)}
                            aria-label="Close recipe"
                        >
                            ×
                        </button>

                        {getImage(selectedRecipe) && (
                            <img
                                className="modal-recipe-image"
                                src={getImage(selectedRecipe)}
                                alt={selectedRecipe.title}
                            />
                        )}

                        <span className="section-eyebrow">
                            COMMUNITY RECIPE
                        </span>
                        <h2>{selectedRecipe.title}</h2>

                        <div className="modal-meta">
                            <span>
                                ◷ {selectedRecipe.cooking_time ?? "—"}
                                {selectedRecipe.cooking_time != null
                                    ? " minutes"
                                    : ""}
                            </span>
                            <span>
                                ◉ {selectedRecipe.view_count ?? 0} views
                            </span>
                        </div>

                        <h3>Ingredients</h3>
                        <p className="recipe-detail-text">
                            {selectedRecipe.ingredients ||
                                "No ingredients provided."}
                        </p>

                        <h3>Preparation Steps</h3>
                        <p className="recipe-detail-text">
                            {selectedRecipe.steps ||
                                "No preparation steps provided."}
                        </p>

                        <button
                            className="primary-button modal-done"
                            onClick={() => setSelectedRecipe(null)}
                        >
                            Done
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Dashboard;

