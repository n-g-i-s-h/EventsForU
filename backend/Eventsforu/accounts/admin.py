from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import EventsForUUser

admin.site.register(EventsForUUser, UserAdmin)