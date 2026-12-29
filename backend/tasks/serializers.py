from rest_framework import serializers
from .models import Task
from accounts.permissions import get_user_role


class TaskSerializer(serializers.ModelSerializer):

    assigned_to_username = serializers.CharField(
        source="assigned_to.username",
        read_only=True
    )

    created_by_username = serializers.CharField(
        source="created_by.username",
        read_only=True
    )

    class Meta:
        model = Task

        fields = [
            "id",
            "title",
            "description",
            "project",
            "assigned_to",
            "assigned_to_username",
            "created_by",
            "created_by_username",
            "status",
            "priority",
            "due_date",
            "created_at",
            "updated_at"
        ]

        read_only_fields = [
            "id",
            "created_by",
            "created_at",
            "updated_at"
        ]

    def validate(self, data):
        request = self.context.get("request")

        if request and request.method == "PATCH":
            role = get_user_role(request.user)

            if role == "EMPLOYEE":
                allowed_fields = {"status"}

                submitted_fields = set(
                    request.data.keys()
                )

                if not submitted_fields.issubset(allowed_fields):
                    raise serializers.ValidationError(
                        "Employees can only update task status."
                    )

        return data

    def validate_assigned_to(self, user):
        if user and not user.is_active:
            raise serializers.ValidationError(
                "Cannot assign a task to an inactive user."
            )

        return user