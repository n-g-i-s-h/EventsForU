from django.urls import path
from .views import (
    TicketTypeListCreateView,
    TicketTypeDetailView,
)

urlpatterns = [
    path('', TicketTypeListCreateView.as_view(), name='ticket-types'),
    path('<int:pk>/', TicketTypeDetailView.as_view(), name='ticket-type-detail'),
]