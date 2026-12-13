from rest_framework import generics, permissions
from rest_framework.exceptions import PermissionDenied
from .models import TicketType
from .serializers import TicketTypeSerializer


class TicketTypeListCreateView(generics.ListCreateAPIView):
    serializer_class = TicketTypeSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return TicketType.objects.filter(
            event__organizer=self.request.user
        ).order_by('-created_at')

    def perform_create(self, serializer):
        event = serializer.validated_data['event']

        if event.organizer != self.request.user:
            raise PermissionDenied(
                "You can only create tickets for your own events."
            )

        serializer.save()


class TicketTypeDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = TicketTypeSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return TicketType.objects.filter(
            event__organizer=self.request.user
        )