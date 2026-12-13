
from django.contrib.auth import get_user_model
from rest_framework import serializers
from .models import Event, Task, EventMember

User = get_user_model()


class EventSerializer(serializers.ModelSerializer):

    class Meta:
        model = Event

        fields = [
            'id',
            'organizer',
            'title',
            'description',
            'date',
            'start_time',
            'end_time',
            'location',
            'status',
            'is_public',
            'registration_open',
            'capacity',
            'registration_deadline',
            'created_at',
            'updated_at',
        ]

        read_only_fields = [
            'id',
            'organizer',
            'created_at',
            'updated_at',
        ]


class TaskSerializer(serializers.ModelSerializer):
    class Meta:
        model = Task
        fields = [
            'id',
            'event',
            'title',
            'description',
            'due_date',
            'status',
            'priority',
            'created_at',
            'updated_at',
        ]

        read_only_fields = [
            'id',
            'event',
            'created_at',
            'updated_at',
            
        ]

class EventMemberSerializer(serializers.ModelSerializer):
    username = serializers.CharField(
        source='user.username',
        read_only=True
    )

    email = serializers.EmailField(
        source='user.email',
        read_only=True
    )

    user = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.all()
    )

    class Meta:
        model = EventMember
        fields = [
            'id',
            'event',
            'user',
            'username',
            'email',
            'role',
            'joined_at',
        ]

        read_only_fields = ['id', 'event', 'joined_at']