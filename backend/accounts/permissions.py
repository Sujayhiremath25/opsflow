from rest_framework.permissions import BasePermission, SAFE_METHODS


def get_user_role(user):
    if user.is_superuser:
        return "ADMIN"

    profile = getattr(user, "profile", None)

    if profile:
        return profile.role

    return None


class IsAdminRole(BasePermission):

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and get_user_role(request.user) == "ADMIN"
        )


class ProjectRolePermission(BasePermission):

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False

        role = get_user_role(request.user)

        if role == "ADMIN":
            return True

        if request.method in SAFE_METHODS:
            return role in ["MANAGER", "EMPLOYEE"]

        if request.method in ["POST", "PUT", "PATCH"]:
            return role == "MANAGER"

        if request.method == "DELETE":
            return False

        return False

class IsAdminOrManagerReadOnly(BasePermission):
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False

        role = get_user_role(request.user)

        if request.method in ["GET", "HEAD", "OPTIONS"]:
            return role in ["ADMIN", "MANAGER"]

        return role == "ADMIN"