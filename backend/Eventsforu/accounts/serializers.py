from rest_framework import serializers
from .models import EventsForUUser


class UserRegistrationSerializer(serializers.ModelSerializer):

    password = serializers.CharField(
        write_only=True,
        min_length=8
    )

    class Meta:
        model = EventsForUUser

        fields = [
            'id',
            'username',
            'email',
            'first_name',
            'last_name',
            'password'
        ]

    def validate_email(self, value):
        if EventsForUUser.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError(
                "An account with this email already exists."
            )

        return value

    def create(self, validated_data):
        user = EventsForUUser.objects.create_user(
            **validated_data
        )

        return user


class UserProfileSerializer(serializers.ModelSerializer):

    class Meta:
        model = EventsForUUser

        fields = [
            'id',
            'username',
            'email',
            'first_name',
            'last_name',
            'date_joined'
        ]

        read_only_fields = fields