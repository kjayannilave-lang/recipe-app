
import { useState } from "react";

function RecipeCard({
    recipe,
    onView,
    onEdit,
    onDelete,
    showOwnerActions = false
}) {
    const [showMenu, setShowMenu] = useState(false);

    const imageUrl = recipe.image
        ? recipe.image.startsWith("http")
            ? recipe.image
            : `http://127.0.0.1:8000${recipe.image}`
        : "https://placehold.co/600x400?text=Recipe";

    const canManageRecipe =
        showOwnerActions && recipe.is_owner === true;

    function handleView() {
        setShowMenu(false);
        onView(recipe);
    }

    function handleEdit() {
        setShowMenu(false);
        onEdit(recipe);
    }
    


    function handleDelete() {
        setShowMenu(false);
        onDelete(recipe);
    }

    return (
        <div className="recipe-card">
            <div className="recipe-image-container">
                <img
                    src={imageUrl}
                    alt={recipe.title}
                    className="recipe-image"
                />

                <div className="recipe-menu">
                    <button
                        type="button"
                        className="menu-button"
                        onClick={() =>
                            setShowMenu((previous) => !previous)
                        }
                        aria-label="Recipe options"
                        aria-expanded={showMenu}
                    >
                        ⋮
                    </button>

                    {showMenu && (
                        <div className="dropdown-menu-custom">
                            <button
                                type="button"
                                onClick={handleView}
                            >
                                View Recipe
                            </button>

                            {canManageRecipe && (
                                <>
                                    <button
                                        type="button"
                                        onClick={handleEdit}
                                    >
                                        Edit Recipe
                                    </button>

                                    <button
                                        type="button"
                                        onClick={handleDelete}
                                    >
                                        Delete Recipe
                                    </button>
                                </>
                            )}
                        </div>
                    )}
                </div>
            </div>

            // Recipe content section
            //added a new div with className "recipe-content" to wrap the recipe details
            //add comments to explain the purpose of this section


            <div className="recipe-content">
                <h3>{recipe.title}</h3>

                {recipe.creator && (
                    <p>
                        <strong>Shared by:</strong>{" "}
                        {recipe.creator}
                    </p>
                )}

                <p>
                    <strong>Cooking Time:</strong>{" "}
                    {recipe.cooking_time} minutes
                </p>

                <div className="recipe-card-footer">
                    <span>
                        <span aria-hidden="true">◉</span>{" "}
                        {recipe.view_count ?? 0} views
                    </span>
                </div>
            </div>
        </div>
    );
}

export default RecipeCard;



