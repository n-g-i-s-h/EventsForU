
from django.urls import path
from .views import InitiateMpesaPaymentView, MpesaCallbackView

urlpatterns = [
    path(
        'mpesa/stk-push/',
        InitiateMpesaPaymentView.as_view(),
        name='mpesa-stk-push'
    ),

    path(
        'mpesa/callback/',
        MpesaCallbackView.as_view(),
        name='mpesa-callback'
    ),
]
