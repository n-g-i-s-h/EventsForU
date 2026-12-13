from django.shortcuts import render

from rest_framework import generics, permissions
from .models import Registration
from .serializers import RegistrationSerializer


class PublicRegistrationView(generics.CreateAPIView):

    serializer_class = RegistrationSerializer
    permission_classes = [permissions.AllowAny]


class EventRegistrationListView(generics.ListAPIView):

    serializer_class = RegistrationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        event_id = self.kwargs['event_id']

        return Registration.objects.filter(
            event_id=event_id,
            event__organizer=self.request.user
        ).order_by('-registered_at')