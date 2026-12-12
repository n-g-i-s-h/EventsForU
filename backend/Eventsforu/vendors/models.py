from django.db import models
from django.conf import settings

from events.models import Event


class Vendor(models.Model):

    created_by = models.ForeignKey(
    settings.AUTH_USER_MODEL,
    on_delete=models.CASCADE,
    related_name='vendors'
    )

    CATEGORY_CHOICES = [
        ('catering', 'Catering'),
        ('photography', 'Photography'),
        ('videography', 'Videography'),
        ('decoration', 'Decoration'),
        ('venue', 'Venue'),
        ('entertainment', 'Entertainment'),
        ('transport', 'Transport'),
        ('equipment', 'Equipment Rental'),
        ('other', 'Other'),
    ]

    name = models.CharField(max_length=200)

    business_name = models.CharField(
        max_length=200,
        blank=True
    )

    email = models.EmailField(blank=True)

    phone = models.CharField(max_length=20)

    category = models.CharField(
        max_length=30,
        choices=CATEGORY_CHOICES,
        default='other'
    )

    description = models.TextField(blank=True)

    location = models.CharField(
        max_length=255,
        blank=True
    )

    website = models.URLField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.business_name or self.name


class VendorBooking(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('confirmed', 'Confirmed'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
        
    ]

    event = models.ForeignKey(
        Event,
        on_delete=models.CASCADE,
        related_name='vendor_bookings'
    )

    vendor = models.ForeignKey(
        Vendor,
        on_delete=models.CASCADE,
        related_name='bookings'
    )

    service_description = models.TextField(blank=True)

    agreed_amount = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=0
    )

    booking_date = models.DateField()

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='pending'
    )

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.vendor} - {self.event.title}"