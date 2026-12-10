
from django.contrib import admin
from .models import Event


@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    list_display = (
        'title',
        'organizer',
        'date',
        'start_time',
        'location',
        'status',
    )

    list_filter = ('status', 'date')
    search_fields = ('title', 'location', 'organizer__username')
    ordering = ('-created_at',)
