
from rest_framework import serializers
from .models import Registration


class RegistrationSerializer(serializers.ModelSerializer):

    class Meta:
        model = Registration

        fields = [
            'id',
            'event',
            'full_name',
            'email',
            'phone',
            'registration_status',
            'payment_status',
            'registered_at',
            'updated_at',
        ]

        read_only_fields = [
            'id',
            'registration_status',
            'payment_status',
            'registered_at',
            'updated_at',
        ]

   
def validate(self, attrs):
    event = attrs.get('event')

    from django.utils import timezone

    if not event.is_public:
        raise serializers.ValidationError(
            "This event is not publicly available."
        )

    if not event.registration_open:
        raise serializers.ValidationError(
            "Registration for this event is closed."
        )

    if (
        event.registration_deadline
        and timezone.now() > event.registration_deadline
    ):
        raise serializers.ValidationError(
            "The registration deadline has passed."
        )

    # Check event capacity
    if event.capacity is not None:
        active_registrations = event.registrations.filter(
            registration_status='registered'
        ).count()

        if active_registrations >= event.capacity:
            raise serializers.ValidationError(
                "This event has reached its registration capacity."
            )

    # Prevent duplicate registrations
    existing_registration = Registration.objects.filter(
        event=event,
        email__iexact=attrs.get('email'),
        registration_status='registered'
    ).exists()

    if existing_registration:
        raise serializers.ValidationError(
            "You are already registered for this event."
        )

    return attrs
