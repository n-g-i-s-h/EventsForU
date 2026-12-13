from django.urls import path
from .views import (
    TicketTypeListCreateView,
    TicketTypeDetailView,
    PublicTicketTypeListView,
)

urlpatterns = [
    path('', TicketTypeListCreateView.as_view(), name='ticket-types'),
    path('<int:pk>/', TicketTypeDetailView.as_view(), name='ticket-type-detail'),
    path('public/<int:event_id>/', PublicTicketTypeListView.as_view(), name='public-ticket-types'),
]