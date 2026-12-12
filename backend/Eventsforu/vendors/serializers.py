from rest_framework import serializers
from .models import Vendor, VendorBooking


class VendorSerializer(serializers.ModelSerializer):

    class Meta:
        model = Vendor

        fields = [
            'id',
            'name',
            'business_name',
            'email',
            'phone',
            'category',
            'description',
            'location',
            'website',
            'created_by',
            'created_at',
            'updated_at',
        ]

        read_only_fields = [
            'id',
            'created_by',
            'created_at',
            'updated_at',
        ]

class VendorBookingSerializer(serializers.ModelSerializer):

    class Meta:
        model = VendorBooking

        fields = [
            'id',
            'event',
            'vendor',
            'service_description',
            'agreed_amount',
            'booking_date',
            'status',
            'created_at',
            'updated_at',
        ]

        read_only_fields = [
            'id',
            'created_at',
            'updated_at',
        ]