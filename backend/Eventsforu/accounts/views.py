from django.shortcuts import render

from rest_framework import generics
from rest_framework.permissions import AllowAny, IsAuthenticated

from .models import EventsForUUser
from .serializers import (
    UserRegistrationSerializer,
    UserProfileSerializer
)


class UserRegistrationView(generics.CreateAPIView):

    queryset = EventsForUUser.objects.all()

    serializer_class = UserRegistrationSerializer

    permission_classes = [AllowAny]


class UserProfileView(generics.RetrieveAPIView):

    serializer_class = UserProfileSerializer

    permission_classes = [IsAuthenticated]

    def get_object(self):
        return self.request.user