from rest_framework import serializers
from .models import TicketType


class TicketTypeSerializer(serializers.ModelSerializer):
    remaining_tickets = serializers.ReadOnlyField()

    class Meta:
        model = TicketType
        fields = [
            'id',
            'event',
            'name',
            'description',
            'price',
            'quantity_available',
            'quantity_sold',
            'remaining_tickets',
            'is_active',
            'created_at',
            'updated_at',
        ]

        read_only_fields = [
            'id',
            'quantity_sold',
            'remaining_tickets',
            'created_at',
            'updated_at',
        ]