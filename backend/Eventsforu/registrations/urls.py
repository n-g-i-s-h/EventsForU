from django.urls import path

from .views import (
    PublicRegistrationView,
    EventRegistrationListView,
)

urlpatterns = [
    # Public guest registration
    path(
        'public/',
        PublicRegistrationView.as_view(),
        name='public-registration'
    ),

    # Organiser views registrations for a specific event
    path(
        'events/<int:event_id>/',
        EventRegistrationListView.as_view(),
        name='event-registrations'
    ),
]