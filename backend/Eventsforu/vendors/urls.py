from django.urls import path

from .views import (
    VendorListCreateView,
    VendorDetailView,
    VendorBookingDetailView,
    VendorBookingListCreateView,
)

urlpatterns = [
    path('', VendorListCreateView.as_view(), name='vendor-list-create'),

    path('<int:pk>/', VendorDetailView.as_view(), name='vendor-detail'),

    path('bookings/', VendorBookingListCreateView.as_view(), name='vendor-booking-list-create'),
    
    path('bookings/<int:pk>/', VendorBookingDetailView.as_view(), name='vendor-booking-detail'),
]