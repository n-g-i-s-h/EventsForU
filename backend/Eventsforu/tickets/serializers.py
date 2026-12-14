
from django.db import transaction
from django.utils import timezone
from rest_framework import serializers

from .models import TicketType, TicketPurchase
from registrations.models import Registration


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



class TicketPurchaseSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=200, write_only=True)
    email = serializers.EmailField(write_only=True)
    phone = serializers.CharField(max_length=20, write_only=True)
    ticket_type = serializers.IntegerField(write_only=True)
    quantity = serializers.IntegerField(min_value=1, write_only=True)

    id = serializers.IntegerField(read_only=True)
    unit_price = serializers.DecimalField(
        max_digits=10, decimal_places=2, read_only=True
    )
    total_amount = serializers.DecimalField(
        max_digits=10, decimal_places=2, read_only=True
    )
    payment_status = serializers.CharField(read_only=True)

    def validate(self, attrs):
        try:
            ticket = TicketType.objects.get(
                id=attrs['ticket_type'],
                is_active=True,
                event__is_public=True,
                event__registration_open=True
            )
        except TicketType.DoesNotExist:
            raise serializers.ValidationError(
                "This ticket is unavailable."
            )

        attrs['ticket'] = ticket

        if ticket.event.registration_deadline:
            if timezone.now() > ticket.event.registration_deadline:
                raise serializers.ValidationError(
                    "Ticket sales have closed."
                )

        return attrs

    def create(self, validated_data):
        with transaction.atomic():
            ticket = TicketType.objects.select_for_update().get(
                id=validated_data['ticket'].id
            )

            quantity = validated_data['quantity']

            remaining = ticket.quantity_available - ticket.quantity_sold

            if not ticket.is_active:
                raise serializers.ValidationError(
                    "This ticket is no longer available."
                )

            if quantity > remaining:
                raise serializers.ValidationError(
                    f"Only {remaining} tickets remain available."
                )

            registration = Registration.objects.create(
                event=ticket.event,
                full_name=validated_data['full_name'],
                email=validated_data['email'],
                phone=validated_data['phone']
            )

            unit_price = ticket.price
            total_amount = unit_price * quantity

            purchase = TicketPurchase.objects.create(
                registration=registration,
                ticket_type=ticket,
                quantity=quantity,
                unit_price=unit_price,
                total_amount=total_amount
            )

            ticket.quantity_sold += quantity
            ticket.save(update_fields=['quantity_sold'])

            return purchase

    def to_representation(self, instance):
        return {
            'id': instance.id,
            'full_name': instance.registration.full_name,
            'email': instance.registration.email,
            'phone': instance.registration.phone,
            'ticket_type': instance.ticket_type.name,
            'quantity': instance.quantity,
            'unit_price': instance.unit_price,
            'total_amount': instance.total_amount,
            'payment_status': instance.payment_status,
        }
