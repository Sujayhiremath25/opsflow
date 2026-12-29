from rest_framework import viewsets
from rest_framework.exceptions import PermissionDenied

from .models import Task
from .serializers import TaskSerializer
from .permissions import TaskPermission
from accounts.permissions import get_user_role


class TaskViewSet(viewsets.ModelViewSet):

    serializer_class = TaskSerializer
    permission_classes = [TaskPermission]

    def get_queryset(self):
        user = self.request.user
        role = get_user_role(user)

        queryset = Task.objects.select_related(
            "project",
            "assigned_to",
            "created_by"
        ).order_by("-created_at")

        if role == "EMPLOYEE":
            return queryset.filter(assigned_to=user)

        return queryset

    def perform_create(self, serializer):
        role = get_user_role(self.request.user)

        if role not in ["ADMIN", "MANAGER"]:
            raise PermissionDenied(
                "You cannot create tasks."
            )

        serializer.save(created_by=self.request.user)