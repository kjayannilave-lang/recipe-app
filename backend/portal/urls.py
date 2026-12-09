
from django.urls import path
from django.shortcuts import redirect
from . import views

urlpatterns = [

    # Homepage redirects to Admin Login
    path('', lambda request: redirect('admin_login')),

    # Admin Login
    path('admin-login/', views.admin_login, name='admin_login'),

    # Admin Logout
    path('admin-logout/', views.admin_logout, name='admin_logout'),

    # Admin Dashboard
    path('dashboard/', views.dashboard, name='dashboard'),

    # All Recipes
    path('recipes/', views.recipes, name='recipes'),

    # Single Recipe Details
    path('recipes/<int:recipe_id>/', views.recipe_details, name='recipe_details'),

    # Reports
    path('reports/', views.reports, name='reports'),

    # All Users
    path('users/', views.users, name='users'),

    # Block User
    path('users/<str:username>/block/', views.block_user, name='block_user'),

    # Unblock User
    path('users/<str:username>/unblock/', views.unblock_user, name='unblock_user'),

    # Single User Profile
    path('users/<str:username>/', views.user_profile, name='user_profile'),
]






