from rest_framework import generics, permissions
from rest_framework.exceptions import PermissionDenied
from .models import TicketType
from .serializers import TicketTypeSerializer, TicketPurchaseSerializer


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

class PublicTicketTypeListView(generics.ListAPIView):
    serializer_class = TicketTypeSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        event_id = self.kwargs['event_id']

        return TicketType.objects.filter(
            event_id=event_id,
            event__is_public=True,
            event__registration_open=True,
            is_active=True
        ).order_by('price')


class PublicTicketPurchaseView(generics.CreateAPIView):
    serializer_class = TicketPurchaseSerializer
    permission_classes = [permissions.AllowAny]