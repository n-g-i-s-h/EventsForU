from django.shortcuts import render

from rest_framework import generics, permissions

from .models import Vendor, VendorBooking
from .serializers import VendorSerializer, VendorBookingSerializer


class VendorListCreateView(generics.ListCreateAPIView):

    serializer_class = VendorSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Vendor.objects.filter(
            created_by=self.request.user
        ).order_by('-created_at')

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class VendorDetailView(generics.RetrieveUpdateDestroyAPIView):

    serializer_class = VendorSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Vendor.objects.filter(
            created_by=self.request.user
        )


class VendorBookingListCreateView(generics.ListCreateAPIView):

    serializer_class = VendorBookingSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return VendorBooking.objects.filter(
            event__organizer=self.request.user,
            vendor__created_by=self.request.user
        ).order_by('-created_at')

    def perform_create(self, serializer):
        event_id = self.request.data.get('event')
        vendor_id = self.request.data.get('vendor')

        from events.models import Event

        event = Event.objects.get(
            id=event_id,
            organizer=self.request.user
        )

        vendor = Vendor.objects.get(
            id=vendor_id,
            created_by=self.request.user
        )

        serializer.save(event=event, vendor=vendor)


class VendorBookingDetailView(generics.RetrieveUpdateDestroyAPIView):

    serializer_class = VendorBookingSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return VendorBooking.objects.filter(
            event__organizer=self.request.user,
            vendor__created_by=self.request.user
        )