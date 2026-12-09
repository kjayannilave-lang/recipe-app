
from rest_framework import status
from rest_framework.decorators import (
    api_view,
    permission_classes,
)
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.authtoken.models import Token

from django.shortcuts import get_object_or_404
from django.db.models import Q

from portal.models import Recipe

from .serializers import (
    RegisterSerializer,
    LoginSerializer,
    RecipeSerializer,
    ProfileSerializer,
    ChangePasswordSerializer,
)


# REGISTER API
@api_view(["POST"])
def register(request):

    serializer = RegisterSerializer(
        data=request.data
    )

    if serializer.is_valid():

        serializer.save()

        return Response(
            {
                "message": "Registration successful."
            },
            status=status.HTTP_201_CREATED
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )


# LOGIN API
@api_view(["POST"])
def login(request):

    serializer = LoginSerializer(
        data=request.data
    )

    if not serializer.is_valid():

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    user = serializer.validated_data["user"]

    token, created = Token.objects.get_or_create(
        user=user
    )

    return Response(
        {
            "token": token.key
        },
        status=status.HTTP_200_OK
    )


# LOGOUT API
@api_view(["POST"])
@permission_classes([IsAuthenticated])
def logout(request):

    if request.auth:
        request.auth.delete()

    return Response(
        {
            "message": "Logout successful."
        },
        status=status.HTTP_200_OK
    )


# VIEW ALL RECIPES AND CREATE A RECIPE
@api_view(["GET", "POST"])
def recipe_list(request):

    # GET: Display all recipes
    if request.method == "GET":

        recipes = Recipe.objects.all()

        search = request.GET.get(
            "search",
            ""
        )

        if search:
            recipes = recipes.filter(
                Q(title__icontains=search) |
                Q(ingredients__icontains=search)
            )

        # Pass request so the serializer can calculate is_owner
        serializer = RecipeSerializer(
            recipes,
            many=True,
            context={
                "request": request
            }
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )

    # POST: Create a recipe
    if not request.user.is_authenticated:
        return Response(
            {
                "detail":
                    "Authentication credentials were not provided."
            },
            status=status.HTTP_401_UNAUTHORIZED
        )

    serializer = RecipeSerializer(
        data=request.data,
        context={
            "request": request
        }
    )

    serializer.is_valid(
        raise_exception=True
    )

    # Assign the logged-in user as the recipe owner
    recipe = serializer.save(
        user=request.user
    )

    return Response(
        RecipeSerializer(
            recipe,
            context={
                "request": request
            }
        ).data,
        status=status.HTTP_201_CREATED
    )



@api_view(['GET', 'PUT', 'DELETE'])
def recipe_detail(request, id):

    recipe = get_object_or_404(Recipe, id=id)

    # VIEW RECIPE
    if request.method == 'GET':

        recipe.view_count += 1
        recipe.save(update_fields=['view_count'])

        serializer = RecipeSerializer(
            recipe,
            context={'request': request}
        )

        return Response(serializer.data)

    # EDIT RECIPE
    elif request.method == 'PUT':

        # Check whether the user is logged in
        if not request.user.is_authenticated:
            return Response(
                {'error': 'Please log in first.'},
                status=status.HTTP_401_UNAUTHORIZED
            )

        # Only the recipe owner can edit their recipe
        if recipe.user != request.user:
            return Response(
                {'error': 'You can only edit your own recipes.'},
                status=status.HTTP_403_FORBIDDEN
            )

        # Pass the existing recipe and new data to the serializer
        serializer = RecipeSerializer(
            recipe,
            data=request.data,
            partial=True,
            context={'request': request}
        )

        # Validate the new data
        serializer.is_valid(raise_exception=True)

        # Save the updated recipe
        serializer.save()

        return Response(serializer.data, status=status.HTTP_200_OK)

    # DELETE RECIPE
    elif request.method == 'DELETE':

        if not request.user.is_authenticated:
            return Response(
                {'error': 'Please log in first.'},
                status=status.HTTP_401_UNAUTHORIZED
            )

        if recipe.user != request.user:
            return Response(
                {'error': 'You can only delete your own recipes.'},
                status=status.HTTP_403_FORBIDDEN
            )

        recipe.delete()

        return Response(
            {'message': 'Recipe deleted successfully.'},
            status=status.HTTP_200_OK
        )



# VIEW AND UPDATE PROFILE
@api_view(["GET", "PUT"])
@permission_classes([IsAuthenticated])
def profile(request):

    user = request.user

    if request.method == "GET":

        serializer = ProfileSerializer(
            user,
            context={
                "request": request
            }
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )

    if request.method == "PUT":

        serializer = ProfileSerializer(
            user,
            data=request.data,
            context={
                "request": request
            }
        )

        if not serializer.is_valid():
            return Response(
                serializer.errors,
                status=status.HTTP_400_BAD_REQUEST
            )

        serializer.save()

        return Response(
            {
                **serializer.data,
                "message": "Profile updated successfully."
            },
            status=status.HTTP_200_OK
        )


# CHANGE PASSWORD
@api_view(["PUT"])
@permission_classes([IsAuthenticated])
def change_password(request):

    serializer = ChangePasswordSerializer(
        data=request.data,
        context={
            "request": request
        }
    )

    if not serializer.is_valid():
        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    user = request.user

    user.set_password(
        serializer.validated_data["new_password"]
    )

    user.save()

    return Response(
        {
            "message":
                "Password updated successfully."
        },
        status=status.HTTP_200_OK
    )


