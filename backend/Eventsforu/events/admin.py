
from django.contrib import admin
from .models import Event, Task, EventMember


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


@admin.register(Task)
class TaskAdmin(admin.ModelAdmin):
    list_display = (
        'title',
        'event',
        'due_date',
        'status',
        'priority',
  

    )
    list_filter = ('status', "priority")
    search_fields = ('title', 'event__title')
    ordering = ('-created_at',)


@admin.register(EventMember)
class EventMemberAdmin(admin.ModelAdmin):
    list_display = ('event', 'user', 'role', 'joined_at')
    list_filter = ('role',)
    search_fields = (
        'event__title',
        'user__username',
        'user__email',
    )