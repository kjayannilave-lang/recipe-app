
import { useState } from "react";

function RecipeCard({
    recipe,
    onView,
    onEdit,
    onDelete
}) {
    const [showMenu, setShowMenu] = useState(false);

    return (
        <div className="recipe-card">

            <div className="recipe-image-container">

                <img
                    src={
                        recipe.image
                            ? recipe.image.startsWith("http")
                                ? recipe.image
                                : `http://127.0.0.1:8000${recipe.image}`
                            : "https://placehold.co/400x250?text=Recipe"
                    }
                    alt={recipe.title}
                    className="recipe-image"
                />

                <div className="recipe-menu">

                    <button
                        className="menu-button"
                        onClick={() =>
                            setShowMenu(!showMenu)
                        }
                    >
                        ⋮
                    </button>

                    {showMenu && (
                        <div className="dropdown-menu-custom">

                            {/* Everyone can view the recipe */}
                            <button
                                onClick={() => {
                                    setShowMenu(false);
                                    onView(recipe);
                                }}
                            >
                                View Recipe
                            </button>

                            {/* Only the owner can edit */}
                            {recipe.is_owner === true && (
                                <button
                                    onClick={() => {
                                        setShowMenu(false);
                                        onEdit(recipe);
                                    }}
                                >
                                    Edit Recipe
                                </button>
                            )}

                            {/* Only the owner can delete */}
                            {recipe.is_owner === true && (
                                <button
                                    onClick={() => {
                                        setShowMenu(false);
                                        onDelete(recipe);
                                    }}
                                >
                                    Delete Recipe
                                </button>
                            )}

                        </div>
                    )}

                </div>
            </div>

            <div className="recipe-content">

                <h3>{recipe.title}</h3>

                <p>
                    <strong>Cooking Time:</strong>{" "}
                    {recipe.cooking_time} minutes
                </p>

                <p>
                    <strong>Difficulty:</strong>{" "}
                    {recipe.difficulty_level || recipe.difficulty}
                </p>

            </div>

        </div>
    );
}

export default RecipeCard;

