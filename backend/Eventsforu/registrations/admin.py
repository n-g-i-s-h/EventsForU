from django.contrib import admin
from .models import Registration


@admin.register(Registration)
class RegistrationAdmin(admin.ModelAdmin):

    list_display = (
        'full_name',
        'email',
        'phone',
        'event',
        'registration_status',
        'payment_status',
        'registered_at',
    )

    list_filter = (
        'registration_status',
        'payment_status',
        'registered_at',
    )

    search_fields = (
        'full_name',
        'email',
        'phone',
        'event__title',
    )

    ordering = ('-registered_at',)