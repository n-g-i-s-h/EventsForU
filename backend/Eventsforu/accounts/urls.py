from django.urls import path
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView
)

from .views import (
    UserRegistrationView,
    UserProfileView
)


urlpatterns = [

    # User registration
    path(
        'register/',
        UserRegistrationView.as_view(),
        name='user-register'
    ),

    # User login
    path(
        'login/',
        TokenObtainPairView.as_view(),
        name='token-obtain-pair'
    ),

    # Refresh access token
    path(
        'token/refresh/',
        TokenRefreshView.as_view(),
        name='token-refresh'
    ),

    # User profile
    path(
        'profile/',
        UserProfileView.as_view(),
        name='user-profile'
    ),

]