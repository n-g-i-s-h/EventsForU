from django.contrib import admin
from .models import Vendor, VendorBooking


@admin.register(Vendor)
class VendorAdmin(admin.ModelAdmin):

    list_display = (
        'name',
        'business_name',
        'category',
        'phone',
        'email',
        'created_by',
    )

    list_filter = (
        'category',
        'created_at',
    )

    search_fields = (
        'name',
        'business_name',
        'email',
        'phone',
    )

    ordering = ('-created_at',)


@admin.register(VendorBooking)
class VendorBookingAdmin(admin.ModelAdmin):

    list_display = (
        'event',
        'vendor',
        'agreed_amount',
        'booking_date',
        'status',
    )

    list_filter = (
        'status',
        'booking_date',
    )

    search_fields = (
        'event__title',
        'vendor__name',
        'vendor__business_name',
    )

    ordering = ('-created_at',)
