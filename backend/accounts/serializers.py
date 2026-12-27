from django.contrib.auth.models import User
from rest_framework import serializers

from .models import UserProfile


class RegisterSerializer(serializers.ModelSerializer):

    password = serializers.CharField(
        write_only=True,
        min_length=8
    )

    class Meta:
        model = User
        fields = ["id", "username", "email", "password"]

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError(
                "This email is already registered."
            )
        return value

    def create(self, validated_data):
        password = validated_data.pop("password")

        user = User.objects.create_user(
            password=password,
            **validated_data
        )

        UserProfile.objects.create(user=user)

        return user
    
class EmployeeSerializer(serializers.ModelSerializer):

    role = serializers.ChoiceField(
        choices=UserProfile.Role.choices,
        required=False,
        write_only=True
    )

    role_display = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "email",
            "is_active",
            "role",
            "role_display"
        ]

        read_only_fields = ["id", "role_display"]

    def get_role_display(self, obj):
        profile = getattr(obj, "profile", None)

        if profile:
            return profile.role

        return "ADMIN" if obj.is_superuser else "EMPLOYEE"

    def update(self, instance, validated_data):
        role = validated_data.pop("role", None)

        for field, value in validated_data.items():
            setattr(instance, field, value)

        instance.save()

        if role is not None:
            profile, created = UserProfile.objects.get_or_create(
                user=instance
            )

            profile.role = role
            profile.save()

        return instance