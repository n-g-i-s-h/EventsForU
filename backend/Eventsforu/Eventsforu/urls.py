

from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path("admin/", admin.site.urls),

    # EventsForU authentication endpoints
    path('api/accounts/', include('accounts.urls')),
    
    #Event management
    path('api/events/', include('events.urls')),

    #Finances
    path('api/finance/', include('finance.urls')),

    #Vendors
    path('api/vendors/', include('vendors.urls')),
    
    #Registrations
    path('api/registrations/', include('registrations.urls')),

    #Tickets
    path('api/tickets/', include('tickets.urls')),

    #Payments
    path('api/payments/', include('payments.urls')),
]
