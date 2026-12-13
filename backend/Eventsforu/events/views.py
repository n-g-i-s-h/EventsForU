
from rest_framework import generics, permissions
from rest_framework.exceptions import NotFound, ValidationError

from .models import Event, Task, EventMember
from .serializers import EventSerializer, TaskSerializer, EventMemberSerializer


class EventListCreateView(generics.ListCreateAPIView):
    serializer_class = EventSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Event.objects.filter(
            organizer=self.request.user
        ).order_by('-created_at')

    def perform_create(self, serializer):
        serializer.save(organizer=self.request.user)


class EventDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = EventSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Event.objects.filter(organizer=self.request.user)


class TaskListCreateView(generics.ListCreateAPIView):
    serializer_class = TaskSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_event(self):
        try:
            return Event.objects.get(
                id=self.kwargs['event_id'],
                organizer=self.request.user
            )
        except Event.DoesNotExist:
            raise NotFound("Event not found.")

    def get_queryset(self):
        event = self.get_event()
        return Task.objects.filter(event=event).order_by('-created_at')

    def perform_create(self, serializer):
        event = self.get_event()
        serializer.save(event=event)


class TaskDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = TaskSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Task.objects.filter(
            event__organizer=self.request.user
        )


class EventMemberListCreateView(generics.ListCreateAPIView):
    serializer_class = EventMemberSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_event(self):
        try:
            return Event.objects.get(
                id=self.kwargs['event_id'],
                organizer=self.request.user
            )
        except Event.DoesNotExist:
            raise NotFound("Event not found.")

    def get_queryset(self):
        event = self.get_event()

        return EventMember.objects.filter(
            event=event
        ).select_related('user')

    def perform_create(self, serializer):
        event = self.get_event()
        user = serializer.validated_data['user']

        if EventMember.objects.filter(
            event=event,
            user=user
        ).exists():
            raise ValidationError(
                "This user is already a member of the event."
            )

        serializer.save(event=event)


class EventMemberDetailView(generics.RetrieveDestroyAPIView):
    serializer_class = EventMemberSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return EventMember.objects.filter(
            event__organizer=self.request.user
        ).select_related('user')


class PublicEventListView(generics.ListAPIView):
    serializer_class = EventSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        return Event.objects.filter(
            is_public=True
        ).order_by('-created_at')



class PublicEventDetailView(generics.RetrieveAPIView):
    serializer_class = EventSerializer
    permission_classes = [permissions.AllowAny]
    lookup_field = 'id'

    def get_queryset(self):
        return Event.objects.filter(is_public=True)

