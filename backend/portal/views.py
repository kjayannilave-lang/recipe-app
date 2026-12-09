
from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth import (
    authenticate,
    login,
    logout,
    get_user_model,
)
from django.contrib.auth.decorators import login_required, user_passes_test
from django.views.decorators.http import require_POST

from .models import Recipe


# Get the Django user model
User = get_user_model()


# Check whether the user is an administrator
def is_admin(user):
    return user.is_authenticated and user.is_superuser


# 1. Admin Login
def admin_login(request):

    # If admin is already logged in, go to dashboard
    if request.user.is_authenticated and request.user.is_superuser:
        return redirect("dashboard")

    if request.method == "POST":

        email = request.POST.get("email", "").strip()
        password = request.POST.get("password", "")

        user = authenticate(
            request,
            username=email,
            password=password
        )

        if user is not None and user.is_superuser:
            login(request, user)
            return redirect("dashboard")

        return render(
            request,
            "portal/admin_login.html",
            {
                "error": "Invalid admin email or password."
            }
        )

    return render(request, "portal/admin_login.html")


# 2. Admin Dashboard
@login_required
@user_passes_test(is_admin, login_url="admin_login")
def dashboard(request):

    recipes = Recipe.objects.select_related(
        "user"
    ).order_by("-created_at")

    return render(
        request,
        "portal/dashboard.html",
        {
            "recipes": recipes
        }
    )


# 3. Show All Recipes
@login_required
@user_passes_test(is_admin, login_url="admin_login")
def recipes(request):

    recipe_list = Recipe.objects.select_related(
        "user"
    ).order_by("-created_at")

    return render(
        request,
        "portal/recipes.html",
        {
            "recipes": recipe_list
        }
    )


# 4. Show One Recipe in an HTML Page
@login_required
@user_passes_test(is_admin, login_url="admin_login")
def recipe_details(request, recipe_id):

    recipe = get_object_or_404(
        Recipe.objects.select_related("user"),
        id=recipe_id
    )

    return render(
        request,
        "portal/recipe_detail.html",
        {
            "recipe": recipe
        }
    )


# 5. Show All Users
@login_required
@user_passes_test(is_admin, login_url="admin_login")
def users(request):

    user_list = User.objects.filter(
        is_superuser=False
    ).order_by("username")

    return render(
        request,
        "portal/users.html",
        {
            "users": user_list
        }
    )


# 6. Show One User Profile
@login_required
@user_passes_test(is_admin, login_url="admin_login")
def user_profile(request, username):

    selected_user = get_object_or_404(
        User,
        username=username,
        is_superuser=False
    )

    user_recipes = Recipe.objects.filter(
        user=selected_user
    ).order_by("-created_at")

    return render(
        request,
        "portal/user_profile.html",
        {
            "selected_user": selected_user,
            "user_recipes": user_recipes
        }
    )


# 7. Block a User
@login_required
@user_passes_test(is_admin, login_url="admin_login")
@require_POST
def block_user(request, username):

    selected_user = get_object_or_404(
        User,
        username=username,
        is_superuser=False
    )

    selected_user.is_active = False

    selected_user.save(
        update_fields=["is_active"]
    )

    return redirect(
        "user_profile",
        username=selected_user.username
    )


# 8. Unblock a User
@login_required
@user_passes_test(is_admin, login_url="admin_login")
@require_POST
def unblock_user(request, username):

    selected_user = get_object_or_404(
        User,
        username=username,
        is_superuser=False
    )

    selected_user.is_active = True

    selected_user.save(
        update_fields=["is_active"]
    )

    return redirect(
        "user_profile",
        username=selected_user.username
    )


# 9. Reports: Recipe Views and User Status
@login_required
@user_passes_test(is_admin, login_url="admin_login")
def reports(request):

    # Most viewed recipes first
    recipes = Recipe.objects.select_related(
        "user"
    ).order_by("-view_count")

    # Registered users, excluding superusers
    users = User.objects.filter(
        is_superuser=False
    ).order_by("username")

    return render(
        request,
        "portal/reports.html",
        {
            "recipes": recipes,
            "users": users
        }
    )


# 10. Admin Logout
@login_required
@user_passes_test(is_admin, login_url="admin_login")
@require_POST
def admin_logout(request):

    logout(request)

    return redirect("admin_login")




