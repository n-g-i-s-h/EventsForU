
from rest_framework import serializers
from .models import Event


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
            'created_at',
            'updated_at',
        ]

        read_only_fields = [
            'id',
            'organizer',
            'created_at',
            'updated_at',
        ]
