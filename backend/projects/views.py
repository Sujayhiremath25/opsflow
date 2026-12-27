from rest_framework import viewsets

from .models import Project
from .serializers import ProjectSerializer
from accounts.permissions import ProjectRolePermission


class ProjectViewSet(viewsets.ModelViewSet):

    queryset = Project.objects.all().order_by("-created_at")
    serializer_class = ProjectSerializer
    permission_classes = [ProjectRolePermission]