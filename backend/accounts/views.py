from rest_framework import generics , viewsets
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from django.contrib.auth.models import User

from .permissions import IsAdminRole , IsAdminOrManagerReadOnly
from .serializers import RegisterSerializer,EmployeeSerializer

# creates an employee account.
class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]

# returns the details of the authenticated user
class CurrentUserView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):
        profile = getattr(request.user, "profile", None)

        role = (
            profile.role
            if profile
            else "ADMIN" if request.user.is_superuser
            else "EMPLOYEE"
        )

        return Response({
            "id": request.user.id,
            "username": request.user.username,
            "email": request.user.email,
            "role": role
        })
        
class EmployeeViewSet(viewsets.ModelViewSet):

    queryset = User.objects.select_related(
        "profile"
    ).order_by("username")

    serializer_class = EmployeeSerializer
    permission_classes = [IsAdminOrManagerReadOnly]

    http_method_names = [
        "get",
        "patch",
        "head",
        "options"
    ]