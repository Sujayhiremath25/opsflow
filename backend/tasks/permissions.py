from rest_framework.permissions import BasePermission, SAFE_METHODS
from accounts.permissions import get_user_role


class TaskPermission(BasePermission):

    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False

        role = get_user_role(request.user)

        if request.method in SAFE_METHODS:
            return role in ["ADMIN", "MANAGER", "EMPLOYEE"]

        if role in ["ADMIN", "MANAGER"]:
            return True

        if role == "EMPLOYEE" and request.method == "PATCH":
            return True

        return False

    def has_object_permission(self, request, view, obj):
        role = get_user_role(request.user)

        if role in ["ADMIN", "MANAGER"]:
            return True

        if role == "EMPLOYEE":
            return obj.assigned_to_id == request.user.id

        return False