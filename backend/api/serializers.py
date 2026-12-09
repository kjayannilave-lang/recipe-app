
from django.contrib.auth.models import User
from django.contrib.auth import authenticate

from rest_framework import serializers

from portal.models import Recipe, UserProfile


# Registration Serializer
class RegisterSerializer(serializers.Serializer):

    name = serializers.CharField()

    email = serializers.EmailField()

    password = serializers.CharField(
        write_only=True
    )

    def validate_email(self, value):

        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError(
                "A user with this email already exists."
            )

        return value

    def create(self, validated_data):

        user = User.objects.create_user(
            username=validated_data["email"],
            email=validated_data["email"],
            password=validated_data["password"],
            first_name=validated_data["name"]
        )

        return user


# Login Serializer
class LoginSerializer(serializers.Serializer):

    email = serializers.EmailField()

    password = serializers.CharField(
        write_only=True
    )

    def validate(self, data):

        user = authenticate(
            username=data["email"],
            password=data["password"]
        )

        if user is None:
            raise serializers.ValidationError(
                "Invalid email or password."
            )

        data["user"] = user

        return data


class RecipeSerializer(serializers.ModelSerializer):

    creator = serializers.CharField(
        source="user.first_name",
        read_only=True
    )

    is_owner = serializers.SerializerMethodField()

    def get_is_owner(self, obj):
        request = self.context.get("request")

        if request and request.user.is_authenticated:
            return obj.user_id == request.user.id

        return False

    class Meta:
        model = Recipe
        fields = [
            "id",
            "title",
            "creator",
            "ingredients",
            "steps",
            "cooking_time",
            "difficulty_level",
            "image",
            "view_count",
            "is_owner",
        ]


# Profile Serializer
class ProfileSerializer(serializers.ModelSerializer):

    email = serializers.EmailField(
        read_only=True
    )

    recipes = serializers.SerializerMethodField()
    profile_picture = serializers.ImageField(
        write_only=True,
        required=False
    )

    class Meta:

        model = User

        fields = [
            "first_name",
            "email",
            "recipes",
            "profile_picture",
        ]

    def update(self, instance, validated_data):

        profile_picture = validated_data.pop("profile_picture", None)
        user = super().update(instance, validated_data)

        if profile_picture is not None:
            profile, created = UserProfile.objects.get_or_create(user=user)
            profile.profile_picture = profile_picture
            profile.save(update_fields=["profile_picture"])

        return user

    def to_representation(self, instance):

        representation = super().to_representation(instance)

        try:
            image = instance.profile.profile_picture
        except UserProfile.DoesNotExist:
            image = None

        image_url = image.url if image else None
        request = self.context.get("request")

        if image_url and request:
            image_url = request.build_absolute_uri(image_url)

        representation["profile_picture"] = image_url

        return representation

    def get_recipes(self, user):

        recipes = Recipe.objects.filter(
            user=user
        )

        return RecipeSerializer(
            recipes,
            many=True,
            context=self.context
        ).data


# Change Password Serializer
class ChangePasswordSerializer(serializers.Serializer):

    old_password = serializers.CharField(
        write_only=True
    )

    new_password = serializers.CharField(
        write_only=True,
        min_length=8
    )

    def validate(self, data):
        user = self.context["request"].user

        if not user.check_password(data["old_password"]):
            raise serializers.ValidationError({
                "old_password": "Old password is incorrect."
            })

        if user.check_password(data["new_password"]):
            raise serializers.ValidationError({
                "new_password":
                    "New password must be different from the old password."
            })

        return data


